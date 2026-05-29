import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { FileText, TrendingUp, BarChart3, Download, Printer, Database, Wallet, ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';

const ReportsPage = () => {
  const [stockStatus, setStockStatus] = useState([]);
  const [dailyOut, setDailyOut] = useState([]);
  const [financialSummary, setFinancialSummary] = useState({ totalStockOutRevenue: 0, totalRemainingStockValue: 0, grandTotalInventoryValue: 0 });
  const [activeTab, setActiveTab] = useState('status');

  const fetchReports = async () => {
    try {
      const [sRes, dRes, fRes] = await Promise.all([
        api.get('/reports/stock-status'),
        api.get('/reports/daily-stockout'),
        api.get('/reports/financial-summary')
      ]);
      setStockStatus(sRes.data);
      setDailyOut(dRes.data);
      setFinancialSummary(fRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const totalValue = dailyOut.reduce((sum, item) => sum + (item.stockOutTotalPrice || 0), 0);

  return (
    <div className="max-w-[1400px] mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8 no-print">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest rounded">Analytical Engine</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase italic flex items-center gap-4">
            System <span className="text-orange-500">Reports</span>
            <FileText className="text-slate-200" size={32} />
          </h2>
        </div>
        <button onClick={() => window.print()} className="btn-primary no-print">
          <Printer size={18} /> Generate Hardcopy
        </button>
      </div>

      {/* Summary Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 no-print">
        <motion.div whileHover={{ y: -5 }} className="bg-slate-950 p-8 rounded-2xl text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <TrendingUp size={80} />
          </div>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Total Output Value</p>
          <p className="text-3xl font-black italic tracking-tight">{totalValue.toLocaleString()} <span className="text-xs not-italic text-slate-500">RWF</span></p>
          <div className="mt-6 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[9px] font-bold text-slate-400 tracking-widest uppercase">Live Calculation</span>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="bg-red-600 p-8 rounded-2xl text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <ArrowUpRight size={80} />
          </div>
          <p className="text-[10px] font-black text-red-200 uppercase tracking-[0.2em] mb-4">Revenue from Stock-Out</p>
          <p className="text-3xl font-black italic tracking-tight">{financialSummary.totalStockOutRevenue.toLocaleString()} <span className="text-xs not-italic text-red-200">RWF</span></p>
          <div className="mt-6 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
            <span className="text-[9px] font-bold text-red-200 tracking-widest uppercase">All-Time Revenue</span>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="bg-orange-500 p-8 rounded-2xl text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Wallet size={80} />
          </div>
          <p className="text-[10px] font-black text-orange-100 uppercase tracking-[0.2em] mb-4">Remaining Stock Value</p>
          <p className="text-3xl font-black italic tracking-tight">{financialSummary.totalRemainingStockValue.toLocaleString()} <span className="text-xs not-italic text-orange-100">RWF</span></p>
          <div className="mt-6 flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
            <span className="text-[9px] font-bold text-orange-100 tracking-widest uppercase">Current Asset Value</span>
          </div>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="bg-white p-8 rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Database Inventory</p>
            <p className="text-3xl font-black text-slate-900 tracking-tight italic">{stockStatus.length} <span className="text-xs not-italic text-slate-400 uppercase">Categories</span></p>
          </div>
          <div className="mt-6">
            <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-orange-500 w-[70%]" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
        {/* Custom Tabs */}
        <div className="flex bg-slate-50 border-b border-slate-100 no-print">
          <button
            onClick={() => setActiveTab('status')}
            className={`flex-1 px-8 py-6 text-[10px] font-black uppercase tracking-[0.3em] transition-all relative overflow-hidden ${activeTab === 'status' ? 'text-slate-900 bg-white' : 'text-slate-400 hover:text-slate-600'}`}
          >
            01 // Stock-Status Matrix
            {activeTab === 'status' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500" />}
          </button>
          <button
            onClick={() => setActiveTab('stockout')}
            className={`flex-1 px-8 py-6 text-[10px] font-black uppercase tracking-[0.3em] transition-all relative overflow-hidden ${activeTab === 'stockout' ? 'text-slate-900 bg-white' : 'text-slate-400 hover:text-slate-600'}`}
          >
            02 // Resource-Release Logs
            {activeTab === 'stockout' && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500" />}
          </button>
        </div>

        <div className="p-12">
          <div className="flex items-center justify-between mb-4 pb-4 border-b border-dashed border-slate-200">
            <div className="flex items-center gap-3">
              <Database size={16} className="text-slate-400" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">SMARTPARK INTERNAL RECORD-SET</p>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date().toLocaleTimeString()} // RUBAVU BRANCH</p>
          </div>

          {activeTab === 'status' ? (
            <div className="space-y-6">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                    <th className="px-6 py-4">Serial / Designation</th>
                    <th className="px-6 py-4 text-center">Total In</th>
                    <th className="px-6 py-4 text-center">Net Release</th>
                    <th className="px-6 py-4 text-center">Available</th>
                    <th className="px-6 py-4 text-right">Remaining Value</th>
                    <th className="px-6 py-4 text-right">Taken Out Value</th>
                    <th className="px-6 py-4 text-right">Grand Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockStatus.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="p-20 text-center text-slate-300 text-xs font-black uppercase tracking-widest italic">No records detected</td>
                    </tr>
                  ) : (
                    stockStatus.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-slate-900 uppercase italic group-hover:text-orange-500 transition-colors">{item.spareName}</span>
                            <span className="text-[9px] font-bold text-slate-400 tracking-wider">{item.category} — RWF {item.unitPrice?.toLocaleString()}/unit</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-center text-sm font-mono font-bold text-slate-600">{item.storedQuantity}</td>
                        <td className="px-6 py-6 text-center text-sm font-mono font-bold text-red-500">-{item.stockOutQuantity}</td>
                        <td className="px-6 py-6 text-center">
                          <span className="text-lg font-black text-slate-950 tracking-tighter">{item.remainingQuantity} <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Vol.</span></span>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <span className="text-sm font-black text-green-600 tracking-tight">{item.remainingValue?.toLocaleString()} <span className="text-[9px] text-slate-400">RWF</span></span>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <span className="text-sm font-black text-red-500 tracking-tight">{item.stockOutValue?.toLocaleString()} <span className="text-[9px] text-slate-400">RWF</span></span>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <span className="text-sm font-black text-slate-900 tracking-tight">{item.grandTotalValue?.toLocaleString()} <span className="text-[9px] text-slate-400">RWF</span></span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 border-t-2 border-slate-200">
                    <td className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest" colSpan="4">Total Aggregates</td>
                    <td className="px-6 py-4 text-right text-sm font-black text-green-700">{stockStatus.reduce((s, i) => s + (i.remainingValue || 0), 0).toLocaleString()} RWF</td>
                    <td className="px-6 py-4 text-right text-sm font-black text-red-700">{stockStatus.reduce((s, i) => s + (i.stockOutValue || 0), 0).toLocaleString()} RWF</td>
                    <td className="px-6 py-4 text-right text-sm font-black text-slate-900">{stockStatus.reduce((s, i) => s + (i.grandTotalValue || 0), 0).toLocaleString()} RWF</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="space-y-6">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Resource Target</th>
                    <th className="px-6 py-4 text-center">Batch Size</th>
                    <th className="px-6 py-4">Unit Rate</th>
                    <th className="px-6 py-4">Operator</th>
                    <th className="px-6 py-4 text-right">Gross Total (RWF)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dailyOut.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-20 text-center text-slate-300 text-xs font-black uppercase tracking-widest italic">No release logs detected</td>
                    </tr>
                  ) : (
                    dailyOut.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-6">
                          <span className="text-[11px] font-mono font-bold text-slate-500">
                            {item.stockOutDate ? new Date(item.stockOutDate).toLocaleDateString() : '—'}
                          </span>
                        </td>
                        <td className="px-6 py-6">
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-slate-900 uppercase italic group-hover:text-red-600 transition-colors">{item.sparePartsId?.name}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{item.sparePartsId?.category}</span>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-center text-sm font-mono font-bold">{item.stockOutQuantity}</td>
                        <td className="px-6 py-6 text-xs font-bold text-slate-500 tracking-wider">{item.stockOutUnitPrice?.toLocaleString()}</td>
                        <td className="px-6 py-6">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-black uppercase rounded">
                            {item.userId?.username || 'System'}
                          </span>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <span className="text-sm font-black text-slate-950 tracking-tight">{item.stockOutTotalPrice?.toLocaleString()} RWF</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-slate-50 border-t-2 border-slate-200">
                    <td className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest" colSpan="5">Total Release Value</td>
                    <td className="px-6 py-4 text-right text-sm font-black text-slate-900">{totalValue.toLocaleString()} RWF</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          <div className="mt-12 p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 flex items-center justify-between no-print">
            <div className="flex items-center gap-4">
              <BarChart3 className="text-slate-400" size={24} />
              <div>
                <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">End of Operation Audit</p>
                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-1 italic">Authorized by SIMS Matrix Engine // v2.0.25</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg">
              <Download size={14} className="text-slate-400" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">CSV Export</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;

