import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FaThLarge, FaUsers, FaIdBadge, FaSuitcase, FaChartBar, FaMapMarkerAlt, FaBullhorn, FaTools,
  FaCarrot, FaUtensils, FaBed, FaUser, FaCommentDots, FaHistory, FaFileInvoice, FaBookOpen,
  FaSignOutAlt, FaBars, FaTimes,
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';

const links = {
  student: [['/student', 'Dashboard']],
  staff: [['/staff', 'Kitchen'], ['/staff/inventory', 'Inventory']],
  admin: [['/admin', 'Dashboard']],
};

const icons = {
  users: FaUsers, visitors: FaIdBadge, leaves: FaSuitcase, analytics: FaChartBar, map: FaMapMarkerAlt,
  communication: FaBullhorn, issues: FaTools, '/staff/inventory': FaCarrot, inventory: FaCarrot,
  meals: FaUtensils, room: FaBed, rooms: FaBed, notices: FaBullhorn, profile: FaUser,
  feedback: FaCommentDots, history: FaHistory, bills: FaFileInvoice, dishes: FaBookOpen,
};

const Logo = () => (
  <p className="flex items-center gap-3 text-lg font-extrabold text-white">
    <span className="grid h-12 w-12 place-items-center overflow-hidden rounded-xl bg-white p-1 shadow-lg shadow-blue-600/30">
      <img src="/logo-mark.png" alt="" className="h-full w-full object-contain" />
    </span>
  </p>
);

const Sidebar = ({ items, active, onSelect }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const list = items || links[user?.role] || [];
  const current = items ? active : pathname;
  const title = list.find(([key]) => key === current)?.[1] || 'Menu';

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open]);

  const go = (key) => { setOpen(false); items ? onSelect(key) : navigate(key); };
  const handleLogout = () => { logout(); navigate('/login'); };

  const nav = (
    <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto">
      {list.map(([key, label]) => {
        const Icon = icons[key] || FaThLarge;
        return (
          <button key={key} onClick={() => go(key)}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${current === key ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
            <Icon className="shrink-0" /> {label}
          </button>
        );
      })}
    </nav>
  );

  const account = (
    <div className="border-t border-slate-800 pt-3">
      <div className="px-3 pb-2">
        <p className="truncate font-medium text-white">{user?.name}</p>
        <p className="text-xs capitalize text-slate-400">{user?.role}</p>
      </div>
      <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-slate-400 hover:bg-slate-800 hover:text-white">
        <FaSignOutAlt /> Log out
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-slate-900 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] text-white lg:hidden">
        <div className="flex items-center gap-3">
          <Logo />
          <div>
            <p className="text-[10px] font-semibold uppercase leading-none tracking-wider text-slate-400">SmartHostel</p>
            <p className="font-semibold leading-tight">{title}</p>
          </div>
        </div>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 hover:bg-white/20"><FaBars /></button>
      </header>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} />
        <aside className={`absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-slate-900 p-4 shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3"><Logo /><span className="font-semibold text-white">SmartHostel</span></div>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"><FaTimes /></button>
          </div>
          {nav}
          {account}
        </aside>
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-slate-900 p-4 lg:flex">
        <div className="flex items-center gap-3 px-2 py-3"><Logo /><span className="font-semibold text-white">SmartHostel</span></div>
        {nav}
        {account}
      </aside>
    </>
  );
};

export default Sidebar;