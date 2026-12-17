import { useState, useEffect } from 'react';
import axios from 'axios';
import { FaHistory, FaBoxOpen } from 'react-icons/fa';

const GroceryManagement = () => {
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', category: 'other', quantity: 0, unit: 'kg', minLevel: 5 });
  const [showAddForm, setShowAddForm] = useState(false);
  const [showHistory, setShowHistory] = useState(false); // Toggle History View

  // Load Inventory
  const fetchInventory = async () => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/grocery');
      setItems(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => { fetchInventory(); }, []);

  // Actions
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/grocery', newItem);
      alert('Item Added');
      fetchInventory();
      setShowAddForm(false);
    } catch (error) {
      alert('Error adding item');
    }
  };

  const handleUpdate = async (id, amount, action) => {
    const qty = prompt(`Enter quantity to ${action} (in units):`);
    if (!qty) return;

    try {
      await axios.patch(`http://localhost:5000/api/grocery/${id}`, {
        amount: Number(qty),
        action
      });
      fetchInventory();
    } catch (error) {
      alert('Update failed');
    }
  };

  return (
  <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow">
    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
      <h2 className="text-sm font-semibold">{showHistory ? 'Audit log' : 'Pantry stock'}</h2>
      <div className="flex gap-2">
        <button onClick={() => setShowHistory(!showHistory)} className="rounded-md border border-slate-300 px-3 py-2 font-medium">{showHistory ? 'Back to stock' : 'Audit log'}</button>
        <button onClick={() => setShowAddForm(!showAddForm)} className="rounded-md bg-blue-600 px-3 py-2 font-medium text-white">{showAddForm ? 'Cancel' : 'Add item'}</button>
      </div>
    </div>
    {showAddForm && (
      <form onSubmit={handleAdd} className="grid gap-3 border-b border-slate-200 bg-slate-50 p-5 md:grid-cols-5">
        <input placeholder="Item name" required onChange={e => setNewItem({ ...newItem, name: e.target.value })} />
        <select onChange={e => setNewItem({ ...newItem, category: e.target.value })}>
          {['grain', 'vegetable', 'dairy', 'spice', 'other'].map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input type="number" placeholder="Quantity" required onChange={e => setNewItem({ ...newItem, quantity: e.target.value })} />
        <input placeholder="Unit (kg, L)" required onChange={e => setNewItem({ ...newItem, unit: e.target.value })} />
        <button type="submit" className="rounded-md bg-slate-900 font-medium text-white">Save</button>
      </form>
    )}
    {!showHistory ? (
      <div className="overflow-x-auto">
        <table>
          <thead className="bg-slate-50"><tr><th>Item</th><th>Category</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map(item => (
              <tr key={item._id} className="hover:bg-slate-50">
                <td className="font-medium text-slate-900">{item.name}</td>
                <td className="capitalize">{item.category}</td>
                <td>{item.quantity} {item.unit}</td>
                <td><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.quantity <= item.minLevel ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>{item.quantity <= item.minLevel ? 'Low' : 'In stock'}</span></td>
                <td>
                  <div className="flex gap-2">
                    {[['consumed', 'Use'], ['restocked', 'Restock']].map(([action, label]) => (
                      <button key={action} onClick={() => handleUpdate(item._id, 0, action)} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium">{label}</button>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <div className="divide-y divide-slate-100">
        {items.flatMap(item => item.usageHistory.map(log => ({ ...log, itemName: item.name, itemUnit: item.unit })))
          .sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 50)
          .map((log, i) => (
            <div key={i} className="flex justify-between gap-3 px-5 py-3">
              <p><strong>{log.itemName}</strong> {log.changeAmount > 0 ? '+' : ''}{log.changeAmount} {log.itemUnit} <span className="text-slate-500">({log.action.replace('_', ' ')})</span></p>
              <span className="text-xs text-slate-400">{new Date(log.date).toLocaleString()}</span>
            </div>
          ))}
        {items.length === 0 && <p className="p-5 text-slate-500">No history available.</p>}
      </div>
    )}
  </div>
);
};

export default GroceryManagement;