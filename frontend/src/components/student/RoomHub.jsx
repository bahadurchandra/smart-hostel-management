import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { FaPaperPlane, FaExclamationTriangle, FaComments, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import IssueDetails from '../common/IssueDetails';

const RoomHub = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'issues'
  
  // Chat State
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const chatEndRef = useRef(null);

  // Issue State
  const [issues, setIssues] = useState([]);
  const [newIssue, setNewIssue] = useState({ category: 'maintenance', description: '' });

  // --- FETCH DATA ---
  const fetchData = async () => {
    try {
      if (activeTab === 'chat') {
        const res = await axios.get('http://localhost:5000/api/issues/chat');
        setMessages(res.data);
      } else {
        const res = await axios.get('http://localhost:5000/api/issues');
        setIssues(res.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Poll for chat updates every 5 seconds (Simple "Real-time")
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000); 
    return () => clearInterval(interval);
  }, [activeTab]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- HANDLERS ---
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      await axios.post('http://localhost:5000/api/issues/chat', { message: newMessage });
      setNewMessage('');
      fetchData();
    } catch (e) { alert("Failed to send"); }
  };

  const reportIssue = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/issues', newIssue);
      alert("Issue Reported");
      setNewIssue({ category: 'maintenance', description: '' });
      fetchData();
    } catch (e) { alert("Failed to report"); }
  };

  if (!user?.room) return <div className="p-6 bg-red-100 text-red-700 rounded">You are not assigned a room yet.</div>;
  const addPhoto = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  const photo = canvas.toDataURL('image/jpeg', 0.6);
  setNewIssue(prev => ({ ...prev, photo }));
};


  return (
  <div className="flex h-[600px] flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex gap-6 border-b border-slate-200 px-5">
      {[['chat', `Room ${user.room} chat`], ['issues', 'Report issues']].map(([id, label]) => (
        <button key={id} onClick={() => setActiveTab(id)}
          className={`border-b-2 py-3 font-medium ${activeTab === id ? 'border-blue-600 text-slate-900' : 'border-transparent text-slate-500'}`}>{label}</button>
      ))}
    </div>

    {activeTab === 'chat' && (
      <>
        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-5">
          {messages.length === 0 && <p className="mt-10 text-center text-slate-500">Start the conversation with your roommates.</p>}
          {messages.map(msg => {
            const isMe = msg.senderId._id === user._id;
            return (
              <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] rounded-lg px-3 py-2 ${isMe ? 'bg-blue-600 text-white' : 'border border-slate-200 bg-white'}`}>
                  {!isMe && <p className="text-xs font-semibold text-blue-700">{msg.senderId.name}</p>}
                  <p>{msg.message}</p>
                  <p className="mt-1 text-right text-[10px] opacity-60">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>
        <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 p-3">
          <input className="flex-1" placeholder="Message your roommates" value={newMessage} onChange={e => setNewMessage(e.target.value)} />
          <button type="submit" aria-label="Send" className="rounded-md bg-blue-600 px-4 text-white"><FaPaperPlane /></button>
        </form>
      </>
    )}

    {activeTab === 'issues' && (
      <div className="flex-1 overflow-y-auto">
        <form onSubmit={reportIssue} className="flex flex-wrap gap-2 border-b border-slate-200 bg-slate-50 p-5">
          <select value={newIssue.category} onChange={e => setNewIssue({ ...newIssue, category: e.target.value })}>
            <option value="maintenance">Maintenance (fan, light)</option>
            <option value="cleanliness">Cleanliness</option>
            <option value="noise">Noise complaint</option>
            <option value="other">Other</option>
          </select>
          <input required className="min-w-0 flex-1" placeholder="Describe the issue" value={newIssue.description} onChange={e => setNewIssue({ ...newIssue, description: e.target.value })} />
          <select value={newIssue.priority || 'medium'} onChange={e => setNewIssue({ ...newIssue, priority: e.target.value })}>
  <option value="low">Low</option>
  <option value="medium">Medium</option>
  <option value="high">High</option>
</select>
<input key={issues.length} type="file" accept="image/*" onChange={addPhoto} />
          <button className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white">Report</button>
        </form>
        <div className="divide-y divide-slate-100">
          {issues.map(issue => (
            <div key={issue._id} className="px-5 py-4">
              <div className="flex justify-between">
                <span className="font-semibold capitalize">{issue.category}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${issue.status === 'resolved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{issue.status}</span>
              </div>
              <p className="mt-1 text-slate-600">{issue.description}</p>
              <IssueDetails issue={issue} />
              {issue.adminResponse && (
                <p className={`mt-3 rounded-md px-3 py-2 ${issue.isWarning ? 'bg-rose-50 text-rose-800' : 'bg-slate-50 text-slate-600'}`}>
                  <strong>{issue.isWarning ? 'Warning: ' : 'Admin: '}</strong>{issue.adminResponse}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);
};


export default RoomHub;