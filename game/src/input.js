// Keyboard and mouse input, in canvas coordinates (1280x720).
// Keys are edge-triggered: wasPressed() is true for exactly one frame.
import { VIEW_W, VIEW_H } from './config.js';
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.held = new Set();
    this.pressed = new Set();
    this.pointerX = VIEW_W / 2;
    this.pointerY = VIEW_H / 2;
    this.pointerDown = false;
    this.clicked = false; // a fresh click anywhere on the canvas
    this.clickedButton = null; // id of a button the click landed on
    this.buttons = []; // {id, x, y, w, h}, rebuilt every frame by the renderer
    this._bind();
  }
  _bind() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());
    this.canvas.addEventListener('pointermove', (e) => this._track(e));
    this.canvas.addEventListener('pointerdown', (e) => {
      this._track(e);
      this.pointerDown = true;
    });
    this.canvas.addEventListener('pointerup', (e) => {
      this._track(e);
      this.pointerDown = false;
      this.clicked = true;
      for (const b of this.buttons) {
        if (this.pointerX >= b.x && this.pointerX <= b.x + b.w &&
            this.pointerY >= b.y && this.pointerY <= b.y + b.h) {
          this.clickedButton = b.id;
          break;
        }
      }
    });
  }
  // Map a browser pointer event onto the 1280x720 canvas, however it is scaled.
  _track(e) {
    const r = this.canvas.getBoundingClientRect();
    this.pointerX = ((e.clientX - r.left) / r.width) * VIEW_W;
    this.pointerY = ((e.clientY - r.top) / r.height) * VIEW_H;
  }
  isHeld(code) { return this.held.has(code); }
  wasPressed(code) { return this.pressed.has(code); }
  anyOf(codes) { return codes.some((c) => this.pressed.has(c)); }
  // Call once per frame after the game has read the input.
  // Buttons stay: the renderer rebuilds them each frame (see render()).
  endFrame() {
    this.pressed.clear();
    this.clicked = false;
    this.clickedButton = null;
  }
}

