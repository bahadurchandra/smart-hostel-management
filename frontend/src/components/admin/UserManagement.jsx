import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaEdit, FaBan, FaHistory, FaCheck, FaTimes } from 'react-icons/fa';
import useTable from '../common/useTable';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null); // For Detail Modal
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/users');
      setUsers(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching users", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const [rows, controls] = useTable(users, ['name', 'email', 'room', 'role']);

  // Handle Approve
  const handleApprove = async (id) => {
    try {
      await axios.patch(`http://localhost:5000/api/users/${id}/approve`);
      setUsers(users.map(user => user._id === id ? { ...user, approved: true } : user));
    } catch (error) {
      alert("Failed to approve user");
    }
  };

  // Handle Revoke Access
  const handleRevoke = async (id) => {
    if(!confirm("Are you sure you want to revoke this user's access? They won't be able to login.")) return;
    try {
        await axios.patch(`http://localhost:5000/api/admin/users/${id}/revoke`);
        alert("Access Revoked!");
        // Update local state
        setUsers(users.map(user => user._id === id ? { ...user, approved: false } : user));
        if(selectedUser && selectedUser._id === id) {
            setSelectedUser({...selectedUser, approved: false});
        }
    } catch (error) {
        alert("Failed to revoke access: " + (error.response?.data?.message || "Server Error"));
    }
  };

  // Open Modal
  const openDetails = (user) => {
    setSelectedUser(user);
    setFormData({ ...user });
    setEditMode(false);
  };

  // Handle Edit Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
        const res = await axios.put(`http://localhost:5000/api/admin/users/${selectedUser._id}`, {
            name: formData.name,
            room: formData.room,
            phone: formData.phone
        });
        
        alert("User details updated!");
        setEditMode(false);
        // Refresh full list to show updates
        fetchUsers(); 
        // Update modal view
        setSelectedUser(res.data.user);
    } catch (error) {
        alert("Update failed: " + (error.response?.data?.message || "Server Error"));
    }
  };

  if (loading) return <div>Loading users...</div>;

  return (
    <div>
  <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
      <h2 className="text-sm font-semibold">All accounts</h2>
      <span className="text-slate-500">{users.length} users</span>
    </div>
    {controls}
    <div className="overflow-x-auto">
      <table>
        <thead className="bg-slate-50">
          <tr><th>User</th><th>Role</th><th>Room</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {rows.map((user) => (
            <tr key={user._id} className="hover:bg-slate-50">
              <td>
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 font-semibold text-blue-700">{user.name?.charAt(0)}</span>
                  <div>
                    <p className="font-medium text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                </div>
              </td>
              <td className="capitalize">{user.role}</td>
              <td>{user.room || 'N/A'}</td>
              <td>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.approved ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {user.approved ? 'Active' : 'Revoked / Pending'}
                </span>
              </td>
              <td>
                <div className="flex gap-2">
                  {!user.approved && user.role === 'student' && (
                    <button onClick={() => handleApprove(user._id)} className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white">Approve</button>
                  )}
                  <button onClick={() => openDetails(user)} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100">Manage</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>

      {/* Detail Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-ink/60 backdrop-blur-sm p-4 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-white p-6 rounded-lg w-[500px] shadow-lg relative">
                <button 
                    onClick={() => setSelectedUser(null)} 
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                    <FaTimes />
                </button>

                <h3 className="text-xl font-semibold mb-6 border-b pb-2">Student Details</h3>

                {!editMode ? (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div><label className="text-xs text-gray-500 font-semibold uppercase">Name</label><p>{selectedUser.name}</p></div>
                            <div><label className="text-xs text-gray-500 font-semibold uppercase">Role</label><p className="capitalize">{selectedUser.role}</p></div>
                            <div><label className="text-xs text-gray-500 font-semibold uppercase">Email</label><p>{selectedUser.email}</p></div>
                            <div><label className="text-xs text-gray-500 font-semibold uppercase">Phone</label><p>{selectedUser.phone || 'N/A'}</p></div>
                            <div><label className="text-xs text-gray-500 font-semibold uppercase">Room</label><p>{selectedUser.room || 'N/A'}</p></div>
                            <div><label className="text-xs text-gray-500 font-semibold uppercase">Status</label>
                                <p className={selectedUser.approved ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                                    {selectedUser.approved ? "Active" : "Revoked"}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6 pt-4 border-t">
                            <button 
                                onClick={() => setEditMode(true)}
                                className="flex-1 bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
                            >
                                Edit Details
                            </button>
                            {selectedUser.approved ? (
                                <button 
                                    onClick={() => handleRevoke(selectedUser._id)}
                                    className="flex-1 bg-red-100 text-red-600 py-2 rounded font-semibold hover:bg-red-200 border border-red-200"
                                >
                                    Revoke Access
                                </button>
                            ) : (
                                <button 
                                    onClick={() => handleApprove(selectedUser._id)} // Reuse existing approve logic
                                    className="flex-1 bg-green-100 text-green-600 py-2 rounded font-semibold hover:bg-green-200 border border-green-200"
                                >
                                    Restore Access
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-semibold">Name</label>
                                <input className="w-full border p-2 rounded" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                            </div>
                            <div>
                                <label className="text-xs font-semibold">Email</label>
                                <input className="w-full border p-2 rounded bg-gray-100 text-gray-500" value={formData.email} disabled />
                            </div>
                            <div>
                                <label className="text-xs font-semibold">Room</label>
                                <input className="w-full border p-2 rounded" value={formData.room} onChange={e => setFormData({...formData, room: e.target.value})} />
                            </div>
                            <div>
                                <label className="text-xs font-semibold">Phone</label>
                                <input className="w-full border p-2 rounded" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} />
                            </div>
                        </div>
                        <div className="flex gap-2 mt-4">
                            <button type="button" onClick={() => setEditMode(false)} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button>
                            <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded">Save Changes</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;