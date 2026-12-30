// 8章: 中ボス やみのマドウシ / ボス ブラックドラゴ(第2形態 = ブラックドラゴ・かくせい)
import { defBoss, B } from './base.js';
import { dragon, dragonAnim, mage, mageAnim } from './parts.js';
import { breathSweep } from './drago.js';
import { clamp, rnd } from '../util.js';

defBoss('yamiMadoushi', {
  name: 'やみのマドウシ', mid: true, r: 1.6, y0: 0.4, color: '#b06aff', numY: 5.6, scale: 0.8,
  build: (mat) => mage(mat, { robe: '#3a2a6a', trim: '#b06aff', witch: true, gem: '#7affb0', orb: '#7affb0', eye: '#7affb0', pupil: '#20182a' }),
  anim: mageAnim,
  attacks: [
    // きえて でて、おうぎの たま
    function* (b) { yield* B.warp(b, rnd(-3.2, 3.2), 0.8); b.cast = true; B.warn(); yield 0.45; B.fan(b, 5, 1.0, 7.5, { dmg: 10, b: { color: '#b06aff' } }); yield 0.7; b.cast = false; yield 0.8; },
    // どくの ぬま を あしもとに
    function* (b) { b.cast = true; B.warn(); const x = B.leaderX(); B.rect(x, -2, 1.7, 3.6, 1.2, 14, { onFire: () => B.pool('swamp', x, -2, 1.5, 3.4, 8, 4) }); yield 1.3; b.cast = false; B.snipe(0.9, 16, { color: '#b06aff' }); yield 1.5; },
    // マドウシを よぶ
    function* (b) { b.cast = true; B.summon(b, 'madoushi', 2, { hpMul: 0.7 }); yield 1.0; b.cast = false; B.circle(B.leaderX(), -0.3, 1.6, 1.0, 16); yield 1.6; },
  ],
});

defBoss('blackDrago', {
  name: 'ブラックドラゴ', r: 2.7, color: '#8a6ad0', numY: 7.2, scale: 1.05,
  build: (mat) => dragon(mat, { body: '#2e2a44', dark: '#1a1828', belly: '#6a4ab0', wing: '#3a2a6a', spike: '#b06aff', gem: '#7affb0', eye: '#7affb0', horn: '#b0a8d0' }),
  anim: dragonAnim,
  weakAt: (b) => [b.x, b.y + 3.6, b.z + 2.7],
  attacks: [
    function* (b) { yield* breathSweep(b, 1.1, 0.42, 20, '#b06aff'); },
    // どくの ぬま を 2つ + おうぎの たま
    function* (b) {
      B.warn(); const x = B.leaderX(), x2 = clamp(-x + rnd(-1, 1), -3.6, 3.6);
      B.rect(x, -2, 1.6, 3.6, 1.25, 14, { onFire: () => B.pool('swamp', x, -2, 1.4, 3.4, 6, 3.5) }); B.rect(x2, -3, 1.6, 3.6, 1.6, 14, { onFire: () => B.pool('swamp', x2, -3, 1.4, 3.4, 6, 3.5) });
      yield 1.9; B.fan(b, 3, 0.9, 7.5, { dmg: 10, b: { color: '#b06aff' } }); yield 1.5;
    },
    // ひくく とんで とっしん
    function* (b) { yield* B.charge(b, 1.7, 20, { h: 1.2, t: 1.1 }); },
    // やみの たま(わの形 2かい)
    function* (b) { B.warn(); b.breath = true; yield 0.5; for (let i = 0; i < 2; i++) { B.spray(b, 6, -0.7 + i * 0.14, 0.7 + i * 0.14, 7.5, { dmg: 10, b: { color: '#8a6aff' } }); yield 0.8; } b.breath = false; yield 0.9; },
  ],
  // 大わざ「やみの いき」: あいている れつ は 1つ → あたまを さげる(じゃくてん)
  big: function* (b) {
    B.warn(); B.say(b, 'やみの いき!'); b.breath = true; yield 0.6;
    const safe = Math.floor(Math.random() * 4);
    B.lanes([safe], 1.45, 23, { color: '#8a6aff', sfx: 'fire' }); yield 1.5;
    b.breath = false; yield 0.5;
  },
  kakusei: {
    at: 0.5, color: '#ff8ab0',
    // ながれぼし: そらから たくさん + ねらいうち
    attack: function* () { B.warn(); B.rain('fireball', 4, 1.0, 0.25); yield 1.4; B.snipe(0.95, 19, { color: '#ff8ab0' }); yield 1.8; },
  },
});
