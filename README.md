# StreamVault: Secure Multi-Tenant Video Processing & Streaming

StreamVault is a premium full-stack application designed for secure video management. It enables users to upload videos, performs automated content sensitivity analysis, and provides high-performance streaming with real-time feedback.

![StreamVault Dashboard](https://raw.githubusercontent.com/lucide-react/lucide/main/icons/shield-check.svg)

## 🚀 Key Features

- **Multi-Tenant Isolation**: Secure data segregation ensures users only access content within their organization.
- **RBAC (Role-Based Access Control)**: Granular permissions for Admins, Editors, and Viewers.
- **Real-Time Processing**: Live status updates via Socket.io during video optimization and sensitivity screening.
- **Secure Streaming**: HTTP Range Request support for seamless seekable playback.
- **Intelligence-Verified**: Automated screening for content sensitivity (Safe/Flagged classification).
- **Premium UI**: Modern dark-mode interface built with React, Tailwind CSS, and Framer Motion.

## 🛠️ Technology Stack

- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Axios, Socket.io-client.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.io, JWT, FFmpeg.
- **Infrastructure**: Multer for file handling, Fluent-FFmpeg for media processing.

## 📦 Installation & Setup

### Prerequisites
- Node.js (Late LTS)
- MongoDB (Running local or Atlas)
- **FFmpeg** (Installed and added to your system PATH)

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd VideoUpload
npm run install-all
```

### 2. Environment Configuration
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/videoupload
JWT_SECRET=your_super_secret_key
```

### 3. Start the Application
Run both frontend and backend concurrently from the root:
```bash
npm start
```

## 🧪 Testing
The project includes integration tests for critical API flows.
```bash
cd backend
npm test
```

## 📄 Documentation
- [Architecture Overview](ARCHITECTURE.md)
- [API Documentation](API_DOCS.md)
- [User Manual](DOCS/USER_MANUAL.md)

---

## 🛡️ Assumptions & Design Decisions
- **Isolation**: Tenant IDs are enforced at the database query level to prevent cross-tenant data leaks.
- **Processing**: Video optimization is performed asynchronously to avoid blocking the API event loop.
- **Streaming**: Range requests are preferred over full-file downloads to improve latency and reduce bandwidth.
