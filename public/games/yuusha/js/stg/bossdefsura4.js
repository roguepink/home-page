// うら 10面の ボスの 強さ・動き・わざ(2026-12-30)。形は bosskataura4.js
import { S } from './core.js';
import { Fx, rgb } from './fx.js';
import { Enemies } from './enemy.js';
import { Engine } from '../engine.js';
import { pose } from './kamae.js';
import { clamp, damp } from '../util.js';

export function uraDefs4({ A, jidou, koe, ude, kagi, tubasa, hinoko, okoru, hasiru, oikake, juuji, donut, kago, rane, nami, tame, aite, P, wk, aku, off, side, L, haz, hito, makeGuard }) {
  // 剣を ふる(前ぶれと 体を 合わせる)
  const kiru = (b, an, T = 1.45, w = 1.25) => { A.slash(b, an, T, w); pose(b, 'tate', haz[haz.length - 1], an > 0 ? 1 : -1, 0.2); };
  return {
    maouBourei: {
      name: 'まおうの ぼうれい', src: 'maouBourei', ura: 1, kata: true, mid: true, move: 'float', hp: 18500, scale: 1.4, r: 4.6, cy: 1.4, baseY: 5.4, coreR: 2.1, shotMul: 0.7, slamR: 2.8, halo: [1.0, 0.4, 0.8], col: '#ff8ac8', lit: L, score: 9000, z: -23, skin: 'dark', sx: 3.6, sy: 1.0,
      desc: 'たおされても あきらめきれず、どくろだけで もどってきた', kakuseiText: 'うらみの ひが ふきだした!', weak: wk,
      anim(b, dt) { kagi(b, dt); koe(b, 0); const m = b.model; b.ag = damp(b.ag || 0, b.act ? 0.7 : b.breathT > 0 ? 0.9 : 0.1 + 0.1 * Math.sin(b.life * 2.4), 10, dt); m.ago.rotation.x = b.ag; m.body.position.y = 0.3 * Math.sin(b.life * 1.5); hinoko(b, 5, 4, '#ff6ab8', b.phase > 1 ? 0.5 : 0.25); },
      attacks: [
        function* (b) { A.say(b, 'うらみの つめ! ばってんから でろ'); kiru(b, 0.78, 1.6); A.slash(b, -0.78, 1.9, 1.1); yield 3.0; },
        function* (b) { A.say(b, 'まおうの かご! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b, 3, 11); },
        function* (b) { A.warp(b, S.px > 0 ? -4.5 : 4.5); yield 1.0; A.say(b, 'やみの いき! はしから くるぞ'); P(b, 'hoeru', 1); A.breath(b, off(1), 1.6, 0.5, 'dark'); yield 3.6; },
        function* (b) { A.say(b, 'つかえた ものたちよ…!'); pose(b, 'kakageru', { t: 0.6, T: 0.6 }); A.shield(b, 'yurei', 6, { hp: 45 }); yield 1.4; A.retsu(b, S.py, 2.0); yield 2.3; },
      ],
      kakusei: { at: 0.5, on(b) { okoru(b); }, attacks: [
        function* (b) { A.say(b, 'まかいの はな! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.4); yield* A.hana(b, 3, 2.0); yield 1.7; },
        function* (b) { A.say(b, 'じわれと かみなり! うえで うごけ'); yield* hasiru(b, true, 5, 0.26); A.bolts(b, 3, 1.6, 0.5); yield 3.0; },
        function* (b) { A.say(b, 'うらみの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 520); yield 5.8; },
      ] },
    },
    yamiYusha: {
      name: 'やみに おちた ゆうしゃ', src: 'yamiYusha', ura: 1, kata: true, tight: 0.1, oi: [9, 2], move: 'float', gift: true, morph: 1.5, dieT: 2.9, hp: 66000, hpD: [0.75, 1, 0.8], scale: 1.5, r: 5.2, cy: 5.2, baseY: 0.2, coreR: 2.2, shotMul: 0.35, slamR: 3, halo: [1.0, 0.3, 0.35], col: '#ff7a8a', lit: [1.4, 1.4, 1.5], score: 34000, z: -22, sway: 3, skin: 'dark', splash: '#8ad8ff', sx: 3.8, sy: 0.7,
      desc: 'まおうに まけて やみに のまれた、もう ひとりの ゆうしゃ。むねの いしだけは まだ あおい', intro: 'きみも… ここまで きたのか', owari: '…ありがとう。やっと ねむれる', tip: 'けんを ふった あと、むねの <b>あおい いし</b>が ひかる!', kakuseiText: 'こころを やみに くわせた!',
      guard: { form: true, n: 4, hp: 150, r: 4.6, open: 10, s: 1.0, col: '#ff6a7a' }, weak: wk, open: aku,
      *miseba(b) { A.say(b, 'まけた ひの おうぎ! 8れんぞく'); for (let i = 0; i < 8; i++) { if (i % 4 === 3) pose(b, 'yoko', A.zan(b, 'h', 1.4, 1.35), i & 2 ? 1 : -1, 0.2); else if (i % 4 === 1) pose(b, 'tate', A.zan(b, 'v', 1.4, 1.35), 1, 0.2); else kiru(b, i % 4 ? 0.75 : -0.75, 1.35, 1.1); yield 0.95; } yield 1.4; aite(b, 5); yield 1.5; },
      anim(b, dt) {
        const m = b.model, t = b.life; hito(b, dt, m.sword, 6.4, rgb('#ff4a5a')); m.body.position.y = Math.sin(t * 1.9) * 0.12; m.ll.rotation.x = 0.26 + 0.12 * Math.sin(t * 1.9); m.lr.rotation.x = 0.1 + 0.12 * Math.sin(t * 1.9 + 1.2);
        if (b.phase > 1) { b.pk = damp(b.pk || 0, b.act && b.act.e === 0 ? 1 : 0, 6, dt); b.pu = 0; b.ps = b.stun > 0 ? 1 : 0; tubasa(b, dt, 3.4, 0.3); hinoko(b, 4, 6, '#ff4a5a', 0.4); } m.wa.rotation.z += dt * 0.5;
      },
      attacks: [
        function* (b) { A.say(b, 'ゆうしゃの けん! せんから はなれろ'); kiru(b, 0.8, 1.5); yield 1.2; kiru(b, -0.8, 1.4); yield 1.2; pose(b, 'yoko', A.zan(b, 'h', 1.5, 1.4)); yield 2.0; aite(b, 4.0); yield 1.6; },
        function* (b) { A.say(b, 'ひかりを うしなった つき! まるから でろ'); for (let i = 0; i < 5; i++) { pose(b, 'tsuki', A.meteorAt(b, 2.0, 1.2, 0.45), 1, 0.2); yield 0.62; } yield 1.2; aite(b, 3.6); yield 1.3; },
        function* (b) { A.say(b, 'なかまの まぼろし!'); P(b, 'kakageru', 0.6); A.summon(b, 'kagebo', 4, { g: Enemies.group() }); yield 3.4; juuji(b, 1.6); yield 2.4; aite(b, 3.6); yield 1.0; },
        function* (b) { A.say(b, 'けんを なげた! もどってくるぞ'); A.boom(b, 1.6); yield 4.6; aite(b, 3.8); yield 1.3; },
        tame(5.2, 0.075, 'ぜつぼうの わ! まんなかを くぐれ', function* (b) { for (let i = 0; i < 3; i++) { A.hole(b, S.px + off(3.0), S.py + off(1.5), 2.4, 2.1); yield 1.6; } yield 1.4; }),
      ],
      forms: [
        { at: 0.66, grow: 1.06, text: 'むねに くちが ひらいた…!', on(b) { okoru(b); b.model.wl.visible = b.model.wr.visible = true; },
          attacks: [
            function* (b) { A.say(b, 'あくまの つめ 4れんげき!'); for (const a of [0.7, -0.7, 0.3, -0.3]) { kiru(b, a, 1.4, 1.1); yield 0.9; } yield 1.5; aite(b, 3.8); yield 1.4; },
            function* (b) { A.say(b, 'まわりこんで くる!'); A.pass(b); yield 4.4; aite(b, 3.4); yield 1.2; },
            function* (b) { A.say(b, 'さけびの なみ! すきまへ'); P(b, 'hoeru', 0.3, 1, 3); yield* nami(b, 6, 0.5, 2.0); aite(b, 3.4); yield 1.2; },
            function* (b) { A.say(b, 'とっしん 2れんぞく!'); A.dive(b, 1.6); yield 3.1; A.dive(b, 1.5); yield 3.3; aite(b, 3.6); yield 1.2; },
            function* (b) { A.say(b, 'くろい ほのお! あいた ところへ'); yield* rane(b, 3, 2.0, 1.4, 'fire'); aite(b, 3.4); yield 1.1; },
            function* (b) { A.say(b, 'なみだの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 760); yield 5.8; },
          ] },
        { at: 0.34, grow: 1.12, on(b) { okoru(b, 'ikari3'); makeGuard(b); }, text: 'まけた ものたちの けんが あつまる!',
          attacks: [
            function* (b) { A.say(b, 'つるぎの わ! いっしょに まわれ'); pose(b, 'yoko', A.spin(b, 1.5, 4.0, 0.7), 1, 0.4); yield 5.8; aite(b, 3.8); yield 1.3; },
            function* (b) { A.say(b, 'つるぎの あめ! うごきつづけろ'); P(b, 'kakageru', 0.6, 1, 1.8); A.bolts(b, 6, 1.6, 0.42); yield 4.4; aite(b, 3.4); yield 1.0; },
            function* (b) { A.say(b, 'まんなかと そと! よく みて'); P(b, 'kakageru', 1, 1, 1.4); yield* donut(b, 1.6); juuji(b, 1.6); yield 2.4; aite(b, 3.8); yield 1.2; },
            function* (b) { A.say(b, 'ついてくる やみ!'); yield* oikake(b, 7, 0.4, 1.9); A.say(b, 'のろいの うずまき!'); P(b, 'hoeru', 0.4, 1, 3); yield* A.uzu(b, 28, 1.85); yield 1.6; aite(b, 3.6); yield 1.2; },
            function* (b) { A.say(b, 'さいごの ゆうき! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 820); yield 5.8; },
          ] },
      ],
    },
  };
}
