// うら 2〜5面の ボスの 強さ・動き・わざ(2026-12-30)。形は bosskataura2.js
import { S } from './core.js';
import { Fx } from './fx.js';
import { Enemies } from './enemy.js';
import { Engine } from '../engine.js';
import { pose } from './kamae.js';
import { clamp, damp } from '../util.js';

export function uraDefs2({ A, jidou, koe, ude, kagi, tori, tobira, tubasa, hinoko, okoru, hasiru, oikake, juuji, donut, kago, rane, nami, tame, aite, P, wk, aku, off, side, L }) {
  // あごの ひらき: わざの 時・いきの 時に 大きく ひらく
  const agoU = (b, dt, lo, hi, sp = 2.6) => { b.ag = damp(b.ag || 0, b.act || b.breathT > 0 || b.stun > 0 ? hi : lo + lo * 0.6 * Math.sin(b.life * sp), 10, dt); return b.ag; };
  // 口が とじる 時の ある 中ボス: mk = ひらき(0〜1.25)
  const pakuri = (b, dt, T = 5.2, tj = 4.1) => { const to = b.phase < 2 && !b.act && !(b.stun > 0) && (b.life % T) > tj ? 0 : 1; b.mk = damp(b.mk || 0, b.act && b.act.e === 0 ? 1.25 : to, 9, dt); return b.mk; };
  return {
    // ================================================================ うら2面
    hitokuiJu: {
      name: 'ひとくいの だいじゅ', src: 'hitokuiJu', ura: 1, kata: true, mid: true, move: 'float', hp: 16000, scale: 1.12, r: 4.6, cy: 3.4, baseY: 0.2, coreR: 2.1, shotMul: 0.7, slamR: 2.7, halo: [0.5, 0.85, 0.45], col: '#9aff6a', lit: L, score: 6200, z: -22, skin: 'wind', sx: 2.8, sy: 0.3,
      desc: 'もりで いちばん ふるい木。さけた みきの おくが ひかる', kakuseiText: 'ねっこが あばれだした!', weak: wk, open: (b) => (b.mk || 0) > 0.45,
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const m = b.model, t = b.life, k = pakuri(b, dt); m.dl.rotation.y = 0.5 - k * 0.95; m.dr.rotation.y = -0.5 + k * 0.95; m.hi.scale.setScalar(1 + 0.12 * Math.sin(t * 7)); m.head.rotation.z += 0.05 * Math.sin(t * 1.3);
        m.tsuru.forEach((g, i) => g.rotation.set(0.12 * Math.sin(t * 1.9 + i), 0, 0.22 * Math.sin(t * 1.5 + i * 1.9))); hinoko(b, 5, 3, '#a8ff6a', 0.2);
      },
      attacks: [
        function* (b) { A.say(b, 'ねっこが はしる! うえへ'); P(b, 'tate', 0.8); yield* hasiru(b, true, 6, 0.27); yield 1.0; },
        function* (b) { A.say(b, 'えだの つめ! ばってんから でろ'); for (const a of [0.75, -0.75]) { pose(b, 'tate', { t: 1.4, T: 1.4 }, a > 0 ? 1 : -1, 0.3); A.slash(b, a, 1.55, 1.1); yield 1.0; } yield 1.9; },
        function* (b) { A.say(b, 'このはの あらし! はんたいへ なぞって'); A.gust(b, side(), 2.8, 3.4); yield 0.7; A.retsu(b, S.py, 2.1); yield 2.9; },
        function* (b) { A.say(b, 'めだまの みが おちる! まるから でろ'); P(b, 'kakageru', 0.6); A.meteor(b, 4, 1.8, 1.7, 0.45); yield 4.0; },
      ],
      kakusei: { at: 0.5, attacks: [
        function* (b) { A.say(b, 'ねっこの おりだ! わが とおったら でろ'); P(b, 'kakageru', 0.6); yield* kago(b, 3, 11); yield 0.6; },
        function* (b) { A.say(b, 'つるの むち! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.5, 1.6), 1); yield 1.7; pose(b, 'yoko', A.zan(b, 'h', 1.5, 1.4), -1); yield 2.4; },
        function* (b) { A.say(b, 'くちの なかの たね! バリアで かえせ!'); P(b, 'hoeru', 0.9); A.hajiki(b, 5.2, 420); yield 5.8; },
      ] },
    },
    yoruKomori: {
      name: 'よるの だいこうもり', src: 'yoruKomori', ura: 1, kata: true, move: 'fly', tight: 0.2, oi: [6.2, 2], diveW: 2.4, hp: 43000, scale: 1.4, r: 5.2, cy: 0.2, baseY: 6.2, coreR: 2.1, shotMul: 0.35, slamR: 3.0, halo: [0.85, 0.4, 1.0], col: '#d86aff', lit: L, score: 17000, z: -24, sx: 4.4, sy: 1.5, sway: 3, skin: 'dark', splash: '#c890ff',
      desc: 'かおの はんぶんが くち。くびの めで うしろまで みえる', intro: 'つきが かくれた… なにか くる!', tip: 'つばさを <b>ひろげた とき</b>、むねの いしを うて!', kakuseiText: 'くびの めが ぜんぶ ひかった!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'やみの つばさ! ひかりから にげろ'); P(b, 'kakageru', 0.6, 1, 4.5); A.spin(b, 1.6, 4.0, 0.7); yield 6.0; A.say(b, 'きゅうこうか!'); A.dive(b, 1.6); yield 3.4; aite(b, 4.6); yield 2.2; },
      anim(b, dt) {
        b.cl = damp(b.cl || 0, aku(b) || b.act || b.dive || b.pass ? 0 : 0.62, 5, dt); tori(b, dt, b.phase > 1 ? 8 : 5.5, 0.42, b.cl); const m = b.model, t = b.life; m.ago.rotation.x = 0.1 + agoU(b, dt, 0.16, 0.75); m.head.rotation.z = 0.09 * Math.sin(t * 1.4); m.hi.scale.setScalar((aku(b) ? 1.45 : 1) + 0.1 * Math.sin(t * 8)); hinoko(b, 6, 3, '#d070ff', b.phase > 1 ? 0.5 : 0.25);
      },
      attacks: [
        function* (b) { A.say(b, 'のろいの さけび! うごくと あたる'); P(b, 'hoeru', 0.4, 1, 1.4); A.wa(b, 2.8, 12, 2.0); yield 1.3; P(b, 'hoeru', 0.4, 1, 1.4); A.wa(b, 3.2, 13, 2.0); yield 2.3; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'きばの きゅうこうか! よこへ'); A.dive(b, 1.65); yield 3.3; A.say(b, 'もういちど!'); A.dive(b, 1.55); yield 3.4; aite(b, 4.0); yield 1.4; },
        function* (b) { A.say(b, 'あしの つめ! ななめ 2だん'); A.slash(b, 0.7, 1.5, 1.15); yield 0.9; A.slash(b, -0.7, 1.5, 1.15); yield 2.3; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'むくろの むれ!'); A.shield(b, 'basaky', 7, { hp: 36 }); yield 1.3; A.retsu(b, S.py, 2.0); yield 1.4; A.retsu(b, S.py, 2.0); yield 2.1; aite(b, 3.6); yield 1.2; },
        function* (b) { A.say(b, 'つばさの かぜ! ながされるな'); A.gust(b, side(), 2.8, 4.0); yield 0.8; A.fan(b, 3, 5); yield 1.0; A.fan(b, 3, 4); yield 2.0; aite(b, 3.6); yield 1.2; },
        tame(5.4, 0.09, 'やみの さけび! すきまを さがせ', function* (b) { P(b, 'hoeru', 0.4, 1, 3); yield* nami(b, 6, 0.5, 2.0); }),
      ],
      kakusei: { at: 0.52, grow: 1.06, on(b) { okoru(b); }, attacks: [
        // この面だけ: きえる → うしろから きて → かべぎわの つめ
        function* (b) { A.say(b, 'やみに きえた… うしろだ!'); A.warp(b, off(4.5)); yield 1.0; A.pass(b); yield 4.2; juuji(b, 1.5, 1.15); yield 2.3; aite(b, 4.0); yield 1.4; },
        function* (b) { A.say(b, 'はねの うずまき!'); P(b, 'kakageru', 0.4, 1, 2.6); yield* A.uzu(b, 30, 1.85); yield 1.6; aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'くびの めの ひかり! ついてくるぞ'); yield* oikake(b, 8, 0.38, 1.85); aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'くろい つき! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 700); yield 5.8; },
        function* (b) { A.say(b, 'きゅうこうか 3れんぞく!'); for (const T of [1.6, 1.5, 1.4]) { A.dive(b, T); yield T + 1.6; } yield 0.6; aite(b, 4.2); yield 1.4; },
      ] },
    },
    // ================================================================ うら3面
    honeMukade: {
      name: 'ほねの おおむかで', src: 'honeMukade', ura: 1, kata: true, mid: true, move: 'float', hp: 15500, scale: 1.02, r: 4.6, cy: 5.6, baseY: -0.6, coreR: 2.0, shotMul: 0.7, slamR: 2.6, halo: [0.4, 0.95, 0.7], col: '#8affc8', lit: L, score: 6600, z: -22, skin: 'ghost', sx: 3.2, sy: 0.4,
      desc: 'どうくつの ほねが つながって うごきだした。ひたいの めが いのち', kakuseiText: 'ふしが ぜんぶ ひかった! はやいぞ', weak: wk, open: (b) => (b.mk || 0) > 0.45,
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const m = b.model, t = b.life * (b.phase > 1 ? 1.5 : 1), k = pakuri(b, dt, 5.6, 4.6); m.jl.rotation.y = -0.5 * k; m.jr.rotation.y = 0.5 * k; m.head.position.x = 0.9 * Math.sin(t * 1.6); m.head.rotation.y = -0.2 * Math.sin(t * 1.6); if (k < 0.45) m.head.rotation.x += 0.7;      // うつむくと ひたいの 目が かくれる
        m.fushi.forEach((g, i) => { const q = g.userData, s = Math.sin(t * 2.4 - i * 0.75), u = i / 12; g.position.set(q.p.x + 0.45 * s * Math.cos(q.a) + 0.8 * u * u * Math.sin(t * 1.6), q.p.y + 0.45 * s * Math.sin(q.a), q.p.z); g.rotation.set(0.14 * Math.sin(t * 3 + i), 0.25 * s, q.a + 0.2 * Math.cos(t * 2.4 - i * 0.75)); }); hinoko(b, 3, 4, '#8affc8', 0.18);
      },
      attacks: [
        function* (b) { A.say(b, 'じめんから せぼねが でる! うえへ'); P(b, 'tate', 0.8); yield* hasiru(b, true, 7, 0.23); yield 0.9; },
        function* (b) { A.say(b, 'おおあごの はさみうち! うえか したへ'); P(b, 'hoeru', 0.8); const h = A.zan(b, 'h', 1.6, 1.6); pose(b, 'yoko', h, 1); yield 1.8; pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.4), -1); yield 2.3; },
        function* (b) { A.say(b, 'ほねの あめ!'); P(b, 'kakageru', 0.4, 1, 2.2); yield* A.ame(b, 16, 1.8); yield 1.8; },
        function* (b) { A.say(b, 'いわを ころがした! よこへ'); A.rollball(b, 1.9, 2.4, { skin: 'rock' }); yield 1.6; A.rollball(b, 1.8, 2.4, { skin: 'rock' }); yield 3.0; },
      ],
      kakusei: { at: 0.5, attacks: [
        // この面だけ: まきつく(まわりの はれつ → まん中)
        function* (b) { A.say(b, 'まきついて くる! まんなかへ'); P(b, 'kakageru', 0.8, 1, 1.4); yield* donut(b, 1.6); yield 0.5; },
        function* (b) { A.say(b, 'もぐって まわりこむ!'); A.pass(b); yield 4.6; A.retsu(b, S.py, 1.9); yield 2.2; },
        function* (b) { A.say(b, 'どくろの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 420); yield 5.8; },
      ] },
    },
    ishiAkuma: {
      name: 'いしの あくま', src: 'ishiAkuma', ura: 1, kata: true, move: 'float', tight: 0.2, oi: [6.4, 2], hp: 46000, scale: 1.32, r: 5.8, cy: 4.4, baseY: -0.4, coreR: 2.3, shotMul: 0.35, slamR: 3.3, halo: [0.45, 0.95, 0.6], col: '#8aff9a', lit: L, score: 18000, z: -24, sx: 2.6, sy: 0.3, sway: 3, skin: 'rock', splash: '#b0a8c8',
      desc: '1000ねん うごかなかった せきぞう。むねの とびらの おくが もえている', intro: 'せきぞうが… うごいた!', tip: 'むねの <b>とびらが ひらいたら</b> みどりの いしを うて!', kakuseiText: 'いしの なかの ひが ふきだした!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'てんじょうが くずれる! まるの そとへ'); P(b, 'kakageru', 0.8, 1, 2); A.meteor(b, 7, 2.0, 1.8, 0.35); yield 3.4; for (let i = 0; i < 3; i++) { pose(b, 'tate', A.ichi(b, i, 1.6), 1, 0.3); yield 1.3; } aite(b, 4.6); yield 2.4; },
      anim(b, dt) { kagi(b, dt); koe(b, 0); tobira(b, dt, 1.9); const m = b.model, t = b.life; m.ago.rotation.x = agoU(b, dt, 0.08, 0.6); m.hi.scale.setScalar(1 + 0.1 * Math.sin(t * 6) + (b.dk || 0) * 0.2); m.body.position.y = -0.15 + 0.12 * Math.sin(t * 1.5) - b.ps * 0.5; hinoko(b, 5, 5, '#8aff9a', b.phase > 1 ? 0.5 : 0.2); },
      attacks: [
        function* (b) { A.say(b, 'いしの こぶし! まるから でろ'); for (let i = 0; i < 3; i++) { pose(b, 'tate', A.meteorAt(b, 2.6, 1.5, 0.5), i % 2 ? 1 : -1, 0.3); yield 1.35; } yield 1.2; aite(b, 4.0); yield 1.4; },
        function* (b) { A.say(b, 'いわの かべ! あいた ところへ'); P(b, 'kakageru', 0.6); yield* rane(b, 3, 2.0, 1.45, 'rock'); aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'じめんを たたいた! うえへ'); P(b, 'tate', 0.9); yield* hasiru(b, true, 6, 0.25); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.5), 1); yield 2.3; aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'おおいわ! よこへ よけろ'); A.rollball(b, 1.8, 2.6); yield 1.5; A.rollball(b, 1.8, 2.6); yield 1.5; A.rollball(b, 1.7, 2.6); yield 2.8; aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'めだまだんごを よぶ'); P(b, 'hoeru', 0.6); A.summon(b, 'iwakoro', 4, { g: Enemies.group(), hp: 46 }); yield 1.6; A.retsu(b, S.py, 2.0); yield 2.2; aite(b, 3.4); yield 1.0; },
        tame(5.6, 0.09, 'つぶれる てんじょう! わくの なかへ', function* (b) { for (let i = 0; i < 2; i++) { A.curtain(b, S.px + off(3.4), S.py + off(1.6), 2.2, 2.2); yield 1.9; } yield 1.6; }),
      ],
      kakusei: { at: 0.52, grow: 1.05, on(b) { okoru(b); Fx.puffs(b.x, b.y + b.def.cy, b.z + 3, '#8a84a0', 10, 15, 4, 0.9); }, attacks: [
        // この面だけ: 手で はさむ → 上から おちる → 下から はしる
        function* (b) { A.say(b, 'うえから したから!'); P(b, 'yoko', 0.8); yield* hasiru(b, false, 6, 0.24); P(b, 'tate', 0.8); A.say(b, 'つぎは したから!'); yield* hasiru(b, true, 6, 0.24); aite(b, 4.0); yield 1.3; },
        function* (b) { A.say(b, 'みどりの いき! はしから くるぞ'); P(b, 'hoeru', 1.0); A.breath(b, off(1), 1.6, 0.48, 'wind'); yield 3.6; aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'もえる いわ! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 720); yield 5.8; },
        function* (b) { A.say(b, 'いしの はへん! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.4); yield* A.hana(b, 3, 2.1); yield 1.7; juuji(b, 1.6); yield 2.3; aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'のしかかり! バリアで ふせげ'); A.slam(b, 3.3, 1.7); yield 3.2; A.slam(b, 3.3, 1.6); yield 3.4; aite(b, 4.2); yield 1.4; },
      ] },
    },
    // ================================================================ うら4面
    hirakuKanoke: {
      name: 'ひらく かんおけ', src: 'hirakuKanoke', ura: 1, kata: true, mid: true, move: 'float', hp: 16000, scale: 1.12, r: 4.4, cy: 0.3, baseY: 5.8, coreR: 2.0, shotMul: 0.7, slamR: 2.7, halo: [0.75, 0.4, 0.95], col: '#d08aff', lit: L, score: 6800, z: -22, skin: 'ghost', sx: 3.4, sy: 1.0,
      desc: 'だれも はいって いないのに なかから みている', kakuseiText: 'ふたが しまらなく なった!', weak: wk, open: (b) => (b.mk || 0) > 0.45,
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const m = b.model, t = b.life, k = pakuri(b, dt, 5.0, 3.9); m.lu.rotation.x = -k * 0.95; m.ld.rotation.x = k * 1.0; m.hitomi.rotation.set(clamp((b.y - S.py) * 0.07, -0.4, 0.4), clamp((S.px - b.x) * 0.09, -0.5, 0.5), 0);
        m.body.rotation.z = 0.07 * Math.sin(t * 1.7) + (k < 0.3 ? 0.05 * Math.sin(t * 34) : 0); m.tail.rotation.set(0.12 * Math.sin(t * 2.1), 0, 0.16 * Math.sin(t * 1.5)); hinoko(b, 3, 4, '#c08aff', 0.2);
      },
      attacks: [
        function* (b) { A.say(b, 'なかへ すいこまれる! はんたいへ なぞって'); A.gust(b, side(), 2.8, 3.8); yield 0.9; A.fan(b, 3, 4.5); yield 2.9; },
        function* (b) { A.say(b, 'ひとだまの れつ! すきまへ'); P(b, 'hoeru', 0.4, 1, 2); yield* nami(b, 4, 0.7, 2.1); yield 0.8; },
        function* (b) { A.say(b, 'ほねの て! まるから でろ'); for (let i = 0; i < 3; i++) { pose(b, 'tate', A.meteorAt(b, 2.3, 1.5, 0.5), i % 2 ? 1 : -1, 0.25); yield 1.25; } yield 1.5; },
        function* (b) { A.say(b, 'もうじゃの たて!'); P(b, 'kakageru', 0.6); A.shield(b, 'basaky', 6, { hp: 36 }); yield 1.4; A.wa(b, 3.0, 11, 2.1); yield 2.5; },
      ],
      kakusei: { at: 0.5, attacks: [
        // この面だけ: きえた ひつぎが 前に 出て とじこめる
        function* (b) { A.say(b, 'どこへ きえた…?'); A.warp(b, off(4.2)); yield 1.0; A.say(b, 'とじこめる! わが とおったら でろ'); yield* kago(b, 3, 12); yield 0.6; },
        function* (b) { A.say(b, 'さゆうの ふた! ひかる ほうへ'); const s = side(); A.half(b, s, 1.7, 'ghost'); yield 1.5; A.half(b, -s, 1.7, 'ghost'); yield 2.4; },
        function* (b) { A.say(b, 'のろいの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 420); yield 5.8; },
      ] },
    },
    nagekiHanayome: {
      name: 'なげきの はなよめ', src: 'nagekiHanayome', ura: 1, kata: true, move: 'float', tight: 0.2, oi: [6.2, 2], hp: 44000, scale: 1.3, r: 5.0, cy: 5.0, baseY: 0.2, coreR: 2.1, shotMul: 0.35, slamR: 3.0, halo: [0.85, 0.7, 1.0], col: '#ffb0d0', lit: L, score: 19000, z: -24, sx: 4.0, sy: 0.9, sway: 3, skin: 'ghost', splash: '#d8c8ff',
      desc: 'けっこんしきの よるから ずっと まっている。くちは ぬいとめられた', intro: 'すすりなく こえが きこえる…', tip: 'なきごえが <b>とまった とき</b>、はなたばを うて!', kakuseiText: 'くちの いとが… きれた!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'なげきの さけび! うごくな'); P(b, 'hoeru', 0.6, 1, 3.4); for (const [r, n] of [[2.7, 12], [3.0, 13], [3.3, 14]]) { A.wa(b, r, n, 2.1); yield 1.3; } yield 1.4; A.say(b, 'ひかりから にげろ!'); A.spin(b, 1.5, 3.6, 0.7); yield 5.4; aite(b, 4.6); yield 2.2; },
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const m = b.model, t = b.life; m.head.rotation.z = 0.16 * Math.sin(t * 0.9) + (b.phase > 1 && Math.sin(t * 2.1) > 0.86 ? 0.35 : 0); if (!b.act && !(b.stun > 0)) m.head.rotation.x += b.phase > 1 ? 0 : 0.22;      // うつむいて なく・本気は 首が かくんと なる
        m.veil.rotation.set(0.12 + 0.1 * Math.sin(t * 1.6), 0, 0.08 * Math.sin(t * 1.1)); if (b.phase > 1) { m.nui.visible = false; m.ago.scale.set(1, 0.75 + agoU(b, dt, 0.12, 0.65), 1); } m.hi.scale.setScalar((aku(b) ? 1.35 : 0.8) + 0.1 * Math.sin(t * 7)); m.body.position.y = 0.3 * Math.sin(t * 1.4); hinoko(b, 4, 5, '#ffc0e0', b.phase > 1 ? 0.45 : 0.22);
      },
      attacks: [
        function* (b) { A.say(b, 'なみだの あめ!'); P(b, 'kakageru', 0.4, 1, 2.4); yield* A.ame(b, 18, 1.8); yield 1.4; aite(b, 4.0); yield 1.4; },
        function* (b) { A.warp(b, off(4)); yield 1.0; A.say(b, 'ながい つめ! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.5), 1); yield 1.7; pose(b, 'yoko', A.zan(b, 'h', 1.6, 1.4), -1); yield 2.0; aite(b, 4.0); yield 1.4; },
        function* (b) { A.say(b, 'かれた はなが さく! すきまへ'); P(b, 'hoeru', 0.4, 1, 2.4); yield* A.hana(b, 3, 2.1); yield 1.6; aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'おいでと よぶ こえ! ついてくるぞ'); yield* oikake(b, 7, 0.4, 1.85); aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'ベールの かべ! あいた ところへ'); P(b, 'kakageru', 0.6); yield* rane(b, 3, 2.0, 1.45, 'ghost'); aite(b, 3.6); yield 1.2; },
        tame(5.4, 0.09, 'なげきの わ! まんなかを くぐれ', function* (b) { for (let i = 0; i < 3; i++) { A.hole(b, S.px + off(3.0), S.py + off(1.5), 2.4, 2.1); yield 1.6; } yield 1.3; }),
      ],
      kakusei: { at: 0.52, grow: 1.08, on(b) { okoru(b); }, attacks: [
        // この面だけ: 2人の にせものと いっしょに さけぶ
        function* (b) { A.say(b, 'ほんものは ひとり! いしが ひかる'); A.clones(b, 6); yield 1.6; A.wa(b, 3.0, 12, 2.1); yield 1.8; A.retsu(b, S.py, 2.0); yield 3.0; aite(b, 4.2); yield 1.4; },
        function* (b) { A.say(b, 'さけぶ くち! はしから くるぞ'); P(b, 'hoeru', 1.0); A.breath(b, off(1), 1.55, 0.45, 'ghost'); yield 3.5; aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'つめの 4れんげき!'); for (const a of [0.7, -0.7, 0.35, -0.35]) { A.slash(b, a, 1.45, 1.1); pose(b, 'tate', { t: 0.7, T: 0.7 }, a > 0 ? 1 : -1, 0.2); yield 0.95; } yield 1.4; aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'なみだの たま! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 700); yield 5.8; },
        function* (b) { A.say(b, 'のろいの うずまき!'); P(b, 'hoeru', 0.4, 1, 3); yield* A.uzu(b, 30, 1.85); yield 1.0; juuji(b, 1.6); yield 2.3; aite(b, 4.0); yield 1.4; },
      ] },
    },
    // ================================================================ うら5面
    jigokuGama: {
      name: 'じごくの おおがま', src: 'jigokuGama', ura: 1, kata: true, mid: true, move: 'float', hp: 16500, scale: 1.2, r: 4.6, cy: 3.0, baseY: 1.0, coreR: 2.1, shotMul: 0.7, slamR: 2.9, halo: [1.0, 0.5, 0.25], col: '#ffa04a', lit: L, score: 7000, z: -22, skin: 'fire', sx: 3.2, sy: 0.5,
      desc: 'どくろの スープを にている。おなかが すくと たびびとを よぶ', kakuseiText: 'なべが ふきこぼれた!', weak: wk, open: (b) => (b.mk || 0) > 0.45,
      anim(b, dt) {
        kagi(b, dt); koe(b, 0); const m = b.model, t = b.life, k = pakuri(b, dt, 5.4, 4.3); m.lu.position.y = 1.35 + 0.65 * Math.min(1.1, k); m.ld.position.y = 2.65 - 0.65 * Math.min(1.1, k); m.hi.scale.set(1, 0.25 + 0.75 * Math.min(1.1, k) + 0.08 * Math.sin(t * 9), 1); m.head.rotation.set(0, 0, 0);
        m.nie.forEach((g, i) => { g.position.y = 5.0 + 0.4 * Math.sin(t * 2.6 + i * 1.7) + (b.pu || 0) * 1.1; g.rotation.set(0.2 * Math.sin(t * 2 + i), 0.5 * Math.sin(t * 0.9 + i * 2), 0.2 * Math.sin(t * 1.7 + i)); }); m.honoo.forEach((g, i) => { const q = 1 + 0.12 * Math.sin(t * 11 + i * 2) + (b.phase > 1 ? 0.3 : 0); g.scale.set(1, q, 1); g.rotation.z = 0.1 * Math.sin(t * 5 + i * 3); }); m.body.rotation.z = 0.05 * Math.sin(t * 5); hinoko(b, 4, 5, '#ffb04a', 0.4);
      },
      attacks: [
        function* (b) { A.say(b, 'にえた どくろが とぶ! まるから でろ'); P(b, 'kakageru', 0.7); A.meteor(b, 5, 1.9, 1.7, 0.4); yield 4.2; },
        function* (b) { A.say(b, 'ひの いき! はしから くるぞ'); P(b, 'hoeru', 1.0); A.breath(b, off(1), 1.65, 0.5, 'fire'); yield 4.0; },
        function* (b) { A.say(b, 'なべの なかみが あふれる! うえで よけろ'); P(b, 'tate', 0.8); A.mist(b, 4.2, 3.6); yield 1.4; A.fan(b, 3, 5); yield 3.0; },
        function* (b) { A.say(b, 'おなかで のしかかり!'); A.slam(b, 2.9, 1.7); yield 3.8; },
      ],
      kakusei: { at: 0.5, attacks: [
        // この面だけ: 下は スープ・上を ひばしらが はしる
        function* (b) { A.say(b, 'ふきこぼれ! うえで うごきつづけろ'); A.mist(b, 3.4, 5.0); yield 1.4; A.bolts(b, 4, 1.6, 0.5); yield 4.2; },
        function* (b) { A.say(b, 'ひばしらの じゅうじ! ななめへ'); juuji(b, 1.65, 1.2); yield 2.5; juuji(b, 1.5, 1.2); yield 2.5; },
        function* (b) { A.say(b, 'もえる どくろ! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.2, 440); yield 5.8; },
      ] },
    },
    youganOni: {
      name: 'ようがんの おおおに', src: 'youganOni', ura: 1, kata: true, move: 'float', tight: 0.2, oi: [6.2, 2], hp: 48000, scale: 1.3, r: 5.8, cy: 5.0, baseY: -0.3, coreR: 2.2, shotMul: 0.35, slamR: 3.3, halo: [1.0, 0.42, 0.2], col: '#ff7a3a', lit: L, score: 20000, z: -24, sx: 2.8, sy: 0.3, sway: 3, skin: 'fire', splash: '#ff9a4a',
      desc: 'じごくの かまの ばんにん。かなぼうで やまを くだく', intro: 'じめんが ゆれる… おおおにだ!', tip: 'かなぼうを ふった あと、むねの <b>ひの いし</b>を うて!', kakuseiText: 'せなかから ようがんが ふきだした!',
      weak: wk, open: aku,
      *miseba(b) { A.say(b, 'かなぼうの じしん! まるの そとへ'); for (let i = 0; i < 4; i++) { pose(b, 'tate', A.ichi(b, i, 1.55), i % 2 ? -1 : 1, 0.3); yield 1.25; } A.say(b, 'ようがんが はしる!'); P(b, 'hoeru', 0.8); yield* hasiru(b, true, 7, 0.22); aite(b, 4.6); yield 2.4; },
      anim(b, dt) { kagi(b, dt); koe(b, 0); const m = b.model, t = b.life; m.ago.rotation.x = agoU(b, dt, 0.1, 0.6); m.hi.scale.setScalar((aku(b) ? 1.4 : 0.85) + 0.1 * Math.sin(t * 7)); b.kn = damp(b.kn || 0, b.act ? 1 : 0, 9, dt); m.kana.rotation.set(-1.2 + 1.0 * b.kn, 0, 0.6 - 0.5 * b.kn); m.body.position.y = 0.12 * Math.sin(t * 1.8) - b.ps * 0.4; hinoko(b, 5, 5, '#ff9a4a', b.phase > 1 ? 0.65 : 0.35); },
      attacks: [
        function* (b) { A.say(b, 'かなぼう フルスイング! うえか したへ'); pose(b, 'yoko', A.zan(b, 'h', 1.75, 1.65), 1); yield 2.0; pose(b, 'yoko', A.zan(b, 'h', 1.75, 1.45), -1); yield 1.9; aite(b, 4.2); yield 1.6; },
        function* (b) { A.say(b, 'たたきつけ! よこへ'); pose(b, 'tate', A.zan(b, 'v', 1.7, 1.55), 1); yield 1.6; P(b, 'tate', 0.2); yield* hasiru(b, true, 6, 0.24); aite(b, 4.0); yield 1.4; },
        function* (b) { A.say(b, 'かなぼうを なげた! もどってくるぞ'); pose(b, 'nage', { t: 1.4, T: 1.4 }); A.boom(b, 1.7); yield 4.7; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'ひの いき! はしから くるぞ'); P(b, 'hoeru', 1.0); A.breath(b, off(1), 1.6, 0.48, 'fire'); yield 3.6; aite(b, 3.8); yield 1.4; },
        function* (b) { A.say(b, 'もうじゃを よぶ'); P(b, 'kakageru', 0.6); A.summon(b, 'purun', 6, { g: Enemies.group() }); yield 1.8; A.retsu(b, S.py, 2.0); yield 2.0; aite(b, 3.4); yield 1.0; },
        tame(5.6, 0.09, 'だいふんか! まるから でろ', function* (b) { P(b, 'kakageru', 0.4, 1, 2.4); A.meteor(b, 7, 2.0, 1.7, 0.35); yield 4.4; }),
      ],
      kakusei: { at: 0.52, grow: 1.06, on(b) { okoru(b); Fx.puffs(b.x, b.y + b.def.cy, b.z + 3, '#6a3a3a', 8, 14, 4, 0.9); Engine.shake(1); }, attacks: [
        // この面だけ: ようがんの海(下)+ かなぼう 2れんぞく
        function* (b) { A.say(b, 'ようがんが あふれる! うえで よけろ'); P(b, 'tate', 0.8); A.mist(b, 3.6, 5.2); yield 1.6; pose(b, 'tate', A.zan(b, 'v', 1.6, 1.5), 1); yield 1.6; pose(b, 'tate', A.zan(b, 'v', 1.6, 1.4), -1); yield 2.4; aite(b, 4.2); yield 1.4; },
        function* (b) { A.say(b, 'かなぼう ぶんまわし! いっしょに まわれ'); pose(b, 'yoko', A.spin(b, 1.6, 3.8, 0.72), 1, 0.4); yield 5.6; aite(b, 4.0); yield 1.4; },
        function* (b) { A.say(b, 'まわりだけ もえる! まんなかへ'); P(b, 'kakageru', 0.8); yield* donut(b, 1.55); aite(b, 3.8); yield 1.3; },
        function* (b) { A.say(b, 'じごくの たいよう! バリアで かえせ!'); P(b, 'kakageru', 0.9); A.hajiki(b, 5.0, 740); yield 5.8; },
        function* (b) { A.say(b, 'おにの とっしん! まわりこんで くる'); A.pass(b); yield 4.4; yield* oikake(b, 5, 0.4, 1.85); aite(b, 4.0); yield 1.4; },
      ] },
    },
  };
}
