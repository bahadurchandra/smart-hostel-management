import { useState } from 'react';

export default function useTable(data, keys, size = 10) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const found = data.filter(r => keys.some(k => String(r[k] ?? '').toLowerCase().includes(q.toLowerCase())));
  const pages = Math.max(1, Math.ceil(found.length / size));
  const current = Math.min(page, pages - 1);
  const controls = (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3">
      <input placeholder="Search" value={q} onChange={e => { setQ(e.target.value); setPage(0); }} />
      <div className="flex items-center gap-3">
        <button disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
        <span>{current + 1} of {pages}</span>
        <button disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button>
      </div>
    </div>
  );
  return [found.slice(current * size, (current + 1) * size), controls];
}