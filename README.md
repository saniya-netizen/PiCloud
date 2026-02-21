# 🧠 PiCloud – Memory Vault

> **"Message today. Discover tomorrow."**

**Memory Vault** is a full-stack campus time-capsule web application that lets students seal messages, photos, audio, and video into digital capsules — locked until a future date. When opened, each capsule reveals AI-generated emotional stories, personalized letters, and cinematic memory videos that reference the **actual uploaded media by name**.

Built for hackathons. Powered by nostalgia.

🔗 **Live Demo:** [picloudvault.vercel.app](https://picloudvault.vercel.app)  
📦 **GitHub:** [github.com/saniya-netizen/PiCloud](https://github.com/saniya-netizen/PiCloud)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, React Router v6, Axios |
| **Backend** | Node.js, Express.js, Multer (file uploads) |
| **Database** | MongoDB (Mongoose ODM), mongodb-memory-server (fallback) |
| **AI** | OpenAI GPT-3.5-Turbo (story generation), Whisper (audio transcription) |
| **Video** | FFmpeg via fluent-ffmpeg + ffmpeg-static (Ken Burns effect, text overlay) |
| **Deployment** | Vercel (frontend), GitHub |

---

## ✨ Features

- **🔒 Time-Locked Capsules** — Seal a message + media with a future unlock date. Capsule stays locked until the date arrives.
- **🧠 AI Memory Generator** — Upload images and audio → get an AI-generated story, 3-line summary, and a letter to your future self.
- **🎬 Cinematic AI Videos** — Auto-generates a video from your uploaded photos with Ken Burns zoom, fade transitions, and personalized text overlay.
- **📸 Content-Aware AI** — AI output references your uploaded files **by name** (e.g., *"a photo called sunset.jpg"*), not generic placeholder text.
- **⏰ Reminders** — Set multiple reminders before the unlock date to build anticipation.
- **🔊 Audio Transcription** — Whisper API transcribes voice notes into text, woven into the story.
- **🎭 Demo Mode** — Runs fully without an OpenAI key — generates personalized mock stories that still reference uploaded media.
- **💾 In-Memory DB Fallback** — No MongoDB installed? The app auto-starts an in-memory database for instant development.

---

## 📦 Installation

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| npm | 9+ |
| MongoDB | (optional – falls back to in-memory) |
| OpenAI API Key | (optional – falls back to demo mode) |

### Clone & Install

```bash
git clone https://github.com/saniya-netizen/PiCloud.git
cd PiCloud

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### Configure Environment

Create `server/.env`:

```env
OPENAI_API_KEY=sk-your-key-here                           # optional – demo mode if missing
MONGODB_URI=mongodb://localhost:27017/memoryvault           # optional – in-memory if missing
PORT=5000
```

### Start the App

```bash
# Terminal 1 – Backend
cd server
npm start          # runs on http://localhost:5000

# Terminal 2 – Frontend
cd client
npm start          # runs on http://localhost:3000
```

---

## 🚀 Usage Examples

### Example 1: Create an AI Memory

1. Navigate to the **🧠 AI Memory** tab
2. Upload a photo (`graduation.jpg`) and an audio voice note
3. Click **Generate Memory**
4. The app returns:
   - **Transcript** of your voice note
   - **Story** referencing *"a photo called graduation.jpg"*
   - **3-line summary** with emotional callbacks to your media
   - **Letter to Future Self** mentioning every saved file by name
5. A 60-second vault countdown begins → then a cinematic **memory video** is generated from your uploaded photos

### Example 2: Seal a Time Capsule

1. Navigate to the **💊 Create Capsule** tab
2. Write a message: *"Don't forget how it felt to finish your first hackathon"*
3. Upload `team-photo.png`
4. Set unlock date to your graduation day
5. Toggle **Generate AI Story** → ON
6. Click **Create** → receive a capsule ID
7. Share the capsule ID — it stays locked until the unlock date

### Example 3: Set Reminders & Generate AI Video

1. After creating a capsule, switch to the **Reminders** tab
2. Add a reminder: *"1 month left until your capsule opens!"* with a date
3. Switch to the **AI Video** tab → click **Generate AI Video**
4. The app creates a 12-second cinematic video:
   - Ken Burns zoom on your uploaded photo
   - Personalized text overlay referencing your message
   - Fade in/out transitions
5. Download the `.mp4` video

---

## 📡 Command Reference (API Endpoints)

All endpoints are served from the Express backend (`http://localhost:5000`).

### `POST /generate-memory`

Generate an AI memory from uploaded images + audio.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `images` | File (×2 max) | No | Image files (jpg, png, etc.) |
| `audio` | File (×1) | No | Audio file (mp3, wav, etc.) |
| `fallbackText` | String | No | Fallback text if no audio provided |

**Response:**
```json
{
  "transcript": "Your transcribed voice note...",
  "story": "There was a day that felt different... a photo called sunset.jpg...",
  "summary": "Three emotional lines referencing your media...",
  "letter": "Dear Future Me, I saved 2 files for you - sunset.jpg, voice.mp3...",
  "images": ["/uploads/1708000000-sunset.jpg"],
  "audioPath": "/uploads/1708000000-voice.mp3"
}
```

### `POST /create-capsule`

Create a time-locked capsule.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `messageText` | String | **Yes** | Your message to the future |
| `unlockDate` | Date | **Yes** | When the capsule can be opened |
| `media` | File | No | Optional image/audio/video attachment |
| `generateAI` | Boolean | No | Whether to generate an AI story |

**Response:**
```json
{ "capsuleId": "abc123", "message": "Time capsule created!" }
```

### `GET /capsule/:id`

Retrieve a capsule. Returns `"locked"` (with countdown) or `"unlocked"` (with full content, story, video, reminders).

### `POST /generate-video`

Generate a cinematic video from uploaded images + optional audio.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `imagePaths` | String[] | **Yes** | Array of uploaded image paths |
| `audioPath` | String | No | Optional audio track path |
| `storyText` | String | No | Optional text overlay |

**Response:**
```json
{ "videoUrl": "/uploads/memory-1708000000.mp4" }
```

### `POST /capsule/:id/reminder`

Add a reminder to a capsule.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `reminderDate` | Date | **Yes** | Must be before unlock date |
| `reminderMsg` | String | No | Custom reminder message |

### `DELETE /capsule/:id/reminder/:reminderId`

Remove a specific reminder from a capsule.

### `POST /capsule/:id/ai-video`

Generate a Ken Burns zoom video from the capsule's uploaded image with personalized text overlay.

**Response:**
```json
{ "videoUrl": "/uploads/capsule-video-1708000000.mp4" }
```

### `GET /health`

Health check. Returns `{ "status": "ok" }`.

---

## 🎥 Demo Output (Input → Output)

### Input
- **Message:** *"Remember the rooftop conversations and the stars"*
- **Uploaded:** `rooftop.jpg` (1.2 MB photo), `voice-note.mp3` (audio recording)

### Output → AI Story
> *There was a day that felt different from the rest… They held up their phone, the screen glowing with a photo called rooftop.jpg — a snapshot frozen in time, capturing a moment words alone could never hold. Alongside sat an audio recording called voice-note.mp3, a voice note carrying the raw, unfiltered emotion of that day. The message they wrote was simple yet heavy with meaning: "Remember the rooftop conversations and the stars"…*

### Output → Summary
> *Your photo holds more than pixels — it holds a piece of who you were.*  
> *A voice note that carries the warmth of today into tomorrow.*  
> *"Remember the rooftop conversations…" — the spark that started this time capsule.*

### Output → Letter to Future Self
> *Dear Future Me, I saved 2 files for you — rooftop.jpg, voice-note.mp3. Look closely. That is not just data — that is a piece of your story, a moment you chose to freeze in time. When I wrote "Remember the rooftop conversations and the stars…" I meant every word. I hope you still feel that way — or even better, I hope you have grown beyond what I could imagine. Remember the campus, the friends, the late-night conversations. Do not forget who you were here. That person had courage. With love, Past You*

### Output → AI Video
> 12-second cinematic `.mp4` with Ken Burns zoom on `rooftop.jpg`, personalized text overlay: *"This photo holds a story only you know"*, fade in/out transitions.

---

## 📁 Project Structure

```
PiCloud/
├── client/                          # React frontend
│   ├── public/index.html
│   ├── src/
│   │   ├── App.js                   # Router & navigation
│   │   ├── index.js                 # Entry point
│   │   ├── index.css                # Global styles
│   │   ├── components/
│   │   │   └── CountdownTimer.js    # Reusable countdown component
│   │   └── pages/
│   │       ├── UploadMemoryPage.js  # AI Memory generator
│   │       ├── CreateCapsulePage.js # Create capsule + reminders + AI video (3 tabs)
│   │       └── ViewCapsulePage.js   # View locked/unlocked capsules
│   └── package.json
├── server/                          # Express backend
│   ├── index.js                     # Entry point, MongoDB connection, middleware
│   ├── routes/
│   │   └── capsuleRoutes.js         # All 7 API endpoints + content-aware AI helpers
│   ├── models/
│   │   └── Capsule.js               # Mongoose schema (message, media, reminders, AI fields)
│   ├── uploads/                     # Uploaded files (gitignored)
│   ├── .env                         # Environment variables (gitignored)
│   └── package.json
├── vercel.json                      # Vercel deployment config
├── .gitignore
└── README.md
```

---

## 👥 Team Members

| Name | Role |
|------|------|
| **Saniya Benny** | Full-Stack Developer |

---

## 📄 License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).

---

<p align="center">
  Made with ❤️ for campus memories that deserve to last forever.
</p>
