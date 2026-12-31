// うらステージの ボスの 強さ・動き・わざ(2026-12-30)。形は bosskataura.js。bossdefs.js の 道具 T を うけとって BOSS_DEFS に 足す分を 返す
import { S } from './core.js';
import { Fx } from './fx.js';
import { Enemies } from './enemy.js';
import { Engine } from '../engine.js';
import { pose } from './kamae.js';
import { clamp, damp } from '../util.js';

export function uraDefs({ A, jidou, koe, ude, kagi, tubasa, hinoko, okoru, hasiru, oikake, juuji, donut, kago, rane, nami, tame, aite, P, wk, aku, off, L }) {
  return {
    noroiMedama: {
      name: 'のろいの おおめだま', src: 'noroiMedama', ura: 1, kata: true, mid: true, move: 'float', hp: 15500, scale: 1.62, r: 4.3, cy: 0.4, baseY: 6.0, coreR: 2.0, shotMul: 0.7, slamR: 2.7, halo: [0.85, 0.4, 0.75], col: '#ff7a8a', lit: L, score: 6000, z: -22, skin: 'ghost', sx: 3.6, sy: 1.3,
      desc: 'くちの なかに めが ある。まばたきの あいだは たまを はじく', kakuseiText: 'まぶたが ひらきっぱなしに なった!', weak: wk, open: (b) => (b.mk || 0) > 0.45,
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const m = b.model, t = b.life, fury = b.phase > 1, tj = !fury && !b.act && !(b.stun > 0) && (t % 5.2) > 4.1 ? 0 : 1;      // ときどき 口(まぶた)を とじる
        b.mk = damp(b.mk || 0, b.act && b.act.e === 0 ? 1.25 : tj, 9, dt); m.lu.rotation.x = 0.62 - b.mk * 0.95; m.ld.rotation.x = -0.62 + b.mk * 0.95;
        m.hitomi.rotation.set(clamp((b.y - S.py) * 0.07, -0.4, 0.4), clamp((S.px - b.x) * 0.09, -0.5, 0.5), 0); const k = 1 + 0.06 * Math.sin(t * 9) * (fury ? 1.6 : 0.6); m.hitomi.scale.set(k, k, 1);
        m.kuki.forEach((g, i) => g.rotation.set(0.18 * Math.sin(t * 2.3 + i * 1.7), 0, 0.22 * Math.sin(t * 1.9 + i * 2.1))); m.tail.rotation.set(0.16 * Math.sin(t * 2), 0, 0.12 * Math.sin(t * 1.4)); hinoko(b, 5, 3, '#d070ff', 0.2);
      },
      attacks: [
        function* (b) { A.say(b, 'じっと みつめる! うごくな'); P(b, 'hoeru', 0.4); A.wa(b, 2.7, 12, 2.0); yield 1.4; P(b, 'hoeru', 0.4); A.wa(b, 3.1, 13, 2.0); yield 2.5; },
        function* (b) { A.say(b, 'のろいの ひかり! ついてくるぞ'); yield* oikake(b, 6, 0.42, 1.8); yield 0.8; },
        function* (b) { A.say(b, 'つめの じゅうじ! ななめへ'); juuji(b, 1.7, 1.15); yield 2.6; juuji(b, 1.5, 1.15); yield 2.5; },
        function* (b) { A.say(b, 'めだまの なかま!'); pose(b, 'kakageru', { t: 0.6, T: 0.6 }); A.shield(b, 'basaky', 6, { hp: 36 }); yield 1.3; A.retsu(b, S.py, 2.0); yield 2.3; },
      ],
      kakusei: { at: 0.5, attacks: [
        function* (b) { A.say(b, 'まわる しせん! いっしょに まわれ'); P(b, 'hoeru', 0.6, 1, 4); A.spin(b, 1.5, 4.0, 0.72); yield 6.0; },
        function* (b) { A.warp(b, off(4)); yield 0.9; A.say(b, 'めだまの うずまき!'); P(b, 'kakageru', 0.4, 1, 2.6); yield* A.uzu(b, 26, 1.9); yield 2.0; },
        function* (b) { A.say(b, 'なみだの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 420); yield 5.8; },
      ] },
    },
    yagiAkuma: {
      name: 'どくろの だいあくま', src: 'yagiAkuma', ura: 1, kata: true, move: 'float', tight: 0.2, oi: [6.2, 2], hp: 43000, scale: 1.62, r: 5.6, cy: 5.0, baseY: -0.4, coreR: 2.2, shotMul: 0.35, slamR: 3.2, halo: [1.0, 0.45, 0.3], col: '#ff8a4a', lit: L, score: 16000, z: -24, sx: 3.2, sy: 0.5, sway: 3, skin: 'fire', splash: '#c890ff',
      desc: 'プルンだいおうを のみこんだ あくま。むねの おくの ひが いのち', intro: 'プルンだいおうを のみこんだ…!', tip: 'あばらが <b>ひらいた とき</b>、むねの ひを うて!', kakuseiText: 'じごくの ひが もえあがった!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'じごくの もん! まるの そとへ'); P(b, 'kakageru', 1, 1, 2); yield* donut(b, 1.6); for (let i = 0; i < 4; i++) { pose(b, 'hoeru', A.ichi(b, i, 1.6), 1, 0.3); yield 1.25; } aite(b, 4.5); yield 2.4; },
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); tubasa(b, dt, b.phase > 1 ? 4.6 : 3.2, 0.3); const m = b.model, t = b.life; b.dk = damp(b.dk || 0, aku(b) ? 1 : 0, aku(b) ? 9 : 5, dt); m.dl.rotation.y = -b.dk * 1.25; m.dr.rotation.y = b.dk * 1.25;
        const mouth = b.act ? 0.75 : b.breathT > 0 ? 0.9 : 0.12 + 0.1 * Math.sin(t * 2.6); b.ag = damp(b.ag || 0, mouth, 10, dt); m.ago.rotation.x = b.ag; m.hi.scale.setScalar(1 + 0.1 * Math.sin(t * 8) + b.dk * 0.25); m.body.position.y = 0.25 * Math.sin(t * 1.7); hinoko(b, 4, 6, '#ff9a4a', b.phase > 1 ? 0.6 : 0.3);
      },
      attacks: [
        function* (b) { A.say(b, 'かぎづめ なぎ! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.7), 1); yield 2.0; pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.4), -1); yield 1.9; aite(b, 4.2); yield 1.6; },
        function* (b) { A.say(b, 'ひとだまの なみ! すきまへ'); P(b, 'hoeru', 0.3, 1, 3); yield* nami(b, 6, 0.52, 2.0); aite(b, 3.6); yield 1.3; },
        function* (b) { A.say(b, 'じごくの いき! はしから くるぞ'); P(b, 'hoeru', 1.0); A.breath(b, off(1), 1.6, 0.5, 'fire'); yield 3.6; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'かごに とじこめた! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b); aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'もうじゃを よぶ'); pose(b, 'kakageru', { t: 0.6, T: 0.6 }); A.summon(b, 'purun', 6, { g: Enemies.group() }); yield 3.4; aite(b, 3.4); yield 1.0; },
        tame(5.4, 0.09, 'じごくの れつ! あいた ところへ', function* (b) { yield* rane(b, 3, 2.0, 1.4, 'fire'); }),
      ],
      kakusei: { at: 0.52, grow: 1.06, on(b) { okoru(b); Fx.puffs(b.x, b.y + b.def.cy, b.z + 3, '#5a2a4a', 8, 14, 4, 0.9); }, attacks: [
        function* (b) { A.say(b, 'まわりこんで くる!'); A.pass(b); yield 4.4; aite(b, 3.6); yield 1.3; },
        function* (b) { A.say(b, 'じわれが はしる! うえへ'); P(b, 'tate', 0.8); yield* hasiru(b, true, 6, 0.24); A.say(b, 'こんどは うえだ! したへ'); P(b, 'yoko', 0.8); yield* hasiru(b, false, 6, 0.24); aite(b, 3.4); yield 1.2; },
        function* (b) { A.say(b, 'つめの 4れんげき!'); for (const a of [0.7, -0.7, 0.35, -0.35]) { A.slash(b, a, 1.45, 1.1); pose(b, 'tate', { t: 0.7, T: 0.7 }, a > 0 ? 1 : -1, 0.2); yield 0.95; } yield 1.4; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'じごくの ひのたま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 700); yield 5.8; },
        function* (b) { A.say(b, 'のろいの あめ!'); P(b, 'kakageru', 0.4, 1, 2.6); yield* A.ame(b, 20, 1.75); yield 0.8; juuji(b, 1.6); yield 2.4; aite(b, 3.8); yield 1.3; },
      ] },
    },
  };
}
