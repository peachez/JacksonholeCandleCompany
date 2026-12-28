import { useEffect, useState } from 'react';
import { SCRIPT_URL } from './config.js';

export default function useItems() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState(SCRIPT_URL ? 'loading' : 'ready');

  useEffect(() => {
    if (!SCRIPT_URL) return;
    fetch(SCRIPT_URL)
      .then((res) => res.json())
      .then((data) => {
        if (!data.ok) throw new Error(data.error);
        setItems(data.items);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  return { items, status };
}
