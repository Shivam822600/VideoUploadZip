import React, { useState } from 'react';
import { X, Upload, FileVideo, AlertCircle, CheckCircle2, CloudLightning } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const UploadModal = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setError('');
    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title || file.name);
    formData.append('description', description);

    try {
      await axios.post('/api/videos/upload', formData, {
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setProgress(percentCompleted);
        }
      });
      onSuccess();
      onClose();
      // Reset form
      setFile(null);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.message || 'Archive protocol failed. Check file integrity.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-xl glass-surface p-10 relative shadow-[0_30px_100px_rgba(0,0,0,0.8)] border-white/[0.05]"
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="mb-8">
          <h2 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-3">
            <CloudLightning className="text-primary-500 w-8 h-8" />
            Ingest Media
          </h2>
          <p className="text-slate-500 text-sm">Upload to intelligence-verified secure vault.</p>
        </div>

        <form onSubmit={handleUpload} className="space-y-8">
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl text-xs font-bold flex items-center gap-3"
              >
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-6">
            <div>
              <label className="text-[10px] font-black text-slate-500 ml-1 mb-2 block uppercase tracking-[0.2em]">Source File</label>
              <div 
                className={`group relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center transition-all duration-500 ${file ? 'border-primary-500/50 bg-primary-500/5' : 'border-white/5 hover:border-white/10 hover:bg-white/[0.02]'}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
                }}
              >
                <input 
                  type="file" 
                  accept="video/*"
                  id="video-input"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files[0])}
                />
                <label htmlFor="video-input" className="cursor-pointer flex flex-col items-center w-full">
                  {file ? (
                    <motion.div 
                      key="file-selected"
                      initial={{ scale: 0.8, opacity: 0 }} 
                      animate={{ scale: 1, opacity: 1 }}
                      className="flex flex-col items-center"
                    >
                      <div className="w-16 h-16 bg-primary-500/20 rounded-full flex items-center justify-center mb-4">
                        <FileVideo className="w-8 h-8 text-primary-500" />
                      </div>
                      <p className="text-sm text-white font-bold max-w-[200px] truncate">{file.name}</p>
                      <p className="text-[11px] text-slate-500 mt-1 font-mono uppercase tracking-tighter">{(file.size / (1024 * 1024)).toFixed(1)} MB • VALIDATED</p>
                    </motion.div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 bg-white/[0.03] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="w-8 h-8 text-slate-600 group-hover:text-primary-400/50 transition-colors" />
                      </div>
                      <p className="text-sm text-slate-400 font-medium">Capture or Drop Archive</p>
                      <p className="text-[10px] text-slate-600 mt-2 font-bold tracking-widest uppercase">MP4, MKV, MOV MAX 100MB</p>
                    </div>
                  )}
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="text-[10px] font-black text-slate-500 ml-1 mb-2 block uppercase tracking-[0.2em]">Asset Title</label>
                <input 
                  type="text" 
                  placeholder="Designate title"
                  className="input-field"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-500 ml-1 mb-2 block uppercase tracking-[0.2em]">Protocol Brief</label>
                <textarea 
                  placeholder="Intelligence context..."
                  className="input-field min-h-[100px] resize-none"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={!file || uploading}
              className="btn-primary w-full py-4 flex items-center justify-center gap-3 group relative overflow-hidden"
            >
              {uploading ? (
                <div className="flex flex-col items-center w-full">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span className="text-sm uppercase tracking-widest font-bold">Synchronizing {progress}%</span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
                    <motion.div 
                      className="h-full bg-white/40"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />
                  <span className="uppercase tracking-widest">Execute Ingest</span>
                </div>
              )}
            </button>
            <p className="text-[9px] text-slate-600 text-center mt-4 tracking-widest font-black uppercase">End-to-end encrypted upload protocol</p>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default UploadModal;
