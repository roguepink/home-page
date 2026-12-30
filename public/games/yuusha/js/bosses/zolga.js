// 10章: 中ボス しにがみコヅチ / ボス まおうゾルガ(さいしょから 2形態 = しんの すがた。さいごに「さいごの あがき」)
import { CONFIG } from '../config.js';
import { Engine } from '../engine.js';
import { Fx } from '../fx.js';
import { defBoss, B } from './base.js';
import { mage, mageAnim, bigKozuchi, armsAnim } from './parts.js';
import { clamp, rnd, shuffle } from '../util.js';

const side = () => (Math.random() < 0.5 ? -1 : 1);

defBoss('shinigamiKozuchi', {
  name: 'しにがみコヅチ', mid: true, r: 1.7, color: '#b06aff', numY: 6.0, scale: 1.15,
  build: (mat) => bigKozuchi(mat),
  anim: (b, dt) => armsAnim(b, dt, 1.3),
  attacks: [
    // とんで こづちを ふりおろす(おおきな まる。2かい)
    function* (b) {
      for (let i = 0; i < 2; i++) {
        const x = B.leaderX(); B.warn(); b.armRT = 1; B.circle(x, -1.2, 2.3, 1.25, 19, { onFire: () => Engine.shake(1) });
        yield 0.5; B.leap(b, x, -6, 0.6, 5); yield 0.65; b.armRT = 0; yield 0.5;
      }
      B.leap(b, clamp(b.x * 0.4, -3, 3), CONFIG.BOSS_Z, 0.6, 3); yield 0.9;
    },
    // こづちを まわして なげる: わが 3つ おいかける
    function* (b) { b.armRT = 1; for (let i = 0; i < 3; i++) { B.warn(); B.circle(clamp(B.leaderX() + rnd(-0.6, 0.6), -4.3, 4.3), rnd(-1, 0.2), 1.4, 1.05, 16); yield 0.6; } b.armRT = 0; yield 1.0; },
    // てしたの コヅチを よぶ
    function* (b) { B.summon(b, 'kozuchi', 2, { hpMul: 0.6 }); yield 2.4; },
  ],
});

// ---- まおうゾルガ
const zolga1 = [
  // やみの たま(おうぎ 2かい)
  function* (b) { b.cast = true; B.warn(); yield 0.45; B.fan(b, 7, 1.5, 8, { dmg: 11, b: { color: '#b06aff' } }); yield 0.75; B.fan(b, 6, 1.25, 8, { dmg: 11, b: { color: '#b06aff' } }); b.cast = false; yield 1.2; },
  // きえて でて、ねらいうち 2かい
  function* (b) { yield* B.warp(b, rnd(-3.2, 3.2), 0.75); B.warn(); B.snipe(0.9, 21, { color: '#ff6ad5' }); yield 0.55; yield* B.warp(b, rnd(-3.2, 3.2), 0.75); B.warn(); B.trident(1.05, 21, { color: '#ff6ad5' }); yield 1.6; },
  // ほのお
  function* (b) { b.cast = true; B.warn(); B.rain('fireball', 5, 1.0, 0.22); yield 1.6; b.cast = false; yield 1.0; },
  // こおり: ゆかが すべる + たまの かべ
  function* (b) { b.cast = true; B.slip(4.5); yield 0.7; B.warn(); B.wall(b, clamp(B.leaderX() + rnd(-2.5, 2.5), -3.5, 3.5), 2.8, 7, { dmg: 11, b: { color: '#9ae6ff' } }); b.cast = false; yield 2.0; },
  // かみなり: あいている れつ は 2つ
  function* (b) { b.cast = true; B.warn(); const xs = shuffle([0, 1, 2, 3]); B.lanes([xs[0], xs[1]], 1.2, 21); yield 1.3; b.cast = false; B.snipe(0.9, 21); yield 1.4; },
];
const zolga2 = [
  // あいている れつ が すぐ かわる
  function* (b) { b.cast = true; let s = Math.floor(Math.random() * 4); for (let i = 0; i < 2; i++) { B.warn(); B.lanes([s], 1.15, 23, { color: '#ff6a8a' }); s = (s + 2) % 4; yield 1.1; } b.cast = false; yield 1.0; },
  // とっしん → わの形の たま
  function* (b) { yield* B.charge(b, 2.0, 24, { h: 1.5 }); B.spray(b, 9, -0.8, 0.8, 8.5, { dmg: 12, b: { color: '#ff6a8a' } }); yield 1.2; },
  // ながれぼし + ねらいうち
  function* (b) { b.cast = true; B.warn(); B.rain('fireball', 6, 0.9, 0.2); yield 1.0; B.snipe(0.85, 22, { color: '#ff6a8a' }); yield 0.6; B.snipe(0.85, 22, { color: '#ff6a8a' }); b.cast = false; yield 1.5; },
  // みちの はんぶん を 3かい(はやい)
  function* (b) { let s = side(); b.cast = true; for (let i = 0; i < 3; i++) { B.warn(); B.half(s, 0.95, 23, { onFire: () => Engine.shake(0.8) }); yield 1.0; s = -s; } b.cast = false; yield 0.7; },
  // とっぷう + たまの かべ + どくの ぬま
  function* (b) { const d = side(); B.gust(d, 5); yield 1.3; B.wall(b, clamp(-d * 2.5 + rnd(-1, 1), -3.5, 3.5), 2.8, 7.5, { dmg: 12, b: { color: '#ff6a8a' } }); const x = B.leaderX(); B.rect(x, -2, 1.6, 3.6, 1.2, 16, { onFire: () => B.pool('swamp', x, -2, 1.4, 3.4, 9, 4) }); yield 2.3; },
];

defBoss('zolga', {
  name: 'まおうゾルガ', r: 2.3, y0: 0.5, color: '#ff6ad5', numY: 7.6, scale: 1.2,
  build: (mat) => mage(mat, { robe: '#3a1a4a', trim: '#ffd24a', maou: true, face: '#7a5a9a', eye: '#ffe04a', pupil: '#ff3a3a', gem: '#ff3a4a', orb: '#ff3a4a', hand: '#7a5a9a', cape: '#5a0a1a', collar: '#8a1a3a', wings: '#5a0a2a' }),
  anim: mageAnim,
  weakAt: (b) => [b.x, b.y + 3.4 * (b.scaleMul || 1), b.z + 1.5],
  attacks: zolga1,
  // 大わざ「やみの はどう」(しんの すがた では「はめつの ひかり」)
  big: function* (b) {
    b.cast = true; B.warn();
    if (b.phase < 2) {
      B.say(b, 'やみの はどう!'); yield 0.6;
      B.quake(clamp(B.leaderX() + rnd(-2.8, 2.8), -3.5, 3.5), 2.7, [-11, -7.5, -4, -0.5], 1.15, 0.3, 22); yield 2.2;
    } else {
      B.say(b, 'はめつの ひかり!'); yield 0.6;
      const a = Math.floor(Math.random() * 4), c = (a + 2) % 4;
      B.lanes([a], 1.3, 24, { color: '#ffd0e0' }); yield 1.35; B.lanes([c], 1.05, 24, { color: '#ffd0e0' }); yield 1.1;
      B.quake(clamp(B.leaderX() + rnd(-2, 2), -3.5, 3.5), 2.6, [-7.5, -4, -0.5], 1.0, 0.28, 22); yield 2.0;
    }
    b.cast = false; Engine.shake(1);
  },
  kakusei: {
    at: 0.02, heal: 1, speed: 1.2, name: 'しんの まおうゾルガ', say: 'しんの すがた!', color: '#ffb0c0', flash: '#ff2060', attacks: zolga2,
    onStart(b) { b.model.wl.visible = b.model.wr.visible = true; b.scaleMul = 1.22; b.baseY = 1.6; Fx.pillar(b.x, b.z, '#ff3a6a', 1.4, 6, 20); },
  },
  agaki: {
    at: 0.16,
    // さいごの あがき: ねらいうち と たまの かべ が つづく。たえきると 大きな じゃくてん
    attack: function* (b) {
      b.cast = true;
      for (let i = 0; i < 3; i++) {
        B.warn(); B.snipe(0.85, 22, { color: '#ff3a6a' }); yield 0.5; B.snipe(0.85, 22, { color: '#ff3a6a' }); yield 0.6;
        B.wall(b, clamp(B.leaderX() + side() * rnd(1.5, 3), -3.5, 3.5), 2.7, 8, { dmg: 12, b: { color: '#ff6a8a' } }); yield 1.1;
      }
      B.rain('fireball', 6, 0.9, 0.2); yield 2.2;
      b.cast = false; B.weak(b, 4); yield 4;
    },
  },
});
