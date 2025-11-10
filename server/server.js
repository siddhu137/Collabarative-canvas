const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const Rooms = require("./rooms");
const DrawingState = require("./drawing-state");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, "../client")));

const rooms = new Rooms();

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("join-room", ({ roomId, userName }) => {
    if (!roomId) roomId = "main";
    socket.join(roomId);
    rooms.addUserToRoom(roomId, socket.id, userName || "Anonymous");

    if (!rooms.getDrawingState(roomId)) {
      rooms.setDrawingState(roomId, new DrawingState());
    }
    const state = rooms.getDrawingState(roomId).getCurrentState();
    socket.emit("sync-state", { strokes: state.strokes });

    socket.to(roomId).emit("user-joined", {
      id: socket.id,
      userName: userName || "Anonymous",
    });

    // Send updated user list
    io.in(roomId).emit("user-list", rooms.getUserList(roomId));
    console.log(`${socket.id} joined room ${roomId}`);
  });

  socket.on("drawing", ({ roomId = "main", stroke }) => {
    const ds = rooms.getDrawingState(roomId);
    if (ds && stroke) {
      ds.pushStroke(stroke);
      socket.to(roomId).emit("drawing", { stroke });
    }
  });
  socket.on("cursor", ({ roomId = "main", cursor }) => {
    socket.to(roomId).emit("cursor", { id: socket.id, cursor });
  });
  socket.on("undo", ({ roomId = "main" }) => {
    const ds = rooms.getDrawingState(roomId);
    if (!ds) return;
    const undone = ds.undo();
    if (undone) {
      io.in(roomId).emit("undo", { strokeId: undone.id });
    }
  });

  socket.on("redo", ({ roomId = "main" }) => {
    const ds = rooms.getDrawingState(roomId);
    if (!ds) return;
    const redone = ds.redo();
    if (redone) {
      io.in(roomId).emit("drawing", { stroke: redone });
    }
  });

  socket.on("clear-canvas", ({ roomId = "main" }) => {
    const ds = rooms.getDrawingState(roomId);
    if (!ds) return;
    ds.clear();
    io.in(roomId).emit("clear-canvas");
  });

  socket.on("request-sync", ({ roomId = "main" }) => {
    const ds = rooms.getDrawingState(roomId);
    if (!ds) return;
    socket.emit("sync-state", { strokes: ds.getCurrentState().strokes });
  });

  socket.on("disconnecting", () => {
    const roomsJoined = Object.keys(socket.rooms).filter(
      (r) => r !== socket.id
    );
    roomsJoined.forEach((roomId) => {
      rooms.removeUserFromRoom(roomId, socket.id);
      socket.to(roomId).emit("user-disconnected", { id: socket.id });
      io.in(roomId).emit("user-list", rooms.getUserList(roomId));
    });
  });

  socket.on("disconnect", () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
