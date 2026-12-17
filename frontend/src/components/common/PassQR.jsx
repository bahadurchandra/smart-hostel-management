import { useEffect, useState } from 'react';
import axios from 'axios';
import QRCode from 'react-qr-code';

export default function PassQR({ kind, title, empty }) {
  const [token, setToken] = useState(null);
  useEffect(() => {
    const load = () => axios.get(`http://localhost:5000/api/passes/${kind}`)
      .then(r => setToken(r.data.token)).catch(() => setToken(null));
    load();
    const timer = setInterval(load, 4 * 60 * 1000);
    return () => clearInterval(timer);
  }, [kind]);

  return (
    <div className="flex flex-col items-center rounded-lg border border-slate-200 bg-white p-5 shadow">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      {token ? <QRCode value={token} size={220} level="L" /> : <p className="py-8 text-slate-500">{empty}</p>}
    </div>
  );
}