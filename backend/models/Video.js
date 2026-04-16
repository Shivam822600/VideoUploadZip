const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  filename: { type: String, required: true },
  path: { type: String, required: true },
  mimetype: { type: String },
  size: { type: Number },
  duration: { type: Number }, // in seconds
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'safe', 'flagged', 'failed'], 
    default: 'pending' 
  },
  progress: { type: Number, default: 0 },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: String, required: true },
  metadata: {
    resolution: String,
    fps: Number
  }
}, { timestamps: true });

// Index for better tenant isolation performance
videoSchema.index({ tenantId: 1, ownerId: 1 });

module.exports = mongoose.model('Video', videoSchema);
