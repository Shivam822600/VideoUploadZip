# StreamVault API Documentation

Base URL: `http://localhost:5000/api`

## 🔐 Authentication

### POST `/auth/register`
Create a new user.
- **Body**: `{ username, password, role, tenantId }`
- **Output**: `201 Created` with User object and Token.

### POST `/auth/login`
Authenticate and get a token.
- **Body**: `{ username, password }`
- **Output**: `200 OK` with User object and Token.

---

## 📹 Video Management

### POST `/videos/upload`
Upload a new video.
- **Auth**: Required (`Editor` or `Admin`)
- **Body** (Multipart):
  - `video`: File (max 100MB)
  - `title`: String
  - `description`: String (optional)
- **Output**: `201 Created` with pending Video object.

### GET `/videos`
List videos.
- **Auth**: Required
- **Output**: `200 OK` with array of videos.
- **Note**: Results are filtered by `tenantId`. `Viewer` role only sees "Safe" videos.

### GET `/videos/stream/:id`
Stream video content.
- **Auth**: Required
- **Header**: `Range: bytes=start-end` (Optional)
- **Output**: `206 Partial Content` or `200 OK`.

---

## 📡 Real-Time Events (Socket.io)

### Room: `userId`
Clients should join a room named after their `userId` to receive private updates.

### Event: `video-status-update`
Fired when a video's processing status or progress changes.
- **Payload**:
```json
{
  "videoId": "uuid",
  "status": "processing | safe | flagged | failed",
  "progress": 0-100
}
```
