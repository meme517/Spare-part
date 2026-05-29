import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Package, PackageMinus, PackagePlus, FileBarChart, Menu, X, Car } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const Layout = () => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-950 text-white gap-4">
      <motion.div 
        animate={{ rotate: 360 }} 
        transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
      >
        <Car size={40} className="text-orange-500" />
      </motion.div>
      <p className="text-xs font-black uppercase tracking-[0.3em]">Initializing SIMS...</p>
    </div>
  );

  if (!user) return null;

  const menuItems = [
    { name: 'Spare Parts', path: '/spare-parts', icon: <Package size={18} /> },
    { name: 'Stock In', path: '/stock-in', icon: <PackagePlus size={18} /> },
    { name: 'Stock Out', path: '/stock-out', icon: <PackageMinus size={18} /> },
    { name: 'Reports', path: '/reports', icon: <FileBarChart size={18} /> },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Desktop Sidebar */}
      <aside className="w-72 bg-slate-950 text-white flex flex-col hidden lg:flex border-r border-slate-800">
        <div className="p-8 border-b border-slate-900 flex items-center gap-3">
          <div className="p-2 bg-orange-600 rounded-lg">
            <Car size={24} />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight italic uppercase">SMART<span className="text-orange-500">PARK</span></h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest -mt-1 underline decoration-orange-500/50 underline-offset-2">Rubavu District</p>
          </div>
        </div>
        
        <nav className="flex-1 p-6 space-y-2">
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-4 ml-4">Management</p>
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all group ${
                location.pathname === item.path 
                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' 
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <span className={`transition-transform duration-300 ${location.pathname === item.path ? 'scale-110' : 'group-hover:scale-110'}`}>
                {item.icon}
              </span>
              <span className="text-sm font-bold tracking-wide">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-6 mt-auto">
          <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 mb-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600/10 border border-orange-600/20 flex items-center justify-center text-orange-500 font-black">
              {user.username?.[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-white truncate">{user.username}</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">System Admin</p>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-slate-500 hover:text-white transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Menu Backdrop */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.aside 
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 bottom-0 w-80 bg-slate-950 z-50 p-6 flex flex-col"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Car className="text-orange-500" size={24} />
                <h1 className="text-lg font-black tracking-tight text-white uppercase">SIMS</h1>
              </div>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-white/50"><X size={24} /></button>
            </div>
            
            <nav className="space-y-2 flex-1">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-4 px-4 py-4 rounded-2xl transition-all ${
                    location.pathname === item.path ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20' : 'text-slate-400'
                  }`}
                >
                  {item.icon}
                  <span className="font-bold">{item.name}</span>
                </Link>
              ))}
            </nav>

            <button onClick={logout} className="mt-auto flex items-center gap-4 p-4 text-red-500 font-bold border-t border-slate-900">
              <LogOut size={20} /> Logout System
            </button>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 text-slate-500 lg:hidden"
            >
              <Menu size={24} />
            </button>
            <div>
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                {menuItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}
              </h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">SmartPark Inventory Interface</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date().toDateString()}</p>
              <p className="text-xs font-black text-slate-900 uppercase italic">Rubavu, Western Province</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.username}`} alt="avatar" />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12 relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, scale: 0.98, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.02, y: -10 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Layout;
