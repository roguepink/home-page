// 効果音(Web Audio で その場で作る)。Sfx.play('名前')。同時に鳴りすぎないよう、同じ音は少し間をあける。
import { Sound } from './audio.js';

const T = (o) => Sound.tone(o), N = (o) => Sound.noise(o);
const DEF = {
  // [最低の間(秒), 作り方]
  slash: [0.09, () => { N({ d: 0.09, v: 0.1, f: 3200, f2: 900, hp: true }); T({ f: 620, f2: 240, d: 0.07, type: 'sawtooth', v: 0.05 }); }],
  arrow: [0.08, () => { N({ d: 0.05, v: 0.07, f: 5000, hp: true }); T({ f: 1300, f2: 700, d: 0.05, type: 'triangle', v: 0.05 }); }],
  boom: [0.15, () => { T({ f: 500, f2: 900, d: 0.12, type: 'triangle', v: 0.06 }); }],
  magic: [0.12, () => { T({ f: 880, f2: 1500, d: 0.1, type: 'sine', v: 0.07 }); T({ f: 1320, f2: 1900, d: 0.08, type: 'sine', v: 0.04, t: 0.03 }); }],
  axe: [0.15, () => { N({ d: 0.14, v: 0.14, f: 1500, f2: 300 }); T({ f: 180, f2: 90, d: 0.12, type: 'square', v: 0.06 }); }],
  hit: [0.045, () => { N({ d: 0.04, v: 0.09, f: 2200 }); T({ f: 300, f2: 160, d: 0.05, type: 'square', v: 0.05 }); }],
  crit: [0.06, () => { T({ f: 1200, f2: 600, d: 0.09, type: 'square', v: 0.08 }); N({ d: 0.06, v: 0.1, f: 4000, hp: true }); }],
  kill: [0.05, () => { T({ f: 520, f2: 1040, d: 0.07, type: 'square', v: 0.06 }); N({ d: 0.08, v: 0.08, f: 1800 }); }],
  bigkill: [0.1, () => { N({ d: 0.35, v: 0.22, f: 900, f2: 120 }); T({ f: 220, f2: 55, d: 0.3, type: 'sawtooth', v: 0.12 }); }],
  pick: [0.05, () => { T({ f: 1400, f2: 1900, d: 0.05, type: 'sine', v: 0.045 }); }],
  gold: [0.07, () => { T({ f: 1568, d: 0.05, type: 'square', v: 0.04 }); T({ f: 2093, d: 0.08, type: 'square', v: 0.04, t: 0.05 }); }],
  herb: [0.1, () => { T({ f: 660, f2: 990, d: 0.18, type: 'sine', v: 0.09 }); }],
  levelup: [0.3, () => { [523, 659, 784, 1047].forEach((f, i) => T({ f, d: 0.14, type: 'square', v: 0.09, t: i * 0.08 })); }],
  card: [0.1, () => { T({ f: 784, d: 0.07, type: 'square', v: 0.08 }); T({ f: 1175, d: 0.14, type: 'square', v: 0.08, t: 0.07 }); }],
  fusion: [0.3, () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => T({ f, d: 0.18, type: 'triangle', v: 0.1, t: i * 0.06 })); N({ d: 0.5, v: 0.08, f: 6000, hp: true }); }],
  gate: [0.2, () => { T({ f: 440, f2: 880, d: 0.16, type: 'triangle', v: 0.12 }); T({ f: 660, f2: 1320, d: 0.2, type: 'sine', v: 0.08, t: 0.06 }); }],
  gatebad: [0.2, () => { T({ f: 300, f2: 120, d: 0.3, type: 'sawtooth', v: 0.1 }); }],
  grow: [0.05, () => { T({ f: 900 + Math.random() * 300, d: 0.04, type: 'sine', v: 0.05 }); }],
  hurt: [0.12, () => { T({ f: 200, f2: 80, d: 0.16, type: 'sawtooth', v: 0.13 }); N({ d: 0.1, v: 0.12, f: 900 }); }],
  block: [0.1, () => { T({ f: 1800, f2: 1200, d: 0.1, type: 'triangle', v: 0.09 }); }],
  down: [0.3, () => { [330, 262, 196, 131].forEach((f, i) => T({ f, d: 0.2, type: 'square', v: 0.1, t: i * 0.12 })); }],
  revive: [0.3, () => { [392, 523, 659, 1047].forEach((f, i) => T({ f, d: 0.2, type: 'sine', v: 0.1, t: i * 0.09 })); }],
  heal: [0.2, () => { [659, 784, 988].forEach((f, i) => T({ f, d: 0.16, type: 'sine', v: 0.08, t: i * 0.07 })); }],
  chest: [0.3, () => { [523, 659, 784, 1047, 1319].forEach((f, i) => T({ f, d: 0.12, type: 'square', v: 0.08, t: i * 0.06 })); }],
  btn: [0.05, () => { T({ f: 700, d: 0.04, type: 'square', v: 0.06 }); }],
  cursor: [0.04, () => { T({ f: 900, d: 0.03, type: 'square', v: 0.04 }); }],
  ng: [0.1, () => { T({ f: 160, d: 0.12, type: 'square', v: 0.07 }); }],
  form: [0.1, () => { T({ f: 500, f2: 750, d: 0.08, type: 'triangle', v: 0.08 }); T({ f: 750, f2: 1000, d: 0.08, type: 'triangle', v: 0.06, t: 0.06 }); }],
  shout: [0.3, () => { T({ f: 220, f2: 440, d: 0.3, type: 'sawtooth', v: 0.12 }); N({ d: 0.3, v: 0.12, f: 1200, f2: 3000 }); }],
  fire: [0.12, () => { N({ d: 0.4, v: 0.18, f: 700, f2: 2400 }); T({ f: 140, f2: 60, d: 0.35, type: 'sawtooth', v: 0.08 }); }],
  thunder: [0.1, () => { N({ d: 0.22, v: 0.22, f: 5000, f2: 400 }); T({ f: 1600, f2: 90, d: 0.2, type: 'sawtooth', v: 0.08 }); }],
  ice: [0.15, () => { [1568, 2093, 2637].forEach((f, i) => T({ f, d: 0.25, type: 'sine', v: 0.07, t: i * 0.04 })); N({ d: 0.3, v: 0.06, f: 7000, hp: true }); }],
  barrier: [0.2, () => { T({ f: 392, f2: 784, d: 0.35, type: 'sine', v: 0.1 }); T({ f: 588, f2: 1176, d: 0.35, type: 'sine', v: 0.07 }); }],
  explode: [0.1, () => { N({ d: 0.6, v: 0.3, f: 1400, f2: 80 }); T({ f: 110, f2: 35, d: 0.5, type: 'sawtooth', v: 0.16 }); }],
  meteor: [0.2, () => { T({ f: 900, f2: 90, d: 0.6, type: 'sawtooth', v: 0.1 }); N({ d: 0.7, v: 0.12, f: 3000, f2: 300 }); }],
  ultcharge: [0.5, () => { T({ f: 180, f2: 1400, d: 0.8, type: 'sawtooth', v: 0.11 }); N({ d: 0.8, v: 0.08, f: 500, f2: 6000 }); }],
  ult: [0.5, () => { N({ d: 0.9, v: 0.32, f: 2400, f2: 100 }); T({ f: 90, f2: 40, d: 0.8, type: 'sawtooth', v: 0.18 }); [784, 1047, 1568].forEach((f, i) => T({ f, d: 0.4, type: 'square', v: 0.07, t: 0.05 + i * 0.05 })); }],
  ultready: [0.5, () => { [784, 988, 1175, 1568].forEach((f, i) => T({ f, d: 0.1, type: 'square', v: 0.07, t: i * 0.05 })); }],
  bossin: [1, () => { [110, 104, 98, 82].forEach((f, i) => T({ f, d: 0.4, type: 'sawtooth', v: 0.14, t: i * 0.3 })); N({ d: 1.4, v: 0.1, f: 300 }); }],
  bossdown: [1, () => { N({ d: 1.6, v: 0.3, f: 2000, f2: 60 }); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => T({ f, d: 0.3, type: 'square', v: 0.09, t: 0.5 + i * 0.1 })); }],
  warn: [0.25, () => { T({ f: 880, d: 0.08, type: 'square', v: 0.06 }); T({ f: 880, d: 0.08, type: 'square', v: 0.06, t: 0.12 }); }],
  slam: [0.12, () => { N({ d: 0.3, v: 0.22, f: 500, f2: 80 }); T({ f: 90, f2: 40, d: 0.25, type: 'sine', v: 0.2 }); }],
  shoot: [0.1, () => { T({ f: 420, f2: 260, d: 0.1, type: 'triangle', v: 0.06 }); }],
  join: [1, () => { [523, 523, 659, 784, 1047].forEach((f, i) => T({ f, d: 0.16, type: 'square', v: 0.1, t: i * 0.11 })); }],
  clear: [1, () => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => T({ f, d: 0.22, type: 'square', v: 0.1, t: i * 0.13 })); }],
  over: [1, () => { [392, 370, 330, 262, 196].forEach((f, i) => T({ f, d: 0.35, type: 'triangle', v: 0.11, t: i * 0.22 })); }],
  weak: [0.4, () => { T({ f: 1200, f2: 2400, d: 0.2, type: 'sine', v: 0.08 }); }],
  puff: [0.15, () => { N({ d: 0.25, v: 0.12, f: 900, f2: 2600 }); T({ f: 300, f2: 520, d: 0.18, type: 'sine', v: 0.06 }); }],
  wind: [0.6, () => { N({ d: 1.1, v: 0.13, f: 500, f2: 1800 }); }],
  splash: [0.2, () => { N({ d: 0.2, v: 0.12, f: 1400, f2: 500 }); }],
  combo: [0.2, () => { T({ f: 988, d: 0.05, type: 'square', v: 0.05 }); T({ f: 1319, d: 0.08, type: 'square', v: 0.05, t: 0.05 }); }],
};
const last = {};
let recent = 0, recentT = 0;

// 音楽に うもれないように 大きくする音(ばい)
const OOKIKU = { warn: 2.6, hurt: 1.9, graze: 1.7, heal: 1.5, ultready: 1.7, weak: 1.5, power: 1.6, block: 1.7, ring: 1.3, ng: 1.4, pick: 1.4, form: 1.4, combo: 1.4, wind: 1.8, splash: 1.8 };
const DAIJI = new Set(['hurt', 'warn', 'heal', 'ult', 'ultready', 'bossin', 'bossdown', 'down', 'over', 'clear', 'block', 'weak', 'power']);
export const Sfx = {
  play(name) {
    if (!Sound.ctx || Sound.paused) return;
    const d = DEF[name]; if (!d) return;
    const now = Sound.ctx.currentTime;
    if (last[name] != null && now - last[name] < d[0]) return;
    // 0.1秒に 6つまで(うるさくしない)
    if (now - recentT > 0.1) { recentT = now; recent = 0; }
    if (++recent > 6 && !DAIJI.has(name)) return;      // だいじな音(当たった・あぶない・ひっさつ など)は いつも 鳴らす
    last[name] = now;
    Sound.k = OOKIKU[name] || 1;
    try { d[1](); } catch (e) { /* 音は失敗してもゲームを止めない */ }
    Sound.k = 1;
  },
};

// ---- ここから下は 3D シューティング版(js/stg/)用に足した音。上の音は変えていない。
Object.assign(DEF, {
  stgshot: [0.11, () => { T({ f: 980, f2: 520, d: 0.05, type: 'triangle', v: 0.028 }); }],
  stghit: [0.05, () => { T({ f: 420, f2: 260, d: 0.04, type: 'square', v: 0.035 }); }],
  stgfire: [0.2, () => { N({ d: 0.3, v: 0.1, f: 900, f2: 4200, hp: true }); T({ f: 300, f2: 1500, d: 0.26, type: 'sawtooth', v: 0.07 }); T({ f: 600, f2: 2400, d: 0.3, type: 'sine', v: 0.06, t: 0.03 }); }],
  roll: [0.3, () => { N({ d: 0.32, v: 0.14, f: 600, f2: 3600 }); T({ f: 500, f2: 1400, d: 0.28, type: 'sine', v: 0.07 }); }],
  // バリア: 出した / また つかえる
  baria: [0.2, () => { N({ d: 0.22, v: 0.1, f: 500, f2: 2600 }); T({ f: 330, f2: 990, d: 0.24, type: 'sine', v: 0.13 }); T({ f: 495, f2: 1485, d: 0.3, type: 'triangle', v: 0.07, t: 0.03 }); }],
  // キラキラ: 金色に なった / 出した
  kinok: [0.5, () => { [1047, 1319, 1568, 2093].forEach((f, i) => T({ f, d: 0.16, type: 'triangle', v: 0.08, t: i * 0.07 })); }],
  kira: [0.5, () => { N({ d: 0.9, v: 0.12, f: 600, f2: 7000, hp: true }); T({ f: 196, f2: 784, d: 0.5, type: 'sine', v: 0.16 }); [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => { T({ f, d: 0.4, type: 'triangle', v: 0.09, t: 0.06 + i * 0.05 }); T({ f: f * 2, d: 0.25, type: 'sine', v: 0.035, t: 0.1 + i * 0.05 }); }); }],
  bariok: [0.3, () => { T({ f: 880, d: 0.06, type: 'sine', v: 0.06 }); T({ f: 1320, d: 0.12, type: 'sine', v: 0.07, t: 0.06 }); }],
  reflect: [0.06, () => { T({ f: 1700, f2: 2500, d: 0.07, type: 'triangle', v: 0.07 }); }],
  ring: [0.08, () => { T({ f: 1047, d: 0.07, type: 'sine', v: 0.08 }); T({ f: 1568, d: 0.14, type: 'sine', v: 0.08, t: 0.06 }); }],
  power: [0.1, () => { [784, 988, 1319].forEach((f, i) => T({ f, d: 0.09, type: 'square', v: 0.06, t: i * 0.05 })); }],
  whoosh: [0.25, () => { N({ d: 0.5, v: 0.12, f: 2600, f2: 300 }); }],
  graze: [0.12, () => { T({ f: 2200, f2: 2800, d: 0.04, type: 'sine', v: 0.03 }); }],
  rank: [0.5, () => { [659, 784, 1047, 1319, 1568].forEach((f, i) => T({ f, d: 0.2, type: 'triangle', v: 0.09, t: i * 0.09 })); }],
});
// ロックオンの「ピッ」: 印の数(1〜8)で音が上がる / 追いかける光が当たった音(何発目かで上がる)
const LOCK_SCALE = [659, 784, 880, 988, 1175, 1319, 1568, 1760, 2093];
Sfx.lock = (n) => {
  if (!Sound.ctx || Sound.paused) return;
  const f = LOCK_SCALE[Math.max(0, Math.min(LOCK_SCALE.length - 1, n - 1))];
  try { T({ f, d: 0.06, type: 'square', v: 0.07 }); T({ f: f * 2, d: 0.05, type: 'sine', v: 0.04, t: 0.02 }); } catch (e) { /* */ }
};
Sfx.lockHit = (n) => {
  if (!Sound.ctx || Sound.paused) return;
  const f = LOCK_SCALE[Math.max(0, Math.min(LOCK_SCALE.length - 1, n))];
  try { T({ f, f2: f * 1.5, d: 0.12, type: 'triangle', v: 0.09 }); N({ d: 0.08, v: 0.08, f: 3000, hp: true }); } catch (e) { /* */ }
};
// ---- 3D シューティング版: たての敵が 弾を はじく音 / 同時ロックオンの「×N!」(数が多いほど 高く・長く)
Object.assign(DEF, {
  tink: [0.07, () => { T({ f: 2600, f2: 1900, d: 0.05, type: 'triangle', v: 0.05 }); T({ f: 3900, d: 0.03, type: 'sine', v: 0.03 }); }],
});
// 金色の 敵が はじけた(じゅんに 高く)/ コインを とった
let coinAt = 0; const DO = [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637];
Sfx.kin = (n) => { if (!Sound.ctx || Sound.paused || n > 16) return; const f = DO[(n - 1) % DO.length]; try { T({ f, d: 0.22, type: 'triangle', v: 0.1 }); T({ f: f * 1.5, d: 0.16, type: 'sine', v: 0.05, t: 0.02 }); N({ d: 0.08, v: 0.05, f: 5200, hp: true }); } catch (e) { /* */ } };
Sfx.coin = (n) => { if (!Sound.ctx || Sound.paused) return; const t = performance.now(); if (t - coinAt < 45) return; coinAt = t; const f = 1568 * (1 + Math.min(n, 24) * 0.018); try { T({ f, d: 0.04, type: 'square', v: 0.032 }); T({ f: f * 1.335, d: 0.1, type: 'square', v: 0.032, t: 0.04 }); } catch (e) { /* */ } };
// バリアで はじいた: つづけて はじくほど 高い音
Sfx.haji = (n) => {
  if (!Sound.ctx || Sound.paused) return;
  const f = LOCK_SCALE[Math.max(0, Math.min(LOCK_SCALE.length - 1, n - 1))];
  try { T({ f: f * 1.5, f2: f * 2.2, d: 0.13, type: 'triangle', v: 0.12 }); T({ f: f * 3, d: 0.07, type: 'sine', v: 0.05, t: 0.03 }); N({ d: 0.06, v: 0.07, f: 3400, hp: true }); } catch (e) { /* */ }
};
Sfx.chain = (n) => {
  if (!Sound.ctx || Sound.paused) return;
  const k = Math.max(2, Math.min(8, n));
  try { for (let i = 0; i < Math.min(k, 5); i++) T({ f: LOCK_SCALE[Math.min(LOCK_SCALE.length - 1, k - 2 + i)], d: 0.1, type: 'square', v: 0.06, t: i * 0.045 }); N({ d: 0.22, v: 0.09, f: 1200, f2: 5200, hp: true }); } catch (e) { /* */ }
};
