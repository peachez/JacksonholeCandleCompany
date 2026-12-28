import { useEffect, useRef, useState } from 'react';

const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let loading;

function loadScript() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SRC;
    script.onload = resolve;
    script.onerror = () => { loading = undefined; script.remove(); reject(); };
    document.head.appendChild(script);
  });
  return loading;
}

// Cloudflare Turnstile captcha. Change the `key` prop to get a fresh one.
export default function Turnstile({ siteKey, onToken }) {
  const box = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let id;
    let gone = false;
    loadScript()
      .then(() => {
        if (gone) return;
        id = window.turnstile.render(box.current, {
          sitekey: siteKey,
          size: box.current.clientWidth < 300 ? 'compact' : 'flexible',
          'response-field': false,
          callback: onToken,
          'expired-callback': () => onToken(''),
          'error-callback': () => onToken(''),
        });
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      if (id !== undefined) window.turnstile.remove(id);
    };
  }, [siteKey, onToken]);

  return (
    <div className="wide">
      <div ref={box} />
      {failed && <p>The spam check couldn’t load. Turn off any content blocker and refresh the page.</p>}
    </div>
  );
}
