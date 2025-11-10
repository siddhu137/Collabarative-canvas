This document explains how the real-time collaborative drawing system is designed — from the data flow to how conflicts and performance are handled.

---

## 🔁 Data Flow Overview

+------------+ draw event +------------+ broadcast +------------+
| Browser | --------------------> | WebSocket | --------------------> | Clients |
| (Canvas) | (x, y, color, size) | Server | (same event data) | (All other)|
+------------+ +------------+ +------------+

**Step-by-step flow:**

1. The user presses and moves the mouse — the frontend captures stroke data (`x, y, color, width, tool`).
2. The event is sent via WebSocket to the Node.js server.
3. The server broadcasts this event to every other connected client.
4. All clients update their canvas instantly to reflect the new stroke.

---

## 🌐 WebSocket Protocol

Each WebSocket message is a simple JSON object.  
Below are the main message types exchanged between client and server:

| Message Type                | Direction        | Description                                           |
| --------------------------- | ---------------- | ----------------------------------------------------- |
| `draw_start`                | Client → Server  | User starts drawing (initial coordinates, tool info)  |
| `draw_move`                 | Client → Server  | Mouse move updates with stroke data                   |
| `draw_end`                  | Client → Server  | User lifts pen/mouse; stroke completed                |
| `draw_broadcast`            | Server → Clients | Broadcasts draw events to all connected users         |
| `undo` / `redo`             | Both             | Requests or broadcasts a global undo/redo             |
| `user_joined` / `user_left` | Server → Clients | Updates online user list                              |
| `cursor_move`               | Client ↔ Server  | Real-time cursor position updates for user indicators |

---

## 🔙 Undo/Redo Strategy

Undo/Redo is handled using a **shared command stack** approach:

- Every user action (stroke or erase) is stored as a command in a global array on the server.
- When any user performs “undo”, the server pops the last command and broadcasts a “remove stroke” event.
- “Redo” pushes the previously undone command back and replays it on all clients.
- This ensures all clients maintain a consistent view of the canvas.

👉 While this isn’t perfect for overlapping strokes, it’s simple, predictable, and real-time safe.

---

## ⚡ Performance Decisions

| Area                 | Optimization                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| **Canvas Rendering** | Drawing operations are batched — instead of sending pixel updates, we send minimal stroke data. |
| **Network**          | Only incremental coordinates are sent (not the entire canvas).                                  |
| **Memory**           | Old undo history is capped to prevent large memory growth.                                      |
| **Concurrency**      | WebSocket broadcasts are lightweight and event-driven.                                          |
| **Client FPS**       | Canvas drawing runs at native browser speed (no DOM overhead).                                  |

These decisions ensure the app stays smooth even with 15–20 simultaneous users drawing.

---

## ⚔️ Conflict Resolution

When multiple users draw in the same area:

- The most recent stroke simply overwrites the pixel visually (just like in Figma or whiteboard tools).
- There’s no “locking” or pixel ownership — real-time freedom is prioritized over strict version control.
- For critical overlap cases, undo/redo still works deterministically since every stroke has a unique `id`.

In short: **it’s eventual consistency for creative collaboration.**

---

## 📚 Future Improvements

- Add persistent storage (Redis or PostgreSQL) for saving sessions.
- Add per-user undo/redo rather than global stack.
- Introduce layer-based drawing for finer control.
- Add authentication and room creation (so multiple drawings can exist in parallel).

---

## 🧠 Final Thoughts

The core idea of this app is simplicity —  
minimal protocol, pure WebSocket communication, and a canvas-based UI that stays in sync with minimal delay.

It demonstrates practical real-time collaboration techniques while keeping the system approachable enough to explain in an interview.

---

**Author:** Shanmukha Sai  
**Date:** November 2025
