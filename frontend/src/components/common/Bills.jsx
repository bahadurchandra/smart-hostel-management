import { useEffect, useState } from 'react';
import axios from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import PayModal from './PayModal';

const rupee = n => `₹${Number(n || 0).toLocaleString('en-IN')}`;
const sum = list => list.reduce((s, a) => s + (Number(a.amount) || 0), 0);
const stateOf = b => b.status === 'paid' ? ['Paid', 'bg-emerald-50 text-emerald-700']
  : b.dueDate && new Date(b.dueDate) < new Date() ? ['Overdue', 'bg-rose-50 text-rose-700'] : ['Unpaid', 'bg-amber-50 text-amber-700'];
const ghost = 'rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50';

const receipt = (b) => {
  const w = window.open('', '_blank');
  w.document.body.style.cssText = 'font-family:monospace;white-space:pre;padding:32px';
  w.document.body.innerText = [
    'SmartHostel receipt', '',
    `Student: ${b.studentId?.name} (Room ${b.studentId?.room || 'N/A'})`, `Month: ${b.month}`, '',
    `Mess charges (${b.meals} meals): ${rupee(b.gross)}`, `Leave rebate: -${rupee(b.rebate)}`,
    ...b.adjustments.map(a => `${a.label}: ${a.amount < 0 ? '-' : ''}${rupee(Math.abs(a.amount))}`),
    '', `Total paid: ${rupee(b.total)}`, `Paid on: ${new Date(b.paidAt).toLocaleDateString()}`,
    `Method: ${b.method || 'N/A'}`, `Reference: ${b.reference || b.txnId || 'N/A'}`,
  ].join('\n');
  w.print();
};

function BillModal({ bill, admin, onClose, onChanged }) {
  const editable = admin && bill.status === 'unpaid';
  const [lines, setLines] = useState(bill.adjustments.map(a => ({ ...a })));
  const [due, setDue] = useState(bill.dueDate ? bill.dueDate.slice(0, 10) : '');
  const [note, setNote] = useState(bill.note || '');
  const [method, setMethod] = useState('Cash');
  const [reference, setReference] = useState('');
  const total = Math.max(0, bill.gross - bill.rebate + sum(lines));

  const call = async (fn) => {
    try { await fn(); onChanged(); } catch (e) { alert(e.response?.data?.message || 'Something went wrong'); }
  };
  const save = () => call(() => axios.patch(`/bills/${bill._id}`, { adjustments: lines.map(l => ({ label: l.label, amount: Number(l.amount) })), dueDate: due, note }));
  const remove = () => window.confirm('Delete this bill?') && call(() => axios.delete(`/bills/${bill._id}`));
  const markPaid = () => call(() => axios.patch(`/bills/${bill._id}/paid`, { method, reference }));
  const setLine = (i, changes) => setLines(lines.map((l, j) => (i === j ? { ...l, ...changes } : l)));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
        <h3 className="text-base font-semibold">{bill.studentId?.name}, {bill.month}</h3>
        <div className="mt-4 space-y-2">
          <p className="flex justify-between"><span>Mess charges ({bill.meals} meals)</span><span>{rupee(bill.gross)}</span></p>
          <p className="flex justify-between text-emerald-700"><span>Leave rebate</span><span>-{rupee(bill.rebate)}</span></p>
          {lines.map((l, i) => editable ? (
            <div key={i} className="flex gap-2">
              <input className="min-w-0 flex-1" placeholder="Label, e.g. Late fee" value={l.label} onChange={e => setLine(i, { label: e.target.value })} />
              <input type="number" className="w-28" placeholder="± ₹" value={l.amount} onChange={e => setLine(i, { amount: e.target.value })} />
              <button className="px-2 text-rose-600" onClick={() => setLines(lines.filter((_, j) => j !== i))}>Remove</button>
            </div>
          ) : (
            <p key={i} className="flex justify-between"><span>{l.label}</span><span>{l.amount < 0 ? '-' : ''}{rupee(Math.abs(l.amount))}</span></p>
          ))}
          {editable && <button className="text-blue-600" onClick={() => setLines([...lines, { label: '', amount: '' }])}>+ Add charge or discount</button>}
          <p className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold"><span>Total</span><span>{rupee(editable ? total : bill.total)}</span></p>
        </div>

        {editable ? (
          <div className="mt-4 space-y-3">
            <label className="block text-xs text-slate-500">Due date<input type="date" className="mt-1 block" value={due} onChange={e => setDue(e.target.value)} /></label>
            <label className="block text-xs text-slate-500">Note for student<input className="mt-1 block w-full" maxLength={200} value={note} onChange={e => setNote(e.target.value)} /></label>
            <div className="flex flex-wrap items-end gap-2 rounded-md bg-slate-50 p-3">
              <label className="text-xs text-slate-500">Received by
                <select className="mt-1 block" value={method} onChange={e => setMethod(e.target.value)}>{['Cash', 'UPI', 'Bank transfer', 'Other'].map(m => <option key={m}>{m}</option>)}</select>
              </label>
              <input className="min-w-0 flex-1" placeholder="Reference (optional)" value={reference} onChange={e => setReference(e.target.value)} />
              <button className={ghost} onClick={markPaid}>Mark paid</button>
            </div>
          </div>
        ) : (
          <>
            {bill.dueDate && <p className="mt-3 text-slate-500">Due {new Date(bill.dueDate).toLocaleDateString()}</p>}
            {bill.note && <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-slate-600">{bill.note}</p>}
          </>
        )}

        <div className="mt-5 flex justify-between gap-2">
          {editable ? <button className="text-rose-700" onClick={remove}>Delete bill</button> : <span />}
          <div className="flex gap-2">
            <button onClick={onClose} className="rounded-md border border-slate-300 px-4 py-2">Close</button>
            {editable && <button onClick={save} className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white">Save changes</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Bills() {
  const { user } = useAuth();
  const admin = user.role === 'admin';
  const [bills, setBills] = useState([]);
  const [students, setStudents] = useState([]);
  const [open, setOpen] = useState(null);
  const [paying, setPaying] = useState(null);
  const [filter, setFilter] = useState({ month: '', status: '', q: '' });
  const [gen, setGen] = useState({ month: '', studentId: '', dueDate: '' });

  const load = () => axios.get('/bills').then(r => setBills(r.data)).catch(console.error);
  useEffect(() => {
    load();
    if (admin) axios.get('/users').then(r => setStudents(r.data.filter(u => u.role === 'student' && u.approved))).catch(console.error);
  }, [admin]);

  const generate = async () => {
    try { const { data } = await axios.post('/bills/generate', gen); alert(data.message); load(); }
    catch (e) { alert(e.response?.data?.message || 'Could not generate'); }
  };

  const shown = bills.filter(b =>
    (!filter.month || b.month === filter.month) &&
    (!filter.status || stateOf(b)[0].toLowerCase() === filter.status) &&
    (!filter.q || (b.studentId?.name || '').toLowerCase().includes(filter.q.toLowerCase())));
  const due = shown.filter(b => b.status === 'unpaid').reduce((s, b) => s + b.total, 0);
  const collected = shown.filter(b => b.status === 'paid').reduce((s, b) => s + b.total, 0);

  return (
    <div className="space-y-4">
      {admin && (
        <div className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow">
          <label className="text-xs text-slate-500">Month<input type="month" className="mt-1 block" value={gen.month} onChange={e => setGen({ ...gen, month: e.target.value })} /></label>
          <label className="text-xs text-slate-500">For
            <select className="mt-1 block" value={gen.studentId} onChange={e => setGen({ ...gen, studentId: e.target.value })}>
              <option value="">All students</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </label>
          <label className="text-xs text-slate-500">Due date<input type="date" className="mt-1 block" value={gen.dueDate} onChange={e => setGen({ ...gen, dueDate: e.target.value })} /></label>
          <button disabled={!gen.month} onClick={generate} className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white">Generate bills</button>
          <p className="basis-full text-xs text-slate-500">Regenerating updates unpaid bills and keeps your edits. Paid bills are never changed.</p>
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-5 py-4">
          <p className="mr-auto text-sm font-semibold">Due {rupee(due)}{admin && <span className="ml-3 font-normal text-slate-500">Collected {rupee(collected)}</span>}</p>
          <input type="month" value={filter.month} onChange={e => setFilter({ ...filter, month: e.target.value })} />
          <select value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}>
            <option value="">All</option><option value="unpaid">Unpaid</option><option value="overdue">Overdue</option><option value="paid">Paid</option>
          </select>
          {admin && <input placeholder="Search student" value={filter.q} onChange={e => setFilter({ ...filter, q: e.target.value })} />}
        </div>
        <div className="overflow-x-auto">
          <table>
            <thead className="bg-slate-50"><tr><th>Month</th>{admin && <th>Student</th>}<th>Meals</th><th>Total</th><th>Due</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={admin ? 7 : 6} className="py-12 text-center text-slate-500">No bills found.</td></tr>}
              {shown.map(b => {
                const [label, tone] = stateOf(b);
                return (
                  <tr key={b._id}>
                    <td>{b.month}</td>
                    {admin && <td>{b.studentId?.name}</td>}
                    <td>{b.meals}</td>
                    <td className="font-semibold">{rupee(b.total)}</td>
                    <td>{b.dueDate ? new Date(b.dueDate).toLocaleDateString() : '-'}</td>
                    <td><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}>{label}</span></td>
                    <td>
                      <div className="flex gap-2">
                        <button className={ghost} onClick={() => setOpen(b)}>{admin && b.status === 'unpaid' ? 'Edit' : 'Details'}</button>
                        {!admin && b.status === 'unpaid' && <button className={ghost} onClick={() => setPaying(b)}>Pay</button>}
                        {b.status === 'paid' && <button className={ghost} onClick={() => receipt(b)}>Receipt</button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {open && <BillModal bill={open} admin={admin} onClose={() => setOpen(null)} onChanged={() => { setOpen(null); load(); }} />}
      {paying && <PayModal bill={paying} onClose={() => setPaying(null)} onPaid={() => { setPaying(null); load(); }} />}
    </div>
  );
}