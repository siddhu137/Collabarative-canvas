# Real-Time Collaborative Drawing Canvas

A simple yet powerful multi-user drawing app that allows people to draw together in real time on a shared canvas. Each user's strokes appear live, with support for brush, eraser, color selection, stroke width adjustment, and undo/redo operations that work across all connected users.

---

## Table of Contents

- Setup Instructions
- Testing
- How It Works
- Features
- Known Limitations / Bugs
- Time Spent
- What You’ll Learn From This Project
- Author

---

## Setup Instructions

1. Clone the repository

```bash
git clone https://github.com/yourusername/realtime-drawing-app.git
cd realtime-drawing-app
```

2. Install dependencies

```bash
npm install
```

3. Run the app

```bash
npm start
```

By default, the app runs on http://localhost:3000.

---

## Testing

Open the app in two or more browser windows or tabs. Each tab will act as a unique user with its own assigned color. Try drawing simultaneously to see the real-time synchronization in action.

---

## How It Works

- Each client connects to a Node.js WebSocket server (Socket.io).
- When a user draws, small line segments (stroke updates) are broadcast to all connected clients.
- All canvases stay synchronized in real time.
- Undo/Redo operations are shared globally — when one user undoes an action, everyone sees it.

---

## Features

- Brush tool with adjustable size and color
- Eraser tool
- Undo / Redo (global across users)
- Live user indicators
- Real-time WebSocket sync (Socket.io)
- Conflict handling for overlapping drawings
- User management with live online list

---

## Known Limitations / Bugs

- Minor delay (~50–100 ms) when many users draw simultaneously (expected under load).
- Undo/Redo may not perfectly revert overlapping strokes if users draw at the same pixel range.
- The eraser tool behaves like a white brush rather than restoring transparent pixels.
- No persistent storage yet (drawings are lost on page reload).

---

## Time Spent

- Planning & Architecture: 1.5 hours
- Frontend Canvas Implementation: 3 hours
- WebSocket Setup & Sync Logic: 2 hours
- Undo/Redo + Conflict Handling: 2.5 hours
- Testing & Debugging: 1 hour
- Documentation & Cleanup: 1 hour

Total: ~10 hours of focused work.

---

## What You’ll Learn From This Project

- How real-time systems synchronize visual states between users
- How to efficiently draw on canvas and handle high-frequency input
- How to design a lightweight collaborative protocol over WebSockets
- The challenges of distributed undo/redo systems

---

Shanmukha Sai  
B.Tech CSE, NIT Silchar  
Focused on full-stack development, real-time web apps, and performance-driven systems.
