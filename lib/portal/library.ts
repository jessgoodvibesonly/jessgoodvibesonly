import { get, put, head } from "@vercel/blob";
import { randomUUID } from "node:crypto";
export const chunkSize = 3 * 1024 * 1024;
export const maxBytes = 128 * 1024 * 1024;
export const formats = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
};
export type Kind = "voice" | "live" | "news" | "discord";
export type Entry = {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  date: string;
  url: string;
  published: boolean;
  audio?: { file: string; size: number; format: keyof typeof formats };
};
export type Library = { entries: Entry[]; revision: string };
export class Invalid extends Error {}
const path = "inner-circle/library/current.json";
export async function library(): Promise<Library> {
  const r = await get(path, { access: "private", useCache: false });
  if (!r) return { entries: [], revision: "" };
  if (r.statusCode !== 200) throw Error("Storage");
  // Compressed JSON can carry a weak ETag. Blob writes require the matching strong tag.
  let revision = r.blob.etag;
  if (revision.startsWith("W/")) {
    const current = await head(path);
    if ("W/" + current.etag !== revision) throw Error("Library changed");
    revision = current.etag;
  }
  return {
    entries: await new Response(r.stream).json(),
    revision,
  };
}
function partPath(file: string, index: number) {
  return "inner-circle/recordings/" + file + "/" + index + ".bin";
}
function validFile(s: string) {
  return /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(s);
}
export async function upload(req: Request) {
  const params = new URL(req.url).searchParams;
  const file = params.get("file") || "",
    part = Number(params.get("part"));
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (
    !validFile(file) ||
    !Number.isInteger(part) ||
    part < 0 ||
    part >= Math.ceil(maxBytes / chunkSize) ||
    !bytes.length ||
    bytes.length > chunkSize
  )
    throw new Invalid("Invalid recording part.");
  await put(partPath(file, part), bytes.buffer, {
    access: "private",
    contentType: "application/octet-stream",
    addRandomSuffix: false,
    allowOverwrite: false,
  });
}
async function recording(f: URLSearchParams) {
  const file = f.get("file") || "",
    size = Number(f.get("size")),
    format = f.get("format") as keyof typeof formats;
  if (
    !validFile(file) ||
    !Number.isSafeInteger(size) ||
    size < 12 ||
    size > maxBytes ||
    !Object.hasOwn(formats, format)
  )
    throw new Invalid("Choose a valid MP3, WAV or M4A recording.");
  const first = await get(partPath(file, 0), {
    access: "private",
    useCache: false,
  });
  if (!first || first.statusCode !== 200)
    throw new Invalid("Upload incomplete. Please try again.");
  const raw = Buffer.from(await new Response(first.stream).arrayBuffer());
  const type = raw.toString("ascii", 0, 12);
  const ok =
    format === "mp3"
      ? type.startsWith("ID3") || (raw[0] === 255 && (raw[1] & 224) === 224)
      : format === "m4a"
        ? type.slice(4, 8) === "ftyp"
        : type.startsWith("RIFF") && type.endsWith("WAVE");
  if (!ok) throw new Invalid("The file does not match its audio format.");
  for (let start = 0; start < Math.ceil(size / chunkSize); start += 6) {
    await Promise.all(
      Array.from(
        { length: Math.min(6, Math.ceil(size / chunkSize) - start) },
        async (_, n) => {
          const i = start + n;
          const length =
            i === 0 ? raw.length : (await head(partPath(file, i))).size;
          if (length !== Math.min(chunkSize, size - i * chunkSize))
            throw new Invalid("Upload incomplete. Please try again.");
        },
      ),
    );
  }
  return { file, size, format };
}
export async function save(f: URLSearchParams) {
  const lib = await library();
  if (f.get("revision") !== lib.revision)
    throw new Invalid(
      "Your library has changed. Reload the editor to see the latest version.",
    );
  const val = (k: string) => f.get(k)?.trim() || "";
  const id = val("id"),
    kind = val("kind") as Kind;
  const old = lib.entries.find((e) => e.id === id);
  if (
    (id && !old) ||
    (old && old.kind !== kind) ||
    !["voice", "news", "live", "discord"].includes(kind)
  )
    throw new Invalid("Invalid entry.");
  let entry: Entry;
  if (old && val("action") === "toggle")
    entry = { ...old, published: !old.published };
  else {
    const title = kind === "discord" ? "Private Discord" : val("title"),
      body = val("body"),
      date = val("date");
    if (
      !title ||
      title.length > 100 ||
      body.length > 2000 ||
      (kind === "news" && !body)
    )
      throw new Invalid("Please check the title and message.");
    if (
      kind !== "discord" &&
      (!/^\d{4}-\d\d-\d\d(T\d\d:\d\dZ)?$/.test(date) ||
        !Number.isFinite(Date.parse(date)) ||
        (kind === "live") !== date.endsWith("Z"))
    )
      throw new Invalid("Choose a valid date and time.");
    let url = "";
    if (kind === "discord" || kind === "live") {
      let parsed: URL;
      try {
        parsed = new URL(val("url"));
      } catch {
        throw new Invalid("Enter a complete HTTPS link.");
      }
      if (
        parsed.protocol !== "https:" ||
        parsed.username ||
        parsed.password ||
        parsed.href.length > 2000
      )
        throw new Invalid("Enter a secure HTTPS link.");
      if (
        kind === "discord" &&
        !/^https:\/\/(discord\.gg\/|(?:www\.)?discord\.com\/invite\/)[a-z0-9_-]+/i.test(
          parsed.href,
        )
      )
        throw new Invalid("Use a Discord invite link.");
      url = parsed.href;
    }
    entry = {
      id: id || randomUUID(),
      kind,
      title,
      body,
      date,
      url,
      published: true,
    };
    if (kind === "voice")
      entry.audio = val("file") || !old?.audio ? await recording(f) : old.audio;
  }
  const next = [
    entry,
    ...lib.entries.filter(
      (x) => x.id !== entry.id && !(kind === "discord" && x.kind === "discord"),
    ),
  ];
  await put(path, JSON.stringify(next), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    ...(lib.revision
      ? { ifMatch: lib.revision, allowOverwrite: true }
      : { allowOverwrite: false }),
  });
}
export async function streamAudio(req: Request, admin: boolean) {
  const id = new URL(req.url).searchParams.get("id");
  const entry = (await library()).entries.find(
    (x) => x.id === id && (admin || x.published),
  );
  if (!entry?.audio) return new Response(null, { status: 404 });
  const { size, format, file } = entry.audio;
  const range = req.headers.get("range");
  const match = range?.match(/^bytes=(\d*)-(\d*)$/);
  const start = match
    ? match[1]
      ? Number(match[1])
      : Math.max(0, size - Number(match[2]))
    : 0;
  const end =
    match?.[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if ((range && !match) || start >= size || end < start)
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": "bytes */" + size },
    });
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "Content-Type": formats[format],
    "Content-Length": String(end - start + 1),
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin",
  });
  if (range)
    headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
  let index = Math.floor(start / chunkSize);
  const stream = new ReadableStream({
    async pull(controller) {
      const base = index * chunkSize;
      const part = await get(partPath(file, index++), { access: "private" });
      if (!part || part.statusCode !== 200) throw Error("Audio unavailable");
      const bytes = new Uint8Array(
        await new Response(part.stream).arrayBuffer(),
      );
      controller.enqueue(
        bytes.subarray(
          Math.max(0, start - base),
          Math.min(bytes.length, end - base + 1),
        ),
      );
      if (index * chunkSize > end) controller.close();
    },
  });
  return new Response(req.method === "HEAD" ? null : stream, {
    status: range ? 206 : 200,
    headers,
  });
}
