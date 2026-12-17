'use client';
import { useState } from 'react';
import type { FormEvent } from 'react';
import styles from '../client-home.module.css';

export default function EnquiryComposer() {
  const [prepared, setPrepared] = useState(false);
  const [emailUrl, setEmailUrl] = useState('');
  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const service = String(form.get('service'));
    const body = `Hi Jess,\n\nI'm interested in: ${service}\nMy name: ${form.get('name')}\nMy email: ${form.get('email')}\nPreferred date or timeframe: ${form.get('date') || 'Flexible'}\n\n${form.get('message')}\n\nThank you!`;
    const url = `mailto:jessgoodvibesonly@gmail.com?subject=${encodeURIComponent(service + ' enquiry')}&body=${encodeURIComponent(body)}`;
    setEmailUrl(url);
    setPrepared(true);
    window.location.href = url;
  }
  return <form className={styles.form} onSubmit={compose} onChange={() => setPrepared(false)}>
    <label>I’m interested in<select name="service" defaultValue="Wedding or ceremony"><option>Wedding or ceremony</option><option>Island Roots Homestead experience</option><option>Psychic reading question</option></select></label>
    <div className={styles.formRow}><label>Your name<input name="name" autoComplete="name" maxLength={100} required /></label><label>Your email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label></div>
    <label>Preferred date or timeframe <span>(optional)</span><input name="date" placeholder="A date, a month, or whenever feels right" maxLength={100} /></label>
    <label>What do you have in mind?<textarea name="message" rows={4} maxLength={1500} required /></label>
    <button className={styles.primary} type="submit">Write my enquiry</button>
    <p className={styles.note}>This opens your email app with your enquiry filled in. Review it and press Send there. Nothing is submitted through this form.</p>
    {prepared && <p className={styles.notice} role="status">Your email is prepared, but hasn’t been sent by this page. <a href={emailUrl}>Open your email draft again</a>, or email jessgoodvibesonly@gmail.com directly.</p>}
  </form>;
}
