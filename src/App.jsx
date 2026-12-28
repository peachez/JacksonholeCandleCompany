import { useState } from 'react';
import NewItems from './components/NewItems.jsx';
import ContactForm from './components/ContactForm.jsx';
import useItems from './useItems.js';
import { LOGO, BANNER, PICKUP, SHIPPING } from './config.js';

export default function App() {
  const { items, status } = useItems();
  const [interest, setInterest] = useState('');

  function ask(title) {
    setInterest(title);
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <>
      <header className="topbar">
        <a href="#top" className="brand">
          <img src={LOGO} alt="" />
          <span>Jackson Hole Candle Company</span>
        </a>
        <nav>
          <a href="#new">New candles</a>
          <a href="#contact" className="btn small">Order</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <img src={BANNER} alt="Jackson Hole Candle Company, with candles in blue, teal and burgundy jars" width="2056" height="765" />
          <div className="hero-text">
            <h1>Light a little of the Tetons</h1>
            <p>Coconut soy wax candles, hand poured</p>
            <a href="#new" className="btn">See what’s available</a>
          </div>
        </section>

        <NewItems items={items} status={status} onAsk={ask} />

        <section className="band">
          <h2>Pickup &amp; shipping</h2>
          <p>{PICKUP ? `Pickup: ${PICKUP}` : 'Ask us about pickup.'} {SHIPPING ? `Shipping: ${SHIPPING}` : 'Ask us about shipping.'}</p>
          <p>Only candles listed here are for sale.</p>
        </section>

        <ContactForm items={items} interest={interest} setInterest={setInterest} />
      </main>

      <footer>© {new Date().getFullYear()} Jackson Hole Candle Company</footer>
    </>
  );
}
