import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import PayModal from './PayModal';

const api = 'http://localhost:5000/api/bills';
const btn = 'rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium';

export default function Bills() {
  const { user } = useAuth();
  const admin = user.role === 'admin';
  const [bills, setBills] = useState([]);
  const [month, setMonth] = useState('');
  const [paying, setPaying] = useState(null);
  const load = () => axios.get(api).then(r => setBills(r.data)).catch(console.error);
  useEffect(() => { load(); }, []);

  const run = async (call) => {
    try { await call(); await load(); }
    catch (error) { alert(error.response?.data?.message || 'Something went wrong'); }
  };

  const receipt = (b) => {
    const page = window.open('', '_blank');
    page.document.body.innerText = [
      'SmartHostel mess receipt', '',
      `Student: ${b.studentId?.name} (Room ${b.studentId?.room || 'N/A'})`,
      `Month: ${b.month}`, `Meals booked: ${b.meals}`,
      `Amount: ₹${b.gross}`, `Leave rebate: ₹${b.rebate}`, `Paid: ₹${b.total}`,
      `Paid on: ${new Date(b.paidAt).toLocaleDateString()}`,
      `Method: ${b.method || 'Recorded by admin'}`, `Transaction ID: ${b.txnId || 'N/A'}`,
    ].join('\n');
    page.print();
  };

  const due = bills.filter(b => b.status === 'unpaid').reduce((sum, b) => sum + b.total, 0);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <h2 className="text-sm font-semibold">Total due: ₹{due}</h2>
        {admin && (
          <div className="flex gap-2">
            <input type="month" value={month} onChange={e => setMonth(e.target.value)} />
            <button disabled={!month} onClick={() => run(() => axios.post(`${api}/generate`, { month }))} className="rounded-md bg-blue-600 px-3 py-2 font-medium text-white">Generate bills</button>
          </div>
        )}
      </div>
      <div className="overflow-x-auto">
        <table>
          <thead className="bg-slate-50"><tr><th>Month</th>{admin && <th>Student</th>}<th>Meals</th><th>Rebate</th><th>Total</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {bills.length === 0 && <tr><td colSpan={admin ? 7 : 6} className="py-12 text-center text-slate-500">No bills yet.</td></tr>}
            {bills.map(b => (
              <tr key={b._id}>
                <td>{b.month}</td>
                {admin && <td>{b.studentId?.name}</td>}
                <td>{b.meals}</td>
                <td>₹{b.rebate}</td>
                <td className="font-semibold">₹{b.total}</td>
                <td><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${b.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{b.status}</span></td>
                <td>
                  {b.status === 'paid' && <button className={btn} onClick={() => receipt(b)}>Receipt</button>}
                  {b.status === 'unpaid' && admin && <button className={btn} onClick={() => window.confirm('Mark as paid?') && run(() => axios.patch(`${api}/${b._id}/paid`))}>Mark paid</button>}
                </td>
                {b.status === 'unpaid' && !admin && <button className={btn} onClick={() => setPaying(b)}>Pay</button>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {paying && <PayModal bill={paying} onClose={() => setPaying(null)} onPaid={() => { setPaying(null); load(); }} />}
    </div>
  );
}