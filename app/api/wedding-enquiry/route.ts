import { put, get } from '@vercel/blob';
import { validateEnquiry } from '../../../lib/enquiry';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  const response = (body: object, status: number) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
  if (request.headers.get('origin') !== new URL(request.url).origin) return response({error:'Invalid request.'},403);
  if (!request.headers.get('content-type')?.includes('application/json')) return response({error:'Invalid request.'},415);
  const body = await request.text();
  if (body.length > 10000) return response({error:'Please shorten your enquiry.'},413);
  let data;
  try { data = validateEnquiry(JSON.parse(body)); } catch { data = null; }
  if (!data) return response({error:'Please check the form and try again.'},400);
  if (!process.env.BLOB_READ_WRITE_TOKEN) return response({error:'Enquiries are temporarily unavailable. Please use the email link.'},503);
  try {
    await put(`wedding-enquiries/${data.id}.json`,JSON.stringify({...data,receivedAt:new Date().toISOString(),environment:process.env.VERCEL_ENV || 'development'}),{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'});
  } catch {
    // Verify the stored content on retry; never infer success merely from an error.
    let duplicate = false;
    try {
      const existing = await get(`wedding-enquiries/${data.id}.json`, {access:'private', useCache:false});
      if (existing?.statusCode === 200) {
        const saved = await new Response(existing.stream).json();
        duplicate = Object.entries(data).every(([key,value]) => saved[key] === value);
      }
    } catch { /* Failure remains a failure. */ }
    if (!duplicate) return response({error:'Your enquiry could not be saved. Please retry or use the email link.'},503);
    // A retry of the same submission is successful, but is not a new conversion.
    return response({ok:true,id:data.id,duplicate:true},200);
  }
  return response({ok:true,id:data.id,duplicate:false},201);
}
