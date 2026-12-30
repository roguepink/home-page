// 1章 そうげん: アレンひとり。プルンの群れ・転がる丸太。中ボス おおプルン / ボス プルンおやぶん
import { pick } from '../util.js';

export default {
  no: 1, name: 'そうげん', sub: 'はじまりの みち', bgm: 'field',
  theme: {
    sky: ['#3f8fe8', '#8cc8ff', '#dff2ff'], fog: ['#cfe9ff', 48, 125], bg: 'img/bg/ch01.jpg',
    light: { sky: '#ffffff', ground: '#8ab86a', hemi: 1.55, sun: '#fff2cc', sunI: 1.7, sunDir: [-5, 10, 4] },
    road: { base: '#d2b075', dark: '#b08e58', line: '#ecdcae' },
    ground: { base: '#62b84c', dark: '#4fa040', light: '#7ccc5c' },
    far: { c: '#7fbf8a', h: 1 },
    props: [
      { kind: 'tree', n: 22, near: 7.2, far: 26, s: [1.0, 1.9], c: ['#3f9a3a', '#6b4a2a'] },
      { kind: 'tree', n: 10, near: 12, far: 40, s: [1.6, 2.6], c: ['#58ae46', '#6b4a2a'] },
      { kind: 'bush', n: 18, near: 6, far: 16, s: [0.8, 1.5], c: ['#4aa844'] },
      { kind: 'flower', n: 26, near: 5.6, far: 9, s: [0.9, 1.5], c: ['#ff7ab0', '#ffe04a'] },
      { kind: 'flower', n: 16, near: 5.6, far: 11, s: [0.9, 1.4], c: ['#ffffff', '#7ab0ff'] },
      { kind: 'rock', n: 10, near: 6, far: 14, s: [0.6, 1.3], c: ['#a8a498'] },
      { kind: 'fence', n: 12, near: 5.55, far: 5.6, s: [1, 1], ry: 0, c: ['#b08a58'] },
      { kind: 'windmill', n: 2, near: 17, far: 24, s: [1.5, 1.9], c: ['#f0e2c0', '#c8503a'] },
      { kind: 'archWood', every: 65, c: ['#9a6a3a', '#7a4a2a', '#e0403a', '#3a6cf0'] },
    ],
  },
  // みち①②③ で出る敵の おもみ(大きいほど よく出る)と、数の多さ
  mix: [{ purun: 6, basaky: 1.2 }, { purun: 5, basaky: 2, kozuchi: 1.5 }, { purun: 4.5, basaky: 2.5, kozuchi: 2.5, iwakoro: 0.8 }],
  density: [1.0, 1.15, 1.3],
  // 章のしかけ: 転がる丸太(道の半分をふさぐ。あいている方へ)
  hazards: [{ kind: 'log', roads: [2, 3], gap: [7, 10], hint: 'tate', make: () => [[pick([-1, 1]) * 2.5, { hw: 2.4 }]] }],
  // 時間で1回ずつ起きること(road = みちの番号、t = その道に入ってからの秒)
  events: [
    { road: 1, t: 9, spawn: ['purun', 'row'] },
    { road: 1, t: 22, chest: true },
    { road: 2, t: 7, spawn: ['purun', 'col'] },
    { road: 3, t: 12, fn: (st) => { if (Math.random() < 0.45) st.group('mimikka'); } },
    { road: 3, t: 20, spawn: ['iwakoro'] },
  ],
  mid: 'ooPurun', boss: 'kingPurun', elite: 'kozuchi',
};
