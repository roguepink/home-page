// うら 6〜9面の ボスの 強さ・動き・わざ(2026-12-30)。形は bosskataura3.js
import { S } from './core.js';
import { Fx, rgb } from './fx.js';
import { Enemies } from './enemy.js';
import { pose, kiseki } from './kamae.js';
import { clamp, damp } from '../util.js';

export function uraDefs3({ A, koe, kagi, aruku, tobira, tubasa, hinoko, okoru, hasiru, oikake, juuji, donut, kago, rane, nami, tame, aite, P, wk, aku, off, side, L }) {
  const ago = (b, dt, k = 0.75) => { b.ag = damp(b.ag || 0, b.act ? k : b.breathT > 0 ? k * 1.2 : 0.1 + 0.09 * Math.sin(b.life * 2.6), 10, dt); return b.ag; };
  const kemuri = (b) => { okoru(b); Fx.puffs(b.x, b.y + b.def.cy, b.z + 3, '#4a3a5a', 8, 14, 4, 0.9); };
  const BLUE = rgb('#8ad8ff'), AKA = rgb('#ff8a5a');
  return {
    // ================================================ うら6面
    tsuraraMajo: {
      name: 'つららの まじょ', src: 'tsuraraMajo', ura: 1, kata: true, mid: true, move: 'float', hp: 17000, scale: 1.4, r: 4.2, cy: 1.2, baseY: 5.4, shotMul: 0.85, slamR: 2.7, halo: [0.35, 0.7, 1], col: '#9ae6ff', lit: L, score: 7000, z: -22, skin: 'ice', splash: '#e8f8ff', sx: 4.4, sy: 1.1,
      desc: 'かめんの したは ぜんぶ くち。ためいきで なんでも こおらせる', kakuseiText: 'かみの つららが さかだった!',
      anim(b, dt) { kagi(b, dt); koe(b, 0); const m = b.model; m.ago.rotation.x = ago(b, dt, 0.7); m.ago.position.y = -b.ag * 0.35; m.body.position.y = 0.2 * Math.sin(b.life * 1.6); m.body.rotation.z = 0.07 * Math.sin(b.life * 1.1); hinoko(b, 4, 4, '#d8f6ff', b.phase > 1 ? 0.5 : 0.25); },
      attacks: [
        function* (b) { A.say(b, 'つららの つめ! ばってんから でろ'); A.slash(b, 0.75, 1.7, 1.1); A.slash(b, -0.75, 1.7, 1.1); pose(b, 'tate', { t: 1.5, T: 1.5 }); yield 2.3; pose(b, 'yoko', A.zan(b, 'h', 1.5, 1.5)); yield 2.3; },
        function* (b) { A.say(b, 'つららの あめ! うごきつづけろ'); P(b, 'kakageru', 0.4, 1, 2.4); yield* A.ame(b, 18, 1.75); yield 1.8; },
        function* (b) { A.say(b, 'いてつく ためいき! はんたいへ なぞって'); P(b, 'hoeru', 0.5, 1, 1.8); A.gust(b, side(), 2.7, 4.2); yield 1.0; A.retsu(b, S.py, 2.1); yield 2.6; },
        function* (b) { A.warp(b, off(4)); yield 0.9; A.say(b, 'こおりの おり! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b); },
      ],
      kakusei: { at: 0.48, attacks: [
        function* (b) { A.say(b, 'つららが はしる! うえへ'); P(b, 'tate', 0.8); yield* hasiru(b, true, 6, 0.24); P(b, 'hoeru', 0.4); A.wa(b, 3, 11, 2.0); yield 2.2; },
        function* (b) { A.say(b, 'のろいの けっしょう! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.6); yield* A.hana(b, 4, 2.1); yield 1.8; },
        function* (b) { A.say(b, 'こおりの なみだ! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 440); yield 5.8; },
      ] },
    },
    honeRyu: {
      name: 'こおりの ほねりゅう', src: 'honeRyu', ura: 1, kata: true, move: 'float', tight: 0.2, oi: [5.4, 2], hp: 47000, scale: 1.5, r: 5.8, cy: 4.6, baseY: -0.3, coreR: 2.2, shotMul: 0.35, slamR: 3.2, halo: [0.3, 0.7, 1], col: '#7ae0ff', lit: L, score: 20000, z: -24, sx: 3.2, sy: 0.6, sway: 3, skin: 'ice', splash: '#e8f8ff',
      desc: 'こおりの そこで 1000ねん ねむっていた りゅう。あばらの あおい ひは きえない', intro: 'こおりの そこから ほねが おきあがる…!', tip: 'おおわざの あと、あばらの <b>あおい ひ</b>が もえる!', kakuseiText: 'あおい ほのおが ふきだした!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'ぜったい れいど! ひかる れつへ'); let d = S.px > 0 ? -1 : 1; for (let i = 0; i < 2; i++) { A.breath(b, d, 1.6, 0.42, 'ice'); d = -d; yield 3.0; } pose(b, 'kakageru', A.ichi(b, 0, 1.6)); yield 1.4; pose(b, 'kakageru', A.ichi(b, 1, 1.5)); yield 2.0; aite(b, 4.5); yield 2.2; },
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); tubasa(b, dt, b.phase > 1 ? 4.4 : 3, 0.3); const m = b.model, t = b.life, br = b.breathT > 0 ? 1 : 0; b.hk = damp(b.hk || 0, br, 5, dt); m.head.position.set(0, 5.0 - b.hk * 0.7, b.hk * 0.9); m.head.rotation.x += 0.12 + b.hk * 0.35; m.head.rotation.y = clamp((S.px - b.x) * 0.05, -0.35, 0.35); m.ago.rotation.x = ago(b, dt, 0.65);
        const o = aku(b) ? 1 : 0; b.dk = damp(b.dk || 0, o, 7, dt); m.hi.scale.setScalar(0.62 + b.dk * 0.65 + 0.08 * Math.sin(t * 9)); m.tail.rotation.set(0.08 * Math.sin(t * 1.7), 0.25 * Math.sin(t * 1.3), 0); m.body.position.y = 0.2 * Math.sin(t * 1.6); hinoko(b, 4, 6, '#a0f0ff', b.phase > 1 ? 0.6 : 0.3);
      },
      attacks: [
        function* (b) { A.say(b, 'こおりの いき! ひかる れつへ'); A.breath(b, S.px > 0 ? -1 : 1, 1.7, 0.48, 'ice'); yield 3.8; aite(b, 4.0); yield 1.6; },
        function* (b) { A.say(b, 'ほねの つめ! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.6), 1); yield 1.8; A.slash(b, off(0.7), 1.5, 1.2); pose(b, 'tate', { t: 1.4, T: 1.4 }, -1); yield 2.3; aite(b, 3.8); yield 1.5; },
        function* (b) { A.say(b, 'しっぽの なぎはらい! うえへ'); A.sweep(b, true, 1.4, 1.0); yield 1.9; P(b, 'hoeru', 0.4); A.wa(b, 3, 11, 1.9); yield 2.6; aite(b, 3.6); yield 1.3; },
        function* (b) { A.say(b, 'つららの じゅうたん! まるの そとへ'); for (let i = 0; i < 3; i++) { pose(b, 'kakageru', A.ichi(b, i, 1.7), 1, 0.3); yield 1.4; } yield 1.2; aite(b, 3.6); yield 1.3; },
        function* (b) { A.say(b, 'こおりの まど! すきまへ'); for (let i = 0; i < 2; i++) { A.curtain(b, S.px + off(3.2), S.py + off(1.5), 2.3, 2.1); yield 1.7; } yield 1.0; aite(b, 3.4); yield 1.2; },
        tame(5.4, 0.09, 'だいふぶき! かぜに さからえ', function* (b) { A.gust(b, side(), 3.2, 4.6); A.meteor(b, 4, 1.8, 1.8, 0.5); yield 4.4; }),
      ],
      kakusei: { at: 0.52, grow: 1.06, on: kemuri, attacks: [
        function* (b) { A.say(b, 'おうふく こおりの いき!'); const d = S.px > 0 ? -1 : 1; A.breath(b, d, 1.6, 0.45, 'ice'); yield 3.2; A.breath(b, -d, 1.6, 0.45, 'ice'); yield 3.6; aite(b, 4.0); yield 1.5; },
        function* (b) { A.say(b, 'まわりこんで くる!'); A.pass(b); yield 4.4; P(b, 'tate', 0.8); yield* hasiru(b, true, 6, 0.22); aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'つららの うずまき!'); P(b, 'hoeru', 0.4, 1, 3.2); yield* A.uzu(b, 30, 1.85); yield 1.8; aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'ほねの じゅうじ! ななめへ'); juuji(b, 1.7); yield 1.9; juuji(b, 1.5); yield 2.4; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'あおい ひのたま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 740); yield 5.8; },
      ] },
    },
    // ================================================ うら7面
    arashiMedama: {
      name: 'あらしの めだまぐも', src: 'arashiMedama', ura: 1, kata: true, mid: true, move: 'float', hp: 17500, scale: 1.35, r: 4.8, cy: 0.4, baseY: 6.4, coreR: 1.9, shotMul: 0.75, slamR: 2.8, halo: [0.7, 0.55, 1], col: '#ffe85a', lit: L, score: 7500, z: -23, skin: 'bolt', splash: '#c8b0ff', sx: 3.4, sy: 1.1,
      desc: 'くもの なかの めは ぜんぶ きみを みている。まばたきは じゅんばん', kakuseiText: 'ぜんぶの めが ひらいた!', weak: wk, open: (b) => (b.mk || 0) > 0.4,
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const m = b.model, t = b.life, fury = b.phase > 1; b.mk = damp(b.mk || 0, fury || b.act || b.stun > 0 || (t % 5) < 4 ? 1 : 0, 10, dt); m.lid.rotation.x = 1.15 - b.mk * 1.75;
        m.head.rotation.set(clamp((b.y - S.py) * 0.07, -0.4, 0.4), clamp((S.px - b.x) * 0.09, -0.5, 0.5), 0); m.me1.forEach((g, i) => { const c = !fury && ((t * 0.9 + i * 1.6) % 3.2) < 0.18; g.scale.y = damp(g.scale.y, c ? 0.12 : 1, 28, dt); });
        const s = 1 + 0.03 * Math.sin(t * 2.2); m.body.scale.set(s, 2 - s, 1); for (const h of [m.al, m.ar]) h.scale.x = Math.random() < 0.12 ? -1 : 1; if (Math.random() < 0.3) Fx.spark(b.x + off(5), b.y - 3, b.z + 1, '#fff6b0', 1.6, 0.4, 0, -8, 4);
      },
      attacks: [
        function* (b) { A.say(b, 'いなずまの つめ! ドン ドン ドン'); for (let i = 0; i < 4; i++) { P(b, 'tate', 0.3, i % 2 ? -1 : 1, 0.25); A.bolts(b, 1, 1.45, 0.5); yield 0.8; } yield 1.9; },
        function* (b) { A.say(b, 'にらみの ひかり! ついてくるぞ'); P(b, 'hoeru', 0.4, 1, 2); yield* oikake(b, 6, 0.42, 1.8); yield 0.8; },
        function* (b) { A.say(b, 'あらしの かべ! すきまへ'); P(b, 'kakageru', 0.4, 1, 1.6); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.4, 2.1); yield 1.7; A.wa(b, 2.9, 11, 2.0); yield 2.4; },
        function* (b) { A.say(b, 'めだまの なかま!'); pose(b, 'kakageru', { t: 0.6, T: 0.6 }); A.shield(b, 'basaky', 6, { hp: 38 }); yield 1.3; A.bolts(b, 2, 1.6, 0.6); yield 2.6; },
      ],
      kakusei: { at: 0.48, attacks: [
        function* (b) { A.say(b, 'らいうんの らんぶ! うごきつづけろ'); P(b, 'kakageru', 0.5, 1, 2); A.bolts(b, 6, 1.5, 0.42); yield 4.6; },
        function* (b) { A.say(b, 'まわる いなずま! いっしょに まわれ'); pose(b, 'hoeru', A.spin(b, 1.5, 3.8, 0.74), 1, 0.4); yield 5.8; },
        function* (b) { A.say(b, 'かみなりの め! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 450); yield 5.8; },
      ] },
    },
    daTenshi: {
      name: 'おちた てんし', src: 'daTenshi', ura: 1, kata: true, move: 'float', tight: 0.3, oi: [3.6, 2], hp: 48000, scale: 1.55, r: 5.0, cy: 1.8, baseY: 5.0, coreR: 2.1, shotMul: 0.35, slamR: 3.1, halo: [0.75, 0.4, 1], col: '#d88aff', lit: [1.35, 1.3, 1.4], score: 21000, z: -23, sx: 4.0, sy: 1.0, sway: 3, skin: 'dark', splash: '#f0d8ff',
      desc: 'そらから おちて かおを なくした てんし。むねを はねで かくしている', intro: 'くろい はねが ふってくる…!', tip: 'むねを かくす <b>はねが ひらいた とき</b>を ねらおう!', kakuseiText: 'かめんの したが わらった!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'さばきの わ! まるの そとへ'); P(b, 'kakageru', 1, 1, 2); yield* donut(b, 1.6); A.say(b, 'さばきの はしら!'); P(b, 'kakageru', 0.4, 1, 2.4); A.bolts(b, 6, 1.5, 0.42); yield 4.4; aite(b, 4.5); yield 2.2; },
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const sp = b.phase > 1 ? 4.2 : 2.8; tubasa(b, dt, sp, 0.22); const m = b.model, t = b.life, f = Math.sin(t * sp - 0.7) * 0.2 + b.pk * 0.35 - b.pu * 0.3; m.wl2.rotation.set(0, 0.15, -f + 0.3); m.wr2.rotation.set(0, -0.15, f - 0.3);
        b.dk = damp(b.dk || 0, aku(b) ? 1 : 0, aku(b) ? 9 : 4, dt); const c = 1 - b.dk; m.wl3.rotation.set(0, 2.5 * c + 0.2 * b.dk, 0.6 * c - 0.3 * b.dk); m.wr3.rotation.set(0, -2.5 * c - 0.2 * b.dk, -0.6 * c + 0.3 * b.dk);
        m.wa.rotation.z += dt * (b.act ? 2.6 : 0.5); m.hi.scale.setScalar(1 + 0.12 * Math.sin(t * 7) + b.dk * 0.4); m.head.rotation.z += 0.14 * Math.sin(t * 0.9) + (b.phase > 1 ? 0.1 * Math.sin(t * 17) * (Math.sin(t * 1.3) > 0.8 ? 1 : 0) : 0); m.body.position.y = 0.3 * Math.sin(t * 1.5); hinoko(b, 6, 4, '#6a4a8e', b.phase > 1 ? 0.6 : 0.35);
      },
      attacks: [
        function* (b) { A.say(b, 'くろい はねの なみ! すきまへ'); P(b, 'hoeru', 0.3, 1, 3); yield* nami(b, 6, 0.5, 2.0); aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'つばさの かまいたち! せんから はなれろ'); for (const a of [0.7, -0.7, 0.1]) { A.slash(b, a, 1.5, 1.1); pose(b, 'yoko', { t: 1.2, T: 1.2 }, a > 0 ? 1 : -1, 0.2); yield 1.0; } yield 1.5; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'きゅうこうか! よこへ'); A.dive(b, 1.65); yield 3.2; aite(b, 4.4); yield 2.0; },
        function* (b) { A.say(b, 'とげの わ! まんなかを くぐれ'); for (let i = 0; i < 2; i++) { P(b, 'kakageru', 0.5, 1, 1); A.hole(b, S.px + off(3.0), S.py + off(1.5), 2.5, 2.2); yield 1.8; } yield 1.2; aite(b, 3.6); yield 1.3; },
        function* (b) { A.warp(b, S.px > 0 ? -4.5 : 4.5); yield 1.0; A.say(b, 'はねの かご! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b, 3, 12); aite(b, 3.4); yield 1.2; },
        tame(5.2, 0.09, 'さばきの れつ! あいた ところへ', function* (b) { yield* rane(b, 3, 2.0, 1.45, 'dark'); }),
      ],
      kakusei: { at: 0.52, grow: 1.06, on: kemuri, attacks: [
        function* (b) { A.say(b, 'ぶんしん! むねの ひかるのが ほんもの'); A.clones(b, 6); yield 1.4; P(b, 'hoeru'); A.wa(b, 3, 11, 1.9); yield 2.0; aite(b, 4.4); A.fan(b, 3, 5); yield 2.0; },
        function* (b) { A.say(b, 'おちる ほし! まるから でろ'); P(b, 'kakageru', 0.6, 1, 2.6); A.meteor(b, 7, 1.8, 1.6, 0.36); yield 4.3; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'うしろから くる!'); A.pass(b); yield 4.4; juuji(b, 1.6); yield 2.4; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'くろい はねの うずまき!'); P(b, 'kakageru', 0.4, 1, 3); yield* A.uzu(b, 32, 1.85); yield 1.7; aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'おちた ひかり! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 760); yield 5.8; },
      ] },
    },
    // ================================================ うら8面
    jorouGumo: {
      name: 'おおぐもの じょおう', src: 'jorouGumo', ura: 1, kata: true, mid: true, move: 'walk', hp: 18000, scale: 1.35, r: 5.0, cy: 4.4, baseY: 1.4, shotMul: 0.85, slamR: 2.8, halo: [0.8, 0.4, 0.85], col: '#ff7a9a', lit: [1.4, 1.35, 1.45], score: 8000, z: -23, skin: 'dark', splash: '#e0c0ff', sx: 3.4, sway: 2.5,
      desc: 'もりの めは ぜんぶ この じょおうの めしつかい', kakuseiText: 'おなかの めが ひらいた!',
      anim(b, dt) { kagi(b, dt); koe(b, 0); const m = b.model, t = b.life, sp = b.phase > 1 ? 7.5 : 4.8; m.ashi.forEach((g, i) => { const s = i % 2 ? 1 : -1, q = t * sp + (i >> 1) * 1.57 + (i % 2) * 3.14; g.rotation.set(0.1 * Math.sin(q), 0.16 * Math.cos(q), s * (0.08 * Math.max(0, Math.sin(q)) + ((i >> 1) === 0 ? b.pk * 0.55 - b.pu * 0.3 : 0))); }); m.body.position.y = 0.12 * Math.sin(t * sp * 0.5); m.head.rotation.z += 0.12 * Math.sin(t * 1.4); hinoko(b, 4, 4, '#ff7aa0', b.phase > 1 ? 0.4 : 0.15); },
      attacks: [
        function* (b) { A.say(b, 'いとの あみ! すきまへ'); P(b, 'hoeru', 0.4, 1, 2); A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.4, 2.1); yield 1.7; A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.4, 2.0); yield 2.5; },
        function* (b) { A.say(b, 'まえあしの くしざし! まるから でろ'); for (let i = 0; i < 4; i++) { pose(b, 'tate', A.meteorAt(b, 2.1, 1.3, 0.5), i % 2 ? -1 : 1, 0.2); yield 0.75; } yield 1.6; },
        function* (b) { A.say(b, 'こぐもの むれ!'); pose(b, 'kakageru', { t: 0.6, T: 0.6 }); A.shield(b, 'itogumo', 5, { hp: 40 }); yield 1.4; A.retsu(b, S.py, 2.0); yield 2.4; },
        function* (b) { A.say(b, 'どくの きり! うえへ にげろ'); P(b, 'hoeru', 0.6); A.mist(b, 4.3, 4.6); yield 1.8; A.snipe(b, 1.3, 1.7); yield 3.6; },
      ],
      kakusei: { at: 0.48, attacks: [
        function* (b) { A.say(b, 'とびかかり 2かい!'); for (let i = 0; i < 2; i++) { A.slam(b, 2.9, 1.5); yield 1.6; A.wa(b, 3.4, 10, 1.7); yield 1.2; } yield 0.8; },
        function* (b) { A.say(b, 'くもの す! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.8); yield* A.hana(b, 4, 2.1); yield 1.7; },
        function* (b) { A.say(b, 'どくの まゆ! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 460); yield 5.8; },
      ] },
    },
    mitsukubi: {
      name: 'みつくびの まりゅう', src: 'mitsukubi', ura: 1, kata: true, move: 'float', tight: 0.2, oi: [5.8, 2], hp: 51000, scale: 1.5, r: 6.0, cy: 5.0, baseY: -0.2, coreR: 2.1, shotMul: 0.35, slamR: 3.2, halo: [0.7, 0.4, 1], col: '#ff7a9a', lit: [1.5, 1.45, 1.55], score: 23000, z: -24, sx: 2.8, sy: 0.4, sway: 3, skin: 'shade', splash: '#d8c0ff',
      desc: 'わにと とりと つの。みっつの くびは いつも けんか している', intro: 'みっつの くびが こちらを むいた…!', tip: 'まんなかの くびが <b>くちを あけた とき</b>が チャンス!', kakuseiText: 'まんなかの くびが もえあがった!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'みっつの いきが かさなる! ひかる れつへ'); let d = S.px > 0 ? -1 : 1; for (const k of ['fire', 'ice', 'dark']) { b.kn = k === 'fire' ? 1 : k === 'ice' ? 2 : 0; A.breath(b, d, 1.55, 0.4, k); d = -d; yield 2.9; } b.kn = null; aite(b, 4.6); yield 2.2; },
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const m = b.model, t = b.life, o = aku(b), sp = b.phase > 1 ? 1.5 : 1; b.kk = b.kk || [0, 0, 0];
        m.kubi.forEach((q, i) => { const ph = t * sp * (1.1 + i * 0.23) + i * 2.1, on = b.kn == null ? (i === 0 ? o : b.act || b.breathT > 0) : b.kn === i, s = i === 1 ? -1 : 1; b.kk[i] = damp(b.kk[i], on ? 1 : 0, 9, dt); const k = b.kk[i], w = b.stun > 0 ? 0.5 : 0; q.g.rotation.set(0.1 * Math.sin(ph) + 0.22 * k + w, 0.14 * Math.sin(ph * 0.7), 0.1 * Math.sin(ph * 0.9 + 1) + (i ? s * 0.08 * k : 0)); q.h.rotation.set(0.12 * Math.sin(ph + 1) - 0.1 * k, clamp((S.px - b.x) * 0.06, -0.4, 0.4) + (i ? -s * 0.2 : 0), 0.12 * Math.sin(ph * 1.2)); q.a.rotation.x = 0.1 + 0.08 * Math.sin(ph * 2) + 0.62 * k; });
        m.body.position.y = 0.16 * Math.sin(t * 1.5); hinoko(b, 5, 5, '#ff8aa0', b.phase > 1 ? 0.55 : 0.25);
      },
      attacks: [
        function* (b) { b.kn = 1; A.say(b, 'わにの ひのいき! ひかる れつへ'); A.breath(b, 1, 1.6, 0.46, 'fire'); yield 3.4; b.kn = null; aite(b, 4.0); yield 1.7; },
        function* (b) { b.kn = 2; A.say(b, 'とりの くちばし! まるから でろ'); for (let i = 0; i < 5; i++) { A.meteorAt(b, 2.1, 1.25, 0.45); yield 0.62; } yield 1.3; b.kn = null; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'かみつき 3れんぞく! くる ほうを みて'); for (const i of [1, 2, 1]) { b.kn = i; A.half(b, i === 1 ? -1 : 1, 1.7, 'dark'); yield 1.55; } b.kn = null; yield 1.0; aite(b, 4.0); yield 1.6; },
        function* (b) { A.say(b, 'どくの きり! うえへ'); P(b, 'hoeru', 0.6); A.mist(b, 4.2, 4.8); yield 2.2; A.bolts(b, 3, 1.7, 0.65); yield 3.2; aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'しっぽの なぎはらい! うえへ'); A.sweep(b, true, 1.4, 1.0); yield 2.1; A.say(b, 'くびも くる! したへ'); A.sweep(b, false, 1.3, 1.0); yield 2.6; aite(b, 3.8); yield 1.4; },
        tame(5.4, 0.09, 'やみの うず! まんなかを くぐれ', function* (b) { for (let i = 0; i < 3; i++) { A.hole(b, S.px + off(3.0), S.py + off(1.5), 2.4, 2.1); yield 1.6; } yield 1.3; }),
      ],
      kakusei: { at: 0.52, grow: 1.06, on: kemuri, attacks: [
        function* (b) { A.say(b, 'ひと こおり! みぎ ひだりから くるぞ'); b.kn = 1; A.breath(b, 1, 1.6, 0.42, 'fire'); yield 3.0; b.kn = 2; A.breath(b, -1, 1.5, 0.42, 'ice'); yield 3.3; b.kn = null; aite(b, 4.0); yield 1.5; },
        function* (b) { A.say(b, 'みっつの つめあと! せんから でろ'); for (const a of [0.75, 0, -0.75]) { A.slash(b, a, 1.5, 1.05); pose(b, 'tate', { t: 1.1, T: 1.1 }, a > 0 ? 1 : -1, 0.2); yield 0.9; } yield 1.7; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'くびの かいてん! いっしょに まわれ'); P(b, 'hoeru', 0.6, 1, 4); A.spin(b, 1.6, 4.0, 0.68); yield 5.9; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'まわりが はれつ! まんなかへ'); P(b, 'kakageru', 1.5); yield* donut(b, 1.6); P(b, 'hoeru', 0.4); A.wa(b, 3.1, 12, 1.9); yield 2.2; aite(b, 3.6); yield 1.3; },
        function* (b) { A.say(b, 'みっつの ひのたま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 800); yield 5.9; },
      ] },
    },
    // ================================================ うら9面
    yoroiMouja: {
      name: 'よろいの もうじゃ', src: 'yoroiMouja', ura: 1, kata: true, mid: true, move: 'float', hp: 18500, scale: 1.4, r: 4.8, cy: 3.6, baseY: 1.2, coreR: 2.0, shotMul: 0.7, slamR: 2.8, halo: [0.4, 0.65, 1], col: '#8ad0ff', lit: L, score: 8500, z: -22, skin: 'ghost', splash: '#d0f0ff', sx: 3.6, sy: 0.7, sway: 3,
      desc: 'なかみは ずっと まえに いなくなった。いまは あおい ひだけが すんでいる', kakuseiText: 'よろいから ひが あふれた!', weak: wk,
      anim(b, dt) { kagi(b, dt); const m = b.model, t = b.life; m.sword.rotation.x = b.kv.R[4]; kiseki(b, m.sword, 5.4, BLUE); const k = b.phase > 1 ? 1.22 : 1; m.kao.scale.set(k * (1 + 0.07 * Math.sin(t * 9)), k * (1 + 0.09 * Math.sin(t * 7 + 1)), 1); m.kao.position.x = 0.12 * Math.sin(t * 2.7); m.body.position.y = 0.25 * Math.sin(t * 1.8); m.head.position.y = 4.75 + 0.14 * Math.sin(t * 3.1); hinoko(b, 3, 4, '#9ae0ff', b.phase > 1 ? 0.6 : 0.3); },
      attacks: [
        function* (b) { A.say(b, 'おおおのの なぎはらい! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.7, 1.7)); yield 1.9; A.say(b, 'たてわり! よこへ'); pose(b, 'tate', A.zan(b, 'v', 1.7, 1.5)); yield 2.4; },
        function* (b) { A.say(b, 'おおおのを なげた! もどってくるぞ'); A.boom(b, 1.7); yield 4.7; },
        function* (b) { A.say(b, 'もうじゃの こえ! うごくな'); P(b, 'hoeru', 0.4); A.wa(b, 2.8, 12, 2.0); yield 1.4; P(b, 'hoeru', 0.4); A.wa(b, 3.2, 12, 2.0); yield 2.4; },
        function* (b) { A.say(b, 'ひとだまの なみ! すきまへ'); P(b, 'kakageru', 0.4, 1, 2.6); yield* nami(b, 5, 0.55, 2.1); yield 1.0; },
      ],
      kakusei: { at: 0.48, attacks: [
        function* (b) { A.say(b, 'ひびわれが はしる! うえへ'); P(b, 'tate', 0.9); yield* hasiru(b, true, 7, 0.2); A.say(b, 'うえも はしる! したへ'); P(b, 'yoko', 0.7); yield* hasiru(b, false, 7, 0.2); yield 0.4; },
        function* (b) { A.warp(b, off(4)); yield 0.9; A.say(b, 'おのの かいてん! いっしょに まわれ'); pose(b, 'yoko', A.spin(b, 1.5, 3.8, 0.72), 1, 0.4); yield 5.6; },
        function* (b) { A.say(b, 'あおい ひとだま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 470); yield 5.8; },
      ] },
    },
    dokuroKishi: {
      name: 'どくろの きし', src: 'dokuroKishi', ura: 1, kata: true, move: 'walk', tight: 0.3, oi: [4.6, 3], hp: 54000, scale: 1.55, r: 5.8, cy: 5.0, baseY: 0.1, coreR: 2.1, shotMul: 0.35, slamR: 3.1, halo: [1, 0.5, 0.4], col: '#ff8a5a', lit: [1.4, 1.35, 1.4], score: 25000, z: -24, sx: 3.0, sway: 3, skin: 'fire', splash: '#ffd0b0',
      desc: 'しろを まもって まけた きし。うまも いっしょに よみがえった', intro: 'ひづめの おとが ちかづいてくる…!', tip: 'けんを ふった あと <b>むねの とびら</b>が ひらく!', kakuseiText: 'じごくの ひを まとった!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'おうぎ! じごくの 7れんげき'); for (let i = 0; i < 7; i++) { const h = i % 3 === 0 ? A.zan(b, 'v', 1.4, 1.4) : i % 3 === 2 ? A.zan(b, 'h', 1.4, 1.4) : null; if (h) pose(b, i % 3 ? 'yoko' : 'tate', h, i & 1 ? 1 : -1, 0.2); else { A.slash(b, i & 2 ? 0.75 : -0.75, 1.4, 1.1); pose(b, 'tate', { t: 1.4, T: 1.4 }, 1, 0.2); } yield 1.0; } yield 1.5; aite(b, 4.8); yield 2.2; },
      anim(b, dt) {
        kagi(b, dt); const m = b.model, t = b.life, sp = b.phase > 1 ? 8.5 : 6; m.sword.rotation.x = b.kv.R[4]; kiseki(b, m.sword, 6.6, AKA); tobira(b, dt, 1.9); m.nori.rotation.y = m.body.rotation.y * 0.8; m.nori.rotation.x = m.body.rotation.x * 0.6; m.body.rotation.y *= 0.25; m.body.rotation.x *= 0.3;
        aruku(b, sp, 0.42); const g = Math.sin(t * sp); m.uma.position.y = 0.14 * Math.abs(g); m.nori.position.y = 3.7 + 0.2 * Math.abs(Math.sin(t * sp - 0.5)); m.ub.rotation.set(0.1 * g + (b.act ? -0.25 : 0), clamp((S.px - b.x) * 0.04, -0.25, 0.25), 0); m.ago.rotation.x = 0.1 + (b.act ? 0.45 : 0.08 * Math.sin(t * 3)); m.cape.rotation.set(0.12 + 0.12 * Math.sin(t * 2.6), 0, 0.07 * Math.sin(t * 1.7)); hinoko(b, 4, 4, '#ff9a5a', b.phase > 1 ? 0.6 : 0.3);
      },
      attacks: [
        function* (b) { A.say(b, 'たいけんの なぎはらい! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.7, 1.6)); yield 1.6; pose(b, 'tate', A.zan(b, 'v', 1.6, 1.5)); yield 2.1; aite(b, 4.2); yield 1.7; },
        function* (b) { A.say(b, 'うまの とっしん! よこへ'); A.dive(b, 1.65); yield 3.3; aite(b, 4.2); yield 1.8; },
        function* (b) { A.say(b, 'ひづめの じひびき! うえへ'); P(b, 'tate', 0.8); yield* hasiru(b, true, 7, 0.22); P(b, 'hoeru', 0.4); A.wa(b, 3, 11, 1.9); yield 2.2; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'けんを なげた! もどってくるぞ'); A.boom(b, 1.65); yield 4.4; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'しかばねの へいたい!'); pose(b, 'kakageru', { t: 0.6, T: 0.6 }); A.summon(b, 'tatehei', 4, { g: Enemies.group() }); yield 1.6; A.retsu(b, S.py, 2.0); yield 2.4; aite(b, 3.4); yield 1.1; },
        tame(5.2, 0.09, 'じごくの ばってん! せんから でろ', function* (b) { A.slash(b, 0.8, 1.8, 1.15, { follow: 0.8 }); A.slash(b, -0.8, 1.8, 1.15, { follow: 0.8 }); yield 2.2; juuji(b, 1.6); yield 2.5; }),
      ],
      kakusei: { at: 0.52, grow: 1.06, on: kemuri, attacks: [
        function* (b) { A.say(b, 'うしろから かけてくる!'); A.pass(b); yield 4.4; A.dive(b, 1.55); yield 3.1; aite(b, 4.2); yield 1.8; },
        function* (b) { A.say(b, 'じゅうじぎり 3れんぞく! ななめへ'); for (const T of [1.7, 1.6, 1.5]) { juuji(b, T); yield T + 0.1; } yield 0.9; aite(b, 4.2); yield 1.5; },
        function* (b) { A.say(b, 'ほのおの けん! あいた ところへ'); P(b, 'kakageru', 0.5, 1, 3); yield* rane(b, 3, 2.0, 1.45, 'fire'); aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'もえる ひづめ! とまるな'); P(b, 'tate', 0.5); yield* oikake(b, 8, 0.38, 1.9); A.slash(b, off(0.7), 1.5, 1.2); pose(b, 'tate', { t: 1.4, T: 1.4 }); yield 2.3; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'じごくの たいよう! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 840); yield 5.8; },
      ] },
    },
  };
}
