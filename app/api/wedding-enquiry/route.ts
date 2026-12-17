import { put, get } from '@vercel/blob';
import { validateEnquiry } from '../../../lib/enquiry';
import { notifyWeddingEnquiry } from '../../../lib/wedding-notification';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  const response = (body: object, status: number) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
  const url = new URL(request.url);
  const host = request.headers.get('host');
  const origin = request.headers.get('origin');
  if (origin !== url.origin && (!host || origin !== `${url.protocol}//${host}`)) {
    return response({error:'Invalid request.'},403);
  }
  if (!request.headers.get('content-type')?.includes('application/json')) return response({error:'Invalid request.'},415);
  const body = await request.text();
  if (body.length > 10000) return response({error:'Please shorten your enquiry.'},413);
  let data;
  try { data = validateEnquiry(JSON.parse(body)); } catch { data = null; }
  if (!data) return response({error:'Please check the form and try again.'},400);
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.WEDDING_ENQUIRY_FROM;
  if (!process.env.BLOB_READ_WRITE_TOKEN || !apiKey || !sender) return response({error:'Enquiries are temporarily unavailable. Please use the email link.'},503);
  let duplicate = false;
  try {
    await put(`wedding-enquiries/${data.id}.json`,JSON.stringify({...data,receivedAt:new Date().toISOString(),environment:process.env.VERCEL_ENV || 'development'}),{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'});
  } catch {
    // Verify the stored content on retry; never infer success merely from an error.
    try {
      const existing = await get(`wedding-enquiries/${data.id}.json`, {access:'private', useCache:false});
      if (existing?.statusCode === 200) {
        const saved = await new Response(existing.stream).json();
        duplicate = Object.entries(data).every(([key,value]) => saved[key] === value);
      }
    } catch { /* Failure remains a failure. */ }
    if (!duplicate) return response({error:'Your enquiry could not be saved. Please retry or use the email link.'},503);

  }
  try {
    if (await notifyWeddingEnquiry(data, apiKey, sender)) {
      return response({ok:true,id:data.id,duplicate},duplicate ? 200 : 201);
    }
  } catch { /* The enquiry is retained for a retry even if email acceptance is unknown. */ }
  return response({error:'We couldn’t confirm email delivery. Please retry or use the email link.'},503);
}
