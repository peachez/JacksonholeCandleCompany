import { useCallback, useEffect, useRef, useState } from 'react';
import { BANNER } from '../config.js';

// Jar colors. Type one of these names in the sheet's Color column.
const COLORS = { blue: '#3d5683', teal: '#356d6b', lilac: '#825a6c', burgundy: '#7a3142' };
// Known scents get their jar color and photo when the sheet leaves them blank.
const SCENTS = {
  'teton spring': ['blue', './images/teton.jpg'],
  'first light': ['teal', './images/light.jpg'],
  'mountain lilac': ['lilac', './images/lilac.jpg'],
  'spiced skies': ['burgundy', './images/spiced.jpg'],
};

// Blank means ask. A bare number such as 10 gets a dollar sign.
function formatPrice(price) {
  const text = String(price || '').trim();
  if (!text) return 'Ask for price';
  return /^\d+(\.\d{1,2})?$/.test(text) ? `$${text}` : text;
}

export default function NewItems({ items, status, onAsk }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = track.current;
    if (el) setEdge({ start: el.scrollLeft < 5, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 5 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [items, update]);

  // One full view: two tiles on wide screens, one on phones
  function slide(direction) {
    const el = track.current;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: direction * (el.clientWidth + gap), behavior: 'smooth' });
  }

  return (
    <section id="new" className="section">
      <div className="heading">
        <h2>New &amp; available</h2>
        {!(edge.start && edge.end) && (
          <div className="arrows">
            <button type="button" aria-label="Previous candles" disabled={edge.start} onClick={() => slide(-1)}>‹</button>
            <button type="button" aria-label="Next candles" disabled={edge.end} onClick={() => slide(1)}>›</button>
          </div>
        )}
      </div>
      {status === 'loading' && <p>Loading the latest candles…</p>}
      {status === 'error' && <p>Listings couldn’t load. Please refresh, or send a message below.</p>}
      {status === 'ready' && items.length === 0 && <p>No candles are listed right now. Please check back soon.</p>}

      <div className="track" ref={track} onScroll={update}>
        {items.map((item, i) => {
          const soldOut = /sold/i.test(item.status);
          const scent = SCENTS[item.title.trim().toLowerCase()];
          const color = COLORS[String(item.color || '').trim().toLowerCase()]
            || COLORS[scent?.[0]] || Object.values(COLORS)[i % 4];
          return (
            <article className="card" key={`${item.title}-${i}`} style={{ background: color }}>
              <img
                src={item.image || scent?.[1] || BANNER}
                alt={item.title}
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = BANNER; }}
              />
              <div className="card-body">
                {item.status && <span className="badge">{item.status}</span>}
                <h3>{item.title}</h3>
                {item.description && <p>{item.description}</p>}
                <strong>{formatPrice(item.price)}</strong>
                <button type="button" className="btn small light" disabled={soldOut} onClick={() => onAsk(item.title)}>
                  {soldOut ? 'Sold out' : 'Ask about this'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
