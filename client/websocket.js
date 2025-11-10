let socket;

function initSocket() {
  socket = io();
  window.socket = socket;

  socket.on("connect", () => {
    console.log("connected to server", socket.id);
    const room = document.getElementById("roomInput").value || "main";
    const name = document.getElementById("nameInput").value || "Anon";
    socket.emit("join-room", { roomId: room, userName: name });
    canvasAPI.setRoomInfo(room, name);
  });
  socket.on("drawing", ({ stroke }) => {
    canvasAPI.drawStroke(stroke);
  });
  socket.on("undo", ({ strokeId }) => {
    socket.emit("request-sync", {
      roomId: document.getElementById("roomInput").value || "main",
    });
  });

  socket.on("clear-canvas", () => {
    const canvasEl = document.getElementById("drawingCanvas");
    const ctx = canvasEl.getContext("2d");
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  });

  socket.on("user-list", (list) => {
    const ul = document.getElementById("usersList");
    ul.innerHTML = "";
    for (const u of list) {
      const li = document.createElement("li");
      li.textContent = u.name + (u.id === socket.id ? " (you)" : "");
      ul.appendChild(li);
    }
  });

  socket.on("sync-state", ({ strokes }) => {
    canvasAPI.redrawAll(strokes);
  });

  socket.on("cursor", ({ id, cursor }) => {
    showRemoteCursor(id, cursor);
  });

  socket.on("user-joined", ({ id, userName }) => {
    console.log(`${userName} joined (${id})`);
  });

  socket.on("user-disconnected", ({ id }) => {
    removeRemoteCursor(id);
    console.log(`user disconnected: ${id}`);
  });
}

function sendDrawing(data) {
  if (socket && socket.connected) {
    socket.emit("drawing", data);
  }
}

function sendUndo(roomId) {
  if (socket && socket.connected) socket.emit("undo", { roomId });
}
function sendRedo(roomId) {
  if (socket && socket.connected) socket.emit("redo", { roomId });
}
function sendClear(roomId) {
  if (socket && socket.connected) socket.emit("clear-canvas", { roomId });
}

window.socketAPI = {
  initSocket,
  sendDrawing,
  sendUndo,
  sendRedo,
  sendClear,
};

function showRemoteCursor(id, cursor) {
  const container = document.getElementById("cursors");
  let el = document.getElementById("cursor-" + id);
  if (!el) {
    el = document.createElement("div");
    el.id = "cursor-" + id;
    el.className = "cursor-dot";
    el.style.background = getColorForId(id);
    el.textContent = "";
    container.appendChild(el);
  }
  el.style.left = cursor.x + "px";
  el.style.top = cursor.y + "px";
}

function removeRemoteCursor(id) {
  const el = document.getElementById("cursor-" + id);
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

function getColorForId(id) {
  const colors = [
    "#e74c3c",
    "#3498db",
    "#2ecc71",
    "#f39c12",
    "#9b59b6",
    "#1abc9c",
  ];
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return colors[sum % colors.length];
}
