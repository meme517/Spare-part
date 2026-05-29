import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Plus, Package, Search, ChevronRight, Info } from 'lucide-react';
import { motion } from 'motion/react';

const SparePartPage = () => {
  const [parts, setParts] = useState([]);
  const [formData, setFormData] = useState({ name: '', category: '', unitprice: '' });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchParts = async () => {
    try {
      const { data } = await api.get('/spare-parts');
      setParts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Only allow letters, digits, and spaces in Part Designation
    if (!/^[a-zA-Z0-9 ]+$/.test(formData.name)) {
      alert('Part Designation can only contain letters and digits.');
      return;
    }
    try {
      await api.post('/spare-parts', formData);
      setFormData({ name: '', category: '', unitprice: '' });
      fetchParts();
    } catch (err) {
      alert(err.response?.data?.error || 'Error creating spare part');
    }
  };

  const filteredParts = parts.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest rounded">Inventory Master</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight flex items-baseline gap-3 uppercase italic">
            Spare <span className="text-orange-500">Parts</span>
            <span className="text-sm font-bold text-slate-400 not-italic tracking-normal">({parts.length} entries)</span>
          </h2>
        </div>

        <div className="relative w-full md:w-80 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-orange-500" size={18} />
          <input 
            type="text" 
            placeholder="Search core database..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all text-sm font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Form Column */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden sticky top-8">
            <div className="bg-slate-950 p-6 flex items-center justify-between">
              <h3 className="text-white font-black uppercase tracking-widest text-xs">New Registry</h3>
              <Package size={16} className="text-orange-500" />
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Part Designation</label>
                <input
                  type="text"
                  placeholder="e.g., V8 Engine Gasket"
                  className="input-field"
                  value={formData.name}
                  onChange={(e) => {
                    const val = e.target.value;
                    // Only allow letters, digits, and spaces
                    if (/^[a-zA-Z0-9 ]*$/.test(val)) {
                      setFormData({ ...formData, name: val });
                    }
                  }}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Classification</label>
                <select
                  className="input-field appearance-none"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Engine">Engine</option>
                  <option value="Braking">Braking</option>
                  <option value="Suspension">Suspension</option>
                  <option value="Interior">Interior</option>
                  <option value="Electrical">Electrical</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Unit Price (RWF)</label>
                <input
                  type="number"
                  placeholder="RWF"
                  className="input-field font-mono"
                  value={formData.unitprice}
                  onChange={(e) => setFormData({ ...formData, unitprice: Number(e.target.value) })}
                  required
                />
              </div>

              <button type="submit" className="btn-primary w-full mt-4 py-4 uppercase tracking-[0.15em] text-xs font-black">
                Execute Registration <ChevronRight size={16} />
              </button>
            </form>
            
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-start gap-3">
              <Info size={16} className="text-blue-500 mt-0.5" />
              <p className="text-[10px] text-slate-500 leading-relaxed font-medium">System calculates total value automatically based on current quantity and provided unit price. Initial quantity is always 0 — use Stock In to add inventory.</p>
            </div>
          </div>
        </div>

        {/* Table Column */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Value (RWF)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    <tr><td colSpan="4" className="p-20 text-center text-slate-400 text-xs font-bold uppercase tracking-widest animate-pulse italic">Scanning Database...</td></tr>
                  ) : filteredParts.length === 0 ? (
                    <tr><td colSpan="4" className="p-20 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">No matching records found</td></tr>
                  ) : (
                    filteredParts.map((part) => (
                      <tr key={part._id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-slate-900 group-hover:text-orange-600 transition-colors uppercase italic">{part.name}</span>
                            <span className="text-[10px] font-mono text-slate-400 mt-0.5">ID: {part._id.slice(-8).toUpperCase()}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <span className="px-2.5 py-1 bg-slate-900 text-white text-[9px] font-black uppercase tracking-wider rounded">
                            {part.category}
                          </span>
                        </td>
                        <td className="px-6 py-6">
                          <div className="flex items-center gap-2">
                             <span className={`w-2 h-2 rounded-full ${part.quantity > 10 ? 'bg-green-500' : 'bg-red-500'}`} />
                             <span className="text-xs font-mono font-bold text-slate-700">{part.quantity} UNIT(S)</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-slate-900 tracking-tight">{part.totalprice?.toLocaleString()}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">at {part.unitprice?.toLocaleString()} ea</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="p-6 border-t border-slate-50 flex items-center justify-between text-[10px] font-bold text-slate-400 tracking-widest">
              <span>SYSTEM STATE: STABLE</span>
              <span>AUTO-CALCULATED BY SIMS ENGINE</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SparePartPage;

