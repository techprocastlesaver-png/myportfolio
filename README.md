# 💬 Real-Time Chat Application

A modern real-time chat application built with **React**, **Socket.IO**, and **Express**. Supports text messages, media attachments (images, audio, video), voice notes, and profile pictures.

![Chat App Preview](https://img.shields.io/badge/status-active-success)
![React](https://img.shields.io/badge/React-18.2-blue)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.7-black)

---

## 🚀 Features

- **Real-time messaging** — instant message delivery via WebSockets
- **Room-based chat** — join rooms with a unique room ID
- **Profile pictures** — upload a custom avatar that appears next to your messages
- **Media support** — send and receive:
  - 📸 **Images**
  - 🎬 **Videos**
  - 🔊 **Audio files**
  - 🎤 **Voice notes** (recorded directly in the browser)
- **Responsive UI** — clean WhatsApp-inspired design
- **Auto-reconnect** — automatically re-joins rooms after connection drops

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Socket.IO Client |
| **Backend** | Node.js, Express, Socket.IO |
| **Styling** | Inline CSS (no external UI framework) |

---

## 📦 Project Structure

```
chat-app/
├── client/                 # React frontend (Vite)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx       # Entry point
│       ├── App.jsx        # Main chat component
│       └── index.css      # Global styles
└── server/                 # Express backend
    ├── index.js           # Socket.IO server
    └── package.json
```

---

## ⚙️ Getting Started

### Prerequisites

- **Node.js** (v16+ recommended)
- **npm** or **yarn**

### 1. Clone the repository

```bash
git clone https://github.com/techprocastlesaver-png/myportfolio.git
cd myportfolio
```

> Note: If you cloned this as a portfolio repo, you can also just copy the `client/` and `server/` folders into a fresh project directory.

### 2. Install dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies (in a new terminal)
cd ../client
npm install
```

### 3. Start the server

```bash
# From the server/ directory
node index.js
```

Server runs on **http://localhost:5001**

### 4. Start the client

```bash
# From the client/ directory (in a new terminal)
npm run dev
```

Client runs on **http://localhost:3000**

### 5. Use the app

1. Open **http://localhost:3000** in your browser
2. Upload a profile picture (optional)
3. Enter a **username** and **room ID**
4. Click **Join Room**
5. Start chatting! Use the **📎** button to attach media or **🎤** to record voice notes

---

## 📡 Socket.IO Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `join_room` | Client → Server | `{ roomId, username, avatar }` | Join a chat room |
| `send_message` | Client → Server | `{ roomId, user, avatar, type, message, fileName }` | Send a message |
| `receive_message` | Server → Client | Same as above | Broadcast to all users in room |

### Message Types

- `text` — plain text message
- `image` — image attachment (base64)
- `video` — video attachment (base64)
- `audio` — audio file or voice note (base64)

---

## 🌐 Deployment

To deploy this app:

1. **Deploy the backend** to a platform like Render, Railway, or Fly.io
2. **Deploy the frontend** to Vercel, Netlify, or any static host
3. Update the Socket.IO connection URL in `client/src/App.jsx` to point to your deployed backend

Example:
```js
const socket = io('https://your-backend-url.com')
```

---

## 🧑‍💻 Author

Built by [techprocastlesaver-png](https://github.com/techprocastlesaver-png)

---

## 📝 License

MIT — feel free to use and modify!