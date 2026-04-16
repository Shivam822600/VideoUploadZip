import React, { useRef, useEffect, useState } from 'react';
import { X, Maximize, Settings, Volume2, Play, Pause, ChevronLeft, ShieldCheck, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VideoPlayer = ({ video, onClose }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/98 backdrop-blur-2xl px-6 py-12"
      onMouseMove={handleMouseMove}
    >
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 40 }}
        className="relative w-full max-w-6xl aspect-video bg-black shadow-[0_50px_100px_rgba(0,0,0,0.9)] rounded-3xl overflow-hidden group border border-white/5"
      >
        {/* Cinematic Header Overlay */}
        <AnimatePresence>
          {showControls && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-0 left-0 right-0 p-8 bg-gradient-to-b from-black/90 via-black/40 to-transparent z-20"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <button 
                    onClick={onClose}
                    className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all group/btn"
                  >
                    <ChevronLeft className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
                  </button>
                  <div>
                    <h2 className="text-2xl font-display font-bold text-white mb-1 glow-text">{video.title}</h2>
                    <div className="flex items-center gap-3 text-sm text-slate-400">
                       <span className="flex items-center gap-1.5 text-emerald-400 font-bold text-[10px] uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                         <ShieldCheck className="w-3 h-3" /> Secure Stream
                       </span>
                       <span className="opacity-40">•</span>
                       <span className="truncate max-w-[400px]">{video.description || 'No additional intelligence data provided.'}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                   <button className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                     <Info className="w-5 h-5" />
                   </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Video Element */}
        <div className="w-full h-full cursor-pointer" onClick={togglePlay}>
          <video 
            ref={videoRef}
            className="w-full h-full object-contain"
            autoPlay
            src={`/api/videos/stream/${video._id}`}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          >
            Your browser does not support the video tag.
          </video>
        </div>

        {/* Footer Controls Overlay */}
        <AnimatePresence>
          {showControls && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-20"
            >
              <div className="flex items-center gap-6">
                 <button 
                  onClick={togglePlay}
                  className="w-14 h-14 bg-white text-black rounded-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/10"
                 >
                   {isPlaying ? <Pause className="w-6 h-6 fill-black" /> : <Play className="w-6 h-6 fill-black translate-x-0.5" />}
                 </button>
                 
                 <div className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                       <div className="flex items-center gap-4">
                          <Volume2 className="text-white w-5 h-5 opacity-60 hover:opacity-100 cursor-pointer transition-opacity" />
                          <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                             <div className="w-3/4 h-full bg-white opacity-60" />
                          </div>
                       </div>
                       <div className="flex items-center gap-4">
                          <Settings className="text-white w-5 h-5 opacity-60 hover:opacity-100 cursor-pointer transition-opacity" />
                          <Maximize className="text-white w-5 h-5 opacity-60 hover:opacity-100 cursor-pointer transition-opacity" />
                       </div>
                    </div>
                    {/* Custom Seek Bar Placeholder */}
                    <div className="w-full h-1.5 bg-white/10 rounded-full relative group/seek cursor-pointer">
                       <div className="absolute inset-0 bg-primary-500/20 w-1/3 rounded-full" />
                       <div className="absolute top-1/2 -translate-y-1/2 left-[33%] w-4 h-4 bg-white rounded-full shadow-lg opacity-0 group-hover/seek:opacity-100 transition-opacity" />
                    </div>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Playback Status Badge */}
        <div className="absolute bottom-10 right-10 z-30 pointer-events-none opacity-40">
           <p className="text-[10px] font-black tracking-[0.3em] font-mono text-white/50">ARCHIVE_ACCESS_GRN / SEC_4.2</p>
        </div>
      </motion.div>
    </div>
  );
};

export default VideoPlayer;
