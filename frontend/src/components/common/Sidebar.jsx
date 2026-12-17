import { useLocation, useNavigate } from 'react-router-dom';
import { FaThLarge, FaUsers, FaIdBadge, FaSuitcase, FaChartBar, FaMapMarkerAlt, FaBullhorn, FaTools, FaCarrot, FaSignOutAlt,FaUtensils, FaBed, FaUser,FaCommentDots, FaHistory,FaFileInvoice, FaFileInvoiceDollar,FaBookOpen } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';

const links = {
  student: [['/student', 'Dashboard']],
  staff: [['/staff', 'Kitchen'], ['/staff/inventory', 'Inventory']],
  admin: [['/admin', 'Dashboard']],
};

const icons = {
  users: FaUsers, visitors: FaIdBadge, leaves: FaSuitcase, analytics: FaChartBar,
  map: FaMapMarkerAlt, communication: FaBullhorn, issues: FaTools, '/staff/inventory': FaCarrot,
  meals: FaUtensils, room: FaBed, notices: FaBullhorn, profile: FaUser,feedback: FaCommentDots, history: FaHistory, inventory: FaCarrot,rooms: FaBed,bills: FaFileInvoiceDollar,dishes: FaBookOpen,
};

const Sidebar = ({ items, active, onSelect }) => {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const list = items || links[user?.role] || [];
  const current = items ? active : pathname;

  return (
    <aside className="sticky top-0 z-40 flex items-center gap-3 bg-slate-900 p-3 lg:fixed lg:inset-y-0 lg:left-0 lg:w-60 lg:flex-col lg:items-stretch">
      <div className="flex items-center gap-3 lg:px-2 lg:py-3">
        <span className="grid h-8 w-8 place-items-center rounded-md bg-blue-600 text-xs font-bold text-white">SH</span>
        <span className="hidden font-semibold text-white sm:block">SmartHostel</span>
      </div>
      <nav className="flex min-w-0 flex-1 gap-1 overflow-x-auto lg:mt-3 lg:flex-col">
        {list.map(([key, label]) => {
          const Icon = icons[key] || FaThLarge;
          return (
            <button key={key} onClick={() => (items ? onSelect(key) : navigate(key))}
              className={`flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2.5 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${current === key ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
              <Icon /> {label}
            </button>
          );
        })}
      </nav>
      <div className="lg:border-t lg:border-slate-800 lg:pt-3">
        <div className="hidden px-3 pb-2 lg:block">
          <p className="truncate font-medium text-white">{user?.name}</p>
          <p className="text-xs capitalize text-slate-400">{user?.role}</p>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2 text-slate-400 hover:bg-slate-800 hover:text-white">
          <FaSignOutAlt /> Log out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;