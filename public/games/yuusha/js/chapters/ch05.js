// 5章 かざん: 溶岩の川で道が左右に割れる・火の玉。ヨロイムシ(正面が固い)。中ボス ひのとり / ボス ドラゴ(ここから 第2形態あり)
import { rnd, pick, shuffle } from '../util.js';

const LANE = [-3.6, -1.2, 1.2, 3.6];

export default {
  no: 5, name: 'かざん', sub: 'ようがんの みち', bgm: 'fire',
  theme: {
    sky: ['#2a0a08', '#8a2a14', '#f08a3a'], fog: ['#7a3020', 24, 88], bg: 'img/bg/ch05.jpg', stars: false, clouds: false,
    light: { sky: '#ffb890', ground: '#5a2010', hemi: 1.05, sun: '#ffb070', sunI: 1.2, sunDir: [-4, 9, 4] },
    road: { base: '#6a5048', dark: '#4a3430', line: '#9a6a50' },
    ground: { base: '#3a2824', dark: '#2a1a18', light: '#5a3028' },
    far: { c: '#3a1410', h: 1.5 },
    props: [
      { kind: 'lavarock', n: 26, near: 6.0, far: 16, s: [0.8, 1.8], c: ['#3a2a28', '#ff7a2a'], glow: '#ff5a1a', glowY: 0.4, glowS: 1.6 },
      { kind: 'vent', n: 12, near: 6.2, far: 12, s: [0.9, 1.6], c: ['#4a3028', '#ffb03a'], glow: '#ff7a2a', glowY: 0.9, glowS: 2.2 },
      { kind: 'volcano', n: 5, near: 20, far: 34, s: [1.3, 2.0], c: ['#3a2420', '#ff7a2a'] },
      { kind: 'rock', n: 16, near: 5.8, far: 11, s: [0.7, 1.5], c: ['#4a3834'] },
      { kind: 'deadtree', n: 8, near: 7, far: 14, s: [0.8, 1.3], c: ['#2a1c1a'] },
      { kind: 'archRock', every: 65, c: ['#3a2a28', '#5a3a30'] },
    ],
  },
  tint: { purun: [1.5, 0.55, 0.35], basaky: [1.3, 0.6, 0.4], iwakoro: [1.2, 0.6, 0.45], kozuchi: [1.2, 0.8, 0.6] },
  enemyNames: { purun: 'マグマプルン', basaky: 'ひのこバサリン', iwakoro: 'ようがんイワコロ', kozuchi: 'かざんコヅチ' },
  mix: [{ purun: 3, basaky: 2.5, kozuchi: 2.5, yoroimushi: 2 }, { purun: 2.5, basaky: 2.5, kozuchi: 2.5, yoroimushi: 2.5, iwakoro: 1.5, hanetori: 1 }, { purun: 2.5, basaky: 3, kozuchi: 3, yoroimushi: 3, iwakoro: 2, hanetori: 1.5 }],
  density: [1.1, 1.2, 1.35],
  // 章のしかけ: 溶岩の川(道が左右に割れる)と 火の玉
  hazards: [
    { kind: 'lava', gap: [9, 13], hint: 'lava', make: () => [[pick([0, 0, -2.6, 2.6]), { z: -66, hw: 1.5, hd: 7 }]] },
    { kind: 'fireball', gap: [5, 8], make: () => { const a = [], n = 2 + (Math.random() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) a.push([rnd(-4, 4), { z: -40 - i * 5 }]); return a; } },
  ],
  events: [
    { road: 1, t: 9, spawn: ['yoroimushi'], hint: 'yoroi' },
    { road: 1, t: 25, chest: true },
    { road: 2, t: 10, spawn: ['iwakoro'] },
    { road: 2, t: 24, spawn: ['purun', 'row'] },
    { road: 3, t: 9, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 21, spawn: ['yoroimushi'] },
  ],
  mid: 'hinotori', boss: 'drago', elite: 'yoroimushi',
};
