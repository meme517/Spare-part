import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Car, Lock, User, ArrowRight, Loader2, HelpCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import api from '../api/axios';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Recovery States
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryUsername, setRecoveryUsername] = useState('');
  const [recoveryQuestion, setRecoveryQuestion] = useState('');
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryStep, setRecoveryStep] = useState(1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(username, password);
      navigate('/spare-parts');
    } catch (err) {
      setError('Invalid credentials. Please use admin / adminPassword123');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGetQuestion = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const res = await api.get(`/auth/recovery-question/${recoveryUsername}`);
      setRecoveryQuestion(res.data.question);
      setRecoveryStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'User not found in registry');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await api.post('/auth/reset-password', {
        username: recoveryUsername,
        answer: recoveryAnswer,
        newPassword
      });
      setSuccess('Access Token Re-initialized. Please log in.');
      setIsRecovering(false);
      setRecoveryStep(1);
      setUsername(recoveryUsername);
    } catch (err) {
      setError(err.response?.data?.error || 'Recovery failed. Check answer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-600 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-slate-800 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md z-10"
      >
        <div className="bg-white rounded-2xl shadow-2xl shadow-black/50 overflow-hidden">
          {!isRecovering ? (
            <>
              <div className="bg-slate-900 p-10 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]" />
                </div>
                
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12, delay: 0.2 }}
                  className="inline-flex items-center justify-center w-20 h-20 bg-orange-500 rounded-2xl mb-6 shadow-lg rotate-3"
                >
                  <Car size={40} className="text-white" />
                </motion.div>
                
                <h1 className="text-3xl font-black tracking-tight text-white uppercase italic">
                  SMART<span className="text-orange-500">PARK</span>
                </h1>
                <p className="text-slate-400 text-sm mt-2 font-medium tracking-wide text-center">STOCK INVENTORY MANAGEMENT</p>
              </div>
              
              <div className="p-10">
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div 
                      key="error"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-6 p-4 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100 flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
                      {error}
                    </motion.div>
                  )}
                  {success && (
                    <motion.div 
                      key="success"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-6 p-4 bg-green-50 text-green-600 text-xs font-bold rounded-lg border border-green-100 flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 bg-green-600 rounded-full" />
                      {success}
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Account ID</label>
                      <div className="relative group">
                        <User className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none transition-colors group-focus-within:text-orange-500" size={18} />
                        <input
                          type="text"
                          placeholder="Enter username"
                          className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm font-medium"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center px-1">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Access Token</label>
                        <button 
                          type="button" 
                          onClick={() => { setIsRecovering(true); setError(''); setSuccess(''); }}
                          className="text-[10px] font-black text-orange-600 uppercase tracking-widest hover:underline"
                        >
                          Forgot?
                        </button>
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none transition-colors group-focus-within:text-orange-500" size={18} />
                        <input
                          type="password"
                          placeholder="••••••••"
                          className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm font-medium"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 bg-slate-900 text-white rounded-xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2 disabled:opacity-70 group"
                  >
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <>
                        Initialize Session
                        <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <>
              <div className="bg-orange-500 p-10 text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]" />
                </div>
                
                <motion.div 
                  initial={{ rotateY: 180 }}
                  animate={{ rotateY: 0 }}
                  className="inline-flex items-center justify-center w-20 h-20 bg-slate-900 rounded-2xl mb-6 shadow-lg"
                >
                  <ShieldCheck size={40} className="text-orange-500" />
                </motion.div>
                
                <h1 className="text-3xl font-black tracking-tight text-white uppercase italic">
                  RECOVERY<span className="text-slate-900">MODE</span>
                </h1>
                <p className="text-orange-100 text-sm mt-2 font-medium tracking-wide">SECURE ACCESS RESTORATION</p>
              </div>
              
              <div className="p-10">
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div 
                      key="rec-error"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-6 p-4 bg-red-50 text-red-600 text-xs font-bold rounded-lg border border-red-100 flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                {recoveryStep === 1 ? (
                  <form onSubmit={handleGetQuestion} className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Identity UID</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                        <input
                          type="text"
                          placeholder="Username"
                          className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm font-medium"
                          value={recoveryUsername}
                          onChange={(e) => setRecoveryUsername(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 bg-slate-900 text-white rounded-xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : "Query Security Key"}
                    </button>
                    <button 
                      type="button" 
                      onClick={() => { setIsRecovering(false); setRecoveryStep(1); setError(''); }}
                      className="w-full flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600"
                    >
                      <ArrowLeft size={14} /> Back to Entry
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPassword} className="space-y-5">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 mb-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Assigned Security Question:</p>
                      <p className="text-sm font-bold text-slate-800 flex items-center gap-2 italic">
                        <HelpCircle size={14} className="text-orange-500" />
                        {recoveryQuestion}
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Validated Answer</label>
                        <input
                          type="text"
                          placeholder="Your Answer"
                          className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm font-medium"
                          value={recoveryAnswer}
                          onChange={(e) => setRecoveryAnswer(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">New Access Token</label>
                        <input
                          type="password"
                          placeholder="New Password"
                          className="w-full px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all text-sm font-medium"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 bg-orange-600 text-white rounded-xl font-black text-sm uppercase tracking-widest hover:bg-orange-700 transition-all shadow-xl shadow-orange-600/20 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : "Update Registry"}
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setRecoveryStep(1)}
                      className="w-full flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600"
                    >
                      <ArrowLeft size={14} /> Change ID
                    </button>
                  </form>
                )}
              </div>
            </>
          )}
          
          <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rubavu District, RW</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">v2.0.25</span>
          </div>
        </div>
        
        <div className="mt-8 flex items-center justify-center gap-6">
          <p className="text-slate-600 text-[10px] font-bold uppercase tracking-[0.2em]">National Exam Project</p>
          <div className="w-1 h-1 bg-slate-800 rounded-full" />
          <p className="text-slate-600 text-[10px] font-bold uppercase tracking-[0.2em]">Tetero Nsanze Arnold</p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
