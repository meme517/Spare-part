import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { PackageMinus, Trash2, Edit3, Save, X, Terminal, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const StockOutPage = () => {
  const [parts, setParts] = useState([]);
  const [stockOuts, setStockOuts] = useState([]);
  const [formData, setFormData] = useState({ sparePartsId: '', stockOutQuantity: '', stockOutUnitPrice: '', stockOutDate: new Date().toISOString().split('T')[0] });
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [pRes, sRes] = await Promise.all([
        api.get('/spare-parts'),
        api.get('/stock-out')
      ]);
      setParts(pRes.data);
      setStockOuts(sRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = Number(formData.stockOutQuantity);
    if (qty <= 0) {
      alert('Release quantity must be greater than zero.');
      return;
    }
    // Check available stock
    const selectedPart = parts.find(p => p._id === formData.sparePartsId);
    if (selectedPart && qty > selectedPart.quantity) {
      alert(`Insufficient stock. Only ${selectedPart.quantity} unit(s) available for "${selectedPart.name}".`);
      return;
    }
    try {
      await api.post('/stock-out', formData);
      setFormData({ sparePartsId: '', stockOutQuantity: '', stockOutUnitPrice: '', stockOutDate: new Date().toISOString().split('T')[0] });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Error recording stock out');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('IRREVERSIBLE ACTION: Restore part quantity and delete release record?')) {
      await api.delete(`/stock-out/${id}`);
      fetchData();
    }
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setEditFormData({ 
      stockOutQuantity: item.stockOutQuantity, 
      stockOutUnitPrice: item.stockOutUnitPrice 
    });
  };

  const handleUpdate = async (id) => {
    await api.put(`/stock-out/${id}`, editFormData);
    setEditingId(null);
    fetchData();
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-black uppercase tracking-widest rounded">Inventory Release</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight flex items-baseline gap-3 uppercase italic">
            Stock <span className="text-red-600">Out</span>
            <span className="text-sm font-bold text-slate-400 not-italic tracking-normal">({stockOuts.length} logs)</span>
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-10">
        {/* Record Form */}
        <div className="xl:col-span-1">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
            <div className="bg-red-600 p-6 flex items-center justify-between">
              <h3 className="text-white font-black uppercase tracking-widest text-xs">Issue Release</h3>
              <PackageMinus size={16} className="text-white" />
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SKU Selection</label>
                <select
                  className="input-field"
                  value={formData.sparePartsId}
                  onChange={(e) => setFormData({ ...formData, sparePartsId: e.target.value })}
                  required
                >
                  <option value="">Select SKU...</option>
                  {parts.map(p => <option key={p._id} value={p._id}>{p.name} ({p.quantity} left)</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Release Qty</label>
                <input
                  type="number"
                  placeholder="0"
                  min="1"
                  className="input-field font-mono"
                  value={formData.stockOutQuantity}
                  onChange={(e) => setFormData({ ...formData, stockOutQuantity: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Relief Rate (RWF)</label>
                <input
                  type="number"
                  placeholder="Price"
                  className="input-field font-mono"
                  value={formData.stockOutUnitPrice}
                  onChange={(e) => setFormData({ ...formData, stockOutUnitPrice: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="w-full py-4 bg-red-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-600/20">
                Authorize Release
              </button>
            </form>
          </div>
        </div>

        {/* List Table */}
        <div className="xl:col-span-3">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
            <div className="bg-slate-950 p-6 flex items-center justify-between">
               <div className="flex items-center gap-2">
                 <Terminal size={14} className="text-slate-500" />
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Transaction Registry</span>
               </div>
               <Filter size={14} className="text-slate-500" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Timestamp</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Designation</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Qty</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Rate (RWF)</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Operator</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stockOuts.map(item => (
                    <tr key={item._id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-5">
                        <span className="text-[11px] font-mono font-bold text-slate-500">
                          {new Date(item.stockOutDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="text-sm font-black text-slate-900 group-hover:text-red-600 transition-colors uppercase italic">{item.sparePartsId?.name}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.sparePartsId?.category}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        {editingId === item._id ? (
                          <input 
                            type="number" 
                            className="w-16 p-2 bg-slate-100 rounded text-xs font-bold border-none outline-none focus:ring-1 focus:ring-red-500"
                            value={editFormData.stockOutQuantity}
                            onChange={(e) => setEditFormData({ ...editFormData, stockOutQuantity: e.target.value })}
                          />
                        ) : (
                          <span className="text-sm font-mono font-black text-slate-700">-{item.stockOutQuantity}</span>
                        )}
                      </td>
                      <td className="px-6 py-5">
                        {editingId === item._id ? (
                          <input 
                            type="number" 
                            className="w-24 p-2 bg-slate-100 rounded text-xs font-bold border-none outline-none focus:ring-1 focus:ring-red-500"
                            value={editFormData.stockOutUnitPrice}
                            onChange={(e) => setEditFormData({ ...editFormData, stockOutUnitPrice: e.target.value })}
                          />
                        ) : (
                          <span className="text-sm font-black text-slate-900 tracking-tight">{item.stockOutUnitPrice?.toLocaleString()}</span>
                        )}
                      </td>
                      <td className="px-6 py-5">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-400 text-[10px] font-black uppercase rounded underline decoration-slate-300">
                          {item.userId?.username || 'System'}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          {editingId === item._id ? (
                            <>
                              <button onClick={() => handleUpdate(item._id)} className="p-2 text-green-600 hover:bg-green-50 rounded-lg"><Save size={16} /></button>
                              <button onClick={() => setEditingId(null)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg"><X size={16} /></button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => startEdit(item)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit3 size={16} /></button>
                              <button onClick={() => handleDelete(item._id)} className="p-2 text-red-400 hover:bg-red-50 rounded-lg"><Trash2 size={16} /></button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {stockOuts.length === 0 && (
                 <div className="p-20 text-center text-slate-300 text-xs font-black uppercase tracking-[0.3em]">Registry Empty</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockOutPage;
