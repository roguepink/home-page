// 入力: 指でなぞって左右(なぞった分だけ動く)・キーボード
import { CONFIG } from './config.js';
import { Engine } from './engine.js';

export const Input = {
  dx: 0,                 // このコマで動かす量(世界の長さ)
  left: false, right: false,
  onKey: null,           // (code) => {}  ゲーム側が入れる
  onFirst: null,         // 最初にさわった時(音の用意)
  _id: null, _x: 0,

  init(el) {
    const first = () => { if (this.onFirst) { const f = this.onFirst; this.onFirst = null; f(); } };
    el.addEventListener('pointerdown', (e) => {
      first();
      if (this._id != null) return;
      this._id = e.pointerId; this._x = e.clientX;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* 古い端末 */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this._id) return;
      // 画面の横幅 = 道の幅 として、なぞった分だけ動かす
      const perPx = (CONFIG.ROAD_HALF * 2) / Math.min(Engine.w, Engine.h * 0.62);
      this.dx += (e.clientX - this._x) * perPx * CONFIG.DRAG_GAIN;
      this._x = e.clientX;
    });
    const up = (e) => { if (e.pointerId === this._id) this._id = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('keydown', (e) => {
      first();
      const c = e.code;
      if (c === 'ArrowLeft' || c === 'KeyA') this.left = true;
      else if (c === 'ArrowRight' || c === 'KeyD') this.right = true;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(c)) e.preventDefault();
      if (!e.repeat && this.onKey) this.onKey(c);
    });
    addEventListener('keyup', (e) => {
      const c = e.code;
      if (c === 'ArrowLeft' || c === 'KeyA') this.left = false;
      else if (c === 'ArrowRight' || c === 'KeyD') this.right = false;
    });
    addEventListener('blur', () => { this.left = this.right = false; this._id = null; });
  },

  // このコマの左右の動き(世界の長さ)を取り出す
  take(dtReal) {
    let d = this.dx; this.dx = 0;
    if (this.left) d -= CONFIG.MOVE_SPEED * 0.8 * dtReal;
    if (this.right) d += CONFIG.MOVE_SPEED * 0.8 * dtReal;
    return d;
  },
};
