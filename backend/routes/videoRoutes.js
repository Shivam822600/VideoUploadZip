const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, authorize } = require('../middleware/auth');
const Video = require('../models/Video');
const { processVideo } = require('../services/videoService');

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/videos';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /mp4|mkv|mov|avi/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) return cb(null, true);
    cb(new Error('Only video files are allowed!'));
  }
});

// @desc Upload a video
// @route POST /api/videos/upload
router.post('/upload', protect, authorize('Editor', 'Admin'), upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const video = await Video.create({
      title: req.body.title || req.file.originalname,
      description: req.body.description,
      filename: req.file.filename,
      path: req.file.path,
      mimetype: req.file.mimetype,
      size: req.file.size,
      ownerId: req.user._id,
      tenantId: req.user.tenantId,
      status: 'pending'
    });

    // Start background processing
    processVideo(video._id, req.io);

    res.status(201).json(video);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Get all videos (filtered by tenant)
// @route GET /api/videos
router.get('/', protect, async (req, res) => {
  try {
    // Multi-tenant isolation: Users see only their tenant's videos
    // Non-admins see only their own videos (or add a role-based check for "Viewer" vs "Editor")
    const query = { tenantId: req.user.tenantId };
    if (req.user.role === 'Viewer') {
       // Viewers might only see "safe" videos or assigned videos
       query.status = 'safe';
    } else if (req.user.role !== 'Admin') {
       // Editors see their own videos
       query.ownerId = req.user._id;
    }
    
    const videos = await Video.find(query).sort({ createdAt: -1 });
    res.json(videos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc Stream video (Range Requests)
// @route GET /api/videos/stream/:id
router.get('/stream/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: 'Video not found' });

    const videoPath = path.resolve(video.path);
    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(videoPath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': video.mimetype || 'video/mp4',
      };
      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': video.mimetype || 'video/mp4',
      };
      res.writeHead(200, head);
      fs.createReadStream(videoPath).pipe(res);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
