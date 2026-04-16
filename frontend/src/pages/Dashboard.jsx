import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, Upload, Filter, Search, Grid, List as ListIcon, Shield, ShieldAlert, ShieldCheck, Clock, Layers, Activity, Database, ChevronDown } from 'lucide-react';
import axios from 'axios';
import io from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import UploadModal from '../components/UploadModal';
import VideoPlayer from '../components/VideoPlayer';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchVideos();
    
    const socket = io(window.location.host === 'localhost:3000' ? 'http://localhost:5000' : '/');
    
    socket.on('connect', () => {
      socket.emit('join-room', user._id);
    });

    socket.on('video-status-update', (data) => {
      setVideos(prev => prev.map(v => 
        v._id === data.videoId ? { ...v, status: data.status, progress: data.progress } : v
      ));
    });

    return () => socket.disconnect();
  }, [user._id]);

  const fetchVideos = async () => {
    try {
      const { data } = await axios.get('/api/videos');
      setVideos(data);
    } catch (err) {
      console.error('Error fetching videos:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredVideos = videos.filter(v => {
    const matchesSearch = v.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || v.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getStatusIcon = (status) => {
    switch(status) {
      case 'safe': return <ShieldCheck className="text-emerald-400 w-4 h-4" />;
      case 'flagged': return <ShieldAlert className="text-rose-400 w-4 h-4" />;
      case 'processing': return <Clock className="text-primary-400 w-4 h-4 animate-pulse" />;
      default: return <Shield className="text-slate-500 w-4 h-4" />;
    }
  };

  return (
    <div className="flex h-screen bg-dark text-slate-200 overflow-hidden">
      {/* Sidebar - Pro Suite Styling */}
      <div className="w-72 border-r border-white/5 bg-black/40 backdrop-blur-3xl hidden md:flex flex-col p-8 z-30">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <ShieldCheck className="text-white w-6 h-6" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight text-white glow-text">StreamVault</span>
        </div>

        <div className="space-y-1 mb-10">
          <p className="text-[10px] font-bold text-slate-500 ml-4 mb-4 uppercase tracking-[0.2em]">Platform Nav</p>
          <button 
            onClick={() => setFilter('all')}
            className={`nav-link w-full ${filter === 'all' ? 'nav-link-active' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
          >
            <Layers className="w-5 h-5" />
            <span>Library</span>
          </button>
          <button 
            onClick={() => setFilter('safe')}
            className={`nav-link w-full ${filter === 'safe' ? 'nav-link-active' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
          >
            <ShieldCheck className="w-5 h-5 text-emerald-500/50" />
            <span>Verified safe</span>
          </button>
          <button 
            onClick={() => setFilter('flagged')}
            className={`nav-link w-full ${filter === 'flagged' ? 'nav-link-active' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
          >
            <ShieldAlert className="w-5 h-5 text-rose-500/50" />
            <span>Sensitivity</span>
          </button>
        </div>

        <div className="space-y-1 mb-10">
          <p className="text-[10px] font-bold text-slate-500 ml-4 mb-4 uppercase tracking-[0.2em]">Insights</p>
          <div className="nav-link w-full text-slate-500 opacity-50 cursor-not-allowed">
            <Activity className="w-5 h-5" />
            <span>Analytics</span>
          </div>
          <div className="nav-link w-full text-slate-500 opacity-50 cursor-not-allowed">
            <Database className="w-5 h-5" />
            <span>Storage Ops</span>
          </div>
        </div>

        <div className="mt-auto px-2">
          <div className="glass-surface p-4 mb-4 border-white/[0.03]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-700 to-slate-800 flex items-center justify-center text-white font-bold border border-white/10">
                {user.username[0].toUpperCase()}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">{user.username}</p>
                <p className="text-[10px] text-primary-400/80 font-bold uppercase tracking-wider">{user.role}</p>
              </div>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-500/70 hover:text-rose-400 hover:bg-rose-500/5 transition-all text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Terminate Session</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative z-20">
        {/* Top Navigation */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 bg-dark/40 backdrop-blur-xl">
          <div className="flex items-center gap-8">
            <div className="relative w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search archive..."
                className="w-full bg-white/[0.03] border border-white/[0.05] rounded-xl py-2.5 pl-11 pr-4 text-sm focus:ring-1 focus:ring-primary-500/50 outline-none transition-all placeholder:text-slate-600"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.03] border border-white/[0.05] rounded-lg text-xs font-semibold text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Vault-Guard Active
            </div>
          </div>

          <div className="flex items-center gap-4">
            {(user.role === 'Admin' || user.role === 'Editor') && (
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsUploadOpen(true)}
                className="btn-primary flex items-center gap-2.5"
              >
                <Upload className="w-4 h-4" />
                <span>Publish Video</span>
              </motion.button>
            )}
          </div>
        </header>

        {/* Dynamic Content Grid */}
        <main className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="mb-10">
            <h2 className="text-3xl font-display font-bold text-white mb-2">Media Archive</h2>
            <p className="text-slate-500 text-sm">Manage and monitor your intelligence-verified content.</p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center h-96 gap-4 text-slate-500">
              <div className="w-12 h-12 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
              <p className="font-medium animate-pulse">Syncing Archive...</p>
            </div>
          ) : filteredVideos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              <AnimatePresence mode="popLayout">
                {filteredVideos.map((video) => (
                  <motion.div 
                    key={video._id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ y: -8 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="glass-card group overflow-hidden border-white/[0.05] cursor-pointer"
                    onClick={() => video.status === 'safe' && setSelectedVideo(video)}
                  >
                    <div className="aspect-[16/10] bg-dark-lightest relative overflow-hidden">
                      {/* Premium Thumbnail Placeholder */}
                      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-black flex items-center justify-center">
                         <Layers className="text-white/5 w-16 h-16" />
                         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(0,0,0,0.4)_100%)]" />
                      </div>
                      
                      {/* High-fidelity Status badges */}
                      <div className="absolute top-4 left-4 px-2.5 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.15em] z-10">
                        {getStatusIcon(video.status)}
                        <span className={video.status === 'safe' ? 'text-emerald-400' : video.status === 'flagged' ? 'text-rose-400' : 'text-primary-400'}>
                          {video.status}
                        </span>
                      </div>
                      
                      {/* Processing Interaction Layer */}
                      {video.status === 'processing' && (
                        <div className="absolute inset-0 bg-primary-950/40 backdrop-blur-[2px] flex flex-col items-center justify-center p-8 text-center z-20">
                          <Activity className="w-8 h-8 text-primary-400 mb-4 animate-pulse" />
                          <p className="text-[10px] font-bold text-white mb-3 tracking-widest uppercase">Analyzing Frames</p>
                          <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden border border-white/5">
                            <motion.div 
                              className="h-full bg-gradient-to-r from-primary-600 to-primary-400"
                              initial={{ width: 0 }}
                              animate={{ width: `${video.progress}%` }}
                              transition={{ duration: 1 }}
                            />
                          </div>
                          <span className="text-[9px] text-primary-300/80 mt-3 font-mono font-bold tracking-tighter">{Math.round(video.progress)}%</span>
                        </div>
                      )}

                      {/* Hover Play Icon */}
                      {video.status === 'safe' && (
                        <div className="absolute inset-0 bg-primary-500/0 group-hover:bg-primary-500/10 transition-colors flex items-center justify-center z-10">
                           <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                             <Grid className="text-white w-5 h-5 fill-white" />
                           </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-6 border-t border-white/[0.03]">
                      <h3 className="text-white font-semibold truncate mb-2 group-hover:text-primary-400 transition-colors">{video.title}</h3>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        <div className="flex items-center gap-2">
                           <Clock className="w-3 h-3" />
                           <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                        </div>
                        <span className="bg-white/5 px-2 py-0.5 rounded">{(video.size / (1024 * 1024)).toFixed(1)} MB</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-96 text-slate-600 space-y-6"
            >
              <div className="w-24 h-24 rounded-full bg-white/[0.02] border border-white/[0.05] flex items-center justify-center">
                <ShieldAlert className="w-10 h-10 opacity-20" />
              </div>
              <div className="text-center">
                <p className="text-lg font-medium text-slate-400">Archive Empty</p>
                <p className="text-sm opacity-60">No intelligence found matching your criteria.</p>
              </div>
            </motion.div>
          )}
        </main>
      </div>

      <UploadModal 
        isOpen={isUploadOpen} 
        onClose={() => setIsUploadOpen(false)} 
        onSuccess={fetchVideos}
      />
      
      {selectedVideo && (
        <VideoPlayer 
          video={selectedVideo} 
          onClose={() => setSelectedVideo(null)} 
        />
      )}
    </div>
  );
};

export default Dashboard;
