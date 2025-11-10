let canvas, ctx;
let drawing = false;
let currentStroke = null;
const remoteStrokesBuffer = [];
let localRoomId = "main";
let localUserName = "Anonymous";

function initCanvas() {
  canvas = document.getElementById("drawingCanvas");
  ctx = canvas.getContext("2d");
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("touchstart", (e) => e.preventDefault(), {
    passive: false,
  });
}

function resizeCanvas() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w;
  canvas.height = h;
  requestStateSync();
}

function onPointerDown(e) {
  drawing = true;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  currentStroke = {
    id: null,
    color: window.currentColor || "#000",
    width: Number(window.currentWidth || 3),
    points: [{ x, y }],
    author: localUserName,
  };

  ctx.beginPath();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = currentStroke.color;
  ctx.lineWidth = currentStroke.width;
  ctx.moveTo(x, y);
}
function onPointerMove(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  if (window.socket && window.socket.connected) {
    window.socket.emit("cursor", { roomId: localRoomId, cursor: { x, y } });
  }

  if (!drawing || !currentStroke) return;
  currentStroke.points.push({ x, y });

  ctx.lineTo(x, y);
  ctx.stroke();
}

function onPointerUp(e) {
  if (!drawing || !currentStroke) return;
  drawing = false;

  if (window.socket && window.socket.connected) {
    window.socket.emit("drawing", {
      roomId: localRoomId,
      stroke: currentStroke,
    });
  }

  currentStroke = null;
}

function drawStroke(stroke) {
  if (!stroke || !stroke.points || stroke.points.length === 0) return;
  ctx.beginPath();
  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const pts = stroke.points;
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.stroke();
}

function redrawAll(strokes) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!strokes) return;
  for (const s of strokes) {
    drawStroke(s);
  }
}

function requestStateSync() {
  if (window.socket && window.socket.connected) {
    window.socket.emit("request-sync", { roomId: localRoomId });
  }
}

window.canvasAPI = {
  initCanvas,
  drawStroke,
  redrawAll,
  setRoomInfo(roomId, userName) {
    localRoomId = roomId || "main";
    localUserName = userName || "Anonymous";
  },
};
