import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, User, ShieldCheck, ChevronRight, Sparkles, Binary, Cpu, Fingerprint, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Editor');
  const [tenantId, setTenantId] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  
  const { login, register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setIsInitializing(false), 2400);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await register(username, password, role, tenantId || 'default-org');
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Access denied.');
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-dark flex flex-col items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="scanline" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          className="relative z-10 flex flex-col items-center"
        >
          <div className="w-24 h-24 mb-8 relative">
             <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-2 border-primary-500/20 border-t-primary-500 rounded-full"
             />
             <div className="absolute inset-0 flex items-center justify-center">
                <Cpu className="w-10 h-10 text-primary-400" />
             </div>
          </div>
          
          <h2 className="text-xl font-display font-bold text-white tracking-[0.3em] uppercase mb-4 glow-text">
            StreamVault
          </h2>
          
          <div className="flex flex-col items-center gap-2">
             <div className="flex gap-1">
                {[...Array(3)].map((_, i) => (
                  <motion.div 
                    key={i}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 bg-primary-500 rounded-full shadow-[0_0_10px_rgba(14,165,233,0.8)]"
                  />
                ))}
             </div>
             <p className="text-[10px] font-mono text-primary-400/60 uppercase tracking-widest animate-pulse">
                Initializing Secure Protocols...
             </p>
          </div>
        </motion.div>

        {/* Binary numbers rain effect simulation */}
        <div className="absolute top-10 left-10 text-[10px] font-mono text-white/5 opacity-40 select-none">
           <pre>{`SYST_INIT: OK\nSEC_LOAD: COMPLETE\nAUTH_HND: READY`}</pre>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-center min-h-screen p-6 overflow-hidden bg-dark">
      {/* Immersive Background */}
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="scanline opacity-30" />
      
      {/* Floating Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary-950/20 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-primary-900/10 blur-[150px] rounded-full pointer-events-none" />

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md z-10"
      >
        <div className="glass-surface p-10 relative overflow-hidden group">
          {/* Subtle light streak */}
          <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(14,165,233,0.03)_90deg,transparent_180deg)] animate-[spin_20s_linear_infinite] pointer-events-none" />

          <motion.div variants={itemVariants} className="flex flex-col items-center mb-10 relative z-10">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="w-20 h-20 bg-gradient-to-br from-primary-600 to-primary-900 rounded-3xl flex items-center justify-center mb-6 shadow-2xl shadow-primary-500/20 border border-white/10"
            >
              <ShieldCheck className="text-white w-12 h-12" />
            </motion.div>
            <h1 className="text-5xl font-bold font-display text-white tracking-tighter glow-text">Vault</h1>
            <div className="h-px w-12 bg-primary-500/40 my-3" />
            <p className="text-slate-400 font-medium text-xs flex items-center gap-2 uppercase tracking-[0.3em]">
              Intelligence Access
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-[11px] font-bold text-center flex items-center justify-center gap-2"
                >
                  <Activity className="w-3.5 h-3.5" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-5">
              <motion.div variants={itemVariants} className="group">
                <div className="flex justify-between items-center mb-2 px-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Operator Identity</label>
                  <Fingerprint className="w-3 h-3 text-slate-600 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-5 h-5 group-focus-within:text-primary-400 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="USERNAME"
                    className="input-field pl-12 font-mono text-sm tracking-widest"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="group">
                <div className="flex justify-between items-center mb-2 px-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Security Override</label>
                  <Lock className="w-3 h-3 text-slate-600 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-5 h-5 group-focus-within:text-primary-400 transition-colors" />
                  <input 
                    type="password" 
                    placeholder="PASSWORD"
                    className="input-field pl-12 font-mono text-sm tracking-widest"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </motion.div>

              <AnimatePresence>
                {!isLogin && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-2 gap-4 pt-2 overflow-hidden"
                  >
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 mb-2 block uppercase tracking-widest px-1">Clearance</label>
                      <select 
                        className="input-field appearance-none cursor-pointer font-mono text-[10px] tracking-tighter"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                      >
                        <option value="Viewer">VIEWER_LVL_1</option>
                        <option value="Editor">EDITOR_LVL_2</option>
                        <option value="Admin">ADMIN_LVL_3</option>
                      </select>
                    </div>
                    <div>
                    <label className="text-[10px] font-bold text-slate-500 mb-2 block uppercase tracking-widest px-1">Org Core</label>
                      <input 
                        type="text" 
                        placeholder="TENANT_ID"
                        className="input-field font-mono text-[10px] tracking-tighter"
                        value={tenantId}
                        onChange={(e) => setTenantId(e.target.value)}
                        required={!isLogin}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.button 
              variants={itemVariants}
              type="submit" 
              disabled={isLoading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="btn-primary w-full py-4 mt-6 flex items-center justify-center gap-3 group/btn relative overflow-hidden"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span className="relative z-10 text-xs font-black uppercase tracking-[0.2em]">
                    {isLogin ? 'Grant Access' : 'Establish Profile'}
                  </span>
                  <Binary className="w-5 h-5 z-10 group-hover/btn:translate-x-1 transition-transform opacity-60" />
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-primary-600 opacity-0 group-hover/btn:opacity-10 transition-opacity" />
                </>
              )}
            </motion.button>
          </form>

          <motion.div variants={itemVariants} className="mt-10 pt-10 border-t border-white/[0.05] text-center relative z-10">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-slate-500 hover:text-white text-[10px] transition-all flex items-center justify-center gap-3 w-full font-bold uppercase tracking-widest"
            >
              {isLogin ? (
                <>No Authorization? <span className="text-primary-500 hover:glow-text transition-all">Sign-Up Protocol</span></>
              ) : (
                <>Already Secured? <span className="text-primary-500 hover:glow-text transition-all">Portal Access</span></>
              )}
            </button>
          </motion.div>
        </div>
        
        <motion.div 
          variants={itemVariants}
          className="flex flex-col items-center mt-12 space-y-4 opacity-40"
        >
          <div className="flex items-center gap-6">
             <div className="w-8 h-px bg-slate-800" />
             <ShieldCheck className="w-4 h-4 text-slate-600" />
             <div className="w-8 h-px bg-slate-800" />
          </div>
          <p className="text-center text-slate-700 text-[9px] uppercase tracking-[0.4em] font-black italic">
            Secure Stream Encryption Standard 4.1.20
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;
