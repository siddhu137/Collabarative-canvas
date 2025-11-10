class Rooms {
  constructor() {
    this.rooms = new Map();
  }

  ensureRoom(roomId) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, { users: new Map(), drawingState: null });
    }
  }

  addUserToRoom(roomId, socketId, name = "Anonymous") {
    this.ensureRoom(roomId);
    this.rooms.get(roomId).users.set(socketId, { name });
  }

  removeUserFromRoom(roomId, socketId) {
    if (!this.rooms.has(roomId)) return;
    const r = this.rooms.get(roomId);
    r.users.delete(socketId);

    if (r.users.size === 0) {
      this.rooms.delete(roomId);
    }
  }

  getUserList(roomId) {
    if (!this.rooms.has(roomId)) return [];
    const arr = [];
    for (const [id, info] of this.rooms.get(roomId).users.entries()) {
      arr.push({ id, name: info.name });
    }
    return arr;
  }

  setDrawingState(roomId, drawingState) {
    this.ensureRoom(roomId);
    this.rooms.get(roomId).drawingState = drawingState;
  }

  getDrawingState(roomId) {
    if (!this.rooms.has(roomId)) return null;
    return this.rooms.get(roomId).drawingState;
  }
}

module.exports = Rooms;
