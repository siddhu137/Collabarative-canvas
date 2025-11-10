window.addEventListener("load", () => {
  window.socketAPI.initSocket();
  window.canvasAPI.initCanvas();

  const roomInput = document.getElementById("roomInput");
  const nameInput = document.getElementById("nameInput");
  const joinBtn = document.getElementById("joinBtn");
  const undoBtn = document.getElementById("undoBtn");
  const redoBtn = document.getElementById("redoBtn");
  const clearBtn = document.getElementById("clearBtn");
  const colorPicker = document.getElementById("colorPicker");
  const strokeWidth = document.getElementById("strokeWidth");

  window.currentColor = colorPicker.value;
  window.currentWidth = strokeWidth.value;

  colorPicker.addEventListener(
    "input",
    (e) => (window.currentColor = e.target.value)
  );
  strokeWidth.addEventListener(
    "input",
    (e) => (window.currentWidth = e.target.value)
  );

  joinBtn.addEventListener("click", () => {
    const room = roomInput.value || "main";
    const name = nameInput.value || "Anonymous";
    window.socket.emit("join-room", { roomId: room, userName: name });
    window.canvasAPI.setRoomInfo(room, name);
  });

  undoBtn.addEventListener("click", () => {
    const room = roomInput.value || "main";
    window.socketAPI.sendUndo(room);
  });

  redoBtn.addEventListener("click", () => {
    const room = roomInput.value || "main";
    window.socketAPI.sendRedo(room);
  });

  clearBtn.addEventListener("click", () => {
    const room = roomInput.value || "main";
    window.socketAPI.sendClear(room);
  });
});
