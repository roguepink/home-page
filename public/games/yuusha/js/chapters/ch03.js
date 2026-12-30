// 3章 どうくつ: ミーナが道の途中で仲間に。暗い(たいまつの光)・落石・ユウレイ。中ボス イワコロ大 / ボス イワオトコ
import { rnd } from '../util.js';

export default {
  no: 3, name: 'どうくつ', sub: 'たいまつの あかり', bgm: 'dungeon',
  theme: {
    sky: ['#04050a', '#0a0c18', '#161a2c'], fog: ['#0d0f1c', 18, 66], bg: 'img/bg/ch03.jpg', stars: false, clouds: false,
    light: { sky: '#8a96c8', ground: '#2a2018', hemi: 0.62, sun: '#a8b4ff', sunI: 0.35, sunDir: [-3, 10, 6] },
    torch: 34, torchColor: '#ffb060',            // 隊のまわりだけ明るい
    road: { base: '#6a6460', dark: '#4a4642', line: '#8a847c' },
    ground: { base: '#3a3632', dark: '#2a2622', light: '#4a4640' },
    props: [
      { kind: 'wallrock', n: 18, near: 9.5, far: 12, s: [1.0, 1.5], c: ['#4a4640', '#3a3630'] },
      { kind: 'stalagmite', n: 24, near: 5.9, far: 9, s: [0.7, 1.6], c: ['#5a5650'] },
      { kind: 'rock', n: 12, near: 5.8, far: 8.5, s: [0.7, 1.4], c: ['#5e5a54'] },
      { kind: 'crystal', n: 10, near: 6, far: 8.6, s: [0.8, 1.5], c: ['#6ad8ff', '#4a4640'], glow: '#3a9ad0', glowY: 0.9, glowS: 2.6 },
      { kind: 'crystal', n: 6, near: 6, far: 8.6, s: [0.8, 1.4], c: ['#d88aff', '#4a4640'], glow: '#8a4ad0', glowY: 0.9, glowS: 2.6 },
      { kind: 'torch', n: 10, near: 5.55, far: 5.7, s: [1.1, 1.2], c: ['#ffb03a'], glow: '#ff8a2a', glowY: 2.0, glowS: 2.8 },
      { kind: 'archRock', every: 43, c: ['#4a4640', '#5a5650'] },
    ],
  },
  tint: { purun: [0.75, 0.75, 0.9], basaky: [0.6, 0.6, 0.75] },   // いしプルン・こうもりバサリン
  enemyNames: { purun: 'いしプルン', basaky: 'どうくつバサリン' },
  mix: [{ purun: 4, basaky: 2.5, kozuchi: 1.5, yurei: 1 }, { purun: 2.5, basaky: 2.5, kozuchi: 2.5, yurei: 2.5, iwakoro: 1.5 }, { purun: 2.5, basaky: 2.5, kozuchi: 3, yurei: 3, iwakoro: 2, hanetori: 1 }],
  density: [1.0, 1.15, 1.3],
  // 章のしかけ: 落石(赤い丸に 岩が落ちる)
  hazards: [{ kind: 'rock', gap: [5, 8], make: () => { const a = []; const n = 2 + (Math.random() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) a.push([rnd(-4, 4), { z: -40 - i * 5 }]); return a; } }],
  events: [
    { road: 1, t: 10, spawn: ['yurei'] },
    { road: 1, t: 25, chest: true },
    { road: 2, t: 24, spawn: ['iwakoro'] },
    { road: 3, t: 9, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 20, spawn: ['purun', 'row'] },
  ],
  join: { hero: 'mina', road: 2, t: 9 },         // ミーナ加入
  mid: 'iwakoroDai', boss: 'iwaOtoko', elite: 'yurei',
};
