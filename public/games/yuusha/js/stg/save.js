// シューティング版の セーブ・育ち(かじや)・G・仲間・開いた面。
//   入れ物は js/save.js の Save.data.stg('yuusha3d_v1' の中)。走る版が 上書きしても 消えないよう、写し('yuusha3d_stg_v1')も持つ。
//   項目を足すときは fresh() に1行。古いセーブに 無い項目は 読むときに 埋まる。
import { Save } from '../save.js';
import { hashFlag, clamp } from '../util.js';
import { STAGES } from './stages/index.js';
import { URA_MEN, URA_NO } from './stages/uramen.js';
import { HERO_DEFS } from '../heroes.js';

const MIRROR = 'yuusha3d_stg_v1';
const URA_RULE = 'men';
export const LAST = 10;                                    // さいごの面
export const HEROES = ['allen', 'garudo', 'mina', 'clif', 'leaf', 'jin', 'lulu', 'drako'];
export const JOIN = { 3: 'leaf', 5: 'jin', 7: 'lulu', 8: 'drako' };      // この面を クリアすると 仲間になる
const unlockAll = hashFlag('unlock');                     // 確かめ用: ぜんぶ開ける

function fresh() {
  return {
    best: {}, medals: {}, ranks: {},                      // かぎは '面-むずかしさ'(例 '1-1')
    diff: 1, sens: 1, plays: 0,
    cleared: 0,                                           // クリアした 一番先の面(どの むずかしさでも)
    gold: 0,
    forge: { hp: 0, atk: 0, lock: 0, ult: 0, weapon: 0 },
    party: ['allen', 'garudo', 'mina', 'clif'],
    zukan: { enemy: {}, boss: {}, spot: {}, power: {} },
    stats: { kills: 0, maxCombo: 0, maxLock: 0, clears: 0 },
    modes: { all: {}, rush: {} },                         // 'ぜんめん とおし' と 'ボスラッシュ' の さいこう(かぎは むずかしさ。{ score, n, clear })
    ura: {},                                              // うらステージの クリア(かぎは おもての 番号)
    hints: {},                                            // 1回だけの案内・お知らせ
  };
}
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
function fill(d, s) { for (const k in s) { if (isObj(d[k])) { if (isObj(s[k])) fill(d[k], s[k]); } else if (s[k] != null && (!Array.isArray(d[k]) || Array.isArray(s[k]))) d[k] = s[k]; } return d; }
const int = (v, a, b) => { v = Math.floor(+v); return isFinite(v) ? clamp(v, a, b) : a; };

// ---- かじや: 5つ × 5だん。ぜんぶ上げても 1.3倍くらい(Lv0 のままでも 最後まで行ける)。eff = その段での 効き目の文
export const FORGE = [
  { id: 'hp', name: 'ハート', base: 120, eff: ['ハート +1', 'あたった あとの むてき +0.3びょう', 'むてき あわせて +0.6びょう', 'ハート あわせて +2', 'むてき あわせて +0.9びょう'] },
  { id: 'atk', name: 'こうげき', base: 100, eff: [4, 8, 12, 16, 20].map((n, i) => 'こうげき ' + (i ? 'あわせて ' : '') + '+' + n + '%') },
  { id: 'lock', name: 'しるし', base: 120, eff: ['しるし +1', 'ロックオンの ひかり +5%', 'ひかり あわせて +10%', 'しるし あわせて +2', 'ひかり あわせて +15%'] },
  { id: 'ult', name: 'ひっさつ', base: 80, eff: [5, 10, 15, 20, 25].map((n, i) => 'ゲージ ' + (i ? 'あわせて ' : '') + n + '% はやく') },
  { id: 'weapon', name: 'さいしょの ぶき', base: 100, eff: ['ぶき Lv2 で はじまる', 'あたっても 1かい さがらない', 'ぶき Lv3 で はじまる', '2かいまで さがらない', 'ぶき Lv4 で はじまる'] },
];
export const FORGE_MAX = 5;
export const forgeCost = (f, lv) => f.base * (lv + 1);

export const Stg = {
  get d() { return Save.data.stg; },
  load() {
    Save.load();
    let s = null;
    try { const raw = JSON.parse(localStorage.getItem('yuusha3d_v1') || 'null'); if (raw && isObj(raw.stg)) s = raw.stg; } catch (e) { /* こわれていたら 写しへ */ }
    if (!s) try { s = JSON.parse(localStorage.getItem(MIRROR) || 'null'); } catch (e) { /* */ }
    const d = Save.data.stg = fill(fresh(), isObj(s) ? s : {});
    // 変な数字を直す・古い試し版のセーブ(cleared が無い)は メダルから 開いた面を出す
    d.gold = int(d.gold, 0, 9999999); d.diff = int(d.diff, 0, 2); d.sens = int(d.sens, 0, 2); d.plays = int(d.plays, 0, 1e9);
    for (const f of FORGE) d.forge[f.id] = int(d.forge[f.id], 0, FORGE_MAX);
    let c = int(d.cleared, 0, LAST);
    for (const k in d.medals) if (d.medals[k] && d.medals[k].clear && int(k.split('-')[0], 0, 999) <= LAST) c = Math.max(c, int(k, 0, LAST) || int(k.split('-')[0], 0, LAST));
    d.cleared = c;
    d.party = this.fixParty(d.party);
    return d;
  },
  save() { Save.save(); try { localStorage.setItem(MIRROR, JSON.stringify(Save.data.stg)); } catch (e) { /* 保存できない端末は そのまま遊べる */ } },
  // シューティング版の分だけ 消す(おんがく などの設定と、走る版の記録は のこす)
  wipe() { Save.data.stg = fresh(); this.save(); },

  // ---- 仲間
  hasHero(id) { const i = HEROES.indexOf(id); return !!HERO_DEFS[id] && i >= 0 && (i < 4 || unlockAll || Object.keys(JOIN).some((n) => JOIN[n] === id && this.d.cleared >= +n)); },
  owned() { return HEROES.filter((id) => this.hasHero(id)); },
  // アレンが先頭・同じ人なし・いつも4人
  fixParty(p) {
    const a = ['allen'];
    for (const id of (Array.isArray(p) ? p : []).concat(HEROES)) if (a.length < 4 && !a.includes(id) && this.hasHero(id)) a.push(id);
    return a;
  },

  // ---- 面
  canPlay(n) { return !!STAGES[n] && (unlockAll || (n > URA_NO ? this.uraOpen(n - URA_NO) : n <= this.d.cleared + 1)); },
  // うらステージの ひらき方(ここ 1か所で かえられる): 'men' = その面を クリアしたら すぐ / 'zenbu' = 10面を クリアしたら ぜんぶ。さいごの うらは どちらでも、ほかの うらを ぜんぶ クリアしてから
  uraOpen(n) { if (unlockAll) return true; const d = this.d; if (d.cleared < (URA_RULE === 'men' ? n : LAST)) return false; return n < LAST || URA_MEN.every((m) => m === LAST || d.ura[m]); },
  modesOpen() { return unlockAll || this.d.cleared >= LAST; },
  key(n, diff) { return n + '-' + diff; },
  // 面ごとの いちばん いい物(むずかしさ3つを まとめて): { 1: { rank, score, clear, nohit, s }, … }
  bests() {
    const o = {};
    for (let n = 1; n <= LAST; n++) {
      const x = o[n] = { rank: '', score: 0, clear: false, nohit: false, s: false };
      for (let i = 0; i < 3; i++) { const k = this.key(n, i), m = this.d.medals[k] || {}, r = this.d.ranks[k]; for (const q of ['clear', 'nohit', 's']) if (m[q]) x[q] = true; x.score = Math.max(x.score, this.d.best[k] || 0); if (r && (!x.rank || 'SABC'.indexOf(r) < 'SABC'.indexOf(x.rank))) x.rank = r; }
    }
    return o;
  },
  // いま遊べる一番先の面(「ぼうけんに でる」で 目立たせる)
  nextNo() { let n = 1; for (let i = 1; i <= LAST; i++) if (this.canPlay(i)) n = i; return n; },
  allStages() { const a = []; for (let i = 1; i <= LAST && STAGES[i]; i++) a.push(i); return a; },

  // ---- G: 点とランクから(1面で 150〜400 くらい)。負けても 点の分は もらえる
  goldFor(res, R, no) {
    const k = clamp(res.score / Math.max(1, R[0]), 0, 1.15), up = 1 + 0.05 * ((no || 1) - 1);
    const g = res.result === 'win' ? 110 + 160 * k + ({ S: 110, A: 70, B: 35 }[res.rank] || 0) : 160 * k;
    return Math.max(5, Math.round(g * up / 5) * 5);
  },

  // ---- かじやの効き目を まとめて出す(main.js の start が S に足す)
  power() {
    const f = this.d.forge, at = (lv, n) => (lv >= n ? 1 : 0);
    return {
      hearts: at(f.hp, 1) + at(f.hp, 4), inv: 0.3 * (at(f.hp, 2) + at(f.hp, 3) + at(f.hp, 5)),
      atk: 1 + 0.04 * f.atk, lock: at(f.lock, 1) + at(f.lock, 4), lockDmg: 1 + 0.05 * (at(f.lock, 2) + at(f.lock, 3) + at(f.lock, 5)),
      ult: 1 + 0.05 * f.ult, lv: 1 + at(f.weapon, 1) + at(f.weapon, 3) + at(f.weapon, 5), keep: at(f.weapon, 2) + at(f.weapon, 4),
    };
  },
};
