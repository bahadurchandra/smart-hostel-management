import { useEffect, useState } from 'react';
import axios from '../../utils/api';
import useTable from '../common/useTable';

const btn = 'rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700';
const ghost = 'rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50';
const empty = { name: '', email: '', role: 'student', room: '', phone: '', guardianName: '', guardianPhone: '', monthlyFee: '' };
const statusOf = u => (u.isActive === false ? 'archived' : u.approved ? 'active' : 'pending');
const badge = { active: 'bg-emerald-50 text-emerald-700', pending: 'bg-amber-50 text-amber-700', archived: 'bg-slate-100 text-slate-600' };
const TABS = [['all', 'Everyone'], ['student', 'Students'], ['staff', 'Staff'], ['pending', 'Not approved'], ['archived', 'Archived']];

const parseCsv = (text) => {
  const [head, ...lines] = text.trim().split(/\r?\n/);
  const keys = head.split(',').map(h => h.trim());
  return lines.filter(Boolean).map(l => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v.trim()])));
};

const download = (rows) => {
  const csv = ['name,email,password,result', ...rows.map(r => `${r.name},${r.email},${r.password || ''},${r.error || 'created'}`)].join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = 'new-accounts.csv';
  a.click();
};

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
      <div className="mb-4 flex items-center justify-between"><h3 className="text-base font-semibold">{title}</h3><button onClick={onClose} className="text-slate-400">Close</button></div>
      {children}
    </div>
  </div>
);

const Fields = ({ form, setForm, rooms, adding }) => {
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {adding && (
        <select value={form.role} onChange={set('role')} className="sm:col-span-2">
          <option value="student">Student</option><option value="staff">Staff</option>
        </select>
      )}
      <input required placeholder="Full name" value={form.name} onChange={set('name')} />
      <input required type="email" placeholder="Email" value={form.email} onChange={set('email')} />
      <input placeholder="Phone" value={form.phone} onChange={set('phone')} />
      {form.role === 'student' && (
        <>
          <select value={form.room} onChange={set('room')}>
            <option value="">No room yet</option>
            {rooms.map(r => <option key={r._id} value={r.number} disabled={r.count >= r.capacity && r.number !== form.room}>Room {r.number} ({Math.max(r.capacity - r.count, 0)} free)</option>)}
          </select>
          <input placeholder="Guardian name" value={form.guardianName} onChange={set('guardianName')} />
          <input placeholder="Guardian phone" value={form.guardianPhone} onChange={set('guardianPhone')} />
          <input type="number" min="0" placeholder="Monthly hostel fee ₹" value={form.monthlyFee} onChange={set('monthlyFee')} className="sm:col-span-2" />
        </>
      )}
    </div>
  );
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tab, setTab] = useState('all');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(empty);
  const [csv, setCsv] = useState('');
  const [secret, setSecret] = useState(null);

  const load = async () => {
    const [u, r] = await Promise.all([axios.get('/users'), axios.get('/rooms')]);
    setUsers(u.data); setRooms(r.data);
  };
  useEffect(() => { load().catch(console.error); }, []);

  const run = async (call) => {
    try { return await call(); } catch (e) { alert(e.response?.data?.message || 'Something went wrong'); }
  };

  const list = users.filter(u => {
    const s = statusOf(u);
    if (tab === 'archived') return s === 'archived';
    if (s === 'archived') return false;
    return tab === 'all' || tab === u.role || (tab === 'pending' && s === 'pending');
  });
  const [rows, controls] = useTable(list, ['name', 'email', 'room', 'phone']);

  const create = (e) => { e.preventDefault(); run(async () => {
    const { data } = await axios.post('/admin/users', form);
    setModal(null); setForm(empty);
    setSecret({ title: 'Account created', rows: [{ name: data.user.name, email: data.user.email, password: data.tempPassword }] });
    load();
  }); };
  const save = (e) => { e.preventDefault(); run(async () => { await axios.put(`/admin/users/${modal.user._id}`, form); setModal(null); load(); }); };
  const approve = (u) => run(async () => { await axios.patch(`/users/${u._id}/approve`); load(); });
  const archive = (u) => {
    const reason = window.prompt(`Remove ${u.name} from the hostel?\n\nTip: generate and collect their final bill first. Their room is freed and future meal bookings are cancelled.\n\nReason (optional):`);
    if (reason !== null) run(async () => { await axios.patch(`/admin/users/${u._id}/archive`, { reason }); load(); });
  };
  const restore = (u) => run(async () => { await axios.patch(`/admin/users/${u._id}/restore`, {}); load(); });
  const reset = (u) => window.confirm(`Reset the password for ${u.name}?`) && run(async () => {
    const { data } = await axios.patch(`/admin/users/${u._id}/password`, {});
    setModal(null); setSecret({ title: 'Password reset', rows: [{ name: u.name, email: u.email, password: data.tempPassword }] });
  });
  const destroy = (u) => window.confirm(`Permanently delete ${u.name}? This cannot be undone.`) && run(async () => { await axios.delete(`/admin/users/${u._id}`); setModal(null); load(); });
  const runImport = () => run(async () => {
    const { data } = await axios.post('/admin/users/bulk', { students: parseCsv(csv) });
    setModal(null); setCsv(''); setSecret({ title: 'Import finished', rows: data, bulk: true }); load();
  });
  const openEdit = (u) => {
    setForm({ name: u.name, email: u.email, role: u.role, room: u.room || '', phone: u.phone || '', guardianName: u.guardianName || '', guardianPhone: u.guardianPhone || '', monthlyFee: u.monthlyFee || '' });
    setModal({ type: 'edit', user: u });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
          {TABS.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`whitespace-nowrap rounded-md px-3 py-1.5 font-medium ${tab === id ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>{label}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <button className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium" onClick={() => setModal({ type: 'import' })}>Import CSV</button>
          <button className={btn} onClick={() => { setForm(empty); setModal({ type: 'add' }); }}>Add person</button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
        {controls}
        <div className="overflow-x-auto">
          <table>
            <thead className="bg-slate-50"><tr><th>Person</th><th>Role</th><th>Room</th><th>Contact</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan="6" className="py-12 text-center text-slate-500">No one here.</td></tr>}
              {rows.map(u => {
                const s = statusOf(u);
                return (
                  <tr key={u._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 font-semibold text-blue-700">{u.name?.charAt(0)}</span>
                        <div><p className="font-medium text-slate-900">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></div>
                      </div>
                    </td>
                    <td className="capitalize">{u.role}</td>
                    <td>{u.room || (s === 'archived' && u.lastRoom ? `was ${u.lastRoom}` : '-')}</td>
                    <td className="text-xs text-slate-500">{u.phone || '-'}{u.guardianName && <><br />Guardian: {u.guardianName}</>}</td>
                    <td>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${badge[s]}`}>{s === 'pending' ? 'Not approved' : s}</span>
                      {s === 'archived' && u.archiveReason && <p className="mt-1 text-xs text-slate-400">{u.archiveReason}</p>}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        {s === 'pending' && u.role === 'student' && <button className={`${ghost} border-emerald-300 text-emerald-700`} onClick={() => approve(u)}>Approve</button>}
                        {s === 'archived' ? <button className={ghost} onClick={() => restore(u)}>Restore</button> : u.role !== 'admin' && <button className={`${ghost} text-rose-700`} onClick={() => archive(u)}>Remove</button>}
                        <button className={ghost} onClick={() => openEdit(u)}>Edit</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modal?.type === 'add' && (
        <Modal title="Add person" onClose={() => setModal(null)}>
          <form onSubmit={create} className="space-y-4">
            <Fields form={form} setForm={setForm} rooms={rooms} adding />
            <p className="text-xs text-slate-500">A temporary password is generated and shown once after saving.</p>
            <button className={btn}>Create account</button>
          </form>
        </Modal>
      )}

      {modal?.type === 'edit' && (
        <Modal title={`Edit ${modal.user.name}`} onClose={() => setModal(null)}>
          <form onSubmit={save} className="space-y-4">
            <Fields form={form} setForm={setForm} rooms={rooms} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button className={btn}>Save changes</button>
              <div className="flex gap-2">
                <button type="button" className={ghost} onClick={() => reset(modal.user)}>Reset password</button>
                {statusOf(modal.user) === 'archived' && <button type="button" className={`${ghost} text-rose-700`} onClick={() => destroy(modal.user)}>Delete permanently</button>}
              </div>
            </div>
          </form>
        </Modal>
      )}

      {modal?.type === 'import' && (
        <Modal title="Import students from CSV" onClose={() => setModal(null)}>
          <p className="mb-2 text-xs text-slate-500">First line must be the column names. Only name and email are required.</p>
          <textarea className="h-40 w-full font-mono text-xs" placeholder={'name,email,room,phone,guardianName,guardianPhone,monthlyFee\nAsha Rao,asha@example.com,101,9800000000,Mr Rao,9811111111,3500'} value={csv} onChange={e => setCsv(e.target.value)} />
          <div className="mt-3 flex items-center justify-between gap-3">
            <input type="file" accept=".csv" onChange={e => e.target.files[0]?.text().then(setCsv)} />
            <button className={btn} disabled={!csv.trim()} onClick={runImport}>Import {csv.trim() ? Math.max(csv.trim().split(/\r?\n/).length - 1, 0) : 0} students</button>
          </div>
        </Modal>
      )}

      {secret && (
        <Modal title={secret.title} onClose={() => setSecret(null)}>
          <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-amber-800">Passwords are shown only now. Share them securely with each person.</p>
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Password / result</th></tr></thead>
            <tbody>
              {secret.rows.map((r, i) => (
                <tr key={i}><td>{r.name}</td><td className="text-xs">{r.email}</td>
                  <td className={r.error ? 'text-rose-700' : 'font-mono'}>{r.error || r.password}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex gap-2">
            <button className={btn} onClick={() => download(secret.rows)}>Download CSV</button>
            {!secret.bulk && <button className={ghost} onClick={() => navigator.clipboard.writeText(secret.rows[0].password)}>Copy password</button>}
          </div>
        </Modal>
      )}
    </div>
  );
}