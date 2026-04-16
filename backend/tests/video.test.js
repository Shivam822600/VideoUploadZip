const request = require('supertest');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const app = require('../server');
const User = require('../models/User');
const Video = require('../models/Video');

describe('Video Endpoints', () => {
  let token;
  let userId;
  const testVideoPath = path.resolve(__dirname, 'test-assets/sample.mp4');

  beforeAll(async () => {
    const url = process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/videoupload_video_test';
    await mongoose.connect(url);
    
    // Create a user and get token
    const user = await User.create({
      username: 'editor_user',
      password: 'password123',
      role: 'Editor',
      tenantId: 'tenant-1'
    });
    userId = user._id;

    const res = await request(app)
      .post('/api/auth/login')
      .send({ username: 'editor_user', password: 'password123' });
    token = res.body.token;

    // Create a dummy video file for testing
    const assetsDir = path.resolve(__dirname, 'test-assets');
    if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir);
    fs.writeFileSync(testVideoPath, 'dummy video content');
  });

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.connection.close();
    if (fs.existsSync(testVideoPath)) fs.unlinkSync(testVideoPath);
  });

  it('should upload a video', async () => {
    const res = await request(app)
      .post('/api/videos/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('video', testVideoPath)
      .field('title', 'Test Video');
    
    expect(res.statusCode).toEqual(201);
    expect(res.body.title).toEqual('Test Video');
    expect(res.body.status).toEqual('pending');
  });

  it('should list only tenant-specific videos', async () => {
    const res = await request(app)
      .get('/api/videos')
      .set('Authorization', `Bearer ${token}`);
    
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].tenantId).toEqual('tenant-1');
  });

  it('should support range requests for streaming', async () => {
    const video = await Video.findOne({ title: 'Test Video' });
    const res = await request(app)
      .get(`/api/videos/stream/${video._id}`)
      .set('Range', 'bytes=0-10');
    
    expect(res.statusCode).toEqual(206);
    expect(res.headers).toHaveProperty('content-range');
    expect(res.headers).toHaveProperty('accept-ranges', 'bytes');
  });
});
