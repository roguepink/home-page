// 9章: 中ボス てつのもんばん / ボス やみのきし(第2形態 = やみのきし・かくせい)
import { Engine } from '../engine.js';
import { defBoss, B } from './base.js';
import { knight } from './parts.js';
import { clamp, rnd, shuffle } from '../util.js';

const side = () => (Math.random() < 0.5 ? -1 : 1);
function knightAnim(b, dt) {
  const m = b.model, t = b.swing ? 1 : 0; b.sw = (b.sw || 0) + (t - (b.sw || 0)) * Math.min(1, dt * (t ? 5 : 14));
  m.ar.rotation.x = -b.sw * 2.2 + Math.sin(b.it * 2) * 0.05; m.al.rotation.x = Math.sin(b.it * 2) * 0.05; m.body.position.y = Math.sin(b.it * 2) * 0.05;
}

defBoss('tetsuMonban', {
  name: 'てつのもんばん', mid: true, r: 1.9, color: '#c8d0e8', numY: 5.6, scale: 0.85,
  build: (mat) => knight(mat, { armor: '#8a92a8', dark: '#5a6078', trim: '#ffd24a', shield: '#4a6ab0', weapon: 'halberd', plume: '#4a8aff', eye: '#ffe04a', gem: '#4a8aff' }),
  anim: knightAnim,
  attacks: [
    // ほこを ふる: みちの はんぶん(こうごに 2かい)
    function* (b) { let s = side(); for (let i = 0; i < 2; i++) { B.warn(); b.swing = true; B.half(s, 1.2, 18, { onFire: () => Engine.shake(0.7) }); yield 1.2; b.swing = false; yield 0.45; s = -s; } },
    // たてを かまえて とっしん
    function* (b) { yield* B.charge(b, 1.5, 18, { t: 1.15 }); },
    // やの あめ: 2れつ
    function* () { B.warn(); const xs = shuffle([0, 1, 2, 3]); B.lanes([xs[0], xs[1]], 1.35, 16, { color: '#fff0c0', sfx: 'arrow' }); yield 2.6; },
  ],
});

defBoss('yamiKishi', {
  name: 'やみのきし', r: 2.2, color: '#b06aff', numY: 7.0, scale: 1.08,
  build: (mat) => knight(mat, { armor: '#3a3450', dark: '#221e30', trim: '#b06aff', blade: '#d0b0ff', horns: '#b0a8d0', cape: '#5a1a2a', eye: '#ff5a4a', gem: '#ff3a4a' }),
  anim: knightAnim,
  weakAt: (b) => [b.x, b.y + 3.6, b.z + 1.2],
  attacks: [
    // けんの かぜ(たまの かべ 3かい。すきまが ずれる)
    function* (b) { let g = clamp(B.leaderX() + rnd(-2.5, 2.5), -3.6, 3.6); for (let i = 0; i < 3; i++) { B.warn(); b.swing = true; yield 0.35; B.wall(b, g, 2.4, 8.5, { dmg: 11, b: { color: '#d0b0ff' } }); b.swing = false; g = clamp(g + side() * rnd(2, 3.4), -3.6, 3.6); yield 0.6; } yield 1.0; },
    // とっしんぎり 2れんぞく
    function* (b) { yield* B.charge(b, 1.5, 17, { t: 1.1 }); yield* B.charge(b, 1.5, 17, { t: 0.95 }); },
    // じゅうもんじ: ひだり → みぎ → まん中
    function* (b) { const s = side(); b.swing = true; B.warn(); B.half(s, 1.1, 18); yield 0.7; B.half(-s, 1.1, 18); yield 0.75; B.beam(0, 1.0, 20, { hw: 1.5, color: '#d0b0ff' }); yield 1.0; b.swing = false; yield 0.7; },
    // しろの たいほう
    function* () { B.warn(); B.rain('cannon', 3, 1.2, 0.4); yield 2.9; },
  ],
  // 大わざ「やみの つるぎ」: よこの おび(すきまへ)+ ねらいうち → むねの ほうせき が じゃくてんに
  big: function* (b) {
    B.warn(); B.say(b, 'やみの つるぎ!'); b.swing = true; yield 0.6;
    B.quake(clamp(B.leaderX() + rnd(-2.8, 2.8), -3.5, 3.5), 2.6, [-11, -7.5, -4, -0.5], 1.2, 0.3, 18);
    yield 1.0; b.swing = false; B.snipe(1.0, 20, { color: '#d0b0ff' }); Engine.shake(1); yield 1.3;
  },
  kakusei: {
    at: 0.5, color: '#ff8a9a',
    // れんぞくぎり: ねらいうち 5かい(みぎ ひだり と うごく)
    attack: function* (b) { b.swing = true; for (let i = 0; i < 4; i++) { B.warn(); B.snipe(0.85, 19, { hw: 0.7, color: '#ff8a9a' }); yield 0.6; } b.swing = false; yield 1.2; },
  },
});
