// 6章 こおりのどうくつ: すべる床・つらら。マドウシ(遠くから大きい玉)。中ボス ゆきおとこ / ボス アイスゴーレム
import { rnd, pick, shuffle } from '../util.js';

const LANE = [-3.6, -1.2, 1.2, 3.6];

export default {
  no: 6, name: 'こおりのどうくつ', sub: 'つるつるの ゆか', bgm: 'fire',
  theme: {
    sky: ['#0a1830', '#1e4a7a', '#7ac0e8'], fog: ['#3a6a9a', 22, 84], bg: 'img/bg/ch06.jpg', stars: false, clouds: false,
    light: { sky: '#d0f0ff', ground: '#3a5a8a', hemi: 1.15, sun: '#c8e8ff', sunI: 0.9, sunDir: [-3, 10, 5] },
    road: { base: '#9ac0dc', dark: '#7aa2c4', line: '#d8f0ff' },
    ground: { base: '#5a8ab4', dark: '#46729a', light: '#86b4d8' },
    props: [
      { kind: 'icewall', n: 16, near: 10, far: 13, s: [1.0, 1.5], c: ['#4a7aa8', '#6a9ac8'] },
      { kind: 'icespike', n: 26, near: 5.9, far: 9.5, s: [0.7, 1.6], c: ['#a8e0ff', '#d8f4ff'] },
      { kind: 'snowmound', n: 16, near: 5.8, far: 9, s: [0.8, 1.6], c: ['#eaf6ff'] },
      { kind: 'crystal', n: 12, near: 6, far: 8.8, s: [0.9, 1.6], c: ['#9af0ff', '#5a8ab4'], glow: '#4ac0f0', glowY: 0.9, glowS: 2.6 },
      { kind: 'archRock', every: 43, c: ['#5a8ab4', '#a8e0ff'] },
    ],
  },
  tint: { purun: [0.8, 1.25, 1.6], yurei: [0.8, 1.1, 1.3], iwakoro: [1.5, 1.6, 1.8], kozuchi: [0.75, 1.0, 1.3], madoushi: [0.7, 1.1, 1.5] },
  enemyNames: { purun: 'こおりプルン', yurei: 'ゆきユウレイ', iwakoro: 'ゆきだま', kozuchi: 'ゆきコヅチ', madoushi: 'こおりのマドウシ' },
  mix: [{ purun: 3, kozuchi: 2.5, yurei: 2, yoroimushi: 2, madoushi: 1.5 }, { purun: 2.5, kozuchi: 2.5, yurei: 2.5, yoroimushi: 2.5, madoushi: 2, iwakoro: 2 }, { purun: 2.5, kozuchi: 3, yurei: 2.5, yoroimushi: 3, madoushi: 2.5, iwakoro: 2.5 }],
  density: [1.1, 1.2, 1.35],
  // 章のしかけ: すべる床(左右の動きが流れる)と つらら
  hazards: [
    { kind: 'icefloor', gap: [10, 14], hint: 'ice', make: () => [[0, { z: -68, hd: 9 }]] },
    { kind: 'icicle', gap: [4.5, 7.5], make: () => { const a = [], n = 2 + (Math.random() < 0.6 ? 1 : 0); for (let i = 0; i < n; i++) a.push([rnd(-4.2, 4.2), { z: -38 - i * 4 }]); return a; } },
  ],
  events: [
    { road: 1, t: 9, spawn: ['madoushi'], hint: 'madou' },
    { road: 1, t: 25, chest: true },
    { road: 2, t: 9, spawn: ['iwakoro'] },
    { road: 2, t: 23, spawn: ['yoroimushi'] },
    { road: 3, t: 9, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 20, spawn: ['purun', 'row'] },
  ],
  mid: 'yukiOtoko', boss: 'iceGolem', elite: 'madoushi',
};
