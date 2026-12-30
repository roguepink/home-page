// 10章 まおうのしろ: これまでの しかけが 全部まじる。中ボス しにがみコヅチ / ボス まおうゾルガ(2形態+さいごの あがき)
import { rnd, pick, shuffle } from '../util.js';

const LANE = [-3.6, -1.2, 1.2, 3.6];

export default {
  no: 10, name: 'まおうのしろ', sub: 'さいごの たたかい', bgm: 'castle', bossBgm: 'maou',
  theme: {
    sky: ['#06030c', '#1a0a24', '#3a1438'], fog: ['#1c0e26', 18, 70], bg: 'img/bg/ch10.jpg', stars: false, clouds: false,
    light: { sky: '#b898e0', ground: '#2a1828', hemi: 0.7, sun: '#d0a0ff', sunI: 0.45, sunDir: [-3, 10, 6] },
    torch: 30, torchColor: '#ff9a70',
    road: { base: '#5a3a4a', dark: '#40283a', line: '#b08a4a' },
    ground: { base: '#2a2030', dark: '#1c1622', light: '#3a2c40' },
    props: [
      { kind: 'darkpillar', n: 20, near: 6.6, far: 7.2, s: [1.0, 1.2], ry: 0, c: ['#342a40', '#4a3c58', '#b03040'] },
      { kind: 'castlewall', n: 12, near: 12, far: 13.5, s: [1.3, 1.6], ry: 0, c: ['#2a2234', '#3a3046'] },
      { kind: 'brazier', n: 12, near: 5.6, far: 5.8, s: [1.0, 1.15], c: ['#ff7a3a'], glow: '#ff5a2a', glowY: 2.1, glowS: 3.0 },
      { kind: 'banner', n: 10, near: 5.9, far: 6.2, s: [1.1, 1.3], ry: 0, c: ['#7a1a3a'] },
      { kind: 'crystal', n: 8, near: 6.2, far: 9, s: [0.9, 1.5], c: ['#ff6ad5', '#342a40'], glow: '#d04ab0', glowY: 0.9, glowS: 2.6 },
      { kind: 'archGate', every: 43, c: ['#342a40', '#4a3c58'] },
    ],
  },
  tint: { purun: [0.9, 0.45, 0.9], basaky: [0.9, 0.4, 0.5], kozuchi: [0.9, 0.5, 1.0], yurei: [1.2, 0.7, 0.9], yoroimushi: [0.9, 0.6, 1.0], madoushi: [1.2, 0.5, 0.6], kinokon: [1.0, 0.5, 0.7], iwakoro: [0.8, 0.6, 0.9], hanetori: [0.8, 0.6, 0.9] },
  enemyNames: { purun: 'まおうプルン', basaky: 'まおうバサリン', kozuchi: 'まおうコヅチ', yurei: 'しろのユウレイ', yoroimushi: 'まおうヨロイムシ', madoushi: 'まおうのマドウシ', kinokon: 'しろキノコン', iwakoro: 'やみイワコロ', hanetori: 'やみハネトリ' },
  mix: [{ purun: 4.5, basaky: 2.5, kozuchi: 2, yurei: 1, yoroimushi: 2, madoushi: 1, kinokon: 0.8 }, { purun: 3, basaky: 2.5, kozuchi: 2.5, yurei: 1.5, yoroimushi: 2.5, madoushi: 2, kinokon: 1.5, iwakoro: 1.5, hanetori: 1.5 }, { purun: 3, basaky: 3, kozuchi: 2.5, yurei: 2, yoroimushi: 3, madoushi: 2.5, kinokon: 2, iwakoro: 2, hanetori: 1.5 }],
  density: [0.9, 1.2, 1.35],
  // 章のしかけ: これまでの物が 全部まじる(みち① は かるめ)
  hazards: [
    { kind: 'grave', gap: [7, 10], roads: [2, 3], make: () => { const xs = shuffle(LANE.slice()); return [[xs[0], { z: -56 }], [xs[1], { z: -58.5 }]]; } },
    { kind: 'fireball', gap: [6, 9], make: () => [[rnd(-4, 4), { z: -40 }], [rnd(-4, 4), { z: -45 }], [rnd(-4, 4), { z: -50 }]] },
    { kind: 'arrows', gap: [7, 10], make: () => { const xs = shuffle([-3.75, -1.25, 1.25, 3.75]); return [[xs[0], { z: -46 }], [xs[1], { z: -50 }]]; } },
    { kind: 'icefloor', gap: [8, 11], roads: [2, 3], make: () => [[0, { z: -68, hd: 8 }]] },
    { kind: 'swamp', gap: [7, 10], roads: [2, 3], make: () => [[pick([-2.8, 0, 2.8]), { z: -64, hw: 1.6, hd: 5 }]] },
    { kind: 'lava', gap: [8, 11], roads: [3], make: () => [[pick([0, -2.6, 2.6]), { z: -66, hw: 1.5, hd: 6.5 }]] },
    { kind: 'gust', gap: [8, 11], roads: [3], make: () => [[0, {}]] },
    { kind: 'cannon', gap: [6, 9], roads: [2, 3], make: () => [[rnd(-3.5, 3.5), { z: -38 }], [rnd(-3.5, 3.5), { z: -46 }]] },
  ],
  events: [
    { road: 1, t: 9, spawn: ['kozuchi'] },
    { road: 1, t: 25, chest: true },
    { road: 2, t: 10, spawn: ['madoushi'] },
    { road: 2, t: 23, spawn: ['yoroimushi'] },
    { road: 3, t: 9, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 20, spawn: ['yurei'] },
    { road: 3, t: 30, chest: true },
  ],
  mid: 'shinigamiKozuchi', boss: 'zolga', elite: 'madoushi',
};
