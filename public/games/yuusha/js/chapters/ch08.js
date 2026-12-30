// 8章 やみのもり: 暗い(たいまつの光)・木の間に光る目・毒の沼。キノコンが多い。中ボス やみのマドウシ / ボス ブラックドラゴ
import { rnd, pick, shuffle } from '../util.js';

const LANE = [-3.6, -1.2, 1.2, 3.6];

export default {
  no: 8, name: 'やみのもり', sub: 'ひかる め', bgm: 'dungeon',
  theme: {
    sky: ['#030408', '#0c1020', '#1a2438'], fog: ['#0c1220', 16, 62], bg: 'img/bg/ch08.jpg', stars: false, clouds: false,
    light: { sky: '#7a8ac0', ground: '#182018', hemi: 0.6, sun: '#8a9aff', sunI: 0.3, sunDir: [-3, 10, 6] },
    torch: 36, torchColor: '#c8ffb0',
    road: { base: '#4a5048', dark: '#343a34', line: '#6a7466' },
    ground: { base: '#1e2c24', dark: '#141e1a', light: '#2a3c30' },
    props: [
      { kind: 'darktree', n: 30, near: 6.6, far: 20, s: [1.0, 2.0], c: ['#1c3428', '#2a2028'] },
      { kind: 'eyes', n: 16, near: 6.4, far: 11, s: [1.0, 2.2], ry: 0, c: ['#ffe04a'], glow: '#ffd020', glowY: 1.3, glowS: 0.9 },
      { kind: 'eyes', n: 8, near: 6.4, far: 10, s: [1.0, 1.8], ry: 0, c: ['#ff5a4a'], glow: '#ff3020', glowY: 1.3, glowS: 0.9 },
      { kind: 'mushroom', n: 18, near: 5.7, far: 9, s: [0.7, 1.6], c: ['#b06aff'], glow: '#8a4ad0', glowY: 0.5, glowS: 1.5 },
      { kind: 'bush', n: 14, near: 5.9, far: 11, s: [0.9, 1.6], c: ['#1c3a2c'] },
      { kind: 'archBranch', every: 43, c: ['#1c3428', '#2a2028'] },
    ],
  },
  tint: { purun: [0.9, 0.5, 1.3], basaky: [0.5, 0.5, 0.7], kozuchi: [0.7, 0.6, 1.0], kinokon: [0.75, 0.6, 1.3], yurei: [0.8, 1.2, 0.8] },
  enemyNames: { purun: 'どくプルン', basaky: 'やみバサリン', kozuchi: 'もりのコヅチ', kinokon: 'どくキノコン', yurei: 'もりのユウレイ' },
  mix: [{ purun: 2.5, basaky: 2.5, kinokon: 3, yurei: 2, madoushi: 1.5 }, { purun: 2.5, basaky: 2.5, kinokon: 3, yurei: 2.5, madoushi: 2.5, kozuchi: 2.5, yoroimushi: 2 }, { purun: 2.5, basaky: 3, kinokon: 3, yurei: 3, madoushi: 3, kozuchi: 3, yoroimushi: 2.5 }],
  density: [1.0, 1.2, 1.35],
  // 章のしかけ: 毒の沼(上に立つと ダメージ)
  hazards: [
    { kind: 'swamp', gap: [7, 10], hint: 'swamp', make: () => { const x = pick([-2.8, 0, 2.8]); return Math.random() < 0.35 ? [[-3.3, { z: -64, hw: 1.4, hd: 4.5 }], [3.3, { z: -64, hw: 1.4, hd: 4.5 }]] : [[x, { z: -64, hw: 1.6, hd: 5 }]]; } },
  ],
  events: [
    { road: 1, t: 9, spawn: ['kinokon'] },
    { road: 1, t: 25, chest: true },
    { road: 2, t: 10, spawn: ['madoushi'] },
    { road: 2, t: 23, spawn: ['yurei'] },
    { road: 3, t: 9, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 20, spawn: ['yoroimushi'] },
  ],
  mid: 'yamiMadoushi', boss: 'blackDrago', elite: 'madoushi',
};
