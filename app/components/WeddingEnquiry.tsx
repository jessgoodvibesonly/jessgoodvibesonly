'use client';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

declare global {
  interface Window { jessTrackSuccess?: (kind: string, id: string) => void; __jessWeddingDestination?: string; }
}
export default function WeddingEnquiry() {
  const [status,setStatus] = useState<'idle'|'sending'|'success'|'error'>('idle');
  const [notice,setNotice] = useState('');
  const submission = useRef('');
  const busy = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || status === 'success') return;
    busy.current = true;
    setStatus('sending');
    const form = new FormData(event.currentTarget);
    if (!submission.current) submission.current = crypto.randomUUID();
    try {
      const response = await fetch('/api/wedding-enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:submission.current,name:form.get('name'),email:form.get('email'),date:form.get('date'),guests:form.get('guests'),message:form.get('message'),website:form.get('website'),consent:form.get('consent')==='on'})});
      const result = await response.json();
      if (!response.ok || result.ok !== true || result.id !== submission.current) throw new Error(result.error || 'Your enquiry could not be saved. Please retry or use the email link.');
      setStatus('success');
      setNotice('Thank you — your wedding enquiry has been received. Jess will review it and contact you. This is an enquiry, not a confirmed wedding booking.');
      window.jessTrackSuccess?.('wedding',result.id);
    } catch (error) {
      setStatus('error'); setNotice(error instanceof Error ? error.message : 'Please retry or use the email link.');
    } finally { busy.current = false; }
  }
  return <div className="wedding-enquiry">
    <h3>Send a wedding enquiry</h3>
    {status !== 'success' && <form onSubmit={submit}>
      <div className="enquiry-fields">
        <label>Your names<input name="name" maxLength={100} required /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <label>Preferred date or dates<input name="date" maxLength={100} /></label>
        <label>Total attendees (including the couple and witnesses)<input name="guests" inputMode="numeric" maxLength={30} /></label>
      </div>
      <label>Which package do you prefer? Tell us your ceremony ideas and any accessibility needs.<textarea name="message" rows={5} maxLength={3000} required /></label>
      <div className="enquiry-trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="enquiry-consent"><input name="consent" type="checkbox" required />I agree to Jess using these details to respond to my enquiry.</label>
      <p className="enquiry-privacy">Your details are stored privately and sent to Jess so she can reply. Please include only information needed for your ceremony enquiry.</p>
      <button className="ceremony-button" type="submit" disabled={status==='sending'}>{status==='sending'?'Sending…':'Send wedding enquiry'}</button>
    </form>}
    <p role={status==='error'?'alert':'status'} aria-live="polite">{notice}</p>
  </div>;
}
