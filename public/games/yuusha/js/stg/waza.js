// ひっさつの「わざの絵」: 8人それぞれ、画面いっぱいに見て分かる形(大きな剣・岩の柱・ほのおの うず・いやしの輪・矢の雨・斬り筋・おんぷ・りゅう)。
//   ふちどりのある 手描きの板を カメラの前の平面(隊の すぐ うしろ)に置く。足し算の光は使わない(白くとばない)。
//   はじめの人だけ 画面いっぱいに どん(0.35秒まで)。そのあとは 絵を ふちへ 引かせて まん中を あけ(HIKU)、敵の所で 立体の わざ(TATE)を 見せる。
//   u, v は 画面の割合(-1〜1、右と上が +)。長さは 画面の たての半分 = 1。使うのは player.js の drawStrike だけ。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine, Batch } from '../engine.js';
import { canvasTex } from '../geo.js';
import { Fx } from './fx.js';
import { S } from './core.js';
import { Enemies } from './enemy.js';
import { clamp, smooth, TAU } from '../util.js';

const BACK = 3.2;                       // 隊の先頭から どれだけ奥か(隊の体は 絵の手前に見える)
const B = {}, O = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(), F = new THREE.Vector3();
let hw = 1, hh = 1;
const out = (t, a = 4) => 1 - Math.pow(1 - clamp(t, 0, 1), a), seg = (T, a, b) => clamp((T - a) / (b - a), 0, 1);
const rand = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); };

// ---- 絵(1つずつ canvas に描く。c = 描く所、w,h = 大きさ)
const path = (c, p, close = true) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); if (close) c.closePath(); };
const ink = (c, col, w) => pen(c, col, w >= 9 ? w * 0.5 : w);      // ふちどりは 細く(3D の中で 浮かないように)
const pen = (c, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); };
const lg = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s) => g.addColorStop(s[0], s[1])); return g; };
const ART = {
  // うしろを 少し暗く(わざの色を 目立たせる)
  veil: [4, 16, 16, (c) => { c.fillStyle = '#0a0a30'; c.fillRect(0, 0, 16, 16); }],
  // 光の剣(つかが 下・きっさきが 上)
  sword: [6, 160, 640, (c) => {
    const blade = [[80, 10], [112, 70], [106, 478], [54, 478], [48, 70]]; path(c, blade); ink(c, '#a85a08', 18); c.fillStyle = lg(c, 48, 0, 112, 0, [[0, '#ffc93a'], [0.32, '#fff3b0'], [0.5, '#ffffff'], [0.52, '#ffe88a'], [1, '#ffb52a']]); c.fill();
    path(c, [[80, 60], [86, 100], [84, 440], [76, 440], [74, 100]]); c.fillStyle = '#fffdf0'; c.fill();
    path(c, [[8, 470], [40, 486], [120, 486], [152, 470], [146, 512], [112, 520], [48, 520], [14, 512]]); ink(c, '#5a1a10', 12); c.fillStyle = lg(c, 0, 470, 0, 520, [[0, '#ff7a5a'], [1, '#c02a28']]); c.fill();
    c.beginPath(); c.arc(80, 500, 17, 0, TAU); ink(c, '#5a1a10', 8); c.fillStyle = '#8af0ff'; c.fill();
    path(c, [[66, 520], [94, 520], [92, 600], [68, 600]]); ink(c, '#3a1a50', 10); c.fillStyle = '#7a4ac0'; c.fill(); c.beginPath(); c.arc(80, 612, 18, 0, TAU); ink(c, '#5a1a10', 8); c.fillStyle = '#ffc93a'; c.fill();
  }],
  // 岩の柱
  rock: [16, 192, 512, (c) => {
    path(c, [[84, 12], [122, 96], [138, 210], [168, 330], [184, 512], [8, 512], [26, 320], [46, 230], [54, 110]]); ink(c, '#3a1e10', 16); c.fillStyle = '#a06a3a'; c.fill(); c.save(); c.clip();
    path(c, [[84, 12], [54, 110], [46, 230], [26, 320], [8, 512], [78, 512], [92, 300], [80, 160]]); c.fillStyle = '#e0a860'; c.fill();
    path(c, [[122, 96], [138, 210], [168, 330], [184, 512], [140, 512], [124, 340], [104, 200]]); c.fillStyle = '#6a3f22'; c.fill();
    path(c, [[84, 12], [66, 80], [84, 110], [100, 70]]); c.fillStyle = '#ffdc9a'; c.fill();
    path(c, [[92, 250], [70, 330], [100, 390], [84, 512]], false); ink(c, '#4a2a16', 6); path(c, [[120, 300], [136, 380], [118, 450]], false); ink(c, '#4a2a16', 5); c.restore();
  }],
  // とび散る 小石
  stone: [24, 64, 64, (c) => { path(c, [[14, 12], [44, 6], [58, 30], [46, 56], [18, 54], [6, 32]]); ink(c, '#3a1e10', 6); c.fillStyle = '#a06a3a'; c.fill(); path(c, [[14, 12], [44, 6], [32, 28], [8, 32]]); c.fillStyle = '#ecb870'; c.fill(); }],
  // 地面の ひび(下が 手前)
  crack: [2, 384, 512, (c) => {
    const L = [[[192, 512], [176, 420], [214, 350], [182, 260], [206, 180], [188, 90], [196, 10]], [[176, 420], [110, 380], [84, 300], [30, 260]], [[214, 350], [280, 320], [300, 240], [360, 200]], [[182, 260], [120, 210], [104, 130], [60, 90]], [[206, 180], [262, 140], [280, 70], [330, 40]]];
    for (const [col, k] of [['#2a1008', 30], ['#ff8a20', 16], ['#ffe9a0', 6]]) for (const p of L) for (let i = 1; i < p.length; i++) { path(c, [p[i - 1], p[i]], false); pen(c, col, k * (1.15 - i / p.length * 0.8)); }
  }],
  // ほのお
  fire: [96, 160, 224, (c) => {
    const f = (k, y, col) => { c.save(); c.translate(80, y); c.scale(k, k); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-84, -6, -76, -96, -30, -128); c.bezierCurveTo(-26, -100, -10, -104, -14, -134); c.bezierCurveTo(-18, -166, 4, -186, 18, -200); c.bezierCurveTo(14, -160, 60, -140, 68, -86); c.bezierCurveTo(76, -36, 50, -2, 0, 0); c.closePath(); c.restore(); if (col) { c.fillStyle = col; c.fill(); } };
    f(1, 214); ink(c, '#7a1408', 14); f(1, 214, lg(c, 0, 14, 0, 214, [[0, '#ff5a1c'], [1, '#e02410']])); f(0.7, 208, '#ff9a22'); f(0.4, 202, '#ffe76a');
  }],
  iki: [30, 128, 160, (c) => { const g = c.createRadialGradient(64, 96, 4, 64, 88, 62); g.addColorStop(0, '#fff4a8'); g.addColorStop(0.42, '#ffd03a'); g.addColorStop(0.78, '#ff8a1c'); g.addColorStop(1, 'rgba(255,96,24,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 160); }],
  // いやしの 輪と ハート と 葉
  wa: [10, 256, 256, (c) => { for (const [r, w, col] of [[110, 26, '#0e7a4a'], [110, 17, '#4ae88a'], [113, 6, '#d8ffe0'], [84, 7, 'rgba(120,255,170,0.75)']]) { c.beginPath(); c.arc(128, 128, r, 0, TAU); pen(c, col, w); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = 128 + Math.cos(a) * 97, y = 128 + Math.sin(a) * 97; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fillStyle = '#eafff0'; c.fill(); } }],
  heart: [26, 96, 96, (c) => { c.beginPath(); c.moveTo(48, 84); c.bezierCurveTo(-6, 48, 8, 10, 32, 12); c.bezierCurveTo(42, 13, 47, 21, 48, 27); c.bezierCurveTo(49, 21, 54, 13, 64, 12); c.bezierCurveTo(88, 10, 102, 48, 48, 84); c.closePath(); ink(c, '#0e7a4a', 13); c.fillStyle = lg(c, 0, 10, 0, 86, [[0, '#e8ffe8'], [1, '#5ae898']]); c.fill(); c.beginPath(); c.ellipse(29, 31, 7, 10, 0.5, 0, TAU); c.fillStyle = '#fff'; c.fill(); }],
  leaf: [20, 64, 96, (c) => { c.beginPath(); c.moveTo(32, 6); c.bezierCurveTo(68, 34, 58, 74, 32, 90); c.bezierCurveTo(6, 74, -4, 34, 32, 6); c.closePath(); ink(c, '#1a6a2a', 8); c.fillStyle = '#8af05a'; c.fill(); path(c, [[32, 18], [32, 86]], false); ink(c, '#2a8a3a', 4); }],
  // 矢(下が やじり)。うしろに 風の尾
  arrow: [30, 96, 512, (c) => {
    c.fillStyle = lg(c, 0, 0, 0, 330, [[0, 'rgba(190,255,130,0)'], [1, 'rgba(190,255,130,0.8)']]); path(c, [[48, 0], [66, 330], [30, 330]]); c.fill();
    path(c, [[48, 250], [48, 470]], false); pen(c, '#4a2a10', 14); pen(c, '#e8b060', 9);
    for (const y of [262, 296]) { path(c, [[48, y + 40], [16, y + 8], [16, y - 18], [48, y + 14], [80, y - 18], [80, y + 8]]); ink(c, '#1a5a1a', 8); c.fillStyle = '#7ae03a'; c.fill(); }
    path(c, [[48, 506], [18, 440], [48, 456], [78, 440]]); ink(c, '#2a3a5a', 10); c.fillStyle = '#f0f8ff'; c.fill();
  }],
  // 斬り筋(よこ長)
  kiri: [14, 512, 64, (c) => { const f = (h) => { c.beginPath(); c.moveTo(4, 32); c.quadraticCurveTo(300, 32 - h, 508, 32); c.quadraticCurveTo(300, 32 + h * 0.8, 4, 32); c.closePath(); }; f(58); c.fillStyle = '#7a3a00'; c.fill(); f(44); c.fillStyle = '#ffb020'; c.fill(); f(22); c.fillStyle = '#fffbe0'; c.fill(); }],
  // おんぷ と ×2
  note: [18, 96, 128, (c) => { const d = () => { c.beginPath(); c.ellipse(34, 100, 23, 17, -0.35, 0, TAU); c.fill(); c.fillRect(48, 18, 9, 82); path(c, [[48, 14], [88, 40], [86, 72], [57, 48]]); c.fill(); }; c.strokeStyle = '#8a1a5a'; c.lineWidth = 12; c.lineJoin = 'round'; c.beginPath(); c.ellipse(34, 100, 23, 17, -0.35, 0, TAU); c.stroke(); c.strokeRect(48, 18, 9, 82); path(c, [[48, 14], [88, 40], [86, 72], [57, 48]]); c.stroke(); c.fillStyle = '#ffd0ea'; d(); }],
  note2: [18, 128, 128, (c) => { const d = (s) => { c.beginPath(); c.ellipse(28, 102, 20, 15, -0.35, 0, TAU); c.ellipse(92, 92, 20, 15, -0.35, 0, TAU); if (s) c.stroke(); c.fill(); path(c, [[40, 26], [112, 14], [112, 92], [103, 92], [103, 42], [49, 51], [49, 102], [40, 102]]); if (s) c.stroke(); c.fill(); }; c.strokeStyle = '#8a5a00'; c.lineWidth = 12; c.lineJoin = 'round'; c.fillStyle = '#ffe26a'; d(true); d(false); }],
  hamon: [8, 256, 256, (c) => { for (const [w, col] of [[24, '#a01a6a'], [15, '#ff7ac0'], [5, '#fff0fa']]) { c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, r = 108 + Math.sin(a * 9) * 7; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.closePath(); pen(c, col, w); } }],
  nibai: [2, 256, 160, (c) => { c.font = '900 140px "Hiragino Maru Gothic ProN","Hiragino Sans",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#8a1a5a'; c.lineWidth = 26; c.strokeText('×2', 128, 84); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeText('×2', 128, 84); c.fillStyle = lg(c, 0, 20, 0, 140, [[0, '#ffe26a'], [1, '#ff6ab0']]); c.fillText('×2', 128, 84); }],
  // りゅうの 顔(よこ向き・右上へ 口をあける)
  ryu: [2, 384, 320, (c) => {
    // 首
    path(c, [[0, 320], [10, 210], [70, 140], [170, 130], [220, 210], [190, 320]]); ink(c, '#4a0e08', 14); c.fillStyle = '#d8401c'; c.fill();
    path(c, [[120, 320], [150, 240], [220, 210], [190, 320]]); c.fillStyle = '#ffc060'; c.fill();
    // せなかの とげ と つの
    for (const [x, y] of [[8, 236], [28, 186], [62, 148]]) { path(c, [[x, y + 24], [x - 14, y - 34], [x + 34, y - 6]]); ink(c, '#4a0e08', 9); c.fillStyle = '#ffd060'; c.fill(); }
    path(c, [[120, 96], [44, 20], [28, 34], [92, 130]]); ink(c, '#4a0e08', 11); c.fillStyle = '#fff0c0'; c.fill();
    // 下あご → 口の中 → 上あご
    path(c, [[150, 130], [330, 96], [322, 226], [170, 236]]); c.fillStyle = '#6a0a10'; c.fill();
    path(c, [[120, 172], [196, 206], [262, 212], [340, 200], [350, 226], [300, 256], [220, 268], [130, 244]]); ink(c, '#4a0e08', 13); c.fillStyle = '#c03418'; c.fill(); path(c, [[214, 212], [300, 211], [262, 226]]); c.fillStyle = '#ff8a70'; c.fill();
    path(c, [[96, 150], [84, 100], [130, 66], [210, 58], [300, 60], [364, 40], [376, 72], [340, 104], [250, 124], [196, 158], [140, 178]]); ink(c, '#4a0e08', 13); c.fillStyle = lg(c, 0, 40, 0, 178, [[0, '#ff7a34'], [1, '#d8401c']]); c.fill();
    // きば・目・鼻
    for (const [x, y, s] of [[340, 102, 1], [306, 110, 1], [262, 122, 1], [326, 206, -1], [288, 214, -1]]) { path(c, [[x - 9, y], [x + 9, y - 2], [x + 2, y + 24 * s]]); ink(c, '#4a0e08', 5); c.fillStyle = '#fff'; c.fill(); }
    path(c, [[176, 84], [226, 96], [204, 116], [178, 110]]); ink(c, '#4a0e08', 8); c.fillStyle = '#ffee60'; c.fill(); c.beginPath(); c.ellipse(203, 101, 4, 10, 0, 0, TAU); c.fillStyle = '#200808'; c.fill();
    c.beginPath(); c.arc(346, 64, 6, 0, TAU); c.fillStyle = '#4a0e08'; c.fill();
  }],
};

// 絵の 仕上げ: べた塗りの 色を 少し 落とし、上を 明るく 下を 暗くして 丸みを 出し、ふちに やわらかい 光を つける
const FUCHI = { sword: '#ffe08a', rock: '#ffd9a0', stone: '#ffd9a0', fire: '#ffb060', wa: '#b0ffd0', heart: '#b0ffd0', leaf: '#d8ff9a', arrow: '#d8ff9a', kiri: '#ffe08a', note: '#ffc0e0', note2: '#ffe08a', hamon: '#ffc0e0', nibai: '#ffd0f0', ryu: '#ffb060' };
function shiage(c, w, h, id) {
  if (!FUCHI[id]) return; c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(214,190,176,0.2)'; c.fillRect(0, 0, w, h);
  c.fillStyle = lg(c, 0, 0, w * 0.35, h, [[0, 'rgba(255,250,225,0.3)'], [0.45, 'rgba(255,250,225,0)'], [0.6, 'rgba(40,20,70,0)'], [1, 'rgba(40,20,70,0.34)']]); c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'destination-over'; c.shadowColor = FUCHI[id]; c.shadowBlur = Math.min(w, h) * 0.11; c.drawImage(c.canvas, 0, 0); c.restore();
}
// いま どれだけ 引いたか(0 = 画面いっぱい、1 = ふちだけ)と、引いた時に まん中へ のこす 濃さ
let hiku = 0; const NOKORI = { veil: 0, sword: 0, rock: 0.05, stone: 0.12, fire: 0, iki: 0, wa: 0.2, heart: 0.12, leaf: 0.2, arrow: 0.12, kiri: 0.14, note: 0.12, note2: 0.12, hamon: 0.2, ryu: 0.2, nibai: 1 };
const FUCHI_K = { fire: 0.5, iki: 0.06, rock: 0.6, ryu: 0.5, sword: 0.6 };      // ふちに のこす 濃さ(安全な みどりの わくが はしに 出ても 見えるように)
// 絵を1枚 置く。w, h = 長さ(画面の たての半分 = 1)、rot = 左まわりが +、px/py = 回す中心(絵の まん中から。割合)、k = 濃さ
function put(id, u, v, w, h, rot = 0, k = 1, px = 0, py = 0) {
  if (k <= 0.01) return; const b = B[id], c = Math.cos(rot), s = Math.sin(rot), dx = -px * w, dy = -py * h, X = u * hw * (1 + 0.22 * hiku) + (dx * c - dy * s) * hh, Y = v * hh * (1 + 0.12 * hiku) + (dx * s + dy * c) * hh; k = Math.min(1, k);
  if (hiku > 0 && id !== 'nibai') { const e = Math.max(Math.abs(X) / hw, (Y / hh - 0.06) / 0.94), n = NOKORI[id] || 0, f = w > 1.2 ? 0 : smooth(clamp((e - 0.7) / 0.28, 0, 1)); k *= 1 - hiku * (1 - n - ((FUCHI_K[id] || 0.75) - n) * f); if (k <= 0.01) return; }
  b.add(O.x + R.x * X + U.x * Y, O.y + R.y * X + U.y * Y, O.z + R.z * X + U.z * Y, w * hh, h * hh, 1, Fx._ry, Fx._rx, Fx._rz + rot, k, k, k);
}
const ASP = () => hw / hh;

// ---- 8人の わざ(T = 0〜1)。me = 出した人の 画面の位置
const WAZA = {
  // 大きな 光の剣が ふりおろされる
  allen(T, end) {
    const up = out(T / 0.24), sw = seg(T, 0.24, 0.46), a = -0.5 + (sw * sw * (3 - 2 * sw)) * 2.45, L = 1.75 * up, w = 0.44 * up, u0 = 0.32, v0 = -0.2;
    if (sw > 0) for (let i = 5; i > 0; i--) { const b = a - i * 0.17 * (1 - seg(T, 0.5, 0.75)); if (b > -0.5) put('sword', u0, v0, w, L, b, 0.36 * (1 - i / 6.5) * end, 0, -0.42); }
    put('sword', u0, v0, w, L, a, end, 0, -0.42);
    if (T > 0.4 && hiku < 0.5) { const q = seg(T, 0.4, 1); put('kiri', -0.05, 0.18, 2.6 * out(q * 3), 0.34 * (1 - q), 2.1, 1 - q * q); for (let i = 0; i < 9; i++) { const g = i / 9 * TAU + 0.3, r = 0.2 + out(q, 3) * 0.75; Fx.star.add(O.x + (Math.cos(g) * r - 0.1) * hh * R.x, O.y + (Math.sin(g) * r + 0.12) * hh, O.z, 1.7 * (1 - q), 1.7 * (1 - q), 1, 0, 0, g + T * 6, 1 - q, 0.88 * (1 - q), 0.35 * (1 - q)); } }
  },
  // 地面が われて 岩の柱が つき出す
  garudo(T, end) {
    const c = out(T / 0.3); if (!S.sky) { const q = end * (1 - 0.4 * hiku); B.crack.add(O.x * 0.5, 0.12, 2 - 21 * c, 20, 42 * c, 1, 0, -Math.PI / 2, 0, q, q, q); }
    const P = [[-0.42, 0.95], [0.46, 1.0], [-0.12, 0.62], [0.16, 0.7], [-0.72, 1.3], [0.76, 1.22], [-1.0, 1.62], [1.02, 1.7], [-0.28, 0.8], [0.3, 0.85]];
    P.forEach(([u, h], i) => { const q = seg(T, 0.06 + (i % 5) * 0.05, 0.3 + (i % 5) * 0.05), g = q <= 0 ? 0 : out(q) * (1 + 0.16 * Math.sin(q * Math.PI)), w = 0.2 + h * 0.17; if (g > 0.02) put('rock', u, -0.62 - 0.3 * (1 - end), w, h * g, -u * 0.26, 1, 0, -0.5); });
    for (let i = 0; i < 20; i++) { const q = seg(T, 0.1 + rand(i) * 0.14, 0.95); if (q <= 0 || q >= 1) continue; const u = (rand(i + 40) - 0.5) * 2.2, z = 0.08 + rand(i + 9) * 0.1; put('stone', u * (1 + q * 0.5), -0.5 + (1.5 + rand(i + 7) * 1.4) * q - 2.3 * q * q, z, z, q * 9 * (u > 0 ? -1 : 1), end); }
  },
  // ほのおの うず: 下から 上へ 広がって まわる
  mina(T, end) {
    const A = ASP(), n = 46, g = out(T / 0.45, 3);
    for (const front of [false, true]) for (let i = 0; i < n; i++) {
      const h = i / n; if (h > g) break; const a = h * 15 - T * 16, z = Math.sin(a); if ((z < 0) !== front) continue;
      const r = (0.12 + h * 0.82) * Math.min(1, A * 1.7), s = (0.24 + h * 0.3) * (0.92 + 0.12 * Math.sin(i * 2.3 + T * 40)), k = front ? 1 : 0.8;
      put('fire', Math.cos(a) * r / A, -0.62 + h * 1.55 - z * 0.05, s, s * 1.35, -0.55 * Math.sign(-z) * Math.abs(Math.cos(a * 0.5)) - 0.15, k * end);
    }
    for (let i = 0; i < 8; i++) { const q = (T * 1.6 + i / 8) % 1; put('fire', (rand(i) - 0.5) * 2, -0.6 + q * 1.5, 0.12 * (1 - q), 0.17 * (1 - q), Math.sin(T * 14 + i) * 0.4, end); }
  },
  // みどりの 光の輪が 広がって、ハートと 葉が まいあがる(元気になる)
  clif(T, end, me) {
    for (let i = 0; i < 4; i++) { const q = seg(T, i * 0.13, 0.5 + i * 0.13), s = 0.25 + out(q, 2.4) * 2.3; if (q > 0 && q < 1) put('wa', me.u * (1 - q), me.v + q * 0.16, s, s, T * (i % 2 ? 2 : -2), Math.min(1, (1 - q) * 1.8)); }
    for (let i = 0; i < 18; i++) { const q = seg(T, rand(i) * 0.35, 0.6 + rand(i) * 0.4); if (q <= 0) continue; const u = (rand(i + 20) - 0.5) * 1.9, s = (0.13 + rand(i + 3) * 0.15) * Math.min(1, q * 5); put(i % 3 === 2 ? 'leaf' : 'heart', u + Math.sin(q * 5 + i) * 0.06, -0.75 + q * 1.5 + rand(i + 5) * 0.2, i % 3 === 2 ? s * 0.6 : s, s, i % 3 === 2 ? Math.sin(q * 6 + i) : 0, Math.min(1, (1 - q) * 3) * end); }
  },
  // 矢の 雨
  leaf(T, end) {
    const an = -0.3;
    for (let i = 0; i < 28; i++) { const q = seg(T, rand(i) * 0.58, rand(i) * 0.58 + 0.34); if (q <= 0 || q >= 1) continue; const s = 0.75 + rand(i + 11) * 0.65, u = ((i * 0.618) % 1) * 2.3 - 1.15; put('arrow', u + (0.5 - q) * 0.9, 1.5 - q * 2.5, s * 0.19, s, an, Math.min(1, (1 - q) * 5) * end); }
    for (let i = 0; i < 12; i++) { const q = seg(T, 0.25 + rand(i + 60) * 0.45, 0.5 + rand(i + 60) * 0.45); if (q > 0 && q < 1) put('leaf', (rand(i + 70) - 0.5) * 2 + q * 0.1, -0.45 + rand(i + 80) * 0.7 + q * 0.3, 0.1, 0.15, q * 7 + i, (1 - q) * 2); }
  },
  // つぎつぎに 走る 斬り筋(ななめ・よこ・たてに ばらばら)
  jin(T, end) {
    const K = [[0.0, 0.2, 0.55, 1], [0.1, 0.05, -0.25, -1], [-0.15, 0.3, 1.25, 1], [0.05, 0.42, 0.12, -1], [0.0, 0.12, -0.85, 1], [0.2, 0.25, 0.9, -1], [-0.1, 0.0, 0.3, 1], [0, 0.2, -0.5, -1]];
    K.forEach(([u, v, a, d], i) => { const t0 = i * 0.07, q = seg(T, t0, t0 + 0.1), f = seg(T, t0 + 0.14, t0 + 0.5); if (q <= 0 || f >= 1) return; const L = 2.7 * q; put('kiri', u - d * Math.cos(a) * (1 - q) * 1.2 / ASP(), v - d * Math.sin(a) * (1 - q) * 1.2, L, 0.3 * (1 - f) + 0.02, a + (d < 0 ? Math.PI : 0), 1 - f * f); });
  },
  // おんぷが 広がり、みんなの 力が 2ばい
  lulu(T, end, me) {
    for (let i = 0; i < 4; i++) { const q = seg(T, i * 0.13, 0.55 + i * 0.13), s = 0.2 + out(q, 2) * 2.4; if (q > 0 && q < 1) put('hamon', me.u * (1 - q), me.v + q * 0.2, s, s, T * 1.5 + i, Math.min(1, (1 - q) * 1.7)); }
    for (let i = 0; i < 16; i++) { const q = seg(T, (i % 4) * 0.08, 1), a = i / 16 * TAU + q * 1.6, r = 0.12 + out(q, 2) * (0.62 + (i % 3) * 0.16), s = (0.2 + (i % 3) * 0.05) * Math.min(1, q * 6); put(i % 2 ? 'note' : 'note2', me.u * (1 - q) + Math.cos(a) * r * 1.05, me.v + 0.12 * q + Math.sin(a) * r, s * (i % 2 ? 0.75 : 1), s, Math.sin(T * 14 + i) * 0.3, end); }
    const b = seg(T, 0.12, 0.3), s = 0.72 * (b < 1 ? out(b) * (1.35 - 0.35 * b) : 1 + 0.05 * Math.sin(T * 30)); if (b > 0) put('nibai', 0.55 * hiku, 0.12 + 0.2 * hiku, s * (1 - 0.6 * hiku), s * 0.62 * (1 - 0.6 * hiku), 0.06, end);
  },
  // りゅうが ほのおを はく
  drako(T, end) {
    const A = ASP(), inn = out(T / 0.22) * (1 - 0.42 * hiku), hx = -1.5 + inn * 0.98, hy = -0.34 + Math.sin(T * 9) * 0.02, aim = 0.62 + Math.sin(T * 7) * 0.2, go = seg(T, 0.16, 0.45), mx = hx * A + 0.27, my = hy + 0.07;
    const at = (v, side, id, w, h, rot) => { const L = v * 1.85, bend = Math.sin(T * 9 - v * 3) * 0.16 * v; put(id, (mx + Math.cos(aim) * L - Math.sin(aim) * (side + bend)) / A, my + Math.sin(aim) * L + Math.cos(aim) * (side + bend), w, h, rot, end); };
    for (let i = 0; i < 40; i++) { const v = ((i / 40 + T * 1.6) % 1); if (v > go) continue; const sd = (i % 2 ? 1 : -1) * (0.03 + v * 0.3) * (0.7 + rand(i) * 0.5), s = 0.16 + v * 0.5; at(v, sd, 'fire', s, s * 1.4, aim - Math.PI / 2 + (sd > 0 ? 0.5 : -0.5) + Math.sin(T * 30 + i) * 0.12); }
    for (let i = 0; i < 26; i++) { const v = (i / 26 + T * 2.2) % 1; if (v > go) continue; const s = 0.17 + v * 0.62; at(v, Math.sin(i * 2.4) * 0.07 * v, 'iki', s, s * 1.25, aim - Math.PI / 2); }
    put('ryu', hx, hy, 0.95, 0.8, 0.12, end);
  },
};

// ---- 立体の わざ: 敵(ボスは 弱点)の その場所で 起きる。大きさは 敵に あわせ、ボスの 顔と 弾の 前ぶれは かくさない
const at = (id, x, y, z, w, h, rot, k) => { if (k > 0.02) B[id].add(x, y, z, w, h, 1, Fx._ry, Fx._rx, rot, k, k, k); };
const iwa = (x, z, w, h, a, i) => { const c = i % 2 ? 0.92 : 1; Fx.shard.add(x, h * 0.32, z, w, h * 1.5, w, i * 1.7, 0, a, 0.72 * c, 0.5 * c, 0.32 * c); };      // 地面から つき出す 岩(光の あたる 立体)
const TATE = {
  // ふりおろした 光の あと(三日月)と 火花の ほし
  allen(q, n, e, r, i) { const w = r * (1.6 + q * 1.4); Fx.moon.add(e.x, e.y, e.z + r, w, w, 1, Fx._ry, Fx._rx, 2.4 - q * 1.6, 1 * n, 0.84 * n, 0.32 * n); for (let j = 0; j < 4; j++) { const a = j * 1.57 + 0.6 + i, d = r * (0.7 + q * 1.8), k = n * 0.9; Fx.star.add(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, e.z + r, 0.9 * n, 0.9 * n, 1, 0, 0, a + q * 6, k, 0.86 * k, 0.35 * k); } },
  garudo(q, n, e, r, i) { if (S.sky) { for (let j = 0; j < 4; j++) at('stone', e.x + Math.cos(j * 1.57 + i) * r * (1 + q), e.y - r + q * r * 3, e.z + r, 0.7, 0.7, q * 6, n); return; } const g = q < 0.25 ? out(q / 0.25) : n; for (let j = 0; j < 3; j++) { const d = (j - 1) * (r * 1.1 + 0.5); iwa(e.x + d * 1.3, e.z + 1 + (j % 2), 1.3 + r * 0.45, (j === 1 ? 2.2 + 0.4 * r : 3.2 + 1.3 * r) * g, -d * 0.13, i * 3 + j); } },
  // 敵の まわりを まわる 火
  mina(q, n, e, r, i) { for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + q * 9, z = Math.sin(a), s = (0.9 + r * 0.45) * (0.75 + 0.25 * z); at('fire', e.x + Math.cos(a) * r * 1.35, e.y - r * 0.8 + ((j / 6 + q * 1.3) % 1) * r * 2, e.z + z * r * 1.3, s, s * 1.4, Math.sin(q * 20 + j) * 0.25, n * 0.85); } },
  leaf(q, n, e, r, i) { for (let j = 0; j < 3; j++) { const f = clamp(q * 2.2 - j * 0.28, 0, 1), k = 1 - f; if (f <= 0) continue; at('arrow', e.x + (j - 1) * r * 0.9 + k * 3, e.y + r * 0.5 + 1.2 + k * 11, e.z + r * 0.6, 0.75, 3.8, -0.27, n * 0.95); } },
  jin(q, n, e, r, i) { for (let j = 0; j < 3; j++) { const f = clamp(q * 4 - j * 0.7, 0, 1), g = clamp(q * 2 - j * 0.35 - 0.4, 0, 1); if (f > 0 && g < 1) at('kiri', e.x, e.y, e.z + r, r * 4.6 * f, (0.8 + r * 0.3) * (1 - g), [0.6, -0.5, 1.4][j] + i, 1 - g); } },
  // りゅうの ほのお: 隊の よこから 敵まで のびる
  drako(q, n, e, r, i, u) { const g = clamp(q * 3, 0, 1); for (let j = 0; j < 7; j++) { const f = (j / 7 + q * 2.4) % 1; if (f > g) continue; const s = 0.6 + f * (0.7 + r * 0.35); at(j % 2 ? 'iki' : 'fire', u.x - 2 + (e.x - u.x + 2) * f + Math.sin(q * 14 + j) * 0.3, u.y + 0.8 + (e.y - u.y - 0.8) * f, -1 + (e.z + r + 1) * f, s, s * 1.3, -0.4 + Math.sin(q * 18 + j) * 0.3, n * 0.85); } },
};
// なおす わざ・歌: 隊の まわりを 立体で まわって のぼる
function meguru(ids, q, n, u) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + q * 5, h = (i * 0.37 + q * 1.2) % 1, s = 0.55 + 0.25 * Math.sin(a), id = ids[i % ids.length]; at(id, u.x + Math.cos(a) * (2.4 + q), u.y - 1.6 + h * 4.6, u.m ? u.m.z + Math.sin(a) * 2.2 : 0, s, s * (id === 'note' ? 1.33 : 1), 0, n * Math.min(1, (1 - h) * 3)); } }
function tatemono(u, T) {
  const q = seg(T, 0.18, 1), n = Math.min(1, (1 - q) * 3), f = TATE[u.id]; if (q <= 0) return;
  if (u.id === 'clif') return meguru(['heart', 'leaf'], q, n, u); if (u.id === 'lulu') return meguru(['note', 'note2'], q, n, u); if (!f) return;
  if (!u.at) { u.at = Enemies.list.filter((e) => !e.dead && e.z < 0 && e.z > -70).sort((a, b) => b.z - a.z).slice(0, 5).map((e) => ({ e, x: e.x, y: e.y, z: e.z + (e.part ? 5 : 0) })); if (!u.at.length) u.at = [-3, 3.4, 0].map((x, i) => ({ x, y: 2.4 + i, z: -16 - i * 9 })); }
  u.at.forEach((p, i) => { if (p.e && !p.e.dead) { p.x = p.e.x; p.y = p.e.y; p.z = p.e.z + (p.e.part ? 5 : 0); } f(q, n, p, clamp((p.e && p.e.r) || 1.4, 0.9, 2.4), i, u); });      // 倒れた敵は さいごの 場所で。ボスの 弱点は 体に うもれないよう 手前に
}

export const Waza = {
  init() {
    const quad = new THREE.PlaneGeometry(1, 1); let o = 9;
    for (const id in ART) { const [max, w, h, f] = ART[id]; B[id] = new Batch(quad, Fx.opq(canvasTex(w, h, (c) => { f(c); shiage(c, w, h, id); }), { side: THREE.DoubleSide, depthTest: id !== 'veil' }), max, { order: id === 'veil' ? 5 : o }); if (id !== 'veil') o += 0.1; Fx.all.push(B[id]); }
  },
  // u = { id, t(0〜0.95秒), x, y }
  draw(u) {
    const T = u.t / 0.95, f = WAZA[u.id], cam = Engine.camera; if (!f || !B.veil) return;
    cam.updateMatrixWorld(); cam.matrixWorld.extractBasis(R, U, F); const D = cam.position.z + BACK; hh = Math.tan(cam.fov * Math.PI / 360) * D; hw = hh * cam.aspect; O.copy(cam.position).addScaledVector(F, -D);
    const end = Math.min(1, (1 - T) / 0.24); hiku = 0; hiku = smooth(clamp(u.first ? (u.t - 0.42) / 0.14 : 0.72 + u.t * 2, 0, 1)); put('veil', 0, 0, 3 * hw / hh, 3, 0, 0.3 * Math.min(1, T * 8) * end); tatemono(u, T);
    f(T, end, { u: clamp((u.x - O.x) / hw, -0.8, 0.8), v: clamp((u.y - O.y) / hh, -0.6, 0.6) });
  },
};
