// 2章 もり: ガルドが道の途中で仲間に。空から来るバサリン・倒れてくる木。中ボス バサリンのむれ長 / ボス ジャイアントバサリン
import { pick } from '../util.js';

export default {
  no: 2, name: 'もり', sub: 'ざわめく こもれび', bgm: 'field',
  theme: {
    sky: ['#2f7a5a', '#8fd0a0', '#e6f7d8'], fog: ['#b4dcae', 30, 96], bg: 'img/bg/ch02.jpg', cloud: 'rgba(255,255,220,0.5)',
    light: { sky: '#f0ffd8', ground: '#4a6a3a', hemi: 1.3, sun: '#ffe9a8', sunI: 1.5, sunDir: [4, 10, 3] },
    road: { base: '#a8895c', dark: '#86693f', line: '#c8ae7e' },
    ground: { base: '#3f8a3c', dark: '#2f7030', light: '#58a048' },
    far: { c: '#3f7a4a', h: 1.3 },
    props: [
      { kind: 'bigtree', n: 12, near: 8.5, far: 13, s: [0.9, 1.3], c: ['#2f7a3a', '#5a3e26'] },
      { kind: 'pine', n: 30, near: 6.8, far: 24, s: [1.1, 2.2], c: ['#2a6a3a', '#5a3e26'] },
      { kind: 'bush', n: 20, near: 5.8, far: 12, s: [0.9, 1.7], c: ['#3a8a40'] },
      { kind: 'mushroom', n: 14, near: 5.7, far: 9, s: [0.6, 1.3], c: ['#e0503a'] },
      { kind: 'stump', n: 8, near: 5.9, far: 10, s: [0.8, 1.4], c: ['#7a5a36'] },
      { kind: 'flower', n: 14, near: 5.6, far: 8, s: [0.9, 1.4], c: ['#c8a0ff', '#ffffff'] },
      { kind: 'archBranch', every: 43, c: ['#2f7a3a', '#5a3e26'] },
    ],
  },
  tint: { purun: [0.55, 1.35, 0.7] },          // もりプルン(みどり)
  enemyNames: { purun: 'もりプルン' },
  mix: [{ purun: 4.5, basaky: 3, kozuchi: 1.5 }, { purun: 3.5, basaky: 3, kozuchi: 2.5, hanetori: 1.5 }, { purun: 3, basaky: 3.5, kozuchi: 3, hanetori: 2, iwakoro: 0.8 }],
  density: [1.05, 1.15, 1.3],
  // 章のしかけ: 倒れてくる木(赤い所へ倒れる。はんたい側へ)
  hazards: [{ kind: 'tree', gap: [7, 11], make: () => [[pick([-1, 1]), {}]] }],
  events: [
    { road: 1, t: 8, spawn: ['basaky'] },
    { road: 1, t: 24, chest: true },
    { road: 2, t: 22, spawn: ['purun', 'row'] },
    { road: 3, t: 10, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 18, spawn: ['hanetori'] },
  ],
  join: { hero: 'garudo', road: 2, t: 9 },      // ガルド加入(みち② の 9秒め)
  mid: 'mureOsa', boss: 'giantBasaky', elite: 'kozuchi',
};
