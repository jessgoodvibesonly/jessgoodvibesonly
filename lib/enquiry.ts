export type Enquiry = { name: string; email: string; date: string; guests: string; message: string; website: string; consent: boolean; id: string };
export function validateEnquiry(value: unknown): Enquiry | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const limits: Record<string, number> = {name:100,email:254,date:100,guests:30,message:3000,website:200,id:36};
  for (const [key, limit] of Object.entries(limits)) if (typeof v[key] !== 'string' || (v[key] as string).length > limit) return null;
  if (v.website || v.consent !== true || !(v.name as string).trim() || !(v.message as string).trim()) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email as string) || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v.id as string)) return null;
  return Object.fromEntries(Object.entries(v).filter(([k]) => k in limits || k === 'consent').map(([k,x]) => [k,typeof x === 'string' ? x.trim() : x])) as Enquiry;
}
