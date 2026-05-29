import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { PackagePlus, History, Target, ArrowRightCircle, CheckCircle2, Trash2, Edit3, Save, X, Terminal, Filter, TrendingUp, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const StockInPage = () => {
  const [parts, setParts] = useState([]);
  const [stockIns, setStockIns] = useState([]);
  const [formData, setFormData] = useState({ sparePartsId: '', stockInQuantity: '', stockInDate: new Date().toISOString().split('T')[0] });
  const [status, setStatus] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [pRes, sRes] = await Promise.all([
        api.get('/spare-parts'),
        api.get('/stock-in')
      ]);
      setParts(pRes.data);
      setStockIns(sRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(formData.stockInQuantity) <= 0) {
      alert('Stock-in quantity must be greater than zero.');
      return;
    }
    setStatus('updating');
    try {
      await api.post('/stock-in', formData);
      setFormData({ sparePartsId: '', stockInQuantity: '', stockInDate: new Date().toISOString().split('T')[0] });
      setStatus('success');
      setTimeout(() => setStatus(null), 3000);
      fetchData();
    } catch (err) {
      alert('Error recording stock in');
      setStatus(null);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('IRREVERSIBLE ACTION: Remove stock-in record and deduct quantity from inventory?')) {
      await api.delete(`/stock-in/${id}`);
      fetchData();
    }
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setEditFormData({
      stockInQuantity: item.stockInQuantity,
      stockInDate: item.stockInDate ? item.stockInDate.split('T')[0] : new Date().toISOString().split('T')[0]
    });
  };

  const handleUpdate = async (id) => {
    try {
      await api.put(`/stock-in/${id}`, editFormData);
      setEditingId(null);
      fetchData();
    } catch (err) {
      alert('Error updating stock in');
    }
  };

  // Calculate totals
  const totalStockInValue = stockIns.reduce((sum, si) => {
    const part = si.sparePartsId;
    const unitPrice = part?.unitprice || 0;
    return sum + (si.stockInQuantity * unitPrice);
  }, 0);

  const totalInventoryValue = parts.reduce((sum, p) => sum + (p.quantity * p.unitprice), 0);

  return (
    <div className="max-w-[1400px] mx-auto space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-blue-100 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded">Inventory Intake</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight flex items-baseline gap-3 uppercase italic">
            Stock <span className="text-orange-500">In</span>
            <span className="text-sm font-bold text-slate-400 not-italic tracking-normal">({stockIns.length} logs)</span>
          </h2>
        </div>
        <PackagePlus size={40} className="text-slate-200" />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-8 rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 flex items-center justify-between"
        >
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">Total Stock-In Value</p>
            <p className="text-3xl font-black text-slate-900 tracking-tight">{totalStockInValue.toLocaleString()} <span className="text-sm text-slate-400">RWF</span></p>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Cumulative value of all inward transactions</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-2xl">
            <TrendingUp size={32} className="text-orange-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-slate-900 p-8 rounded-2xl shadow-xl text-white flex items-center justify-between"
        >
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">Total Amount In Stock</p>
            <p className="text-3xl font-black tracking-tight">{totalInventoryValue.toLocaleString()} <span className="text-sm text-slate-400">RWF</span></p>
            <p className="text-[10px] text-slate-400 font-medium mt-1">Current net inventory valuation</p>
          </div>
          <div className="p-4 bg-white/10 rounded-2xl">
            <Database size={32} className="text-orange-500" />
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-10">
        {/* Record Form */}
        <div className="xl:col-span-1">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden sticky top-8">
            <div className="bg-blue-600 p-6 flex items-center justify-between">
              <h3 className="text-white font-black uppercase tracking-widest text-xs">New Intake</h3>
              <PackagePlus size={16} className="text-white" />
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Target Hardware</label>
                <select
                  className="input-field"
                  value={formData.sparePartsId}
                  onChange={(e) => setFormData({ ...formData, sparePartsId: e.target.value })}
                  required
                >
                  <option value="">Manual Selection...</option>
                  {parts.map(p => (
                    <option key={p._id} value={p._id}>{p.name} — Current: {p.quantity} Units</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quantity To Stock</label>
                <input
                  type="number"
                  placeholder="0"
                  min="1"
                  className="input-field font-mono"
                  value={formData.stockInQuantity}
                  onChange={(e) => setFormData({ ...formData, stockInQuantity: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operation Date</label>
                <input
                  type="date"
                  className="input-field font-mono bg-slate-50 cursor-not-allowed"
                  value={new Date().toISOString().split('T')[0]}
                  readOnly
                />
              </div>

              <button
                type="submit"
                disabled={status === 'updating'}
                className="w-full py-4 bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
              >
                {status === 'updating' ? 'Processing...' : (
                   <>Commit Inward Transaction <ArrowRightCircle size={16} /></>
                )}
              </button>
            </form>

            <AnimatePresence>
              {status === 'success' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-8 pb-6"
                >
                  <div className="p-4 bg-green-500 text-white rounded-2xl flex items-center gap-3 shadow-lg shadow-green-500/30">
                    <CheckCircle2 size={20} />
                    <span className="font-bold text-xs uppercase tracking-widest">Transaction Verified</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* List Table */}
        <div className="xl:col-span-3">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
            <div className="bg-slate-950 p-6 flex items-center justify-between">
               <div className="flex items-center gap-2">
                 <Terminal size={14} className="text-slate-500" />
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Intake Registry</span>
               </div>
               <Filter size={14} className="text-slate-500" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Designation</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Class</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Qty</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Unit Price</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Total</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <tr><td colSpan="7" className="p-20 text-center text-slate-400 text-xs font-bold uppercase tracking-widest animate-pulse italic">Loading Registry...</td></tr>
                  ) : stockIns.length === 0 ? (
                    <tr><td colSpan="7" className="p-20 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">Registry Empty</td></tr>
                  ) : (
                    stockIns.map(item => (
                      <tr key={item._id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-5">
                          {editingId === item._id ? (
                            <input
                              type="date"
                              className="w-32 p-2 bg-slate-100 rounded text-xs font-bold border-none outline-none cursor-not-allowed"
                              value={new Date().toISOString().split('T')[0]}
                              readOnly
                            />
                          ) : (
                            <span className="text-[11px] font-mono font-bold text-slate-500">
                              {item.stockInDate ? new Date(item.stockInDate).toLocaleDateString() : '—'}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase italic">{item.sparePartsId?.name}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.sparePartsId?.category}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <span className="px-2 py-0.5 bg-slate-900 text-white text-[9px] font-black uppercase tracking-wider rounded">
                            {item.sparePartsId?.category}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          {editingId === item._id ? (
                            <input
                              type="number"
                              className="w-16 p-2 bg-slate-100 rounded text-xs font-bold border-none outline-none focus:ring-1 focus:ring-blue-500"
                              value={editFormData.stockInQuantity}
                              onChange={(e) => setEditFormData({ ...editFormData, stockInQuantity: e.target.value })}
                            />
                          ) : (
                            <span className="text-sm font-mono font-black text-slate-700">+{item.stockInQuantity}</span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-sm font-black text-slate-900 tracking-tight">{item.sparePartsId?.unitprice?.toLocaleString()}</span>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-sm font-black text-blue-600 tracking-tight">
                            {(item.stockInQuantity * (item.sparePartsId?.unitprice || 0)).toLocaleString()}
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
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockInPage;

