// 2〜10面の ボスの 強さ・動き・わざ(2026-12-30 作りなおし)。形は bosskata2〜4.js、わざの 部品は boss.js の A と wazaboss.js
//   moreDefs(T) が BOSS_DEFS に 足す分を 返す。T = boss.js の 中の 道具
//   どの ボスも「その面だけの わざ」を 1つは もつ。前ぶれの 時は 体が かまえ、当たる時に うごく(koe)
import { S } from './core.js';
import { Fx, rgb } from './fx.js';
import { Enemies } from './enemy.js';
import { Engine } from '../engine.js';
import { Sfx } from '../sfx.js';
import { pose, ude, kiseki } from './kamae.js';
import { uraDefs } from './bossdefsura.js';
import { uraDefs2 } from './bossdefsura2.js';
import { uraDefs3 } from './bossdefsura3.js';
import { uraDefs4 } from './bossdefsura4.js';
import { rnd, clamp, damp, smooth } from '../util.js';
import * as THREE from '../../vendor/three/build/three.module.js';

const EV = new THREE.Vector3(), off = (a) => (Math.random() < 0.5 ? -1 : 1) * a, side = () => (S.px > 0 ? 1 : -1), r3 = () => Math.random() * 3 | 0;
const wk = (b) => { const m = b.model, w = (b.phase > 1 && m.wk2) || m.wk; EV.set(w.p[0], w.p[1], w.p[2]); w.o.localToWorld(EV); return [EV.x, EV.y, EV.z]; };
const aku = (b) => b.openT > 0 || b.stun > 0;      // 弱点が 開いているか
const P = (b, n, t = 0.4, dir = 1, back = 0.4) => pose(b, n, { t, T: t }, dir, back);

export function moreDefs({ A, haz, hop, makeGuard, armsFly, sayBand }) {
  // ---- 体の 動き。わざの 前ぶれを 見つけて、自分で かまえる(わざごとに 書かなくても 体が 合う)
  const jidou = (b) => { if (b.act || b.stun > 0 || b.breathT > 0) return; for (const h of haz) if (h.t > 0.3 && !h.psd) { h.psd = 1; pose(b, h.kind === 'h' || h.kind === 'sweep' ? 'yoko' : h.kind === 'v' || h.kind === 'd' ? 'tate' : h.kind === 'slam' ? 'kakageru' : 'hoeru', h, h.c > b.x ? -1 : 1, 0.35); return; } };
  // うでの 無い 体用: pk = かまえ(0〜1)・pu = うった(0〜1)
  const koe = (b, dt) => {
    let K = 0, U = 0; const a = b.act; if (a && !(b.stun > 0)) { const h = a.h, p = h ? (h.t > 0 ? 1 - h.t / h.T : 1) : 1; if (p >= 1) a.e += dt; b.an = a.n; b.ad = a.dir; if (p >= 0.9 || a.e > 0) U = 1; else K = Math.min(1, 0.3 + p * 2.2); if (a.e > a.back) b.act = null; }
    b.pk = damp(b.pk || 0, K, 8, dt); b.pu = damp(b.pu || 0, U, U ? 24 : 7, dt); b.ps = damp(b.ps || 0, b.stun > 0 ? 1 : 0, 6, dt);
  };
  const tubasa = (b, dt, sp, amp, cl = 0) => { const m = b.model, f = Math.sin(b.life * sp) * amp * (1 - cl) * (1 - 0.7 * b.pk) + b.pk * 0.55 - b.pu * 0.5 - b.ps * 0.6, y = cl * 1.35 + b.pu * 0.45 - b.pk * 0.2; m.wl.rotation.set(0, y, -f); m.wr.rotation.set(0, -y, f); };
  const tori = (b, dt, sp, amp, cl) => { const m = b.model; jidou(b); koe(b, dt); tubasa(b, dt, sp, amp, cl); m.body.rotation.x = -b.pk * 0.3 + b.pu * 0.4 + b.ps * 0.35; m.body.rotation.z = Math.sin(b.life * 1.8) * 0.06; m.head.rotation.x = b.pk * 0.22 - b.pu * 0.3 + b.ps * 0.3; const l = 0.25 + 0.2 * Math.sin(b.life * 2.4) - b.pu * 0.9; m.ll.rotation.x = l; m.lr.rotation.x = l; if (m.tail) { m.tail.rotation.x = 0.1 * Math.sin(b.life * 2.1) + b.pk * 0.4; m.tail.rotation.z = 0.08 * Math.sin(b.life * 1.5); } };
  const hito = (b, dt, w, len, col) => { jidou(b); ude(b, dt, w); if (w && len) kiseki(b, w, len, col); if (b.model.cape) { b.model.cape.rotation.x = 0.16 + 0.1 * Math.sin(b.life * 2.4); b.model.cape.rotation.z = 0.05 * Math.sin(b.life * 1.7); } };
  const aruku = (b, sp, k) => { const q = Math.sin(b.life * sp); b.model.ll.rotation.x = q * k; b.model.lr.rotation.x = -q * k; };
  // 大きな うでが そのまま とぶ きょじん
  const kyojin = (b, dt, X, Y) => { const m = b.model; jidou(b); koe(b, dt); armsFly(b, dt, X, Y, 0.32); for (const [k, s, a] of [['l', -1, m.al], ['r', 1, m.ar]]) { if (b.arms && b.arms[k]) { a.rotation.z = 0; continue; } const one = b.an === 'yoko' && s !== (b.ad || 1) ? 0.25 : 1, w = b.an === 'hoeru' ? 1 : 0; a.rotation.x += (-2.7 * b.pk - 1.35 * b.pu) * one * (1 - 0.6 * w); a.rotation.z = s * (0.08 + w * 0.8 * (b.pk + b.pu) + 0.25 * b.pk); if (b.pu > 0.02) a.position.z += b.pu * 0.7 * one; } m.body.rotation.x = -b.pk * 0.12 + b.pu * 0.2 + b.ps * 0.3; m.body.rotation.y = b.an === 'yoko' ? (b.ad || 1) * (0.35 * b.pk - 0.45 * b.pu) : 0; m.body.rotation.z = Math.sin(b.life * 3) * 0.03; m.head.rotation.x = b.ps * 0.35 - b.pk * 0.12; aruku(b, 3, 0.35); };
  const tobira = (b, dt, k = 2.1) => { b.dk = damp(b.dk || 0, aku(b) ? 1 : 0, aku(b) ? 9 : 5, dt); b.model.dr.rotation.y = b.dk * k; b.model.dl.rotation.y = -b.dk * k; };
  // りゅう: 口から はく・しっぽ・つばさ
  const ryu = (b, dt, col) => { const m = b.model; jidou(b); ude(b, dt); koe(b, 0); b.pk = damp(b.pk, b.act && b.act.e === 0 ? 1 : 0, 6, dt); tubasa(b, dt, b.phase > 1 ? 6 : 4.6, 0.42); const br = b.breathT > 0 ? 1 : 0; b.hk = damp(b.hk || 0, br, 5, dt); const low = b.phase > 1 ? 0.7 : 0; m.head.position.set(0, 5.6 - b.hk * 0.7 - low, 1.3 + b.hk * 0.8 + low * 0.5); m.head.rotation.x += b.hk * 0.3; m.ago.rotation.x = 0.08 + 0.07 * Math.sin(b.life * 2) + 0.55 * Math.max(b.hk, b.pk * 0.7, b.phase > 1 ? 0.4 : 0, b.ps); const u = b.breathS ? clamp(1 - b.breathT / b.breathS, 0, 1) : 0; b.hy = b.hk * -(b.breathDir || 1) * (1 - 2 * u) * 0.5; m.tail.rotation.y = 0.25 * Math.sin(b.life * 1.6) - b.pk * 0.4; if (Math.random() < 0.3) Fx.spark(b.x + rnd(-5, 5), b.y + rnd(0, 7), b.z, col, 1.5, 0.7, rnd(-2, 2), rnd(2, 6), 6); };
  const hinoko = (b, x, y, c, k = 0.35) => { if (Math.random() < k) Fx.spark(b.x + rnd(-x, x), b.y + rnd(-y, y), b.z, c, 1.6, 0.6, rnd(-2, 2), rnd(-3, 3), 6); };
  // かくせい: いかりの 部品を 出す
  const okoru = (b, k = 'ikari') => { for (const o of b.model[k] || []) o.visible = true; const y = b.y + b.def.cy, c = b.def.col; Fx.shards(b.x, y, b.z + 3, c, 16, 24, 1.3, 1.1); Fx.pop(b.x, y, b.z + 4, 4, 32, 0.6, c, 1); Engine.shake(1.2); Sfx.play('bigkill'); b.trail = null; };

  // ---- 組みあわせの わざ
  // はしる ばくはつ: はしから はしへ 走る。low = 下を 走る(上へ) / 上を 走る(下へ)
  function* hasiru(b, low, n = 6, gap = 0.26) { const d = off(1); for (let i = 0; i < n; i++) { const x = d * (-7.2 + 14.4 * i / (n - 1)); A.ten(b, low ? [[x, 1.6], [x, 4.2]] : [[x, 9.2], [x, 6.6]], 1.75, 1.35); yield gap; } yield 1.1; }
  // おいかける ばくはつ: いた所が じゅんばんに はれつ(とまらない)
  function* oikake(b, n = 7, gap = 0.4, r = 1.9) { for (let i = 0; i < n; i++) { A.ten(b, [[S.px, S.py]], r, 1.05); yield gap; } yield 0.9; }
  // じゅうじ: たてと よこが 同時(ななめへ にげる)
  const juuji = (b, T = 1.7, w = 1.2) => { pose(b, 'tate', A.zan(b, 'v', w, T), 1, 0.35); return A.zan(b, 'h', w, T); };
  // まわりだけ → まん中だけ
  function* donut(b, T = 1.6) { const p = []; for (let i = 0; i < 10; i++) { const a = i * 0.628; p.push([Math.cos(a) * 6.0, 5.3 + Math.sin(a) * 3.7]); } A.ten(b, p, 1.95, T); yield T * 0.8; A.ten(b, [[-1.6, 5.3], [1.6, 5.3], [0, 3.6], [0, 7]], 2.2, T); yield T + 0.8; }
  // かご: 弾の 輪が 通ったら、まん中が はれつ(まってから 出る)
  function* kago(b, r = 3, n = 11) { const x = S.px, y = S.py; A.wa(b, r, n, 1.9); A.ten(b, [[x, y]], 2.5, 3.1); yield 3.8; }
  // れつの かべを n 回。安全な れつは となりへ うつる
  function* rane(b, n, T, gap, skin) { let s = r3(); for (let i = 0; i < n; i++) { A.lanes(b, s, T, skin); s = s === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1; yield gap; } yield T - gap + 0.8; }
  // 弾の 列が なみのように: すきまが 1つずつ ずれる
  function* nami(b, n = 6, gap = 0.55, tt = 2.1) { let g = 1 + (Math.random() * 5 | 0), d = off(1); for (let i = 0; i < n; i++) { if (g + d < 0 || g + d > 7) d = -d; g += d; A.retsu(b, S.py, tt, g); yield gap; } yield 1.6; }
  // ちからを ためる → 間に あわないと ng
  const tame = (T, hp, name, ng) => function* (b) { A.say(b, 'ちからを ためている! うちまくれ!'); b.openT = Math.max(b.openT, b.def.open ? T + 0.5 : 0); yield* A.tame(b, { T, hp, name, ng }); yield 0.6; };
  const aite = (b, T) => { b.openT = T; sayBand('いまだ! じゃくてんを うて', '#ffe85a'); };

  // うらの あくま: かぎづめの うで + 手くび(model に hl・hr が いる)
  const kagi = (b, dt) => { jidou(b); ude(b, dt); const m = b.model, u = b.act && b.act.e > 0 ? 1 : 0; b.tk = damp(b.tk || 0, u, u ? 22 : 6, dt); for (const [h, s] of [[m.hl, -1], [m.hr, 1]]) h.rotation.set(-0.35 + b.tk * 0.9 + 0.08 * Math.sin(b.life * 3 + s), 0, s * 0.1); };

  const L = [1.2, 1.2, 1.2];
  const TU = { A, haz, hop, makeGuard, armsFly, sayBand, jidou, koe, ude, kagi, tori, hito, aruku, kyojin, tobira, ryu, tubasa, hinoko, okoru, hasiru, oikake, juuji, donut, kago, rane, nami, tame, aite, P, wk, aku, off, side, L };
  return {
    ...uraDefs(TU), ...uraDefs2(TU), ...uraDefs3(TU), ...uraDefs4(TU),      // うらステージ
    // ================================================ 2面 もり: コウモリ
    mureOsa: {
      name: 'バサリンのおさ', src: 'basaOsa', kata: true, mid: true, move: 'fly', hp: 12000, scale: 1.42, r: 4.0, diveW: 2.3, cy: 0.6, baseY: 6.2, shotMul: 1, slamR: 2.6, col: '#5ad0c8', lit: L, score: 3500, z: -22, skin: 'wind', sx: 4.6, sy: 1.6, kakuseiText: 'おこった! むれを よぶぞ',
      anim(b, dt) { tori(b, dt, 9, 0.5); },
      attacks: [
        function* (b) { A.say(b, 'つめの 2だん ぎり! せんから はなれろ'); A.slash(b, 0.7, 1.5, 1.1); yield 0.9; A.slash(b, -0.7, 1.5, 1.1); yield 2.4; },
        function* (b) { A.say(b, 'ちょうおんぱ! うごくと あたる'); P(b, 'hoeru'); A.wa(b, 2.8, 11, 2.1); yield 1.5; P(b, 'hoeru'); A.wa(b, 3.2, 12, 2.1); yield 2.5; },
        function* (b) { A.say(b, 'むれの たて!'); A.shield(b, 'basaky', 6, { hp: 30 }); S.tip && S.tip('まわりの むれは <b>ロックオン</b>で!'); yield 1.4; A.retsu(b, S.py, 2.0); yield 1.9; },
        function* (b) { A.say(b, 'きゅうこうか! よこへ'); A.dive(b, 1.7); yield 3.6; },
      ],
      kakusei: { at: 0.45, attacks: [
        function* (b) { A.say(b, 'かぜと はね! はんたいへ なぞって'); A.gust(b, side(), 2.8, 3.4); yield 0.7; A.fan(b, 3, 5); yield 2.9; },
        function* (b) { A.say(b, 'はねの うずまき!'); P(b, 'kakageru', 0.4, 1, 2.4); yield* A.uzu(b, 22, 2.0); yield 2.0; },
        function* (b) { A.say(b, 'きゅうこうか 2れんぞく!'); A.dive(b, 1.6); yield 3.1; A.dive(b, 1.5); yield 3.4; },
      ] },
    },
    giantBasaky: {
      name: 'ジャイアントバサリン', src: 'basaOu', kata: true, tight: 0.15, oi: [6.0, 2], move: 'fly', enter: 'over', hp: 37800, scale: 1.45, r: 5.2, diveW: 2.4, cy: 0.6, baseY: 6.6, coreR: 2.2, shotMul: 0.35, slamR: 3, col: '#ff6a8a', lit: L, score: 11000, z: -23, sway: 3.5, skin: 'wind', sx: 4.4, sy: 1.4,
      intro: 'よるの もりの おうが まいおりる!', tip: 'はねが ひらいたら むねの <b>ほうせき</b>を ねらおう', kakuseiText: 'おうが おこった!',
      weak: wk, open: (b) => b.dive || b.gust || b.stun > 0 || b.brk || b.phase > 1 || (b.life % 8.5) < 6,
      *miseba(b) { A.say(b, 'もりの おおたつまき! みどりへ'); let s = S.px < -2 ? 0 : S.px > 2 ? 2 : 1; for (const T of [2.6, 2.6, 2.5, 2.5]) { s = s === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1; A.lanes(b, s, T); Engine.shake(0.4); yield 1.75; } yield 1.6; },
      anim(b, dt) { b.cl = damp(b.cl || 0, b.def.open(b) || b.act ? 0 : 1, 6, dt); tori(b, dt, b.phase > 1 ? 9 : 6.5, 0.45, b.cl); b.model.cape.rotation.x = 0.2 + 0.1 * Math.sin(b.life * 2.2); },
      attacks: [
        function* (b) { A.say(b, 'つばさ ぎり! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.7)); yield 2.0; A.say(b, 'もう いっかい!'); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.5)); yield 2.5; },
        function* (b) { A.say(b, 'きゅうこうか! よこへ'); A.dive(b); yield 3.7; },
        function* (b) { A.say(b, 'おとの わ! まんなかを くぐれ'); A.hole(b, S.px + off(3.2), S.py + off(1.8), 2.4, 2.2); yield 1.8; P(b, 'hoeru'); A.wa(b, 3.0, 10, 2.0); yield 2.6; },
        function* (b) { A.say(b, 'つきよの はな! すきまへ'); P(b, 'hoeru', 0.4, 1, 1.8); yield* A.hana(b, 3, 2.3); yield 1.9; },
        tame(5.5, 0.09, 'おおかぜと はね! はんたいへ', function* (b) { A.gust(b, side(), 3.0, 4.4); yield 0.6; A.fan(b, 5, 8); yield 3.0; }),
        function* (b) { A.say(b, 'むれを よぶ'); P(b, 'kakageru', 0.6); A.shield(b, 'basaky', 7); yield 2.4; A.retsu(b, S.py, 2.0); yield 1.9; },
      ],
      kakusei: { at: 0.5, grow: 1.08, on: okoru, attacks: [
        function* (b) { A.say(b, 'ちの つめ! ばってんから でろ'); A.slash(b, 0.75, 1.8, 1.1, { follow: 0.8 }); A.slash(b, -0.75, 1.8, 1.1, { follow: 0.8 }); yield 2.2; A.slash(b, off(0.3), 1.4, 1.2); yield 2.3; },
        function* (b) { A.say(b, 'きゅうこうか 3れんぞく!'); for (const T of [1.7, 1.6, 1.5]) { A.dive(b, T); yield 3.15; } yield 0.5; },
        function* (b) { A.say(b, 'まわりこむぞ!'); A.pass(b); yield 4.4; },
        function* (b) { A.say(b, 'やみの うずまき!'); P(b, 'kakageru', 0.4, 1, 2.8); yield* A.uzu(b, 28, 1.95); yield 2.0; },
        function* (b) { A.say(b, 'まんげつの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.4, 620); yield 6.0; },
        function* (b) { A.say(b, 'つよい かぜ! はんたいへ'); const d = side(); A.gust(b, d, 2.5); yield 2.8; A.say(b, 'ぎゃくの かぜ!'); A.gust(b, -d, 2.5); yield 3.0; },
      ] },
    },
    // ================================================ 3面 どうくつ: 岩
    iwakoroDai: {
      name: 'イワコロ大', src: 'iwaGuchi', kata: true, slow: 0.9, mid: true, hp: 12500, scale: 1.9, r: 4.8, cy: 0.3, baseY: 5.0, hopH: 2.4, shotMul: 1, slamR: 2.9, halo: [0.5, 0.45, 0.9], col: '#c8c0e0', lit: [1.35, 1.3, 1.35], score: 4000, z: -22, skin: 'rock', splash: '#c8c0e0', kakuseiText: 'ころがって あばれだした!',
      anim(b, dt) { const m = b.model; jidou(b); koe(b, dt); const go = b.leap || b.korT > 0; if (b.korT > 0) b.korT -= dt; b.kr = go ? (b.kr || 0) + dt * 13 : damp((b.kr || 0) % 6.283, (b.kr || 0) % 6.283 > 3.14 ? 6.283 : 0, 5, dt); m.ball.rotation.x = b.kr - b.pk * 0.35 + b.pu * 0.25; m.ball.rotation.z = Math.sin(b.life * 1.4) * 0.1; m.ago.rotation.x = 0.12 + 0.1 * Math.sin(b.life * 3) + b.pk * 0.55 + b.ps * 0.5 - b.pu * 0.15; },
      attacks: [
        function* (b) { A.say(b, 'ころがり タックル!'); yield* hop(b, 2); },
        function* (b) { A.say(b, 'じわれが はしる! うえへ'); P(b, 'tate', 0.8); yield* hasiru(b, true); yield 0.8; },
        function* (b) { A.say(b, 'すいしょうの きば! あいた ところへ'); P(b, 'hoeru', 0.4, 1, 1.4); for (let i = 0; i < 3; i++) { A.retsu(b, S.py, 2.1); yield 0.95; } yield 1.5; },
        function* (b) { A.say(b, 'いわが ふる! まるから でろ'); A.meteor(b, 4, 2.0, 1.9, 0.5); yield 3.6; },
      ],
      kakusei: { at: 0.45, attacks: [
        function* (b) { A.say(b, 'おおいわ ころがし! よこか うえへ'); for (let i = 0; i < 3; i++) { b.korT = 1.2; A.rollball(b, 1.8, 2.5); yield 1.25; } yield 1.6; },
        function* (b) { A.say(b, 'とまると あぶない! うごきつづけろ'); yield* oikake(b, 6, 0.45); yield 0.6; },
        function* (b) { A.say(b, 'のしかかり 3かい!'); yield* hop(b, 3); },
      ] },
    },
    iwaOtoko: {
      name: 'イワオトコ', src: 'iwaKyojin', kata: true, tight: 0.15, oi: [5.4, 2], slow: 0.9, move: 'walk', hp: 35000, scale: 1.65, r: 6.0, cy: 5.4, baseY: -0.6, coreR: 2.3, shotMul: 0.35, slamR: 3, halo: [0.5, 0.45, 0.9], col: '#c8c0e0', lit: [1.35, 1.3, 1.35], score: 12000, z: -22, sway: 3, sx: 3.6, skin: 'rock', splash: '#d8d0f0',
      intro: 'いせきの きょじんが めを さました!', tip: 'うでを とばすと むねの <b>とびら</b>が ひらく!', kakuseiText: 'もえる すいしょうの ちから!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'だいじしん! うえへ にげろ'); for (let i = 0; i < 5; i++) { P(b, 'kakageru', 1.2, 1, 0.3); A.wall(b, 'h', 1.8 + i * 0.28, 2.6 + i * 0.28, 2.3); Engine.shake(0.5 + i * 0.15); Fx.wave(b.x, b.z, 2, 16, 0.7, '#d8d0f0'); Sfx.play('slam'); yield 1.5; } yield 1.6; },
      anim(b, dt) { kyojin(b, dt, 2.5, 4.4); tobira(b, dt); },
      attacks: [
        function* (b) { A.say(b, 'ロケット パンチ! まるから でろ'); A.punch(b, S.px < b.x ? 'l' : 'r'); yield 2.0; aite(b, 3.4); yield 2.8; },
        function* (b) { A.say(b, 'いせきの かべ! あいた ところへ'); yield* rane(b, 2, 2.3, 1.7); },
        function* (b) { A.say(b, 'なぎはらい! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.9, 1.8), -1); yield 1.9; Engine.shake(0.8); aite(b, 3); yield 2.6; },
        function* (b) { A.say(b, 'じわれが はしる! うえへ'); P(b, 'tate', 0.9); yield* hasiru(b, true); A.say(b, 'こんどは うえだ! したへ'); P(b, 'tate', 0.9); yield* hasiru(b, false); yield 0.7; },
        tame(5.5, 0.09, 'いわの あめ! まるから でろ', function* (b) { A.meteor(b, 7, 1.9, 1.6, 0.34); yield 4.4; }),
        function* (b) { A.say(b, 'すいしょうの はな! すきまへ'); P(b, 'hoeru', 0.4, 1, 1.8); yield* A.hana(b, 3, 2.3); aite(b, 3); yield 2.2; },
      ],
      kakusei: { at: 0.5, grow: 1.08, on: okoru, attacks: [
        function* (b) { A.say(b, 'りょううで パンチ!'); A.punch(b, 'l', 1.6); yield 1.3; A.punch(b, 'r', 1.6); yield 2.2; aite(b, 3.5); yield 3.0; },
        function* (b) { A.say(b, 'まわりが はれつ! まんなかへ'); P(b, 'hoeru', 1.4, 1, 0.8); yield* donut(b, 1.7); aite(b, 3); yield 1.5; },
        function* (b) { A.say(b, 'いせきの レーザー! いっしょに まわれ'); pose(b, 'hoeru', A.spin(b, 1.7, 4.2, 0.68), 1, 0.4); yield 5.8; aite(b, 3); yield 1.2; },
        function* (b) { A.say(b, 'おおいわ! バリアで かえせ!'); P(b, 'kakageru', 1.0); A.hajiki(b, 5.6, 640); yield 6.2; },
        function* (b) { A.say(b, 'とまると あぶない! うごきつづけろ'); yield* oikake(b, 8, 0.42); aite(b, 3); yield 1.6; },
      ] },
    },
    // ================================================ 4面 はかば: おばけ
    yurei3: {
      name: 'ユウレイ3きょうだい', src: 'yurei3nin', kata: true, mid: true, move: 'float', hp: 11500, scale: 1.7, r: 4.8, cy: 3.4, baseY: 2.0, shotMul: 1, slamR: 2.7, halo: [0.5, 0.4, 0.95], col: '#d8d0ff', lit: L, score: 4500, z: -22, skin: 'ghost', ghost: true, sx: 2.6, sy: 0.9, kakuseiText: 'きょうだいの ほんき!',
      anim(b, dt) {      // 3人が 輪になって まわる。へるたびに 1人ずつ にげる。わざの 時は 前の 1人が とび出す
        jidou(b); koe(b, dt); const n = b.hp > b.maxHp * 0.66 ? 3 : b.hp > b.maxHp * 0.33 ? 2 : 1; b.gone = b.gone || [1, 1, 1]; b.ma = (b.ma || 0) + dt * (0.9 - 0.7 * b.pk);
        b.model.g.forEach((m, i) => { const a = b.ma + i * 2.094, on = i < n ? 1 : 0, f = Math.max(0, Math.sin(a)); b.gone[i] = damp(b.gone[i], on, 4, dt); m.position.set(Math.cos(a) * 3.1 * (n > 1 ? 1 : 0.2), Math.sin(b.life * 3 + i * 2.1) * 0.3 + (1 - b.gone[i]) * 7 + b.pk * f * 0.8, Math.sin(a) * 1.7 + b.pu * f * 1.6); m.scale.setScalar(0.95 * Math.max(0.01, b.gone[i])); m.rotation.set(-b.pk * 0.25 + b.pu * 0.35, 0, Math.sin(b.life * 2 + i) * 0.12); });
      },
      attacks: [
        function* (b) { A.say(b, 'じゅんばんに うつよ! うごくな'); for (let i = 0; i < 3; i++) { P(b, 'hoeru', 0.25, 1, 0.3); A.wa(b, 2.6 + i * 0.3, 9, 2.0); yield 0.9; } yield 2.0; },
        function* (b) { A.say(b, 'おおがま! ななめの せんから でろ'); A.slash(b, off(0.6), 1.6, 1.2); yield 2.4; },
        function* (b) { A.say(b, 'ちょうちんの ひかり! よこへ'); A.snipe(b); yield 1.0; A.snipe(b); yield 2.2; },
        function* (b) { A.say(b, 'かねの おと! まんなかを くぐれ'); A.hole(b, S.px + off(3), S.py + off(1.5), 2.4, 2.1); yield 2.7; },
      ],
      kakusei: { at: 0.5, attacks: [
        function* (b) { A.warp(b, off(4)); yield 0.9; A.say(b, 'ひとだまの なみ! すきまへ'); P(b, 'hoeru', 0.3, 1, 2.6); yield* nami(b, 5, 0.6, 2.2); },
        function* (b) { A.say(b, 'かごに とじこめた! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b); },
        function* (b) { A.say(b, 'ひとだまの かべ! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.3); yield 2.9; },
      ] },
    },
    ghostLord: {
      name: 'ゴーストロード', src: 'yureiOu', kata: true, tight: 0.2, oi: [6.0, 2], move: 'float', enter: 'fade', hp: 27500, scale: 1.55, r: 5.2, cy: 5.0, baseY: 0.2, coreR: 2.3, shotMul: 0.35, slamR: 3, halo: [0.55, 0.4, 1], col: '#c8a8ff', lit: L, score: 13000, z: -21, sway: 3, skin: 'ghost', ghost: true, sx: 3.8, sy: 0.9,
      intro: 'おばけの おうが あらわれた!', tip: 'ろうそくの <b>むらさきの いし</b>を ねらおう', kakuseiText: 'ろうそくが もえあがった!',
      weak: wk, open: (b) => b.vis > 0.5,
      *miseba(b) { A.say(b, 'おばけの ぎょうれつ! すきまへ'); const d = S.px > 0 ? -1 : 1; for (let i = 0; i < 3; i++) { A.curtain(b, d * [2.6, 0.2, -2.2][i], [5, 5.8, 5][i], 3.3, 2.7); yield 2.8; } yield 1.5; },
      anim(b, dt) {      // 手は うかぶ こて: ふだんは 横・かまえると 上・はさむ時は 画面の はしへ
        const m = b.model, sc = b.def.scale * b.big; jidou(b); koe(b, dt); m.body.rotation.z = Math.sin(b.life * 1.3) * 0.05; m.body.rotation.x = -b.pk * 0.12 + b.pu * 0.22 + b.ps * 0.3; m.head.rotation.x = b.pk * 0.1 - b.pu * 0.25 + b.ps * 0.3;
        for (const [s, a] of [[-1, m.al], [1, m.ar]]) {
          const lr = b.an === 'yoko' ? (b.ad || 1) * 3.2 * (b.pk - b.pu) : 0; let x = s * (2.9 + 0.5 * b.pk) + lr * 0.5, y = 2.3 + Math.sin(b.life * 2.6 + s) * 0.22 + 1.9 * b.pk - 0.3 * b.pu, z = 1.0 + 2.2 * b.pu, q = 1.05 + 0.25 * (b.pk + b.pu);
          if (b.clap) { const p = Math.min(1, b.clap.t / b.clap.T), e = smooth(p / 0.55), c = smooth((p - 0.72) / 0.28); x += (s * (11 - 9.4 * c) / sc - b.x / sc - x) * e; y += ((b.clap.h.c - b.y) / sc - y) * e; z += ((-1 - b.z) / sc - z) * e; q = 1.05 + e * 0.6; a.rotation.set(0, 0, s * 1.4 * e); } else a.rotation.set(-0.35 - 0.5 * b.pk + 0.5 * b.pu, -s * 0.3, -s * 0.25 * b.pk);
          a.position.set(x, y, z); a.scale.setScalar(q);
        }
        if (b.clap) { b.clap.t += dt; if (b.clap.t > b.clap.T + 0.35) b.clap = null; }
      },
      attacks: [
        function* (b) { A.say(b, 'りょうてで はさむ! うえか したへ'); A.clap(b); yield 2.8; },
        function* (b) { A.warp(b, off(4.5)); yield 0.9; A.say(b, 'ひとだまの なみ! すきまへ'); P(b, 'hoeru', 0.3, 1, 2.8); yield* nami(b, 5, 0.6, 2.2); },
        function* (b) { A.say(b, 'かごに とじこめた! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b, 3, 12); },
        function* (b) { A.say(b, 'おいかける ひかり! よこへ'); A.snipe(b); yield 1.1; A.snipe(b); yield 1.1; A.snipe(b); yield 2.3; },
        tame(5.2, 0.09, 'のろいの はんぶん! ひかる ほうへ', function* (b) { const d = side(); A.half(b, d, 2.0); yield 1.6; A.half(b, -d, 2.0); yield 2.8; }),
        function* (b) { A.warp(b, -b.x); yield 0.9; A.say(b, 'おばけを よぶ'); A.shield(b, 'yurei', 5, { s: 2.7, r: 1.6, hp: 45 }); yield 2.6; },
      ],
      kakusei: { at: 0.55, grow: 1.06, on: okoru, attacks: [
        function* (b) { A.say(b, 'ぶんしん! ひかる いしが ほんもの'); A.clones(b, 7); yield 1.4; P(b, 'hoeru'); A.wa(b, 3, 10, 2.0); yield 1.9; A.snipe(b); yield 2.6; A.fan(b, 3, 5); yield 1.6; },
        function* (b) { A.say(b, 'ろうそくの はな! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.6); yield* A.hana(b, 4, 2.2); yield 1.8; },
        function* (b) { A.say(b, 'はさむ! 2れんぞく'); A.clap(b, 1.6); yield 2.3; A.clap(b, 1.5); yield 2.6; },
        function* (b) { A.say(b, 'のろいの ひのたま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.3, 560); yield 6.0; },
        function* (b) { A.say(b, 'ひとだまの かべ 2れんぞく!'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.2); yield 1.6; A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.2); yield 2.7; },
        function* (b) { A.say(b, 'いた ところが はれつ! とまるな'); yield* oikake(b, 8, 0.42); yield 0.5; },
      ] },
    },
    // ================================================ 5面 かざん: 火
    hinotori: {
      name: 'ひのとり', src: 'hiNoTori', kata: true, slow: 0.92, diveW: 2.4, mid: true, move: 'fly', hp: 11500, scale: 1.3, r: 4.2, cy: 0.4, baseY: 7.0, shotMul: 1, slamR: 2.6, halo: [0.9, 0.45, 0.15], col: '#ffb04a', lit: L, score: 5000, z: -22, skin: 'fire', sx: 4.2, sy: 1.6, kakuseiText: 'ほのおが つよく なった!',
      anim(b, dt) { tori(b, dt, 7.5, 0.5); hinoko(b, 6, 2, '#ffb04a', 0.45); },
      attacks: [
        function* (b) { A.say(b, 'ひの きゅうこうか! よこへ'); A.dive(b, 1.6); yield 2.9; A.dive(b, 1.5); yield 3.4; },
        function* (b) { A.say(b, 'ほのおの おばね! したか うえへ'); const lo = S.py < 5; A.sweep(b, lo, 1.3, 1.1); yield 2.1; A.sweep(b, !lo, 1.2, 1.1); yield 2.9; },
        function* (b) { A.say(b, 'ひのこの あめ! うごきつづけろ'); P(b, 'kakageru', 0.4, 1, 2.2); yield* A.ame(b, 16, 1.8); yield 1.7; },
        function* (b) { A.say(b, 'ひの はね! すきまへ'); P(b, 'hoeru', 0.3, 1, 1.6); yield* A.hana(b, 2, 2.2); yield 2.0; },
      ],
      kakusei: { at: 0.45, attacks: [
        function* (b) { A.say(b, 'ひの うずまき!'); P(b, 'kakageru', 0.4, 1, 2.6); yield* A.uzu(b, 26, 1.9); yield 2.0; },
        function* (b) { A.say(b, 'ひが はしる! うえへ'); P(b, 'tate', 0.9); yield* hasiru(b, true, 7, 0.22); A.say(b, 'うえも はしる! したへ'); yield* hasiru(b, false, 7, 0.22); yield 0.5; },
        function* (b) { A.say(b, 'ひの かべ! うえか したへ'); A.wall(b, 'h', S.py, 1.7, 1.9, { skin: 'fire' }); yield 1.3; A.wall(b, 'h', S.py, 1.7, 1.9, { skin: 'fire' }); yield 2.6; },
      ] },
    },
    drago: {
      name: 'かざんりゅう ドラゴ', src: 'kazanRyu', kata: true, tight: 0.35, oi: [3.4, 2], move: 'fly', hp: 27500, scale: 1.5, r: 6.0, cy: 5.0, baseY: -0.6, coreR: 2.3, shotMul: 0.35, slamR: 3.2, halo: [0.8, 0.3, 0.1], col: '#ff8a4a', lit: L, score: 16000, z: -23, sway: 3.5, skin: 'fire', splash: '#ffb04a', sx: 4, sy: 1.0,
      intro: 'ようがんから りゅうが でた!', tip: 'むねの <b>ほうせき</b>を ねらおう', kakuseiText: 'もえあがった! よわいのは くち!',
      weak: wk,
      *miseba(b) { A.say(b, 'だいふんか! はんたいがわへ'); let d = side(); for (let i = 0; i < 4; i++) { P(b, 'kakageru', 1.4, 1, 0.3); A.half(b, d, 2.3); d = -d; Engine.shake(0.6); for (let n = 0; n < 10; n++) Fx.spark(b.x + rnd(-6, 6), 0.4, b.z + rnd(-4, 2), n % 2 ? '#ffb04a' : '#ff6a2a', 2.4, 0.9, rnd(-5, 5), rnd(14, 26), 16); yield 1.85; } yield 1.4; },
      anim(b, dt) { ryu(b, dt, '#ff9a3a'); },
      attacks: [
        function* (b) { A.say(b, 'ひの いき! ひかる れつへ'); A.breath(b, S.px > 0 ? -1 : 1); yield 4.0; },
        function* (b) { A.say(b, 'りゅうの つめ! せんから はなれろ'); A.slash(b, 0.8, 1.5, 1.15); yield 0.95; A.slash(b, -0.8, 1.5, 1.15); yield 2.5; },
        function* (b) { A.say(b, 'マグマが はしる! うえへ'); P(b, 'tate', 0.9); yield* hasiru(b, true, 7, 0.22); yield 0.6; },
        function* (b) { A.say(b, 'しっぽの なぎはらい! うえへ'); A.sweep(b, true, 1.4, 1.0); yield 3.0; },
        tame(5.4, 0.09, 'だいふんしゃ! ひかる れつへ', function* (b) { const d = S.px > 0 ? -1 : 1; A.breath(b, d, 1.6, 0.45); yield 3.1; A.breath(b, -d, 1.6, 0.45); yield 3.6; }),
        function* (b) { A.say(b, 'とっしん! よこへ'); A.dive(b, 1.8); yield 3.8; },
      ],
      kakusei: { at: 0.4, heal: 0.2, grow: 1.12, on: okoru, attacks: [
        function* (b) { A.say(b, 'おうふく ひの いき!'); const d = S.px > 0 ? -1 : 1; A.breath(b, d, 1.6, 0.45); yield 3.1; A.breath(b, -d, 1.6, 0.45); yield 3.7; },
        function* (b) { A.say(b, 'りゅうの ひのたま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 640); yield 6.0; },
        function* (b) { A.say(b, 'マグマの はしら! あいた ところへ'); yield* rane(b, 3, 2.2, 1.6); },
        function* (b) { A.say(b, 'ひのこの うずまき!'); P(b, 'hoeru', 0.4, 1, 3); yield* A.uzu(b, 30, 1.9); yield 2.0; },
        function* (b) { A.say(b, 'まわりが ふんか! まんなかへ'); P(b, 'kakageru', 1.4); yield* donut(b, 1.6); yield 0.6; },
        function* (b) { A.say(b, 'とっしん 2れんぞく!'); A.dive(b, 1.6); yield 3.0; A.dive(b, 1.5); yield 3.5; },
      ] },
    },
    // ================================================ 6面 こおり
    yukiOtoko: {
      name: 'ゆきおとこ', src: 'yukiOu', kata: true, mid: true, hp: 13500, scale: 1.45, r: 4.8, cy: 4.4, baseY: 0, hopH: 2.2, shotMul: 1, slamR: 3.0, halo: [0.35, 0.6, 1], col: '#dfeaff', lit: [1.05, 1.05, 1.08], score: 5500, z: -22, skin: 'ice', splash: '#f0faff', kakuseiText: 'むねを たたいて おこった!',
      anim(b, dt) { hito(b, dt); },
      attacks: [
        function* (b) { A.say(b, 'ゆきだま ころがし! よこか うえへ'); P(b, 'nage', 0.6); A.rollball(b, 2.0, 2.7); yield 1.5; P(b, 'nage', 0.6, -1); A.rollball(b, 1.8, 2.5); yield 2.7; },
        function* (b) { A.say(b, 'こおりの こぶし! まるから でろ'); for (let i = 0; i < 4; i++) { const h = A.meteorAt(b, 2.2, 1.3, 0.5); pose(b, 'tsuki', h, i % 2 ? -1 : 1, 0.2); yield 0.75; } yield 1.5; },
        function* (b) { A.say(b, 'のしかかり 2かい!'); yield* hop(b, 2); },
        function* (b) { A.say(b, 'ふぶき! はんたいへ なぞって'); P(b, 'hoeru', 0.5, 1, 1.8); A.gust(b, side(), 2.6, 4); yield 1.0; A.fan(b, 3, 5); yield 2.4; },
      ],
      kakusei: { at: 0.45, attacks: [
        function* (b) { A.say(b, 'じひびき ジャンプ! おりたら わが ひろがる'); for (let i = 0; i < 2; i++) { A.slam(b, 3.0, 1.5); yield 1.6; A.wa(b, 3.8, 10, 1.6); yield 1.2; } yield 0.8; },
        function* (b) { A.say(b, 'つららの じゅうたん! まるの そとへ'); pose(b, 'kakageru', A.ichi(b, 0, 1.7)); yield 1.35; pose(b, 'kakageru', A.ichi(b, 1, 1.6)); yield 2.5; },
        function* (b) { A.say(b, 'おおゆきだま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.4, 420); yield 6.0; },
      ] },
    },
    iceGolem: {
      name: 'アイスゴーレム', src: 'koriOu', kata: true, tight: 0.3, oi: [4.6, 2], move: 'walk', hp: 36500, scale: 1.5, r: 5.6, cy: 5.0, baseY: -0.4, coreR: 2.2, shotMul: 0.3, slamR: 3, halo: [0.3, 0.65, 1], col: '#9ae6ff', lit: [1.15, 1.12, 1.1], score: 17000, z: -22, sway: 3, sx: 3.6, skin: 'ice', splash: '#e8f8ff',
      intro: 'こおりの おうが たちふさがる!', tip: 'まわりの <b>こおり</b>を こわすと むねが ひらく!', kakuseiText: 'こおりが ももいろに もえた!',
      guard: { n: 4, hp: 170, r: 4.4, open: 9, s: 1.0, col: '#bff2ff' }, weak: wk, open: aku,
      anim(b, dt) { kyojin(b, dt, 2.55, 4.3); },
      attacks: [
        function* (b) { A.say(b, 'こおりの はしら! ななめに よけろ'); A.slash(b, off(0.7), 1.8, 1.3); yield 1.5; A.slash(b, off(0.25), 1.6, 1.2); yield 2.5; },
        function* (b) { A.say(b, 'ひょうがの じゅうじ! ななめへ'); juuji(b, 1.8); yield 2.7; },
        function* (b) { A.say(b, 'つららの じゅうたん! まるの そとへ'); pose(b, 'kakageru', A.ichi(b, 0, 1.8)); yield 1.45; pose(b, 'kakageru', A.ichi(b, 1, 1.7)); yield 1.45; pose(b, 'kakageru', A.ichi(b, 0, 1.6)); yield 2.5; },
        function* (b) { A.say(b, 'こおりの パンチ! まるから でろ'); A.punch(b, S.px < b.x ? 'l' : 'r', 1.6); yield 4.2; },
        tame(5.2, 0.09, 'だいふぶき! かぜに さからえ', function* (b) { A.gust(b, side(), 3.2, 4.6); A.meteor(b, 3, 1.8, 1.9, 0.5); yield 4.2; }),
      ],
      kakusei: { at: 0.5, grow: 1.08, on: okoru, attacks: [
        function* (b) { A.say(b, 'オーロラの ひかり! いっしょに まわれ'); pose(b, 'hoeru', A.spin(b, 1.7, 4.4, 0.62), 1, 0.4); yield 6.4; },
        function* (b) { A.say(b, 'ゆきの けっしょう! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.8); yield* A.hana(b, 4, 2.2); yield 1.8; },
        function* (b) { A.say(b, 'じゅうじ 2れんぞく! ななめへ'); juuji(b, 1.7); yield 1.9; juuji(b, 1.6); yield 2.6; },
        function* (b) { A.say(b, 'りょううで パンチ!'); A.punch(b, 'l', 1.5); yield 1.1; A.punch(b, 'r', 1.5); yield 4.4; },
        function* (b) { A.say(b, 'こおりの まど! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.2); yield 1.6; A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.3, 2.2); yield 2.7; },
        function* (b) { A.say(b, 'こおりが はしる! うえへ'); P(b, 'tate', 0.9); yield* hasiru(b, true, 7, 0.2); A.say(b, 'うえも はしる! したへ'); yield* hasiru(b, false, 7, 0.2); yield 0.5; },
      ] },
    },
    // ================================================ 7面 てんくう: かみなりと 大わし
    kaminariGumo: {
      name: 'かみなりだいじん ゴロゾウ', src: 'raijin', kata: true, mid: true, move: 'float', hp: 14500, scale: 1.4, r: 4.6, cy: 0.6, baseY: 6.4, shotMul: 1, slamR: 2.8, halo: [0.5, 0.5, 0.9], col: '#fff06a', lit: L, score: 6000, z: -22, skin: 'bolt', sx: 4.6, sy: 1.2, kakuseiText: 'たいこを うちならす!',
      anim(b, dt) { hito(b, dt); const m = b.model; m.taiko.rotation.z += dt * (b.act ? 2.4 : 0.35); m.taiko.scale.setScalar(1 + 0.05 * Math.max(0, Math.sin(b.life * 9))); },
      attacks: [
        function* (b) { A.say(b, 'かみなり だいこ! ドン ドン ドン'); for (let i = 0; i < 4; i++) { P(b, 'tate', 0.3, i % 2 ? -1 : 1, 0.25); A.bolts(b, 1, 1.5, 0.5); Sfx.play('slam'); yield 0.8; } yield 1.9; },
        function* (b) { A.say(b, 'いなずま ぎり! せんから はなれろ'); A.slash(b, 0.6, 1.6, 1.2); yield 1.0; A.slash(b, -0.6, 1.6, 1.2); yield 2.5; },
        function* (b) { A.say(b, 'でんきの あみ! あいた ところへ'); P(b, 'hoeru', 0.3, 1, 2); for (let i = 0; i < 3; i++) { A.retsu(b, S.py + (i - 1) * 1.2, 2.0); yield 0.8; } yield 1.6; },
        function* (b) { A.say(b, 'かみなりの カーテン! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.4, 2.1); yield 2.7; },
      ],
      kakusei: { at: 0.45, attacks: [
        function* (b) { A.say(b, 'らいうんの らんぶ! うごきつづけろ'); P(b, 'kakageru', 0.5, 1, 2); A.bolts(b, 6, 1.5, 0.42); yield 4.6; },
        function* (b) { A.say(b, 'かいてん いなずま! いっしょに まわれ'); pose(b, 'hoeru', A.spin(b, 1.6, 3.6, 0.75), 1, 0.4); yield 5.6; },
        function* (b) { A.say(b, 'いかずちの じゅうじ! ななめへ'); juuji(b, 1.6); yield 1.8; juuji(b, 1.5); yield 2.5; },
      ] },
    },
    hellBird: {
      name: 'ヘルバード', src: 'tetsuWashi', kata: true, tight: 0.4, oi: [3.1, 2], move: 'fly', hp: 34000, scale: 1.4, r: 5.0, cy: 0.6, baseY: 6.4, coreR: 2.2, shotMul: 0.35, slamR: 3, halo: [0.55, 0.4, 0.95], col: '#c08aff', lit: L, score: 18000, z: -23, sway: 3.5, skin: 'wind', splash: '#e8f0ff', sx: 4.8, sy: 1.5,
      intro: 'くろがねの おおわしが きた!', tip: 'きゅうこうかの あと <b>むねの とびら</b>が ひらく!', kakuseiText: 'かぜが つよく なった!',
      weak: wk, open: aku,
      anim(b, dt) { tori(b, dt, b.phase > 1 ? 7.5 : 5.6, 0.45); tobira(b, dt, 2.3); hinoko(b, 7, 2, '#c0a0ff', 0.3); },
      attacks: [
        function* (b) { A.say(b, 'きゅうこうか! よこへ'); A.dive(b, 1.7); yield 3.2; aite(b, 4.6); yield 2.4; },
        function* (b) { A.say(b, 'はがねの はね! すきまへ'); P(b, 'hoeru', 0.3, 1, 2.8); yield* nami(b, 6, 0.5, 2.0); aite(b, 3); yield 0.9; },
        function* (b) { A.say(b, 'つばさ ぎり! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.6)); yield 1.7; pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.4)); yield 1.9; aite(b, 3.4); yield 1.4; },
        function* (b) { A.say(b, 'とっぷう! はんたいへ なぞって'); A.gust(b, side(), 2.8, 4.8); yield 0.8; P(b, 'hoeru'); A.wa(b, 3, 10, 1.9); yield 2.6; aite(b, 3); yield 0.8; },
        tame(5.2, 0.09, 'はねの あめ! まるから でろ', function* (b) { A.meteor(b, 7, 1.8, 1.6, 0.34); yield 4.3; }),
      ],
      kakusei: { at: 0.5, grow: 1.08, on: okoru, attacks: [
        function* (b) { A.say(b, 'きゅうこうか 2れんぞく!'); A.dive(b, 1.6); yield 3.0; A.dive(b, 1.5); yield 3.1; aite(b, 4.6); yield 2.2; },
        function* (b) { A.say(b, 'おおたつまき! あいた ところへ'); yield* rane(b, 3, 2.1, 1.5); aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'うしろから くる!'); A.pass(b); yield 4.5; aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'はがねの うずまき!'); P(b, 'kakageru', 0.4, 1, 3); yield* A.uzu(b, 30, 1.8); yield 1.6; aite(b, 3); yield 0.9; },
        function* (b) { A.say(b, 'つめの 3だん ぎり!'); for (const a of [0.75, -0.75, 0.1]) { A.slash(b, a, 1.5, 1.1); yield 0.95; } yield 1.6; aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'たつまきの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 660); yield 5.8; },
      ] },
    },
    // ================================================ 8面 やみのもり
    yamiMadoushi: {
      name: 'やみのマドウシ', src: 'madouOu', kata: true, mid: true, move: 'float', hp: 15000, scale: 1.4, r: 4.0, cy: 4.4, baseY: 0.9, shotMul: 1, slamR: 2.6, halo: [0.55, 0.35, 0.95], col: '#c08aff', lit: [1.35, 1.3, 1.35], score: 6500, z: -22, skin: 'dark', sx: 4.6, sy: 1.0, kakuseiText: 'まほうの ほんが ひらいた!',
      anim(b, dt) { hito(b, dt, b.model.yari); const m = b.model; b.ha = (b.ha || 0) + dt * (b.act ? 3.4 : 1.1); m.hon.forEach((h, i) => { const a = b.ha + i * 3.14; h.position.set(Math.cos(a) * 3.0, 3.4 + Math.sin(b.life * 2 + i * 2) * 0.5, Math.sin(a) * 1.7 + 0.4); h.rotation.set(-0.25, Math.sin(b.life * 1.3 + i) * 0.5, 0.1 * Math.sin(b.life * 2)); }); },
      attacks: [
        function* (b) { A.warp(b, S.px > 0 ? -4 : 4); yield 1.0; A.say(b, 'まほうの かご! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b); },
        function* (b) { A.say(b, 'どくの きり! うえへ にげろ'); P(b, 'hoeru', 0.6); A.mist(b, 4.4, 5.0); yield 1.6; A.meteor(b, 3, 1.6, 1.7, 0.6); yield 4.2; },
        function* (b) { A.say(b, 'まほうじん! まるの そとへ'); pose(b, 'hoeru', A.ichi(b, 0, 1.7)); yield 1.3; pose(b, 'hoeru', A.ichi(b, 1, 1.6)); yield 2.5; },
        function* (b) { A.say(b, 'ひかる めの おばけ!'); P(b, 'kakageru', 0.5); A.shield(b, 'yurei', 4); yield 1.4; A.warp(b, off(4)); yield 1.4; },
      ],
      kakusei: { at: 0.45, attacks: [
        function* (b) { A.say(b, 'つえが まわって もどる! よこへ'); A.boom(b, 1.7); yield 4.7; },
        function* (b) { A.say(b, 'やみの ほし! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.6); yield* A.hana(b, 4, 2.1); yield 1.7; },
        function* (b) { A.warp(b, off(4)); yield 0.9; A.say(b, 'いた ところが はれつ! とまるな'); yield* oikake(b, 7, 0.4); yield 0.5; },
      ] },
    },
    blackDrago: {
      name: 'ブラックドラゴ', src: 'yamiRyu', kata: true, tight: 0.4, oi: [3.0, 3], slow: 0.88, move: 'fly', hp: 42000, scale: 1.5, r: 6.0, cy: 5.0, baseY: -0.4, coreR: 2.3, shotMul: 0.35, slamR: 3.2, halo: [0.55, 0.32, 1], col: '#a88aff', lit: [1.5, 1.45, 1.55], score: 19000, z: -23, sway: 5, skin: 'shade', calm2: true, splash: '#d0b0ff', sx: 4.2, sy: 1.2,
      intro: 'やみの なかに おおきな かげ…!', tip: 'どくの きりは <b>うえ</b>へ。むねの いしを ねらおう', kakuseiText: 'よわいのは くち! ねらおう',
      weak: wk,
      *miseba(b) { A.say(b, 'やみの だいごうか! ひかる れつへ'); let d = S.px > 0 ? -1 : 1; for (let i = 0; i < 3; i++) { A.breath(b, d, 1.6, 0.42); d = -d; yield 3.0; } yield 1.2; },
      anim(b, dt) { ryu(b, dt, '#b07aff'); },
      attacks: [
        function* (b) { A.say(b, 'やみの いき! ひかる れつへ'); A.breath(b, S.px > 0 ? -1 : 1); yield 4.0; },
        function* (b) { A.say(b, 'どくの きり! うえへ'); P(b, 'hoeru', 0.6); A.mist(b, 4.2, 5.4); yield 2.6; A.bolts(b, 3, 1.8, 0.7); yield 3.6; },
        function* (b) { A.say(b, 'やみの つめ! ばってんから でろ'); A.slash(b, 0.75, 1.9, 1.1, { follow: 0.8 }); A.slash(b, -0.75, 1.9, 1.1, { follow: 0.8 }); yield 2.9; },
        function* (b) { A.say(b, 'しっぽの なぎはらい! うえへ'); A.sweep(b, true, 1.4, 1.0); yield 2.2; A.say(b, 'つばさも くる! したへ'); A.sweep(b, false, 1.3, 1.0); yield 2.9; },
        tame(5.2, 0.09, 'やみの うず! まんなかを くぐれ', function* (b) { A.hole(b, S.px + off(3.2), S.py + off(1.6), 2.5, 2.2); yield 1.8; A.hole(b, S.px + off(3.0), S.py + off(1.6), 2.5, 2.2); yield 3.0; }),
        function* (b) { A.say(b, 'とっしん! よこへ'); A.dive(b, 1.8); yield 3.6; },
      ],
      kakusei: { at: 0.5, grow: 1.1, on: okoru, attacks: [
        function* (b) { A.say(b, 'ふかい きり! うえで よけろ'); A.mist(b, 4.8, 7.5); yield 1.6; A.snipe(b, 1.4, 1.7); yield 2.0; A.snipe(b, 1.4, 1.6); yield 3.4; },
        function* (b) { A.say(b, 'やみの たいよう! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.4, 720); yield 6.2; },
        function* (b) { A.say(b, 'つめ 3れんぞく!'); for (const a of [0.8, -0.8, 0.8]) { A.slash(b, a, 1.7, 1.15); yield 1.25; } yield 1.7; },
        function* (b) { A.say(b, 'おうふく やみの いき!'); const d = S.px > 0 ? -1 : 1; A.breath(b, d, 1.8, 0.5); yield 3.5; A.breath(b, -d, 1.8, 0.5); yield 4.0; },
        function* (b) { A.say(b, 'やみの うずまき!'); P(b, 'hoeru', 0.4, 1, 3.2); yield* A.uzu(b, 32, 1.9); yield 2.0; },
        function* (b) { A.say(b, 'まわりが はれつ! まんなかへ'); P(b, 'kakageru', 1.5); yield* donut(b, 1.6); yield 0.7; },
      ] },
    },
    // ================================================ 9面 しろのまえ: よろいの きし
    tetsuMonban: {
      name: 'てつのもんばん', src: 'monban', kata: true, mid: true, move: 'walk', hp: 17000, scale: 1.45, r: 4.6, cy: 4.4, baseY: 0, shotMul: 0.8, slamR: 2.8, halo: [0.45, 0.6, 1], col: '#d8e0ff', lit: L, score: 7000, z: -22, skin: 'steel', sway: 3, sx: 3.8, kakuseiText: 'もんを まもる ちから!',
      anim(b, dt) { hito(b, dt, b.model.yari, 4.6, rgb('#bcd4ff')); aruku(b, 3.4, 0.4); },
      attacks: [
        function* (b) { A.say(b, 'おのの なぎはらい! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.7, 1.7)); yield 2.1; A.say(b, 'たてわり! よこへ'); pose(b, 'tate', A.zan(b, 'v', 1.7, 1.5)); yield 2.4; },
        function* (b) { A.say(b, 'たての とっしん! はんたいがわへ'); const d = side(); A.half(b, d, 2.0); yield 1.7; A.half(b, -d, 2.0); yield 2.8; },
        function* (b) { A.say(b, 'おのを なげた! もどってくるぞ'); A.boom(b, 1.7); yield 4.7; },
        function* (b) { A.say(b, 'てつの やの あめ! うごきつづけろ'); P(b, 'kakageru', 0.4, 1, 2.2); yield* A.ame(b, 18, 1.7); yield 1.6; },
      ],
      kakusei: { at: 0.45, attacks: [
        function* (b) { A.say(b, 'おのの じゅうじ! ななめへ'); juuji(b, 1.6, 1.3); yield 1.8; juuji(b, 1.5, 1.3); yield 2.5; },
        function* (b) { A.say(b, 'じひびきが はしる! うえへ'); P(b, 'tate', 0.9); yield* hasiru(b, true, 7, 0.2); yield* hasiru(b, true, 7, 0.2); yield 0.4; },
        function* (b) { A.say(b, 'てつの もん! すきまへ'); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.2, 2.0); yield 1.5; A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.2, 2.0); yield 2.6; },
      ] },
    },
    yamiKishi: {
      name: 'やみのきし', src: 'yamiOu', kata: true, tight: 0.4, oi: [3.0, 3], move: 'float', gift: true, hp: 42000, scale: 1.5, r: 5.2, cy: 5.2, baseY: 0.2, coreR: 2.2, shotMul: 0.35, slamR: 3, halo: [0.6, 0.42, 1], col: '#d0a0ff', lit: [1.45, 1.4, 1.5], score: 21000, z: -22, sway: 3, skin: 'dark', splash: '#e0d0ff', sx: 3.6, sy: 0.6,
      intro: 'やみの けんおうが まっていた!', tip: 'けんを ふった あと <b>むねの いし</b>が ひらく!', kakuseiText: 'ほんきの けんだ!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'おうぎ! 8れんぞく ぎり'); for (let i = 0; i < 8; i++) { const h = i % 4 === 3 ? A.zan(b, 'h', 1.4, 1.35) : i % 4 === 1 ? A.zan(b, 'v', 1.4, 1.35) : null; if (h) pose(b, i % 4 === 3 ? 'yoko' : 'tate', h, i & 1 ? 1 : -1, 0.2); else { A.slash(b, i % 4 ? 0.75 : -0.75, 1.35, 1.1); pose(b, 'tate', haz[haz.length - 1], i % 4 ? 1 : -1, 0.2); } yield 0.95; } yield 1.4; aite(b, 5); yield 1.5; },
      anim(b, dt) { hito(b, dt, b.model.sword, 6.6, rgb('#ff8ad0')); const m = b.model; m.body.position.y = Math.sin(b.life * 2) * 0.1; m.ll.rotation.x = 0.28 + 0.12 * Math.sin(b.life * 1.9); m.lr.rotation.x = 0.12 + 0.12 * Math.sin(b.life * 1.9 + 1.2); },
      attacks: [
        function* (b) { A.say(b, 'ななめぎり! せんから はなれろ'); A.slash(b, 0.8, 1.6, 1.3); yield 1.35; A.slash(b, -0.8, 1.5, 1.3); yield 1.9; aite(b, 4); yield 1.6; },
        function* (b) { A.say(b, 'たてぎり よこぎり!'); pose(b, 'tate', A.zan(b, 'v', 1.5, 1.6)); yield 1.5; pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.5)); yield 2.0; aite(b, 4); yield 1.6; },
        function* (b) { A.warp(b, S.px > 0 ? -4.5 : 4.5); yield 1.0; A.say(b, 'つきの あらし! まるから でろ'); for (let i = 0; i < 5; i++) { const h = A.meteorAt(b, 2.1, 1.2, 0.45); pose(b, 'tsuki', h, 1, 0.2); yield 0.6; } yield 1.2; aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'けんを なげた! もどってくるぞ'); A.boom(b, 1.7); yield 4.4; aite(b, 3.4); yield 1.3; },
        tame(5.0, 0.09, 'やみの ばってん! せんから でろ', function* (b) { A.slash(b, 0.8, 1.9, 1.15, { follow: 0.8 }); A.slash(b, -0.8, 1.9, 1.15, { follow: 0.8 }); yield 2.3; juuji(b, 1.7); yield 2.6; }),
      ],
      kakusei: { at: 0.5, grow: 1.08, on: okoru, attacks: [
        function* (b) { A.say(b, 'ぶんしん! ひかる いしが ほんもの'); A.clones(b, 6); yield 1.4; P(b, 'hoeru'); A.wa(b, 3, 11, 1.9); yield 2.0; aite(b, 4); A.fan(b, 3, 5); yield 1.8; },
        function* (b) { A.say(b, 'やみの とっしん! よこへ'); A.dive(b, 1.6); yield 3.1; aite(b, 4.2); yield 1.6; },
        function* (b) { A.say(b, 'やみの けん! あいた ところへ'); yield* rane(b, 3, 2.1, 1.5); aite(b, 4); yield 1.2; },
        function* (b) { A.say(b, 'じゅうじぎり 3れんぞく! ななめへ'); for (const T of [1.7, 1.6, 1.5]) { juuji(b, T); yield T + 0.1; } yield 0.9; aite(b, 4.2); yield 1.4; },
        function* (b) { A.say(b, 'かいてんぎり! いっしょに まわれ'); pose(b, 'yoko', A.spin(b, 1.5, 4.0, 0.72), 1, 0.4); yield 5.6; aite(b, 3.6); yield 1.2; },
        function* (b) { A.say(b, 'やみの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 720); yield 5.8; },
      ] },
    },
    // ================================================ 10面 まおうのしろ
    shinigamiKozuchi: {
      name: 'しにがみコヅチ', src: 'shiniKozuchi', kata: true, mid: true, hp: 10500, scale: 1.45, r: 4.6, cy: 4.2, baseY: 0.3, hopH: 2.4, shotMul: 1, slamR: 3.0, halo: [0.6, 0.35, 0.95], col: '#d08aff', lit: [1.3, 1.25, 1.3], score: 8000, z: -22, skin: 'dark', kakuseiText: 'のろいの こづちが ひかる!',
      anim(b, dt) { hito(b, dt, b.model.sword, 4.4, rgb('#d8a0ff')); },
      attacks: [
        function* (b) { A.say(b, 'おおづち たたき! まるから でろ'); for (let i = 0; i < 3; i++) { const h = A.meteorAt(b, 2.6, 1.4, 0.5); pose(b, 'tate', h, 1, 0.25); yield 1.0; } yield 1.4; },
        function* (b) { A.say(b, 'じひびきが はしる! うえへ'); P(b, 'tate', 0.9); yield* hasiru(b, true, 7, 0.2); yield 0.6; },
        function* (b) { A.say(b, 'のしかかり 2かい!'); yield* hop(b, 2); },
        function* (b) { A.say(b, 'おおたま! よこか うえへ'); P(b, 'yoko', 0.5); A.rollball(b, 1.8, 2.7, { skin: 'dark' }); yield 1.4; P(b, 'yoko', 0.5, -1); A.rollball(b, 1.7, 2.6, { skin: 'dark' }); yield 2.6; },
      ],
      kakusei: { at: 0.45, attacks: [
        function* (b) { A.say(b, 'おおづちを なげた! もどってくるぞ'); A.boom(b, 1.7); yield 4.7; },
        function* (b) { A.say(b, 'のろいの はな! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.6); yield* A.hana(b, 3, 2.0); yield 1.7; },
        function* (b) { A.say(b, 'たたきつけ! まるの そとへ'); for (let i = 0; i < 3; i++) { pose(b, 'tate', A.ichi(b, i, 1.55), 1, 0.25); yield 1.25; } yield 1.2; },
      ] },
    },
    zolga: {
      name: 'まおうゾルガ', src: 'maou', kata: true, tight: 0, oi: [15, 2], move: 'float', gift: true, morph: 1.5, dieT: 2.9, hp: 64000, hpD: [0.75, 1, 0.75], scale: 1.45, r: 5.4, cy: 5.4, baseY: 0.2, coreR: 2.3, shotMul: 0.35, slamR: 3.2, halo: [0.95, 0.35, 0.6], col: '#ff8ad5', lit: [1.35, 1.25, 1.35], score: 40000, z: -22, sway: 3, skin: 'dark', splash: '#ffd0f0', sx: 3.6, sy: 0.9,
      intro: 'ついに きたな! まおう ゾルガ!', tip: 'むねの <b>あかい いし</b>を ねらおう', kakuseiText: 'つばさが はえた!',
      guard: { form: true, n: 4, hp: 130, r: 4.4, open: 10, s: 1.0, col: '#ff9ae0' }, weak: wk, open: (b) => b.phase < 3 || aku(b),
      anim(b, dt) { hito(b, dt, b.model.yari, 5.4, rgb('#ff7aa8')); const m = b.model; m.body.position.y = Math.sin(b.life * 1.6) * 0.12; if (b.phase > 1) { b.pk = damp(b.pk || 0, b.act && b.act.e === 0 ? 1 : 0, 6, dt); b.pu = 0; b.ps = b.stun > 0 ? 1 : 0; tubasa(b, dt, 3.6, 0.3); } if (b.phase > 2) hinoko(b, 6, 4, '#ff8ad5', 0.5); },
      attacks: [
        function* (b) { A.say(b, 'やみの たま! まるから でろ'); A.meteor(b, 5, 1.9, 1.7, 0.4); yield 3.4; },
        function* (b) { A.warp(b, S.px > 0 ? -4.5 : 4.5); yield 1.0; A.say(b, 'まおうの かご! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b, 3, 12); },
        function* (b) { A.say(b, 'つえの なぎはらい! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.6)); yield 1.6; A.say(b, 'たてわり! よこへ'); pose(b, 'tate', A.zan(b, 'v', 1.6, 1.5)); yield 2.4; },
        function* (b) { A.say(b, 'まかいの はな! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.2); yield* A.hana(b, 3, 2.1); yield 1.8; },
        tame(5.0, 0.07, 'なみの わ! まんなかを くぐれ', function* (b) { for (let i = 0; i < 3; i++) { A.hole(b, S.px + off(3.0), S.py + off(1.5), 2.4, 2.1); yield 1.6; } yield 1.4; }),
      ],
      forms: [
        { at: 0.68, grow: 1.08, text: 'つばさが はえた! よけて うとう', on(b) { okoru(b); b.model.wl.visible = b.model.wr.visible = true; },
          attacks: [
            function* (b) { A.say(b, 'ちの つめ! ばってんから でろ'); A.slash(b, 0.78, 1.8, 1.1, { follow: 0.8 }); A.slash(b, -0.78, 1.8, 1.1, { follow: 0.8 }); yield 2.2; juuji(b, 1.6); yield 2.5; },
            function* (b) { A.say(b, 'まおうの かみなり! うごきつづけろ'); P(b, 'kakageru', 0.6, 1, 1.6); A.bolts(b, 5, 1.6, 0.45); yield 4.1; },
            function* (b) { A.say(b, 'とっしん! よこへ'); A.dive(b, 1.6); yield 3.4; },
            function* (b) { A.say(b, 'つえが まわって もどる! よこへ'); A.boom(b, 1.6); yield 4.6; },
            function* (b) { A.say(b, 'まかいの うずまき!'); P(b, 'hoeru', 0.4, 1, 3); yield* A.uzu(b, 32, 1.85); yield 1.8; },
            function* (b) { A.say(b, 'くろい たいよう! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 700); yield 6.0; },
          ] },
        { at: 0.36, grow: 1.2, on(b) { okoru(b, 'ikari3'); makeGuard(b); }, text: 'まわりの いしを こわそう!',
          attacks: [
            // いままでの 面の わざが 1面から じゅんばんに 出る
            function* (b) { A.say(b, 'プルンの けんげき! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.6)); yield 1.6; pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.4), -1); yield 2.2; },
            function* (b) { A.say(b, 'バサリンの きゅうこうか! よこへ'); A.dive(b, 1.6); yield 3.4; },
            function* (b) { A.say(b, 'いわの かべ! あいた ところへ'); yield* rane(b, 2, 2.1, 1.7, 'rock'); },
            function* (b) { A.say(b, 'ゴーストの ワープ!'); A.warp(b, S.px > 0 ? -4.5 : 4.5); yield 1.0; A.half(b, side(), 1.8, 'ghost'); yield 2.4; },
            function* (b) { A.say(b, 'ドラゴの ひの いき! ひかる れつへ'); A.breath(b, S.px > 0 ? -1 : 1, 1.6, 0.45, 'fire'); yield 3.5; },
            function* (b) { A.say(b, 'こおりの じゅうじ! ななめへ'); juuji(b, 1.7); yield 2.6; },
            function* (b) { A.say(b, 'てんくうの かみなり! うごきつづけろ'); A.bolts(b, 4, 1.7, 0.5); yield 3.8; },
            function* (b) { A.say(b, 'やみの きり! うえで よけろ'); A.mist(b, 4.4, 4.2); yield 1.7; A.snipe(b, 1.4, 1.7); yield 2.8; },
            function* (b) { A.say(b, 'きしの かいてんぎり! いっしょに まわれ'); pose(b, 'yoko', A.spin(b, 1.6, 3.8, 0.66), 1, 0.4); yield 5.6; },
            function* (b) { A.say(b, 'まおうの いんせき! まるから でろ'); A.meteor(b, 6, 2.0, 1.7, 0.4); yield 4.0; },
          ] },
      ],
    },
  };
}
