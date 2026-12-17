import { useAuth } from '../../contexts/AuthContext';
import { FaUserCircle, FaEnvelope, FaIdBadge } from 'react-icons/fa';

const StaffProfile = () => {
  const { user } = useAuth();

  return (
  <div className="max-w-xl rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex items-center gap-4 border-b border-slate-200 p-5">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-blue-50 text-lg font-semibold text-blue-700">{user?.name?.charAt(0)}</span>
      <div>
        <p className="font-semibold text-slate-900">{user?.name}</p>
        <p className="capitalize text-slate-500">{user?.role}</p>
      </div>
    </div>
    <dl className="divide-y divide-slate-100">
      {[['Email', user?.email], ['System ID', user?._id]].map(([label, value]) => (
        <div key={label} className="flex flex-wrap justify-between gap-2 px-5 py-3">
          <dt className="text-slate-500">{label}</dt>
          <dd className="font-medium text-slate-900">{value}</dd>
        </div>
      ))}
    </dl>
  </div>
);
};

export default StaffProfile;