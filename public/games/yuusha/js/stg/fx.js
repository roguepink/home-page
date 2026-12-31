// 見た目の効果(シューティング版): 光の玉・輪・線・影・つぶ・画面の字。
//   空を飛ぶので、板は「カメラに向く」か「隊のいる面に平行」に置く。同じ板は まとめて1回で描く。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine, Batch } from '../engine.js';
import { canvasTex, P, merge, ico } from '../geo.js';
import { S, bendy, lam, View } from './core.js';
import { C } from './cfg.js';

const _col = new THREE.Color(), cache = {};
export function rgb(hex) {
  let c = cache[hex];
  if (!c) { _col.set(hex); c = cache[hex] = [_col.r, _col.g, _col.b]; }
  return c;
}
export const WHITE = [1, 1, 1];

// ---- 光の かさなりの 上限: 画面を ます目に分け、1ますに 足してよい明るさを LIT まで にする。
//   先に描いた物(敵・弾・ボスの弱点)が 先に つかい、あとの物(自分たちの光・つぶ)は のこりだけ。→ ボスの体と 敵の弾が 白くとばない
const GLOW = 0.72, LIT = 0.85, GN = 24, lit = new Float32Array(GN * GN), CELL = 0.075;
const parts = [], waves = [], chips = [], pops = [];      // chips = かけら(s)・しずく(d)・もや(p) / pops = ひろがって 消える輪
let numEls = [], numI = 0, flashEl = null, sumP = null;
const held = {}, busy = [];      // いま出ている字の 場所(重ならないように)
const MAXP = 320;

export const Fx = {
  glow: null, ring: null, line: null, shadow: null, gring: null, gdisc: null, streak: null,
  hglow: null, hring: null, hline: null,       // いつも手前に見える(ねらい・印・胸の光)

  init() {
    const glowT = canvasTex(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.75)'); g.addColorStop(0.6, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    const ringT = canvasTex(128, 128, (c) => {
      c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 14; c.beginPath(); c.arc(64, 64, 53, 0, 6.283); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 55, 0, 6.283); c.stroke();
    });
    // ほそい線の輪(弾が 着く所)
    const thinT = canvasTex(128, 128, (c) => { c.strokeStyle = 'rgba(30,0,30,0.55)'; c.lineWidth = 8; c.beginPath(); c.arc(64, 64, 57, 0, 6.283); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(64, 64, 57, 0, 6.283); c.stroke(); });
    // 印(ロックオン): 輪 + 4つの つめ
    const markT = canvasTex(128, 128, (c) => {
      c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; c.beginPath(); c.arc(64, 64, 50, a - 0.5, a + 0.5); c.stroke(); }
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.moveTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); c.lineTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38); c.stroke(); }
    });
    // ねらい(照準): 丸い輪では なく、4つの かど + まん中の 十字(くぐる輪・アイテムと まちがえない)
    const aimT = canvasTex(128, 128, (c) => {
      c.lineCap = 'round';
      for (const [w, col] of [[11, 'rgba(10,20,40,0.55)'], [6, '#fff']]) { c.strokeStyle = col; c.lineWidth = w;
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; c.beginPath(); c.arc(64, 64, 54, a - 0.46, a + 0.46); c.stroke(); }
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.moveTo(64 + Math.cos(a) * 18, 64 + Math.sin(a) * 18); c.lineTo(64 + Math.cos(a) * 7, 64 + Math.sin(a) * 7); c.stroke(); } }
    });
    // アイテムの泡(とる物は ぜんぶ これに 入っている): うすい 中身 + はっきりした ふち + つや
    const bubT = canvasTex(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 20, 64, 64, 58); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.8, 'rgba(255,255,255,0.30)'); g.addColorStop(1, 'rgba(255,255,255,0.55)');
      c.fillStyle = g; c.beginPath(); c.arc(64, 64, 58, 0, 6.283); c.fill();
      c.strokeStyle = 'rgba(0,40,20,0.5)'; c.lineWidth = 9; c.beginPath(); c.arc(64, 64, 57, 0, 6.283); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 57, 0, 6.283); c.stroke();
      c.lineCap = 'round'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 44, Math.PI * 1.12, Math.PI * 1.42); c.stroke();
    });
    const softT = canvasTex(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    const discT = canvasTex(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(0.8, 'rgba(255,255,255,0.75)'); g.addColorStop(0.92, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    // 三日月(剣の光)と ほし
    const moonT = canvasTex(128, 128, (c) => {
      c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 76, 58, Math.PI * 1.06, Math.PI * 1.94); c.quadraticCurveTo(64, 14, 64 - Math.cos(Math.PI * 0.06) * 58, 76 - Math.sin(Math.PI * 0.06) * 58); c.fill();
    });
    const starT = canvasTex(64, 64, (c) => {
      c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 13 : 29; c.lineTo(32 + Math.cos(a) * r, 33 + Math.sin(a) * r); } c.closePath(); c.fillStyle = '#fff'; c.fill();
    });
    const lineT = canvasTex(16, 16, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 16);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 16, 16);
    });
    const streakT = canvasTex(16, 64, (c) => {
      const g = c.createLinearGradient(0, 0, 16, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, 16, 64);
      const g2 = c.createLinearGradient(0, 0, 0, 64);
      g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(0.3, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)');
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, 16, 64);
    });
    const add = (map, extra) => bendy(new THREE.MeshBasicMaterial(Object.assign({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }, extra || {})));
    // 線・輪・印: 足し算で光らせると 重なって 白くとぶ。明るさ(c * k)を「濃さ」にして ふつうに重ねる
    const opq = (map, extra) => { const m = bendy(new THREE.MeshBasicMaterial(Object.assign({ map, transparent: true, depthWrite: false, fog: false }, extra || {}))), f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { f(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'float mm = max( max( vColor.r, vColor.g ), max( vColor.b, 0.001 ) ); diffuseColor.rgb *= vColor.rgb / mm; diffuseColor.a *= min( 1.0, mm );'); }; m.customProgramCacheKey = () => 'stg-opq'; return m; };
    this.opq = opq;                                  // waza.js(ひっさつの絵)も 同じ重ね方を使う
    const quad = new THREE.PlaneGeometry(1, 1);
    const flat = new THREE.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
    this.shadow = new Batch(flat, opq(softT, { fog: true }), 170, { order: 1 });      // 色の所 = こさ(高い物ほど うすい)
    // かけら(かたい敵)・しずく(ゼリー)・もや(おばけ・雲)
    const dropT = canvasTex(64, 64, (c) => { c.fillStyle = '#d4d4d4'; c.beginPath(); c.arc(32, 32, 29, 0, 6.283); c.fill(); c.fillStyle = '#ececec'; c.beginPath(); c.arc(30, 27, 22, 0, 6.283); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(23, 20, 8, 0, 6.283); c.fill(); });
    const puffT = canvasTex(64, 64, (c) => { for (const q of [[32, 34, 22], [20, 36, 14], [44, 36, 14], [32, 22, 15]]) { const g = c.createRadialGradient(q[0], q[1] - 3, 0, q[0], q[1], q[2]); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.65, 'rgba(238,238,245,0.7)'); g.addColorStop(1, 'rgba(225,225,238,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); } });
    this.shard = new Batch(merge([P(ico(0.5, 0), '#ffffff', { s: [1, 0.62, 0.8], shade: 0.8 })]), lam(), 90);
    this.drop = new Batch(quad, opq(dropT), 90, { order: 6 });
    this.puff = new Batch(quad, opq(puffT), 90, { order: 5 });
    this.gdisc = new Batch(flat, bendy(new THREE.MeshBasicMaterial({ map: discT, transparent: true, opacity: 0.6, depthWrite: false, fog: false })), 24, { order: 2 });
    this.gring = new Batch(flat, add(ringT), 40, { order: 3 });
    this.streak = new Batch(flat, add(streakT, { side: THREE.DoubleSide }), 420, { order: 5 });
    this.lance = new Batch(flat, opq(streakT, { side: THREE.DoubleSide }), 160, { order: 6 });
    this.moon = new Batch(quad, opq(moonT, { side: THREE.DoubleSide }), 90, { order: 6 });
    this.star = new Batch(quad, opq(starT, { side: THREE.DoubleSide }), 190, { order: 6 });
    this.ring = new Batch(quad, opq(ringT, { side: THREE.DoubleSide }), 220, { order: 6 });
    this.thin = new Batch(quad, opq(thinT, { side: THREE.DoubleSide }), 40, { order: 8 });
    this.line = new Batch(quad, opq(lineT, { side: THREE.DoubleSide }), 280, { order: 6 });
    this.glow = new Batch(quad, add(glowT), 900, { order: 7 });
    this.hline = new Batch(quad, opq(lineT, { depthTest: false, side: THREE.DoubleSide }), 90, { order: 20 });
    this.hring = new Batch(quad, opq(ringT, { depthTest: false }), 90, { order: 21 });
    this.hmark = new Batch(quad, opq(markT, { depthTest: false }), 24, { order: 22 });
    this.haim = new Batch(quad, opq(aimT, { depthTest: false }), 12, { order: 21 });
    this.bub = new Batch(quad, opq(bubT, { side: THREE.DoubleSide }), 44, { order: 6 });
    this.hglow = new Batch(quad, add(glowT, { depthTest: false }), 60, { order: 23 });
    this.all = [this.shadow, this.gdisc, this.gring, this.streak, this.lance, this.moon, this.star, this.ring, this.thin, this.line, this.glow, this.hline, this.hring, this.hmark, this.haim, this.bub, this.hglow, this.shard, this.drop, this.puff];
    const host = document.getElementById('floats');
    for (let i = 0; i < 18; i++) { const d = document.createElement('div'); d.className = 'num'; host.appendChild(d); numEls.push(d); }
    flashEl = document.getElementById('flash');
  },

  clear() { parts.length = 0; waves.length = 0; chips.length = 0; pops.length = 0; sumP = null; },

  // ---- 手ごたえの つぶ: かけら(はねて ころがる)・しずく(ぷるんと とぶ)・もや(ふわっと ほどける)
  chip(k, x, y, z, hex, n, speed, size, life, up = 0) {
    const c = rgb(hex); size *= Math.min(1.7, Math.max(1, 1 + (-z - 18) / 60));      // 遠くで はじけた時も 種類が 見分けられる 大きさに
    for (let i = 0; i < n && chips.length < 150; i++) {
      const a = (i + Math.random()) / n * 6.283, s = speed * (0.55 + Math.random() * 0.7), q = 0.75 + Math.random() * 0.4;
      chips.push({ k, x: x + Math.cos(a) * size * 0.6, y: y + Math.sin(a) * size * 0.6, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s + up, vz: (Math.random() - 0.4) * s * 0.7, g: k === 's' ? 34 : k === 'd' ? 26 : -3, r: Math.random() * 6.28, w: (Math.random() - 0.5) * 22, life: life * (0.75 + Math.random() * 0.4), max: life, size: size * (0.6 + Math.random() * 0.7), c0: c[0] * q, c1: c[1] * q, c2: c[2] * q });
    }
  },
  shards(x, y, z, hex, n = 7, speed = 9, size = 0.7, life = 0.6) { this.chip('s', x, y, z, hex, n, speed, size, life, 6); },
  drops(x, y, z, hex, n = 8, speed = 9, size = 0.7, life = 0.45) { this.chip('d', x, y, z, hex, n, speed, size, life, 5); },
  puffs(x, y, z, hex, n = 5, speed = 5, size = 2, life = 0.55) { this.chip('p', x, y, z, hex, n, speed, size, life, 1); },
  // ひろがって 消える輪(d0 → d1 は 直径)
  pop(x, y, z, d0, d1, life, c, k = 1) { if (pops.length < 40) pops.push({ x, y, z, d0, d1, life, max: life, c: typeof c === 'string' ? rgb(c) : c, k }); },
  // 画面の ふちだけ 色を つける(当たった時)
  edge(rgba = '255,40,56', alpha = 0.9, ms = 420) { this.flash('radial-gradient(ellipse 72% 62% at 50% 52%, rgba(' + rgba + ',0) 55%, rgba(' + rgba + ',0.55) 82%, rgba(' + rgba + ',0.95) 100%)', alpha, ms); },

  // ---- ためておく効果(時間で消える)
  burst(x, y, z, hex, n = 8, speed = 6, size = 0.6, life = 0.5) {
    const c = rgb(hex);
    for (let i = 0; i < n && parts.length < MAXP; i++) {
      const a = Math.random() * 6.283, u = Math.random() * 2 - 1, k = Math.sqrt(1 - u * u), s = speed * (0.4 + Math.random() * 0.8);
      parts.push({ x, y, z, vx: Math.cos(a) * k * s, vy: u * s, vz: Math.sin(a) * k * s, life: life * (0.6 + Math.random() * 0.6), max: life, size: size * (0.6 + Math.random() * 0.8), c, g: 6 });
    }
  },
  spark(x, y, z, hex, size = 0.5, life = 0.3, vx = 0, vy = 0, vz = 0) {
    if (parts.length >= MAXP) return;
    parts.push({ x, y, z, vx, vy, vz, life, max: life, size, c: rgb(hex), g: 0 });
  },
  // 地面に広がる輪(着地・水しぶき)
  wave(x, z, r0, r1, life, hex, y = 0.08) { if (waves.length < 30) waves.push({ x, y, z, r0, r1, life, max: life, c: rgb(hex) }); },

  // ---- 画面の字(世界の位置から 画面の位置へ)。cls: '' / 'nice' / 'lock' / 'hurt' / 'big' / 'heal'
  num(x, y, z, text, cls = '') {
    const p = View.toScreen(x, y, z); if (!p.ok) return;
    this.numAt(p.x, p.y, text, cls);
  },
  // いま 出ている字(el)を 書きかえて 出しなおす。el が 無ければ 新しく
  num2(x, y, z, text, cls, el) { const p = View.toScreen(x, y, z); return p.ok ? this.numAt(p.x, p.y, text, cls, '', el) : null; },
  // 同じ種類の字を つづけて出さない(sec 秒の間に 2回目なら true)
  hold(k, sec) { const now = performance.now(), was = held[k] || -1e9; if (now - was < sec * 1000) return true; held[k] = now; return false; },
  // 倒した点: 同じ むれ(すぐ近く・すぐあと)は 1つの字に まとめて 足していく
  pts(x, y, z, n) {
    const p = View.toScreen(x, y, z); if (!p.ok) return; const now = performance.now();
    if (sumP && now - sumP.t < 450 && Math.hypot(p.x - sumP.x, p.y - sumP.y) < Engine.w * 0.42) { sumP.n += n; sumP.t = now; this.numAt(sumP.x, sumP.y, '+' + sumP.n.toLocaleString('en-US'), sumP.n >= 1000 ? 'big' : 'pt', '', sumP.el); return; }
    sumP = { x: p.x, y: p.y, n, t: now, el: null }; sumP.el = this.numAt(p.x, p.y, '+' + n, 'pt');
  },
  // cls 'chain sm' = ボス戦の間の 小さい「×5!」。sub = 下に小さく つける字。el = いま出ている字を 書きかえる
  numAt(sx, sy, text, cls = '', sub = '', el0 = null) {
    if (!el0 && numEls[numI] && numEls[numI].className === 'num pika' && numEls[numI].getAnimations().some((a) => a.playState === 'running')) numI = (numI + 1) % numEls.length;      // 「キラキラ!」は 出ている間 使い回さない
    const el = el0 || numEls[numI]; if (!el0) numI = (numI + 1) % numEls.length;
    if (!el || !el.animate) return null;
    // 見出しの 出ている所・いま出たばかりの字とは 重ねない(下へ ずらす)
    const now = performance.now(), H = Engine.h, u = Engine.fontMul * H / 667, ch = cls.startsWith('chain');
    if (!el0 && !ch) {
      if (S.numMin && sy < S.numMin) sy = S.numMin;      // ボスの間: 名前・体力の帯・わざの予告に かからない
      if (S.bannerOn && sy > H * 0.2 && sy < H * 0.43) sy = H * 0.44;
      for (let i = 0; i < 6; i++) { const q = busy.find((b) => b.el !== el && now - b.t < b.ms && Math.abs(b.x - sx) < 110 * u && Math.abs(b.y - sy) < 24 * u); if (!q) break; sy = q.y + 25 * u; }
    }
    if (ch) for (const b of busy) if (b.ch && b.el !== el && now - b.t < 900) { for (const a of b.el.getAnimations()) a.cancel(); b.el.textContent = ''; b.t = -1e9; }      // 前の「×4!」は 消してから
    const bi = busy.findIndex((b) => b.el === el); if (bi >= 0) busy.splice(bi, 1); busy.push({ el, ch, x: sx, y: sy, t: now, ms: ch ? 750 : 420 });
    el.textContent = text; if (sub) { const q = document.createElement('small'); q.textContent = sub; el.appendChild(q); } el.className = 'num ' + cls;
    el.style.left = Math.max(Engine.w * 0.2, Math.min(Engine.w * 0.8, sx)).toFixed(0) + 'px'; el.style.top = Math.max(70, sy).toFixed(0) + 'px';
    if (cls === 'pika') { el.animate([{ transform: 'translate(-50%,-50%) scale(0.2) rotate(-14deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.35) rotate(-6deg)', opacity: 1, offset: 0.12 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-6deg)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%,-50%) scale(1.06) rotate(-6deg)', opacity: 1, offset: 0.78 }, { transform: 'translate(-50%,-70%) scale(1.5) rotate(-6deg)', opacity: 0 }], { duration: 1500, easing: 'ease-out', fill: 'forwards' }); return el; }
    const nagai = text === 'だいダメージ!';      // ひっさつが ボスに 当たった字は 長く 残す
    const big = cls === 'big' || cls === 'lock' || cls === 'just', chain = cls.startsWith('chain');
    if (chain) {      // 同時ロックオンの数(画面のまん中に 大きく)
      el.animate([{ transform: 'translate(-50%,-50%) scale(2.6) rotate(-8deg)', opacity: 0.6 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-8deg)', opacity: 1, offset: 0.16 }, { transform: 'translate(-50%,-50%) scale(1.08) rotate(-8deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-90%) scale(1.2) rotate(-8deg)', opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'forwards' });
      return el;
    }
    el.animate([
      { transform: 'translate(-50%,-50%) scale(' + (big ? 1.5 : 1.3) + ')', opacity: 1 },
      { transform: 'translate(-50%,-110%) scale(1)', opacity: 1, offset: nagai ? 0.12 : 0.3 }, ...(nagai ? [{ transform: 'translate(-50%,-130%) scale(1)', opacity: 1, offset: 0.78 }] : []),
      { transform: 'translate(-50%,-200%) scale(0.9)', opacity: 0 },
    ], { duration: nagai ? 1400 : big ? 950 : 650, easing: 'ease-out', fill: 'forwards' });
    return el;
  },
  flash(color = '#fff', alpha = 0.5, ms = 220) {
    if (!flashEl || !flashEl.animate) return;
    if (S.bannerOn) alpha = Math.min(alpha, 0.2);      // 見出しの間(かくせい など)は 字が 読めるように 光を うすく
    flashEl.style.background = color;
    flashEl.animate([{ opacity: alpha }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' });
  },

  update(dt) {
    const dz = S.v * dt;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + dz * 0.6;
    }
    for (let i = chips.length - 1; i >= 0; i--) {
      const p = chips[i]; p.life -= dt; if (p.life <= 0) { chips[i] = chips[chips.length - 1]; chips.pop(); continue; }
      if (p.k === 'p') { const f = Math.exp(-4 * dt); p.vx *= f; p.vy *= f; p.vz *= f; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + dz * 0.6; p.r += p.w * dt;
      if (p.k === 's' && !S.sky && p.y < 0.2 && p.vy < 0) { p.y = 0.2; p.vy *= -0.45; p.vx *= 0.6; }
    }
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.life -= dt; if (p.z < -2) p.z = Math.min(-1, p.z + dz * 0.5); if (p.life <= 0) { pops[i] = pops[pops.length - 1]; pops.pop(); } }
    for (let i = waves.length - 1; i >= 0; i--) { const r = waves[i]; r.life -= dt; r.z += dz; if (r.life <= 0) waves.splice(i, 1); }
  },

  begin() { lit.fill(0); for (const b of this.all) b.begin(); const r = Engine.camera.rotation; this._ry = r.y; this._rx = r.x; this._rz = r.z; },
  // カメラに向いた光の玉
  room(x, y, z, size, k) {
    const D = Math.max(4, C.CAM.back - z), u = Math.floor((x - View.x) / D / CELL) + (GN >> 1), v = Math.floor((y - View.y) / D / CELL) + (GN >> 1) + 5;
    if (u < 0 || v < 0 || u >= GN || v >= GN) return k;
    const a = size / D / CELL, i = v * GN + u, w = Math.min(1, a * a) * 0.55, q = Math.min(1, Math.max(0, LIT - lit[i]) / (k * w + 1e-6)); k *= q; lit[i] += k * w;
    if (a > 1.6) { const n = k * w * 0.5; if (u > 0) lit[i - 1] += n; if (u < GN - 1) lit[i + 1] += n; if (v > 0) lit[i - GN] += n; if (v < GN - 1) lit[i + GN] += n; }
    return k;
  },
  g(x, y, z, size, c, k = 1) { k = this.room(x, y, z, size, k); if (k < 0.03) return; k *= GLOW; this.glow.add(x, y, z, size, size, 1, this._ry, this._rx, 0, c[0] * k, c[1] * k, c[2] * k); },
  hg(x, y, z, size, c, k = 1) { k *= 0.75; this.hglow.add(x, y, z, size, size, 1, this._ry, this._rx, 0, c[0] * k, c[1] * k, c[2] * k); },
  // 隊のいる面に平行な輪(sx, sy = 横・たての大きさ)
  r(x, y, z, sx, sy, c, k = 1, rz = 0) { this.ring.add(x, y, z, sx, sy, 1, 0, 0, rz, c[0] * k, c[1] * k, c[2] * k); },
  tr(x, y, z, sx, sy, c) { this.thin.add(x, y, z, sx, sy, 1, 0, 0, 0, c[0], c[1], c[2]); },
  ha(x, y, z, sx, sy, c, k = 1, rz = 0) { this.haim.add(x, y, z, sx, sy, 1, 0, 0, rz, c[0] * k, c[1] * k, c[2] * k); },
  hr(x, y, z, sx, sy, c, k = 1, rz = 0) { this.hring.add(x, y, z, sx, sy, 1, 0, 0, rz, c[0] * k, c[1] * k, c[2] * k); },
  // 面に平行な線(x0,y0 → x1,y1。z は同じ)
  l(x0, y0, x1, y1, z, w, c, k = 1, b = this.line) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    b.add((x0 + x1) / 2, (y0 + y1) / 2, z, len, w, 1, 0, 0, Math.atan2(dy, dx), c[0] * k, c[1] * k, c[2] * k);
  },
  hl(x0, y0, x1, y1, z, w, c, k = 1) { this.l(x0, y0, x1, y1, z, w, c, k, this.hline); },
  // 四角のふち
  box(x0, y0, x1, y1, z, w, c, k = 1, b = this.line) { this.l(x0, y0, x1, y0, z, w, c, k, b); this.l(x0, y1, x1, y1, z, w, c, k, b); this.l(x0, y0, x0, y1, z, w, c, k, b); this.l(x1, y0, x1, y1, z, w, c, k, b); },
  // 地面の 赤い丸(ここから 何か 出る・落ちる)
  warnDisc(x, z, r, c, k = 1) { this.gdisc.add(x, 0.1, z, r * 2, 1, r * 2, 0, 0, 0, c[0] * k, c[1] * k, c[2] * k); this.gring.add(x, 0.12, z, r * 2.3, 1, r * 2.3, 0, 0, 0, c[0] * k, c[1] * k, c[2] * k); },
  // 地面の影(高さ h にいる物。高いほど うすく小さく)
  sh(x, z, size, h = 0, a = 1) { const k = 1 / (1 + Math.max(0, h) * 0.05), q = a * Math.max(0.3, 1 - Math.max(0, h - 1) * 0.075); this.shadow.add(x, 0.06, z, size * k, 1, size * k, 0, 0, 0, q, q, q); },
  draw() {
    for (const p of chips) {
      const u = p.life / p.max, e = Math.min(1, u * 2.2);
      if (p.k === 's') this.shard.add(p.x, p.y, p.z, p.size * e, p.size * e, p.size * e, p.r, p.r * 0.7, 0, p.c0, p.c1, p.c2);
      else if (p.k === 'd') { const v = Math.min(0.5, Math.hypot(p.vx, p.vy) * 0.03); this.drop.add(p.x, p.y, p.z, p.size * e * (1 + v), p.size * e * (1 - v * 0.6), 1, this._ry, this._rx, Math.atan2(p.vy, p.vx), p.c0, p.c1, p.c2); }
      else { const s = p.size * (1.35 - u * 0.75), m = Math.max(p.c0, p.c1, p.c2, 0.01), a = Math.min(0.8, u * 1.3) / m; this.puff.add(p.x, p.y, p.z, s, s, 1, this._ry, this._rx, p.r * 0.1, p.c0 * a, p.c1 * a, p.c2 * a); }
    }
    for (const p of pops) { const q = 1 - p.life / p.max, e = 1 - (1 - q) * (1 - q), d = p.d0 + (p.d1 - p.d0) * e; this.r(p.x, p.y, p.z, d, d, p.c, p.k * (1 - q)); }
    for (const p of parts) { const k = Math.min(1, p.life / p.max * 1.6); this.g(p.x, p.y, p.z, p.size * (0.5 + 0.5 * k), p.c, k); }
    for (const r of waves) { const t = 1 - r.life / r.max, rad = r.r0 + (r.r1 - r.r0) * t, k = 1 - t; this.gring.add(r.x, r.y, r.z, rad * 2, 1, rad * 2, 0, 0, 0, r.c[0] * k, r.c[1] * k, r.c[2] * k); }
  },
  end() { if (S.sky) this.shadow.begin(); for (const b of this.all) b.end(); },      // 地面の ない所は 影なし
};
