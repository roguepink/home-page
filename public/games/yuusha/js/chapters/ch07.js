// 7章 てんくう: 雲の道が とぎれて 細い橋だけ残る・突風。空の敵が多い。中ボス かみなりぐも / ボス ヘルバード
import { rnd, pick, shuffle } from '../util.js';

const LANE = [-3.6, -1.2, 1.2, 3.6];

export default {
  no: 7, name: 'てんくう', sub: 'くもの うえの みち', bgm: 'field',
  theme: {
    sky: ['#2a6ae0', '#7ab8ff', '#e8f6ff'], fog: ['#d8ecff', 40, 118], bg: 'img/bg/ch07.jpg', cloud: 'rgba(255,255,255,0.8)',
    light: { sky: '#ffffff', ground: '#a8c8f0', hemi: 1.6, sun: '#fff6d8', sunI: 1.6, sunDir: [-4, 10, 5] },
    road: { base: '#f2eede', dark: '#d8d0b8', line: '#ffe9a0' },
    ground: { base: '#dcecff', dark: '#b8d4f4', light: '#ffffff' },
    gap: [0.42, 0.62, 0.95],                       // 橋のまわりの「穴」の色(下の空)
    props: [
      { kind: 'cloud', n: 30, near: 6.2, far: 22, s: [1.0, 2.4], c: ['#ffffff'] },
      { kind: 'column', n: 14, near: 5.7, far: 6.0, s: [1.0, 1.2], c: ['#f4f0e0', '#ffd86a'] },
      { kind: 'floatisle', n: 8, near: 12, far: 26, s: [1.2, 2.2], c: ['#7ac86a', '#b89a6a', '#3f9a3a'] },
      { kind: 'cloud', n: 12, near: 14, far: 40, s: [2.4, 4.0], c: ['#f0f6ff'] },
      { kind: 'archColumn', every: 65, c: ['#f4f0e0', '#ffd86a'] },
    ],
  },
  tint: { purun: [1.5, 1.5, 1.6], kozuchi: [1.3, 1.2, 0.8], basaky: [0.8, 1.0, 1.4], madoushi: [1.3, 1.2, 0.7] },
  enemyNames: { purun: 'くもプルン', kozuchi: 'てんくうコヅチ', basaky: 'そらバサリン', madoushi: 'かぜのマドウシ' },
  mix: [{ purun: 2.5, basaky: 3.5, hanetori: 2.5, madoushi: 1.5 }, { purun: 2.5, basaky: 3.5, hanetori: 3, madoushi: 2, kozuchi: 2.5, yurei: 1.5 }, { purun: 2.5, basaky: 3.5, hanetori: 3, madoushi: 2.5, kozuchi: 3, yurei: 2, yoroimushi: 2 }],
  density: [1.15, 1.25, 1.4],
  // 章のしかけ: 細い橋(たて で わたる)と 突風(左右に流される)
  hazards: [
    { kind: 'bridge', gap: [10, 14], hint: 'bridge', make: () => [[rnd(-2.4, 2.4), { z: -64, hw: 1.35, hd: 5 }]] },
    { kind: 'gust', gap: [8, 12], hint: 'gust', roads: [2, 3], make: () => [[0, {}]] },
  ],
  events: [
    { road: 1, t: 9, spawn: ['hanetori'] },
    { road: 1, t: 25, chest: true },
    { road: 2, t: 10, spawn: ['madoushi'] },
    { road: 2, t: 24, spawn: ['purun', 'row'] },
    { road: 3, t: 9, fn: (st) => { if (Math.random() < 0.5) st.group('mimikka'); } },
    { road: 3, t: 21, spawn: ['basaky'] },
  ],
  mid: 'kaminariGumo', boss: 'hellBird', elite: 'madoushi',
};
