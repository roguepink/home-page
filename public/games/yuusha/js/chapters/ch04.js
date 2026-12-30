// 4章 はかば: テオが道の途中で仲間に。夜・むらさきの霧・せり上がる墓石・かわいい おばけ。中ボス ユウレイ3きょうだい / ボス ゴーストロード
import { rnd, pick, shuffle } from '../util.js';

const LANE = [-3.6, -1.2, 1.2, 3.6];

export default {
  no: 4, name: 'はかば', sub: 'おばけの よみち', bgm: 'dungeon',
  theme: {
    sky: ['#0a0820', '#2a1e52', '#5a4a8a'], fog: ['#3a2e62', 20, 78], bg: 'img/bg/ch04.jpg', stars: true, clouds: false,
    light: { sky: '#b8a8ff', ground: '#2a2440', hemi: 0.95, sun: '#c8d0ff', sunI: 0.7, sunDir: [3, 10, 5] },
    torch: 14, torchColor: '#b0a0ff',
    road: { base: '#6a6480', dark: '#4e4a64', line: '#8a84a4' },
    ground: { base: '#3a4a48', dark: '#2a3838', light: '#4a5c58' },
    far: { c: '#2a2248', h: 0.8 },
    props: [
      { kind: 'grave', n: 26, near: 6.0, far: 15, s: [0.8, 1.4], ry: 0, c: ['#8a8ea8', '#6a6e88'] },
      { kind: 'deadtree', n: 16, near: 7, far: 20, s: [0.9, 1.7], c: ['#3a3048'] },
      { kind: 'lantern', n: 10, near: 5.6, far: 5.8, s: [1.0, 1.1], ry: 0, c: ['#b0ffd0'], glow: '#6ad0a0', glowY: 1.75, glowS: 2.4 },
      { kind: 'ironfence', n: 14, near: 5.5, far: 5.55, s: [1, 1], ry: 0, c: ['#2a2838'] },
      { kind: 'bush', n: 10, near: 6.2, far: 12, s: [0.8, 1.4], c: ['#34504a'] },
      { kind: 'archGate', every: 65, s: [0.8, 0.8], c: ['#4a4860', '#6a6884'] },
    ],
  },
  tint: { purun: [1.25, 1.2, 1.45], basaky: [0.7, 0.55, 0.9], kozuchi: [0.8, 0.9, 1.2] },
  enemyNames: { purun: 'おばけプルン', basaky: 'よるのバサリン', kozuchi: 'はかもりコヅチ' },
  mix: [{ purun: 4, basaky: 2.5, yurei: 1.5, kinokon: 1.5 }, { purun: 3, basaky: 2.5, yurei: 2.5, kozuchi: 2.5, kinokon: 2 }, { purun: 2.5, basaky: 2.5, yurei: 3, kozuchi: 3, kinokon: 2, iwakoro: 1 }],
  density: [1.0, 1.15, 1.3],
  // 章のしかけ: 墓石が せり上がる(2〜3こ。あいだを ぬける)
  hazards: [{ kind: 'grave', gap: [5, 8], hint: 'grave', make: () => { const xs = shuffle(LANE.slice()), n = 2 + (Math.random() < 0.4 ? 1 : 0), a = []; for (let i = 0; i < n; i++) a.push([xs[i] + rnd(-0.3, 0.3), { z: -56 - (i % 2) * 2.5 }]); return a; } }],
  events: [
    { road: 1, t: 8, spawn: ['kinokon'], hint: 'kinoko' },
    { road: 1, t: 30, chest: true },
    { road: 2, t: 8, spawn: ['yurei'] },
    { road: 2, t: 22, spawn: ['yurei'] },
    { road: 3, t: 9, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 20, spawn: ['purun', 'row'] },
  ],
  join: { hero: 'clif', road: 1, t: 18 },        // テオ加入(みち① の とちゅう。3人だと きびしいので 早め)
  mid: 'yurei3', boss: 'ghostLord', elite: 'yurei',
};
