import newspaper from "./newspaper";
import { googleTagHtml } from "../google-tag";
export const dynamic = "force-static";
export function GET() { return new Response(newspaper.replace("<h2>The right session for your next idea.</h2>","<h2>The right session for your next idea.</h2><p>Have a task in mind? <a href=\"https://docs.google.com/forms/d/e/1FAIpQLScz765nPLPZM-ypvEu5d7rdBqo-7HDDf7CdPK8G14I5LyP4_w/viewform\">Bring your project to a 15-minute AI session with Jess ↗</a></p>").replace("</head>", `${googleTagHtml}</head>`), { headers: { "Content-Type": "text/html; charset=utf-8" } }); }
