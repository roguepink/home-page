// 見た目の効果: 光のつぶ・輪・光の柱・いなずま・ダメージの数字・画面のひかり。
//   光って見せるのは「加算の板」(後処理は使わない)。同じ板はまとめて1回で描く。
import * as THREE from '../vendor/three/build/three.module.js';
import { CONFIG } from './config.js';
import { Engine, Batch } from './engine.js';
import { canvasTex } from './geo.js';
import { rnd } from './util.js';

const _col = new THREE.Color(), cache = {};
// '#rrggbb' → [r,g,b](光の計算用の値)
export function rgb(hex) {
  let c = cache[hex];
  if (!c) { _col.set(hex); c = cache[hex] = [_col.r, _col.g, _col.b]; }
  return c;
}

const parts = [], rings = [], pillars = [], bolts = [];
let numEls = [], numI = 0, numBudget = 0, flashEl = null;

export const Fx = {
  glow: null, ring: null, disc: null, warn: null, warnRect: null, shadow: null, cres: null, beam: null, line: null,

  init() {
    const glowT = canvasTex(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.75)'); g.addColorStop(0.6, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    const ringT = canvasTex(128, 128, (c) => {
      c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 16; c.beginPath(); c.arc(64, 64, 52, 0, 6.283); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 55, 0, 6.283); c.stroke();
    });
    const discT = canvasTex(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,0.75)'); g.addColorStop(0.8, 'rgba(255,255,255,0.9)'); g.addColorStop(0.92, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    const softT = canvasTex(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.6, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    const rectT = canvasTex(64, 64, (c) => {
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(2, 2, 60, 60);
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.strokeRect(3, 3, 58, 58);
    });
    const cresT = canvasTex(128, 64, (c) => {
      // 三日月(上が進む向き)
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = ['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.6)', '#fff'][i]; c.lineWidth = [22, 12, 5][i]; c.lineCap = 'round';
        c.beginPath(); c.ellipse(64, 70, 52, 52, 0, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
      }
    });
    const beamT = canvasTex(32, 64, (c) => {
      const g = c.createLinearGradient(0, 0, 32, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 32, 64);
      const g2 = c.createLinearGradient(0, 0, 0, 64);
      g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.5, 'rgba(0,0,0,0)');
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, 32, 64);
    });
    const lineT = canvasTex(16, 64, (c) => {
      const g = c.createLinearGradient(0, 0, 16, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 16, 64);
    });
    const add = (map, extra) => new THREE.MeshBasicMaterial(Object.assign({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }, extra || {}));
    const quad = new THREE.PlaneGeometry(1, 1);
    const flat = new THREE.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
    const tall = new THREE.PlaneGeometry(1, 1); tall.translate(0, 0.5, 0);
    this.shadow = new Batch(flat, new THREE.MeshBasicMaterial({ map: softT, transparent: true, depthWrite: false }), 140, { colors: false, order: 1 });
    this.warn = new Batch(flat, new THREE.MeshBasicMaterial({ map: discT, transparent: true, opacity: 0.62, depthWrite: false, fog: false }), 70, { order: 2 });
    this.warnRect = new Batch(flat, new THREE.MeshBasicMaterial({ map: rectT, transparent: true, opacity: 0.55, depthWrite: false, fog: false }), 40, { order: 2 });
    this.disc = new Batch(flat, add(glowT), 60, { order: 3 });
    this.ring = new Batch(flat, add(ringT), 60, { order: 3 });
    this.cres = new Batch(flat, add(cresT, { side: THREE.DoubleSide }), 90, { order: 5 });
    this.line = new Batch(flat, add(lineT, { side: THREE.DoubleSide }), 160, { order: 5 });
    this.beam = new Batch(tall, add(beamT), 24, { order: 6 });
    this.glow = new Batch(quad, add(glowT), 760, { order: 7 });
    // 数字(DOM を使い回す)
    const host = document.getElementById('floats');
    for (let i = 0; i < CONFIG.MAX_NUMBERS; i++) { const d = document.createElement('div'); d.className = 'num'; host.appendChild(d); numEls.push(d); }
    flashEl = document.getElementById('flash');
  },

  clear() { parts.length = 0; rings.length = 0; pillars.length = 0; bolts.length = 0; },

  // ---- ためておく効果(時間で消える)
  burst(x, y, z, hex, n = 8, speed = 4, size = 0.4, life = 0.5) {
    const c = rgb(hex);
    for (let i = 0; i < n && parts.length < CONFIG.MAX_PARTICLES; i++) {
      const a = Math.random() * 6.283, u = Math.random() * 2 - 0.6, s = speed * (0.4 + Math.random() * 0.8);
      parts.push({ x, y, z, vx: Math.cos(a) * s, vy: u * s * 0.7 + 1.5, vz: Math.sin(a) * s, life: life * (0.6 + Math.random() * 0.6), max: life, size: size * (0.6 + Math.random() * 0.8), c, g: 9 });
    }
  },
  spark(x, y, z, hex, size = 0.4, life = 0.3, vy = 0) {
    if (parts.length >= CONFIG.MAX_PARTICLES) return;
    parts.push({ x, y, z, vx: 0, vy, vz: 0, life, max: life, size, c: rgb(hex), g: 0 });
  },
  // 上へ のぼる光(回復・レベルアップ)
  rise(x, z, hex, n = 8, spread = 0.6) {
    const c = rgb(hex);
    for (let i = 0; i < n && parts.length < CONFIG.MAX_PARTICLES; i++)
      parts.push({ x: x + rnd(-spread, spread), y: rnd(0.1, 0.8), z: z + rnd(-spread, spread), vx: 0, vy: rnd(1.5, 3.5), vz: 0, life: rnd(0.5, 0.9), max: 0.9, size: rnd(0.2, 0.4), c, g: 0 });
  },
  ringOut(x, z, r0, r1, life, hex) { if (rings.length < 50) rings.push({ x, z, r0, r1, life, max: life, c: rgb(hex) }); },
  pillar(x, z, hex, life = 0.6, w = 1.4, h = 10) { if (pillars.length < 20) pillars.push({ x, z, w, h, life, max: life, c: rgb(hex) }); },
  // いなずま(点から点へ ジグザグ)
  bolt(x0, y0, z0, x1, y1, z1, hex, life = 0.18, w = 0.35) {
    if (bolts.length > 40) return;
    const n = 4, pts = [[x0, y0, z0]];
    for (let i = 1; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t + rnd(-0.5, 0.5), y0 + (y1 - y0) * t, z0 + (z1 - z0) * t + rnd(-0.5, 0.5)]); }
    pts.push([x1, y1, z1]);
    bolts.push({ pts, life, max: life, w, c: rgb(hex) });
  },

  // ---- 数字(世界の位置から 画面の位置へ)。cls: '' ふつう / 'crit' 会心 / 'heal' 回復 / 'hurt' 受けた / 'gold' / 'big'
  num(x, y, z, text, cls = '') {
    if (numBudget <= 0 && cls === '') return;
    numBudget--;
    const p = Engine.toScreen(x, y, z); if (!p.ok) return;
    const el = numEls[numI]; numI = (numI + 1) % numEls.length;
    if (!el.animate) return;
    el.textContent = text; el.className = 'num ' + cls;
    const jx = (Math.random() - 0.5) * 22;
    el.style.left = (p.x + jx).toFixed(0) + 'px'; el.style.top = p.y.toFixed(0) + 'px';
    const big = cls === 'crit' || cls === 'big';
    el.animate([
      { transform: 'translate(-50%,-50%) scale(' + (big ? 1.9 : 1.4) + ')', opacity: 1 },
      { transform: 'translate(-50%,-110%) scale(1)', opacity: 1, offset: 0.25 },
      { transform: 'translate(-50%,-190%) scale(0.9)', opacity: 0 },
    ], { duration: big ? 820 : 620, easing: 'ease-out', fill: 'forwards' });
  },
  flash(color = '#fff', alpha = 0.5, ms = 220) {
    if (!flashEl || !flashEl.animate) return;
    flashEl.style.background = color;
    flashEl.animate([{ opacity: alpha }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
  },

  update(dt, scroll) {
    numBudget = Math.min(10, numBudget + dt * 45);
    const dz = scroll * dt;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + dz;
      if (p.y < 0.05 && p.g) { p.y = 0.05; p.vy *= -0.4; }
    }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.life -= dt; r.z += dz; if (r.life <= 0) rings.splice(i, 1); }
    for (let i = pillars.length - 1; i >= 0; i--) { const r = pillars[i]; r.life -= dt; r.z += dz; if (r.life <= 0) pillars.splice(i, 1); }
    for (let i = bolts.length - 1; i >= 0; i--) { const r = bolts[i]; r.life -= dt; if (r.life <= 0) bolts.splice(i, 1); }
  },

  // ---- 描く(毎コマ: begin → ほかのファイルが add → draw → end)
  begin() {
    this.glow.begin(); this.ring.begin(); this.disc.begin(); this.warn.begin(); this.warnRect.begin();
    this.shadow.begin(); this.cres.begin(); this.beam.begin(); this.line.begin();
  },
  // カメラに向いた光の玉
  g(x, y, z, size, c, k = 1) { this.glow.add(x, y, z, size, size, 1, 0, -Engine.pitch, 0, c[0] * k, c[1] * k, c[2] * k); },
  // 地面の線(x0,z0 → x1,z1)
  seg(x0, y, z0, x1, z1, w, c, k = 1) {
    const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
    this.line.add((x0 + x1) / 2, y, (z0 + z1) / 2, w, 1, len, Math.atan2(dx, dz), 0, 0, c[0] * k, c[1] * k, c[2] * k);
  },
  draw() {
    for (const p of parts) { const k = Math.min(1, p.life / p.max * 1.6); this.g(p.x, p.y, p.z, p.size * (0.5 + 0.5 * k), p.c, k); }
    for (const r of rings) { const t = 1 - r.life / r.max, rad = r.r0 + (r.r1 - r.r0) * t, k = 1 - t; this.ring.add(r.x, 0.08, r.z, rad * 2, 1, rad * 2, 0, 0, 0, r.c[0] * k, r.c[1] * k, r.c[2] * k); }
    for (const r of pillars) { const k = r.life / r.max; this.beam.add(r.x, 0, r.z, r.w * (0.6 + 0.4 * k), r.h, 1, 0, 0, 0, r.c[0] * k, r.c[1] * k, r.c[2] * k); this.disc.add(r.x, 0.06, r.z, r.w * 2.4, 1, r.w * 2.4, 0, 0, 0, r.c[0] * k, r.c[1] * k, r.c[2] * k); }
    for (const b of bolts) { const k = b.life / b.max; for (let i = 0; i < b.pts.length - 1; i++) { const a = b.pts[i], d = b.pts[i + 1]; this.seg(a[0], (a[1] + d[1]) / 2, a[2], d[0], d[2], b.w, b.c, k); } }
  },
  end() {
    this.glow.end(); this.ring.end(); this.disc.end(); this.warn.end(); this.warnRect.end();
    this.shadow.end(); this.cres.end(); this.beam.end(); this.line.end();
  },
};
