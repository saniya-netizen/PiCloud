# Memory Vault – Future Me Campus Time Capsule

> **"Message today. Discover tomorrow."**

A full-stack MERN hackathon project with AI integration (OpenAI Whisper + GPT).

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 18+ |
| MongoDB | Running on `localhost:27017` (or update `.env`) |
| OpenAI API Key | [Get one here](https://platform.openai.com/api-keys) |

### 1. Configure environment

Edit `server/.env` and add your OpenAI key:

```
OPENAI_API_KEY=sk-your-real-key-here
```

### 2. Start the backend

```bash
cd server
npm install      # already done if you followed setup
npm run dev      # or: npm start
```

Server runs on **http://localhost:5000**

### 3. Start the frontend

```bash
cd client
npm install      # already done if you followed setup
npm start
```

React app runs on **http://localhost:3000**

---

## 🏗️ Project Structure

```
Root
 ├── server/
 │     ├── models/Capsule.js       # Mongoose schema
 │     ├── routes/capsuleRoutes.js  # API endpoints
 │     ├── uploads/                 # Uploaded files (auto-created)
 │     ├── index.js                 # Express entry point
 │     └── .env                     # Environment variables
 │
 └── client/
       └── src/
             ├── pages/
             │     ├── UploadMemoryPage.js   # AI Memory Vault
             │     ├── CreateCapsulePage.js   # Create time capsule
             │     └── ViewCapsulePage.js     # View / unlock capsule
             ├── components/
             │     └── CountdownTimer.js      # Reusable countdown
             ├── App.js                       # Router + layout
             ├── index.js                     # React entry
             └── index.css                    # Global styles
```

---

## 📡 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `POST` | `/generate-memory` | Upload images + audio → AI generates transcript, story, summary, letter |
| `POST` | `/create-capsule` | Create a time capsule with message, media, unlock date |
| `GET` | `/capsule/:id` | View capsule (locked countdown or unlocked content) |

---

## ✨ Features

- **AI Memory Vault** – Upload voice notes & images; Whisper transcribes, GPT writes a nostalgic story
- **Time Capsule** – Write a message to future you with a date lock
- **Live Countdown** – Real-time countdown timer until unlock
- **AI Story Generation** – Optional GPT-powered emotional story from your message
- **Vault Animation** – 60-second sealed vault with smooth reveal animation
- **Fallback Support** – If Whisper fails, users can type their memory manually

---

## 🛠️ Tech Stack

**Frontend:** React · React Router · Axios · CSS  
**Backend:** Node.js · Express · Multer · Mongoose  
**AI:** OpenAI Whisper (speech-to-text) · GPT-3.5-Turbo (story generation)  
**Database:** MongoDB

---

## 📝 Notes

- No authentication (hackathon MVP)
- Files stored locally in `server/uploads/`
- Vault countdown is 60 seconds (adjustable in `UploadMemoryPage.js`)
- Capsule unlock is date-based, checked on each view request
