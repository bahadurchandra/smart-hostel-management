import { useEffect, useState } from 'react';
import axios from 'axios';
import { FaBell } from 'react-icons/fa';

const url = 'http://localhost:5000/api/notifications';

export default function NotificationBell() {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const load = () => axios.get(url).then(r => setList(r.data)).catch(console.error);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);
  const unread = list.filter(n => !n.read).length;
  const toggle = async () => {
    setOpen(!open);
    if (open && unread) { await axios.patch(`${url}/read-all`); load(); }
  };
  return (
    <div className="relative">
      <button onClick={toggle} aria-label="Notifications" className="relative rounded-md border border-slate-300 bg-white p-2.5">
        <FaBell />
        {unread > 0 && <span className="absolute -right-1.5 -top-1.5 rounded-full bg-rose-600 px-1.5 text-[10px] text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 max-h-96 w-72 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {list.length === 0 && <p className="p-4 text-slate-500">No notifications.</p>}
          {list.map(n => (
            <div key={n._id} className={`border-b border-slate-100 px-4 py-3 ${n.read ? '' : 'bg-blue-50'}`}>
              <p className="font-medium">{n.title}</p>
              <p className="text-slate-500">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}