// 9章 しろのまえ: 矢の雨・はね橋・大砲。まおうの へいたい。中ボス てつのもんばん / ボス やみのきし
import { rnd, pick, shuffle } from '../util.js';

const LANE = [-3.6, -1.2, 1.2, 3.6];

export default {
  no: 9, name: 'しろのまえ', sub: 'まおうの しろへ', bgm: 'fire',
  theme: {
    sky: ['#1a0e2a', '#5a2a4a', '#e07a4a'], fog: ['#5a3448', 26, 96], bg: 'img/bg/ch09.jpg', stars: false, clouds: false,
    light: { sky: '#ffc8a8', ground: '#3a2a3a', hemi: 1.0, sun: '#ffa868', sunI: 1.15, sunDir: [5, 8, 3] },
    road: { base: '#7a7078', dark: '#5a525c', line: '#a09098' },
    ground: { base: '#4a4450', dark: '#38323e', light: '#5c5462' },
    far: { c: '#2a1a2e', h: 1.2 },
    props: [
      { kind: 'castlewall', n: 12, near: 11, far: 13, s: [1.0, 1.3], ry: 0, c: ['#4a4456', '#5c566a'] },
      { kind: 'tower', n: 6, near: 16, far: 24, s: [1.0, 1.5], c: ['#4a4456', '#5c566a', '#7a2a3a'] },
      { kind: 'banner', n: 14, near: 5.7, far: 6.0, s: [1.0, 1.15], ry: 0, c: ['#a02a3a'] },
      { kind: 'cannonprop', n: 10, near: 6.6, far: 9, s: [1.0, 1.4], ry: 0, c: ['#3a3a44'] },
      { kind: 'rock', n: 12, near: 6, far: 10, s: [0.7, 1.4], c: ['#5a525c'] },
      { kind: 'torch', n: 10, near: 5.55, far: 5.7, s: [1.1, 1.2], c: ['#ffb03a'], glow: '#ff8a2a', glowY: 2.0, glowS: 2.8 },
      { kind: 'archGate', every: 65, c: ['#4a4456', '#5c566a'] },
    ],
  },
  tint: { purun: [0.7, 0.7, 0.8], kozuchi: [1.2, 0.6, 0.6], basaky: [0.6, 0.5, 0.6], yoroimushi: [0.8, 0.8, 1.0], madoushi: [1.2, 0.6, 0.7] },
  enemyNames: { purun: 'てつプルン', kozuchi: 'へいたいコヅチ', basaky: 'しろのバサリン', yoroimushi: 'てつのヨロイムシ', madoushi: 'しろのマドウシ' },
  mix: [{ purun: 2, kozuchi: 3.5, yoroimushi: 2.5, madoushi: 2, basaky: 2 }, { purun: 2, kozuchi: 3.5, yoroimushi: 3, madoushi: 2.5, basaky: 2.5, hanetori: 1.5, iwakoro: 1.5 }, { purun: 2, kozuchi: 4, yoroimushi: 3, madoushi: 3, basaky: 2.5, hanetori: 2, iwakoro: 2 }],
  density: [0.95, 1.2, 1.35],
  // 章のしかけ: 矢の雨(あいている列へ)・はね橋(たて で わたる)・大砲(大きい赤丸)
  hazards: [
    { kind: 'arrows', gap: [5, 8], hint: 'arrows', make: () => { const xs = shuffle([-3.75, -1.25, 1.25, 3.75]); return [[xs[0], { z: -46 }], [xs[1], { z: -46 - rnd(0, 6) }]]; } },
    { kind: 'moat', gap: [12, 16], hint: 'bridge', roads: [2, 3], make: () => [[rnd(-2.2, 2.2), { z: -64, hw: 1.4, hd: 5 }]] },
    { kind: 'cannon', gap: [6, 9], make: () => [[rnd(-3.5, 3.5), { z: -36 }], [rnd(-3.5, 3.5), { z: -44 }]] },
  ],
  events: [
    { road: 1, t: 9, spawn: ['kozuchi'] },
    { road: 1, t: 25, chest: true },
    { road: 2, t: 10, spawn: ['yoroimushi'] },
    { road: 2, t: 23, spawn: ['madoushi'] },
    { road: 3, t: 9, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 20, spawn: ['purun', 'row'] },
  ],
  mid: 'tetsuMonban', boss: 'yamiKishi', elite: 'yoroimushi',
};
