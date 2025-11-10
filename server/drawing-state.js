const { v4: uuidv4 } = require("uuid");

class DrawingState {
  constructor() {
    this.strokes = [];
    this.redoStack = [];
  }

  pushStroke(stroke) {
    if (!stroke.id) stroke.id = uuidv4();
    this.strokes.push(stroke);
    this.redoStack = [];
    return stroke;
  }

  undo() {
    if (this.strokes.length === 0) return null;
    const stroke = this.strokes.pop();
    this.redoStack.push(stroke);
    return stroke;
  }

  redo() {
    if (this.redoStack.length === 0) return null;
    const stroke = this.redoStack.pop();
    this.strokes.push(stroke);
    return stroke;
  }

  clear() {
    this.redoStack = [];
    this.strokes = [];
  }

  getCurrentState() {
    return {
      strokes: this.strokes.slice(),
    };
  }
}

module.exports = DrawingState;
