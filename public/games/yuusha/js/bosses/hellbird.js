// 7章: 中ボス かみなりぐも / ボス ヘルバード(第2形態 = ヘルバード・かくせい)
import { defBoss, B } from './base.js';
import { bird, birdAnim, cloud } from './parts.js';
import { clamp, rnd, shuffle } from '../util.js';

const LANE = [-3.75, -1.25, 1.25, 3.75];

defBoss('kaminariGumo', {
  name: 'かみなりぐも', mid: true, r: 2.0, y0: 3.6, color: '#fff06a', numY: 2.4,
  build: (mat) => cloud(mat),
  anim(b) { const m = b.model; m.body.scale.setScalar(1 + Math.sin(b.it * 3) * 0.04); m.b1.visible = Math.sin(b.it * 9) > -0.3; m.b2.visible = Math.sin(b.it * 9 + 2) > -0.3; },
  attacks: [
    // かみなり: 2れつ + ねらいうち
    function* () { B.warn(); const xs = shuffle(LANE.slice()); B.beam(xs[0], 1.2, 16, { hw: 0.9 }); B.beam(xs[1], 1.45, 16, { hw: 0.9 }); yield 1.1; B.snipe(1.0, 16); yield 1.6; },
    // とっぷう + おうぎの たま
    function* (b) { B.gust(0, 4.6); yield 1.5; B.fan(b, 5, 1.1, 7.5, { dmg: 10, b: { color: '#fff06a' } }); yield 2.2; },
    // よこに うごきながら かみなりを おとす
    function* (b) { const d = Math.random() < 0.5 ? 1 : -1; B.warn(); for (let i = 0; i < 4; i++) { const x = d * (-3.75 + i * 2.5); B.moveTo(b, x * 0.8, 7); B.beam(x, 1.05, 16, { hw: 0.9 }); yield 0.6; } B.moveTo(b, 0, 4); yield 1.2; },
  ],
});

defBoss('hellBird', {
  name: 'ヘルバード', r: 2.5, y0: 4.2, color: '#b06aff', numY: 3.6, scale: 1.5,
  build: (mat) => bird(mat, { body: '#4a3a7a', belly: '#8a6ad0', wing: '#2a2050', tip: '#ff5a8a', crest: '#ff5a8a', tail: '#6a4ab0', horns: '#f4ead0', eye: '#ffe04a', gem: '#ff6ad5' }),
  anim: birdAnim,
  weakAt: (b) => [b.x, b.y + 0.1, b.z + 2.9],
  attacks: [
    function* (b) { yield* B.charge(b, 1.7, 21); yield* B.charge(b, 1.7, 21, { t: 0.85 }); },
    // はねの かべ(すきまが 2かい かわる)
    function* (b) { B.warn(); yield 0.5; let g = clamp(B.leaderX() + rnd(-3, 3), -3.6, 3.6); for (let i = 0; i < 3; i++) { B.wall(b, g, 2.5, 8, { dmg: 11, b: { color: '#b06aff' } }); g = clamp(-g + rnd(-1, 1), -3.6, 3.6); yield 0.95; } yield 0.9; },
    // とっぷうで ながしながら、かみなりの れつ
    function* () { const d = Math.random() < 0.5 ? -1 : 1; B.gust(d, 5); yield 1.3; B.lanes(d > 0 ? [0, 1] : [2, 3], 1.2, 20); yield 2.2; },
    function* (b) { B.summon(b, 'hanetori', 2); yield 0.6; B.fan(b, 5, 1.2, 8, { dmg: 10, b: { color: '#b06aff' } }); yield 0.9; B.trident(1.05, 19, { color: '#d0b0ff' }); yield 1.6; },
  ],
  // 大わざ「おおたつまき」: あいている れつ が すぐ かわる(はしる) → むねの ほうせき が じゃくてんに
  big: function* (b) {
    B.warn(); B.say(b, 'おおたつまき!'); yield 0.6;
    const a = Math.random() < 0.5 ? 0 : 3, c = a === 0 ? 2 : 1;
    B.lanes([a], 1.4, 22, { color: '#d0b0ff', sfx: 'wind' }); yield 1.45; B.lanes([c], 1.1, 22, { color: '#d0b0ff', sfx: 'wind' }); yield 1.4;
  },
  kakusei: {
    at: 0.5, color: '#ff9ad0',
    // いなずま おとし: ねらいうち 4れんぱつ
    attack: function* () { B.warn(); B.trident(1.05, 20); yield 1.1; for (let i = 0; i < 2; i++) { B.warn(); B.snipe(0.8, 20, { hw: 0.7 }); yield 0.55; } yield 1.2; },
  },
});
