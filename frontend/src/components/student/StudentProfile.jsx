import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import axios from 'axios';
import { FaUserCircle, FaKey, FaIdCard, FaEnvelope, FaPhone, FaBed } from 'react-icons/fa';

const StudentProfile = () => {
  const { user } = useAuth();
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setMsg({ text: "New passwords do not match", type: "error" });
      return;
    }

    try {
      await axios.put('http://localhost:5000/api/auth/change-password', {
        currentPassword: passwords.current,
        newPassword: passwords.new
      });
      setMsg({ text: "Password changed successfully!", type: "success" });
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (error) {
      setMsg({ text: error.response?.data?.message || "Failed to update password", type: "error" });
    }
  };

  return (
  <div className="grid items-start gap-6 lg:grid-cols-2">
    <div className="rounded-lg border border-slate-200 bg-white shadow">
      <div className="flex items-center gap-4 border-b border-slate-200 p-5">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-blue-50 text-lg font-semibold text-blue-700">{user?.name?.charAt(0)}</span>
        <div>
          <p className="font-semibold text-slate-900">{user?.name}</p>
          <p className="text-slate-500">{user?.email}</p>
        </div>
      </div>
      <dl className="divide-y divide-slate-100">
        {[['Room number', user?.room || 'Not assigned'], ['Phone', user?.phone || 'N/A']].map(([label, value]) => (
          <div key={label} className="flex justify-between px-5 py-3">
            <dt className="text-slate-500">{label}</dt>
            <dd className="font-medium text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
    <div className="rounded-lg border border-slate-200 bg-white shadow">
      <h2 className="border-b border-slate-200 px-5 py-4 text-sm font-semibold">Change password</h2>
      <form onSubmit={handlePasswordChange} className="space-y-4 p-5">
        {msg.text && <p className={`rounded-md px-3 py-2 ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>{msg.text}</p>}
        {[['current', 'Current password'], ['new', 'New password'], ['confirm', 'Confirm new password']].map(([key, label]) => (
          <label key={key} className="block text-xs text-slate-500">{label}
            <input type="password" required className="mt-1 w-full" value={passwords[key]} onChange={e => setPasswords({ ...passwords, [key]: e.target.value })} />
          </label>
        ))}
        <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">Update password</button>
      </form>
    </div>
  </div>
);
};

export default StudentProfile;