// うらステージの 表(2026-12-30)。おもての 面を もとに 作る: 道は 同じ・夜の けしき・敵は うらの まもの・体力 1.3倍・うしろからの 敵が ふえる・ボスは べつの あくま
//   面の番号は 100 + おもての番号(101 = うら1面)。BOSS に 書いた 面だけ ある
import { yoru } from '../urakeshiki.js';
export const URA_NO = 100;
export const isUra = (no) => no > URA_NO;
export const omoteOf = (no) => (no > URA_NO ? no - URA_NO : no);
export const menName = (no) => (isUra(no) ? 'うら' : '') + omoteOf(no) + 'めん';
export const URA_HP = 1.3, URA_SHOOT = [1, 1, 1], URA_TT = [1, 0.93, 1];      // [やさしい, ふつう, むずかしい] 撃つ回数・弾が 着くまでの 秒。「ふつう」の 撃つ回数は 下の URA_SAKA で 面ごとに

// 「ふつう」の 坂(1面から 10面へ なだらかに 右上がり): [撃つ回数の かけ算, 流れ合わせの めやす(stage.js の flow)]。表の すこし上を ねらう(表は 平均 4回 当たる)
export const URA_SAKA = { 1: [1.4, 5], 2: [1.4, 5], 3: [1.5, 5.5], 4: [2, 6.5], 5: [1.05, 5], 6: [1.4, 6.5], 7: [1.35, 6.5], 8: [1.25, 6.5], 9: [1.05, 7], 10: [1.1, 8] };

// mid / boss = おもての ボスの かわりに 出る あくま
const BOSS = {
  1: { name: 'めだまの そうげん', mid: 'noroiMedama', boss: 'yagiAkuma', rank: [430000, 300000, 220000] },
  2: { name: 'ひとくい もり', mid: 'hitokuiJu', boss: 'yoruKomori', rank: [430000, 300000, 210000] },
  3: { name: 'きばの どうくつ', mid: 'honeMukade', boss: 'ishiAkuma', rank: [380000, 270000, 190000] },
  4: { name: 'ささやく はかば', mid: 'hirakuKanoke', boss: 'nagekiHanayome', rank: [420000, 290000, 200000] },
  5: { name: 'じごくの かま', mid: 'jigokuGama', boss: 'youganOni', rank: [420000, 280000, 200000] },
  6: { name: 'いてつく のど', mid: 'tsuraraMajo', boss: 'honeRyu', rank: [420000, 280000, 190000] },
  7: { name: 'まがつ くも', mid: 'arashiMedama', boss: 'daTenshi', rank: [420000, 290000, 190000] },
  8: { name: 'ひとみの もり', mid: 'jorouGumo', boss: 'mitsukubi', rank: [460000, 290000, 200000] },
  9: { name: 'もうじゃの みち', mid: 'yoroiMouja', boss: 'dokuroKishi', rank: [580000, 370000, 240000] },
  10: { name: 'やみの ぎょくざ', mid: 'maouBourei', boss: 'yamiYusha', rank: [520000, 380000, 240000] },
};
const NIGHT = {
  bg: '', grad: ['#0b0618', '#34123e', '#96304a'], top: '#0b0618', fog: '#4c2040', near: 55, far: 165, hemi: 1.35, hemiC: '#d8c0ff', hemiG: '#5a3a5a', sun: 1.15, sunC: '#ffb890', sky: '#ffffff', night: 0, moon: true, ura: true,
  ground: { base: '#4a3a58', dark: '#3a2c48', light: '#5e4a6a' }, road: { base: '#8a7484', dark: '#6a5668', light: '#a8929c', edge: '#4a3450' }, river: { edge: '#a05ac0', a: '#4a1e6a', b: '#3a1656', foam: '#c890ff' },
  eb: { rim: '#1a0414', glow: 0.35, aim: '#ffd23a' },
};
// 2面からは おもての 面の色を 夜に しずめて 使う(どの うらも 同じ色に ならない)。空は ここで 決める
const SORA = {
  2: ['#04100c', '#12362a', '#6a8a2a'], 3: ['#0a0a18', '#241c3c', '#4a3a6a'], 4: ['#080a20', '#28204e', '#7a4a9a'], 5: ['#160406', '#4e1218', '#d8501e'], 6: ['#040c1c', '#123250', '#3a8aa8'],
  7: ['#12061c', '#5a1838', '#e0603a'], 8: ['#050410', '#1c1034', '#4a2a6a'], 9: ['#0c0810', '#3a1a2a', '#a04a3a'], 10: ['#10020e', '#3e0c34', '#a81e4a'],
};
const iro = (o, k) => { if (!o) return o; const q = {}; for (const i in o) q[i] = typeof o[i] === 'string' && o[i][0] === '#' ? yoru(o[i], k) : o[i]; return q; };
function yoruTheme(n, T) {
  const q = Object.assign({}, NIGHT); if (n === 1) return q; const g = SORA[n], fire = n === 5 || n === 10;
  Object.assign(q, { grad: g, top: g[0], fog: yoru(T.fog, 0.6, g[1]), near: T.near == null ? 55 : Math.min(T.near, 62), far: Math.min(T.far || 165, 175), hemi: Math.min(1.5, T.hemi || 1.4), hemiC: yoru(T.hemiC || '#d8c0ff', 0.2, '#b090e0'), ground: iro(T.ground, 0.5), road: iro(T.road, 0.42), river: iro(T.river, fire ? 0.12 : 0.5) });
  if (T.shell) { q.shell = {}; for (const k in T.shell) q.shell[k] = iro(T.shell[k], 0.42); } return q;
}
const YOBI = [      // うしろから くる 敵(空の 場面に 足す)
  (W) => W.behind(5, { y: 7, T: 3 }), (W) => W.behind(3, { y: 3.2, x: -2, T: 3 }), (W) => W.behind(5, { y: 5.4, T: 2.6 }), (W) => W.behind(3, { y: 8.4, x: 2, T: 3 }),
];

export function uraStage(n, d) {
  const B = BOSS[n], ev = [], out = []; if (!B) return null;
  let foot = 0, last = 0; const kuu = [];      // 空の 場面 [はじめ, おわり]
  for (const e of d.events.slice().sort((a, b) => a.t - b.t)) {
    if (e.foot != null) { if (!e.foot) last = e.t; else if (!foot) kuu.push([last, e.t]); foot = e.foot; }
    const q = Object.assign({}, e); if (q.zone) q.zone = 'u_' + q.zone; if (q.mid) q.mid = B.mid; if (q.boss) { q.boss = B.boss; kuu.push([last, e.t]); }
    if (q.t < 1 && q.banner) { q.banner = 'うら だい' + n + 'めん'; q.sub = B.name; } if (q.fork) for (const k of ['a', 'b']) if (q.fork[k] && q.fork[k].zone) q.fork = Object.assign({}, q.fork, { [k]: Object.assign({}, q.fork[k], { zone: 'u_' + q.fork[k].zone }) });
    ev.push(q);
  }
  const tome = d.events.filter((e) => e.mid || e.boss || e.low === true || (e.speed && e.speed > 1)).map((e) => e.t); let i = 0;      // ボスの前と よけるだけの 所には 足さない
  for (const [a, b] of kuu) for (let t = a + 9; t < b - 9; t += 13) if (!tome.some((x) => Math.abs(x - t) < 8) && !(d.no === 1 && t > 118 && t < 144)) out.push({ t, fn: YOBI[i++ % YOBI.length] });
  const th = Object.assign({}, d.theme, yoruTheme(n, d.theme), { zone0: 'u_' + d.theme.zone0, zones: d.theme.zones.map((z) => 'u_' + z) });
  return Object.assign({}, d, { no: URA_NO + n, ura: true, pace: URA_SAKA[n][1], paceH: d.paceH || (d.pace ? d.pace + 1 : 0), name: B.name, theme: th, events: ev.concat(out).sort((a, b) => a.t - b.t), rank: B.rank, bgm: 'castle', bossBgm: 'maou', spots: [] });
}
export const URA_MEN = Object.keys(BOSS).map(Number);
