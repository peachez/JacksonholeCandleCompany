import { useState } from 'react';
import { SCRIPT_URL, TURNSTILE_SITE_KEY } from '../config.js';
import Turnstile from './Turnstile.jsx';

const GENERAL = 'General question';

export default function ContactForm({ items, interest, setInterest }) {
  const [state, setState] = useState('idle'); // idle | sending | sent | error | captcha
  const [token, setToken] = useState('');
  const [attempt, setAttempt] = useState(0);

  const options = [...new Set([...items.map((i) => i.title), interest, GENERAL].filter(Boolean))];

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!SCRIPT_URL) return setState('error');
    if (!token) return setState('captcha');
    setState('sending');
    try {
      // URLSearchParams avoids a CORS preflight, which Apps Script can't answer.
      // Every named input becomes its own column in the sheet.
      const body = new URLSearchParams(new FormData(form));
      body.set('cf-turnstile-response', token);
      const res = await fetch(SCRIPT_URL, { method: 'POST', body });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      form.reset();
      setInterest('');
      setState('sent');
    } catch {
      setState('error');
    }
    // A token only works once, so get a new one after every attempt
    setToken('');
    setAttempt((n) => n + 1);
  }

  return (
    <section id="contact" className="section contact">
      <h2>Order or ask a question</h2>
      <p>Tell us what you need and we’ll get back to you.</p>
      <form onSubmit={handleSubmit} onChange={() => state !== 'sending' && setState('idle')}>
        <label>Name<input name="Name" required maxLength="100" autoComplete="name" /></label>
        <label>Email<input name="Email" type="email" required maxLength="150" autoComplete="email" /></label>
        <label>Phone<input name="Phone" type="tel" required maxLength="30" autoComplete="tel" /></label>
        <label>Candle interest
          <select name="Product Interest" required value={interest} onChange={(e) => setInterest(e.target.value)}>
            <option value="" disabled>Choose one</option>
            {options.map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="wide">Pickup or shipping
          <select name="Pickup or Shipping" required defaultValue="">
            <option value="" disabled>Choose one</option>
            <option>Pickup</option>
            <option>Shipping</option>
          </select>
        </label>
        <label className="wide">Notes<textarea name="Notes" rows="4" maxLength="2000" placeholder="How many candles, shipping address, best time to reach you" /></label>

        {/* Honeypot: people never see it, many spam bots fill it in */}
        <input name="website" className="hp" tabIndex="-1" autoComplete="off" aria-hidden="true" />

        {TURNSTILE_SITE_KEY && <Turnstile key={attempt} siteKey={TURNSTILE_SITE_KEY} onToken={setToken} />}

        <button className="btn wide" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : 'Send request'}
        </button>
        <p className="wide result" role="status">
          {state === 'captcha' && 'Please complete the spam check, then send again.'}
          {state === 'sent' && 'Thanks, your request was sent.'}
          {state === 'error' && (SCRIPT_URL ? 'That didn’t send. Please try again.' : 'Preview mode: the Google Sheet isn’t connected yet.')}
        </p>
      </form>
    </section>
  );
}
