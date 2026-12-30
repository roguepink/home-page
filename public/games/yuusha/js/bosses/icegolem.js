// 6章: 中ボス ゆきおとこ / ボス アイスゴーレム(第2形態 = アイスゴーレム・かくせい)
import { Engine } from '../engine.js';
import { defBoss, B } from './base.js';
import { golem, yeti, armsAnim } from './parts.js';
import { clamp, rnd } from '../util.js';

const side = () => (Math.random() < 0.5 ? -1 : 1);
// うでを ふりおろす: みちの はんぶん(n かい。こうごに)
function* slam(b, n, t, dmg) {
  let s = side();
  for (let i = 0; i < n; i++) { B.warn(); if (s < 0) b.armLT = 1; else b.armRT = 1; B.half(s, t, dmg, { onFire: () => Engine.shake(0.9) }); yield t; b.armLT = 0; b.armRT = 0; yield 0.4; s = -s; }
}

defBoss('yukiOtoko', {
  name: 'ゆきおとこ', mid: true, r: 1.9, color: '#dfeaff', numY: 4.6, scale: 0.8,
  build: (mat) => yeti(mat),
  anim: (b, dt) => armsAnim(b, dt, 2.4),
  attacks: [
    // ゆきだま(おおきな まる が 3つ。1つは ねらってくる)
    function* (b) { B.warn(); b.armRT = 1; yield 0.4; B.circle(B.leaderX(), -0.3, 1.8, 1.1, 18); B.circle(rnd(-4, 0), rnd(-4, -1), 1.6, 1.3, 16); B.circle(rnd(0, 4), rnd(-4, -1), 1.6, 1.5, 16); yield 1.1; b.armRT = 0; yield 1.0; },
    function* (b) { yield* slam(b, 2, 1.15, 20); },
    // こおりの いき: ゆかが すべる + おうぎの たま
    function* (b) { B.slip(4); yield 0.7; B.fan(b, 5, 1.1, 7.5, { dmg: 10, b: { color: '#9ae6ff' } }); yield 1.0; B.fan(b, 4, 0.8, 7.5, { dmg: 10, b: { color: '#9ae6ff' } }); yield 1.4; },
  ],
});

defBoss('iceGolem', {
  name: 'アイスゴーレム', r: 2.4, color: '#9ae6ff', numY: 7.2,
  build: (mat) => golem(mat, { c1: '#8ad0f0', c2: '#5a9ad0', eye: '#fff06a', core: '#ff6ad5', spike: '#e8f8ff' }),
  anim: (b, dt) => armsAnim(b, dt),
  weakAt: (b) => [b.x, b.y + 3.3, b.z + 1.5],
  attacks: [
    function* (b) { yield* slam(b, 3, 1.0, 22); },
    function* () { B.warn(); B.rain('icicle', 6, 0.9, 0.22); yield 2.6; },
    // こおりの ひかり(ねらいうち 3かい。よこに うごきつづける)
    function* (b) { b.armLT = 1; B.warn(); B.trident(1.1, 19, { color: '#9ae6ff', sfx: 'ice' }); yield 1.2; for (let i = 0; i < 2; i++) { B.warn(); B.snipe(0.9, 19, { color: '#9ae6ff', sfx: 'ice' }); yield 0.75; } b.armLT = 0; yield 1.0; },
    // ゆかを こおらせて、たまの かべ
    function* (b) { B.slip(5); yield 0.8; B.warn(); B.wall(b, clamp(B.leaderX() + rnd(-2.5, 2.5), -3.5, 3.5), 2.9, 6.5, { dmg: 11, b: { color: '#9ae6ff' } }); yield 2.2; },
  ],
  // 大わざ「だいふぶき」: すべる ゆか + よこの おび。あいている すきま へ → むねの いし が じゃくてんに
  big: function* (b) {
    B.warn(); B.say(b, 'だいふぶき!'); b.armLT = 1; b.armRT = 1; B.slip(3.2); yield 0.6;
    B.quake(clamp(B.leaderX() + rnd(-2.6, 2.6), -3.5, 3.5), 2.8, [-11, -7.5, -4, -0.5], 1.2, 0.3, 21);
    yield 1.2; b.armLT = 0; b.armRT = 0; Engine.shake(1.1); yield 1.2;
  },
  kakusei: {
    at: 0.5, color: '#c8b0ff',
    // こおりの やり: あいている れつ が 3かい かわる
    attack: function* (b) { let s = Math.floor(Math.random() * 4); b.armRT = 1; for (let i = 0; i < 3; i++) { B.warn(); B.lanes([s], 1.05, 21, { color: '#c8f0ff', sfx: 'ice' }); s = (s + 1 + Math.floor(Math.random() * 2)) % 4; yield 0.95; } b.armRT = 0; yield 1.0; },
  },
});
