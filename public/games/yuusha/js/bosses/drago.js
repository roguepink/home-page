// 5章: 中ボス ひのとり / ボス ドラゴ(第2形態 = ドラゴ・かくせい)
import { defBoss, B } from './base.js';
import { bird, birdAnim, dragon, dragonAnim } from './parts.js';
import { clamp, rnd } from '../util.js';

const side = () => (Math.random() < 0.5 ? -1 : 1);
// いきを はく: はしの れつ から じゅんばんに。さいごの れつ だけ あいている
export function* breathSweep(b, t0, gap, dmg, color) {
  const d = side(), order = d > 0 ? [0, 1, 2] : [3, 2, 1];
  B.warn(); b.breath = true;
  order.forEach((i, k) => B.beam(-3.75 + i * 2.5, t0 + k * gap, dmg, { hw: 1.15, color, sfx: 'fire' }));
  yield t0 + gap * 2 + 0.3; b.breath = false; yield 0.5;
}

defBoss('hinotori', {
  name: 'ひのとり', mid: true, r: 1.7, y0: 3.2, color: '#ff8a3a', numY: 2.6,
  build: (mat) => bird(mat, { body: '#e2405e', belly: '#ffd86a', wing: '#c42c62', tip: '#ffe06a', crest: '#ffe06a', tail: '#ffb03a' }),
  anim: birdAnim,
  attacks: [
    function* (b) { yield* B.charge(b, 1.5, 18); },
    // ひの はね(ひろく ちる。すきまに はいる)
    function* (b) { B.warn(); yield 0.5; for (let i = 0; i < 2; i++) { B.spray(b, 6, -0.62 + i * 0.1, 0.62 + i * 0.1, 7.5, { dmg: 10, b: { color: '#ff8a3a' } }); yield 0.8; } yield 0.7; },
    function* () { B.warn(); B.rain('fireball', 3, 1.0, 0.3); yield 2.2; },
  ],
});

defBoss('drago', {
  name: 'ドラゴ', r: 2.6, color: '#ff7a4a', numY: 7.0,
  build: (mat) => dragon(mat, { body: '#b02a44', dark: '#5e1630', belly: '#ffd88a', wing: '#6e2050', spike: '#ffc84a', gem: '#ffe06a' }),
  anim: dragonAnim,
  weakAt: (b) => [b.x, b.y + 3.4, b.z + 2.6],
  attacks: [
    function* (b) { yield* breathSweep(b, 1.15, 0.42, 20, '#ff8a3a'); },
    function* () { B.warn(); B.rain('fireball', 5, 1.0, 0.24); yield 2.6; },
    // ひの たまの かべ
    function* (b) { B.warn(); b.breath = true; yield 0.5; const g = clamp(B.leaderX() + rnd(-2.8, 2.8), -3.6, 3.6); B.wall(b, g, 2.5, 7.5, { dmg: 11, b: { color: '#ff8a3a' } }); yield 0.9; B.wall(b, -g, 2.5, 7.5, { dmg: 11, b: { color: '#ff8a3a' } }); b.breath = false; yield 1.5; },
    // しっぽ: みちの はんぶん
    function* () { let s = side(); for (let i = 0; i < 2; i++) { B.warn(); B.half(s, 1.05, 22); yield 1.4; s = -s; } },
  ],
  // 大わざ「だいふんか」: りょうがわに ようがん、まん中に ひのたま → あたまを さげる(じゃくてん)
  big: function* (b) {
    B.warn(); B.say(b, 'だいふんか!'); b.breath = true; yield 0.6;
    const c = clamp(B.leaderX() * 0.5, -1.5, 1.5);
    B.rect(c - 3.6, -3.5, 1.9, 6, 1.4, 22, { onFire: () => B.pool('lava', c - 3.6, -5, 1.6, 4.5, 9) }); B.rect(c + 3.6, -3.5, 1.9, 6, 1.4, 22, { onFire: () => B.pool('lava', c + 3.6, -5, 1.6, 4.5, 9) });
    yield 1.0; B.rain('fireball', 3, 1.0, 0.3, { aim: true }); yield 1.9; b.breath = false; yield 0.3;
  },
  kakusei: {
    at: 0.5, color: '#ffb070', say: 'かくせい!',
    // ほのおの うず: わの形の たまが 2かい(すきまが ずれる)
    attack: function* (b) { B.warn(); b.breath = true; yield 0.5; for (let i = 0; i < 3; i++) { B.spray(b, 8, -0.8 + i * 0.09, 0.8 + i * 0.09, 8, { dmg: 11, b: { color: '#ffd04a' } }); yield 0.65; } b.breath = false; B.snipe(0.9, 20, { color: '#ff8a3a', sfx: 'fire' }); yield 1.4; },
  },
});
