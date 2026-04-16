# Architecture Overview

StreamVault follows a modular full-stack architecture designed for scalability, security, and real-time interaction.

## 1. System Components

### Frontend (React + Vite)
- **State Management**: React Hooks and Context API for authentication and global states.
- **UI Framework**: Tailwind CSS for high-performance styling and Framer Motion for premium micro-animations.
- **Communication**: 
  - REST for CRUD operations.
  - WebSockets (Socket.io) for real-time video processing updates.

### Backend (Node.js + Express)
- **Modular Routes**: Separation of `authRoutes` and `videoRoutes`.
- **Controllers/Services**: Business logic is encapsulated in services (e.g., `videoService.js`).
- **Middleware**: 
  - `authMiddleware` for JWT verification and RBAC.
  - `multer` for secure byte-stream handling during uploads.

### Database (MongoDB + Mongoose)
- **User Document**: Stores credentials, role, and mandatory `tenantId`.
- **Video Document**: Stores media metadata, processing state, and ownership link.

## 2. Multi-Tenant Isolation Strategy
Isolation is enforced at the **Database Query Layer**. Every request to fetch, update, or delete a video must include the `tenantId` (extracted from the user's JWT). 

```javascript
// Example Verification
const query = { tenantId: req.user.tenantId };
if (req.user.role !== 'Admin') {
  query.ownerId = req.user._id;
}
const videos = await Video.find(query);
```

## 3. Video Processing Pipeline
1. **Validation**: Check file type (`mp4`, `mov`, etc.) and size limits.
2. **Metadata Extraction**: Use `ffmpeg.ffprobe` to determine duration, resolution, and encoding details.
3. **Simulated Transcoding**: The system performs a background processing loop that broadcasts percentage progress to the owner via Socket.io.
4. **Classification**: Automatic sensitivity analysis (Safe/Flagged) is determined based on the processing result.

## 4. Security Implementation
- **Password Hashing**: Bcrypt with 10 salt rounds.
- **JWT Authorization**: 24-hour expiration tokens.
- **RBAC**: Three levels of permission:
  - `Admin`: Full control over the tenant.
  - `Editor`: Can upload and manage content.
  - `Viewer`: Read-only access to "Safe" content.
- **Streaming Security**: Access to stream endpoints requires authentication, effectively preventing unauthorized CDN-style leaks.
