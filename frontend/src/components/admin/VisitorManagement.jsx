import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUserClock, FaSignOutAlt, FaHistory, FaPlus, FaSearch } from 'react-icons/fa';
import useTable from '../common/useTable';

const VisitorManagement = () => {
  const [visitors, setVisitors] = useState([]);
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'history'
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', purpose: '', visitingStudent: '' });
  const [msg, setMsg] = useState('');

  const [rows, controls] = useTable(visitors, ['name', 'phone', 'purpose']);

  const fetchVisitors = async () => {
    try {
      const endpoint = activeTab === 'active' 
        ? 'http://localhost:5000/api/visitors/active' 
        : 'http://localhost:5000/api/visitors/history';
      const { data } = await axios.get(endpoint);
      setVisitors(data);
    } catch (error) {
      console.error("Error fetching visitors", error);
    }
  };

  useEffect(() => { fetchVisitors(); }, [activeTab]);

  const [students, setStudents] = useState([]);
useEffect(() => { axios.get('http://localhost:5000/api/users').then(r => setStudents(r.data.filter(u => u.role === 'student'))).catch(console.error); }, []);

  const handleEntry = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/visitors/entry', formData);
      setMsg('Visitor Logged Successfully');
      setShowForm(false);
      setFormData({ name: '', phone: '', purpose: '', visitingStudent: '' });
      fetchVisitors();
      setTimeout(() => setMsg(''), 3000);
    } catch (error) {
      setMsg('Error: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleExit = async (id) => {
    try {
      await axios.patch(`http://localhost:5000/api/visitors/${id}/exit`);
      fetchVisitors(); // Refresh list
    } catch (error) {
      console.error("Exit failed", error);
    }
  };

  return (
  <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
      <div className="flex rounded-md bg-slate-100 p-1">
        {[['active', 'Currently inside'], ['history', 'History']].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)}
            className={`rounded px-3 py-1.5 font-medium ${activeTab === id ? 'bg-white text-slate-900 shadow' : 'text-slate-500'}`}>{label}</button>
        ))}
      </div>
      <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-md bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-700">
        <FaPlus /> New entry
      </button>
    </div>
    {msg && <p className="border-b border-slate-200 bg-blue-50 px-5 py-3 text-blue-800">{msg}</p>}
    {showForm && (
      <form onSubmit={handleEntry} className="grid gap-3 border-b border-slate-200 bg-slate-50 p-5 md:grid-cols-4">
        {[['name', 'Visitor name'], ['phone', 'Phone number'], ['purpose', 'Purpose / student name']].map(([key, label]) => (
          <input key={key} required placeholder={label} value={formData[key]} onChange={e => setFormData({ ...formData, [key]: e.target.value })} />
        ))}
        <select value={formData.visitingStudent} onChange={e => setFormData({ ...formData, visitingStudent: e.target.value })}>
  <option value="">Not visiting a student</option>
  {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.room})</option>)}
</select>
        <button className="rounded-md bg-slate-900 px-3 py-2 font-medium text-white">Log entry</button>
      </form>
    )}
    {controls}
    <div className="overflow-x-auto">
      <table>
        <thead className="bg-slate-50"><tr><th>Name</th><th>Phone</th><th>Purpose</th><th>Check in</th><th>Action</th></tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan="5" className="py-16 text-center text-slate-500">No visitors to show.</td></tr>}
          {rows.map(v => (
            <tr key={v._id} className="hover:bg-slate-50">
              <td className="font-medium text-slate-900">{v.name}</td>
              <td>{v.phone}</td>
              <td>{v.purpose}</td>
              <td>{new Date(v.checkInTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</td>
              <td>
                {v.status === 'active' ? (
                  <button onClick={() => handleExit(v._id)} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100">Check out</button>
                ) : (
                  <span className="text-slate-500">Out {new Date(v.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
};

export default VisitorManagement;