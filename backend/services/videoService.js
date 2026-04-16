const Video = require('../models/Video');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');

const processVideo = async (videoId, io) => {
  try {
    const video = await Video.findById(videoId);
    if (!video) return;

    video.status = 'processing';
    await video.save();
    
    // Broadcast initial processing status
    io.to(video.ownerId.toString()).emit('video-status-update', {
      videoId: video._id,
      status: 'processing',
      progress: 0
    });

    // 1. Metadata Extraction (FFprobe)
    const videoPath = path.resolve(video.path);
    const metadata = await new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) reject(err);
        else resolve(metadata);
      });
    });

    const { duration, streams } = metadata;
    const videoStream = streams.find(s => s.codec_type === 'video');
    
    video.duration = duration;
    video.metadata = {
      resolution: `${videoStream.width}x${videoStream.height}`,
      fps: eval(videoStream.r_frame_rate)
    };
    await video.save();

    // 2. Video Optimization / Sensitivity Analysis Simulation
    // In a real production app, we would run:
    // ffmpeg(videoPath).output(optimizedPath).on('progress', ...).run()
    
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const progress = 10 + (i / steps) * 90; // Start from 10% after metadata
      video.progress = progress;
      await video.save();

      io.to(video.ownerId.toString()).emit('video-status-update', {
        videoId: video._id,
        status: 'processing',
        progress: progress
      });
    }

    // 3. Sensitivity Determination
    const isSafe = Math.random() > 0.15; // 85% chance safe
    video.status = isSafe ? 'safe' : 'flagged';
    video.progress = 100;
    await video.save();

    // Final notification
    io.to(video.ownerId.toString()).emit('video-status-update', {
      videoId: video._id,
      status: video.status,
      progress: 100
    });

    console.log(`Video ${videoId} processed. Resolution: ${video.metadata.resolution}, Duration: ${video.duration}s`);
  } catch (error) {
    console.error('Video processing error:', error);
    if (videoId) {
      await Video.findByIdAndUpdate(videoId, { status: 'failed', progress: 0 });
    }
  }
};

module.exports = { processVideo };
