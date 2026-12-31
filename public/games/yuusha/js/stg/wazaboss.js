// ボスの 新しい わざ(2026-12-30 ノブさん「攻撃が 単調すぎる。もっと いろいろ」)。どれも 前ぶれ つき・よけ方が ちがう
//   弾の もよう: wa 輪で かこむ(うごくな) / hana 花(すきまへ) / retsu 列(あいた所へ) / uzu うずまき / ame 雨
//   ばしょの わざ: ten 丸い じらい(光った 丸の 外へ) / spin 回る 光(いっしょに まわる) / sweep 光の柱が 横ぎる(上か 下へ) / boom なげた 剣が もどってくる(行きと 帰りで れつが ちがう)
//   かけひき: tame ためうち(うたれる前に けずると ボスが ダウン) / hajiki 大玉(うちかえすと ボスに あたる)
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine } from '../engine.js';
import { C } from './cfg.js';
import { S } from './core.js';
import { Fx, rgb, WHITE } from './fx.js';
import { Enemies, EB, redBox } from './enemy.js';
import { Sfx } from '../sfx.js';
import { pose } from './kamae.js';
import { rnd, clamp, damp, smooth } from '../util.js';
const RED = [1, 0.03, 0.04], HOT = [1, 0.5, 0.15], GREEN = [0.12, 1, 0.35], GOLD = [1, 0.85, 0.3], off = (a) => (Math.random() < 0.5 ? -1 : 1) * a;
const lim = (x, y) => [clamp(x, -C.X, C.X), clamp(y, C.Y0 + 0.3, S.yMax)];
let ballB = null; export const setBall = (b) => { ballB = b; };

export function addWaza(A, haz) {
  const add = (h) => { haz.push(h); return h; }, from = (b) => (b.mu ? b.mu() : [b.x, b.y + b.def.cy, b.z + b.def.r * 0.8]);
  Object.assign(A, {
    pose,
    tama(b, tx, ty, tt, o) { const q = from(b); return EB.fire(q[0], q[1], q[2], tx, ty, tt * (S.diff === 0 ? 1.25 : S.diff === 2 ? 0.88 : 1), Object.assign({ pat: true }, o)); },
    // 輪で かこむ: まん中に いれば 当たらない(あわてて 動くと 当たる)
    wa(b, r = 3.0, n = 10, tt = 2.1) { const cx = S.px, cy = S.py, a0 = rnd(0, 6.28); for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283; this.tama(b, cx + Math.cos(a) * r, cy + Math.sin(a) * r, tt); } Sfx.play('shoot'); },
    // 花: 1つの 切れ目(すきま)が ある 大きな 輪を 3重に。切れ目は 少しずつ ずれる
    *hana(b, k = 3, tt = 2.2) { let g = rnd(0, 6.28); const d = off(0.55); for (let j = 0; j < k; j++) { for (let i = 0; i < 9; i++) { const a = g + 0.62 + i / 9 * (6.283 - 1.24); this.tama(b, Math.cos(a) * 4.4, 5.3 + Math.sin(a) * 3.3, tt); this.tama(b, Math.cos(a) * 1.7, 5.3 + Math.sin(a) * 1.4, tt); } Sfx.play('shoot'); g += d; yield 0.8; } },
    // 列: よこ 1列の 弾。2つ分 あいた所を ぬける
    retsu(b, y = S.py, tt = 2.0, gap = null) { const n = 9, g = gap == null ? 1 + (Math.random() * (n - 3) | 0) : gap; for (let i = 0; i < n; i++) if (i !== g && i !== g + 1) this.tama(b, -7.6 + i * 1.9, y, tt); Sfx.play('shoot'); return g; },
    // うずまき: 外から 中へ しぼられる(すきまを 回りながら よける)
    *uzu(b, n = 26, tt = 1.9) { const d = off(1), a0 = rnd(0, 6.28); for (let i = 0; i < n; i++) { const a = a0 + d * i * 0.62, r = 1.2 + 4.8 * (1 - (i % 13) / 13); this.tama(b, Math.cos(a) * r * 1.25, 5.3 + Math.sin(a) * r * 0.78, tt); if (i % 3 === 0) Sfx.play('shoot'); yield 0.11; } },
    // 雨: ちらばる 弾。4つに 1つは ねらってくる
    *ame(b, n = 16, tt = 1.7) { for (let i = 0; i < n; i++) { const p = i % 4 === 3 ? lim(S.px, S.py) : lim(rnd(-7, 7), rnd(1.5, 9)); this.tama(b, p[0], p[1], tt, { r: 0.75, g: 9 }); if (i % 2) Sfx.play('shoot'); yield 0.15; } },
    // じらい: 点 pts = [[x,y],…] が 同時に はれつ。r = 大きさ
    ten(b, pts, r, T, o) { Sfx.play('warn'); return add(Object.assign({ kind: 'ten', pts, r, t: T, T }, o)); },
    // 市松もよう: 1回め → ずらして 2回め
    ichi(b, k, T, r = 1.75) { const p = []; for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) if ((i + j + k) & 1) p.push([i * 3.3, 2.0 + j * 3.3]); return this.ten(b, p, r, T); },
    // 回る 光: (cx,cy) を 中心に 1本の 光が 回る。T 秒 まえぶれ → D 秒
    spin(b, T = 1.5, D = 4, w = 0.75, n = 1) { Sfx.play('warn'); return add({ kind: 'spin', cx: 0, cy: 5.2, an: rnd(0, 3.14), w: off(w), n, hw: 0.5, t: T + D, T: T + D, D }); },
    // 光の柱が 横ぎる: low = 下はんぶん(上へ) / 上はんぶん(下へ)
    sweep(b, low, T = 1.3, D = 1.1) { Sfx.play('warn'); return add({ kind: 'sweep', dir: off(1), y0: low ? 0.2 : 5.2, y1: low ? 5.4 : 12, hw: 0.9, t: T + D, T: T + D, D }); },
    // 剣を なげる: 行き(いる れつ)→ 帰り(うしろから・反対の れつ)
    boom(b, T = 1.7) { const o = b.model.sword || b.model.yari; if (!o) return; b.boom = { o, t: 0, T, T2: T + 1.5, h: this.vv(S.px, 1.5, T, 0.55), par: o.parent, p: o.position.clone(), q: o.rotation.clone(), push: add, say: () => this.say(b, 'うしろから もどってくる!') }; pose(b, 'nage', { t: T * 0.42, T: T * 0.42 }, 1); Sfx.play('warn'); return b.boom; },
    vv(c, hw, T, follow, o) { return add(Object.assign({ kind: 'v', c, hw, t: T, T, follow, silent: true, src: 'slash' }, o)); },
    // 大玉: こわすか、着く時に バリアを 出すと はねかえって ボスに 当たる(ダウン)。こわせないと 目の前で ばくはつ(はしへ にげる)
    hajiki(b, T = 5.2, hp = 260) { if (b.oo) return; const q = from(b); b.oo = { t: 0, T, x: q[0], y: q[1], z: q[2], x0: q[0], y0: q[1], z0: q[2], hp: hp * S.D.hp, back: 0, r: 0.2 }; const o = b.oo; o.tg = Enemies.addTarget({ part: true, def: b.def, x: o.x, y: o.y, z: o.z, r: 2.4, lockable: true, mm: 3, onDamage: (d) => { if (o.back || o.t < 1.2) return; o.hp -= d; o.hit = 0.1; if (o.hp <= 0) { o.back = 0.001; o.tg.dead = true; o.bx = o.x; o.by = o.y; o.bz = o.z; Fx.num(o.x, o.y + 2, o.z, 'はねかえした!', 'nice'); Sfx.play('weak'); Engine.hitStop(0.05); } } }); Sfx.play('warn'); },
    // ためうち: T 秒の 間に 体力の hp ぶん けずれば ダウン。まにあわないと ng の 大わざ
    *tame(b, o) { b.brk = { t: 0, T: o.T || 5, hp: b.maxHp * o.hp, max: b.maxHp * o.hp }; const k = b.brk; pose(b, 'kakageru', { t: k.T, T: k.T }); Sfx.play('bossin'); while (b.brk && k.t < k.T) yield 0.1; if (k.hp > 0 && b.stun <= 0) { b.brk = null; this.say(b, o.name); yield* o.ng(b); } },
  });
}
// ダウン: しばらく 動けない。こうげきが 1.6倍 とおる
export function down(b, sec = 4) { b.stun = sec; b.brk = null; b.act = null; b.script = null; b.wait = sec + 0.3; Fx.num(b.x, b.y + b.def.cy + 4, b.z + 4, 'ダウン! いまだ!', 'big'); Fx.flash('#fff2c0', 0.35, 300); Engine.shake(1); Engine.hitStop(0.08); Sfx.play('weak'); }

// ---- 毎コマ(玉・剣・ためうち・ダウン)
export function wazaUpdate(b, dt, hit) {
  if (b.stun > 0) b.stun -= dt;
  const k = b.brk; if (k) { k.t += dt; if (k.hp <= 0) down(b); }
  const o = b.oo;
  if (o) {
    if (o.hit > 0) o.hit -= dt;
    if (o.back) { o.back += dt * 2.6; const e = Math.min(1, o.back); o.x = o.bx + (b.x - o.bx) * e; o.y = o.by + (b.y + b.def.cy - o.by) * e; o.z = o.bz + (b.z + 2 - o.bz) * e * e; if (e >= 1) { b.oo = null; b.take && b.take(b.maxHp * 0.07); Fx.pop(b.x, b.y + b.def.cy, b.z + 4, 3, 22, 0.5, '#fff0b0', 1); if (!(b.stun > 0) && b.state === 'fight') down(b, 3.4); } }
    else { o.t += dt; const e = o.t / o.T; o.r = 2.5 * Math.min(1, o.t / 0.9); if (e < 0.8) { o.gx = S.px; o.gy = S.py; } const g = smooth(e); o.x = o.x0 + (o.gx - o.x0) * g; o.y = o.y0 + (o.gy - o.y0) * g + Math.sin(e * 3.14) * 1.5; o.z = o.z0 * (1 - e * e); if (e >= 1 && S.bariT > 0 && Math.hypot(S.px - o.x, S.py - o.y) < 5) { o.back = 0.001; o.tg.dead = true; o.bx = o.x; o.by = o.y; o.bz = o.z; hit('meteor'); Fx.num(S.px, S.py + 4.2, 0, 'うちかえした!', 'big'); Sfx.play('weak'); Engine.hitStop(0.1); Engine.shake(0.8); } else if (e >= 1) { b.oo = null; o.tg.dead = true; if (Math.hypot(S.px - o.x, S.py - o.y) < 4.2) hit('meteor'); Engine.shake(1); Sfx.play('explode'); Fx.pop(o.x, o.y, 0, 2, 13, 0.5, '#ff9a4a', 1); Fx.shards(o.x, o.y, 0, '#ffb060', 12, 16, 0.8, 0.8); } }
    if (b.oo) { o.tg.x = o.x; o.tg.y = o.y; o.tg.z = o.z; o.tg.r = Math.max(1.2, o.r); }
  }
  const w = b.boom;
  if (w) {
    w.t += dt; const m = w.o; if (!w.out && w.t > w.T * 0.42) { w.out = 1; Engine.scene.attach(m); w.s = m.position.clone(); Sfx.play('whoosh'); }
    if (w.out) {
      if (!w.h2 && w.t > w.T - 0.05) { const s = w.h.c > 0 ? -1 : 1; w.h2 = { kind: 'v', c: clamp(S.px, -C.X, C.X), hw: 1.5, t: w.T2 - w.t, T: w.T2 - w.t, follow: 0.6, silent: true, src: 'slash' }; w.push(w.h2); w.say && w.say(); }
      const y = 4.8; if (w.t < w.T) { const e = (w.t - w.T * 0.42) / (w.T * 0.58); m.position.set(w.s.x + (w.h.c - w.s.x) * e, w.s.y + (y - w.s.y) * e, w.s.z * (1 - e)); } else if (w.t < w.T2) { const e = (w.t - w.T) / (w.T2 - w.T); m.position.set(w.h.c + (w.h2.c - w.h.c) * smooth(e * 1.5), y, 26 * Math.sin(e * 3.14)); } else { const e = (w.t - w.T2) / 0.7; m.position.set(w.h2.c + (b.x + 4 - w.h2.c) * e, y + 3 * e, b.z * e); if (e >= 1) { w.par.add(m); m.position.copy(w.p); m.rotation.copy(w.q); m.scale.setScalar(1); b.boom = null; } }
      if (b.boom) { m.rotation.set(0, w.t * 17, 1.571); m.scale.setScalar(1.7); Fx.g(m.position.x, m.position.y, m.position.z, 7, HOT, 0.4); }
    }
  }
}
export function wazaClear(b) { if (b.oo) { b.oo.tg.dead = true; b.oo = null; } const w = b.boom; if (w) { if (w.out) { w.par.add(w.o); w.o.position.copy(w.p); w.o.rotation.copy(w.q); w.o.scale.setScalar(1); } b.boom = null; } b.brk = null; b.act = null; }

// ---- haz の 新しい 種類。upd → true なら 終わり / danger(x,y,h) = 自動操作・当たり用
const lineD = (h, x, y, an) => Math.abs(-Math.sin(an) * (x - h.cx) + Math.cos(an) * (y - h.cy));
// 長く つづく わざ(まわる光・なぎはらい)は、1つの わざで 当たるのは 1回だけ(むてきが 切れて また 当たらないように)
const ikkai = (h, src, hit) => { if (h.did) return; const n = S.hits; hit(src); if (S.hits > n) h.did = 1; };
export const KINDS = {
  ten: {
    upd(h, dt, hit) { if (h.t > 0) return false; if (h.pts.some((p) => Math.hypot(S.px - p[0], S.py - p[1]) < h.r + C.HIT_R * 0.5)) hit('meteor'); Engine.shake(0.7); Sfx.play('explode'); for (const p of h.pts) { Fx.pop(p[0], p[1], 0, h.r, h.r * 3.4, 0.38, '#ffb060', 1); Fx.shards(p[0], p[1], 0, '#ffd0a0', 3, 10, 0.5, 0.45); } return true; },
    bad: (h, x, y, m) => h.t < 0.9 && h.pts.some((p) => Math.hypot(x - p[0], y - p[1]) < h.r + C.HIT_R + m),
    draw(h, t, a, bl) { const k = 1 - h.t / h.T; for (const p of h.pts) { Fx.hr(p[0], p[1], 0, h.r * 2, h.r * 2, RED, a * bl); Fx.hr(p[0], p[1], 0, h.r * 2 * k, h.r * 2 * k, HOT, 0.8); Fx.hg(p[0], p[1], 0, h.r * 2.2 * k, RED, 0.35 * k); } },
  },
  spin: {
    upd(h, dt, hit) { const on = h.t < h.D; h.an += h.w * dt * (on ? 1 : 0); if (on) { for (let i = 0; i < h.n; i++) if (lineD(h, S.px, S.py, h.an + i * 1.571) < h.hw + C.HIT_R * 0.4) ikkai(h, 'slash', hit); if (!h.on) { h.on = 1; Sfx.play('thunder'); Engine.shake(0.6); } } return h.t <= 0; },
    bad(h, x, y, m) { if (h.t > h.D + 0.5) return false; for (let i = 0; i < h.n; i++) for (const q of [0, 0.25, 0.5]) if (lineD(h, x, y, h.an + i * 1.571 + h.w * q) < h.hw + C.HIT_R + m) return true; return false; },
    draw(h, t, a, bl, b) { const on = h.t < h.D, k = on ? Math.min(1, (h.D - h.t) * 5, h.t * 5) : 0; for (let i = 0; i < h.n; i++) { const an = h.an + i * 1.571, c = Math.cos(an), s = Math.sin(an), L = 15; if (on) { Fx.hl(h.cx - c * L, h.cy - s * L, h.cx + c * L, h.cy + s * L, 0, h.hw * 3.4 * k, HOT, 0.75); Fx.hl(h.cx - c * L, h.cy - s * L, h.cx + c * L, h.cy + s * L, 0, h.hw * 1.2 * k, WHITE, 0.95); for (const e of [-1, 1]) Fx.l(b.x, b.y + b.def.cy, h.cx + c * e * 6, h.cy + s * e * 6, b.z * 0.4, 0.5, HOT, 0.5); }
      else { Fx.hl(h.cx - c * L, h.cy - s * L, h.cx + c * L, h.cy + s * L, 0, 0.25, RED, a * bl); for (const e of [-1, 1]) for (const r of [2.5, 5]) { const x = h.cx + c * r * e, y = h.cy + s * r * e, w = Math.sign(h.w) * e; Fx.hl(x, y, x - s * w * 1.3, y + c * w * 1.3, 0, 0.24, RED, a * bl); } } } Fx.hg(h.cx, h.cy, 0, on ? 3 : 1.4, HOT, 0.9); },
  },
  sweep: {
    x(h) { const e = clamp((h.D - h.t) / h.D, 0, 1); return h.dir * (-10 + 20 * e); },
    upd(h, dt, hit) { if (h.t < h.D) { if (!h.on) { h.on = 1; Sfx.play('whoosh'); } if (Math.abs(S.px - this.x(h)) < h.hw + C.HIT_R && S.py > h.y0 - 0.2 && S.py < h.y1) ikkai(h, 'wall', hit); } return h.t <= 0; },
    bad: (h, x, y, m) => h.t < h.D + 0.8 && y > h.y0 - 0.2 - m && y < h.y1 + m,
    draw(h, t, a, bl) { redBox(-9.5, h.y0, 9.5, Math.min(h.y1, 10.6), 0, 0.3, a * bl); const low = h.y0 < 2, y = low ? h.y1 + 0.8 : h.y0 - 0.8; for (const x of [-5, 0, 5]) { const d = low ? 0.7 : -0.7, u = 0.3 * Math.sin(t * 8); Fx.hl(x - 0.7, y + u - d, x, y + u, 0, 0.24, GREEN, a); Fx.hl(x + 0.7, y + u - d, x, y + u, 0, 0.24, GREEN, a); }
      if (h.t < h.D) { const x = this.x(h); Fx.hl(x, h.y0, x, h.y1, 0, 2.6, HOT, 0.8); Fx.hl(x, h.y0, x, h.y1, 0, 0.9, WHITE, 1); Fx.hg(x, (h.y0 + h.y1) / 2, 0, 5, HOT, 0.6); } else { const x = -h.dir * 9; Fx.hg(x, (h.y0 + h.y1) / 2, 0, 3 + Math.sin(t * 20), HOT, 0.9); } },
  },
};
export function wazaDraw(b, t) {
  const o = b.oo; if (o) { const f = o.hit > 0 ? 1.8 : 1, r = o.r * (1 + 0.05 * Math.sin(t * 20)); ballB.add(o.x, o.y, o.z, r, r, r, t * 2, t * 3, 0, 1 * f, 0.45 * f, 0.12 * f); Fx.g(o.x, o.y, o.z, r * 5, HOT, 0.6); if (!o.back) { Fx.hr(o.x, o.y, o.z, r * 3, r * 3, GOLD, 0.8, t); const e = o.t / o.T; if (e > 0.55) Fx.hr(o.gx, o.gy, 0, 8.4, 8.4, RED, (e - 0.55) * 2); } }
  const k = b.brk; if (k) { const y = b.y + b.def.cy, z = b.z + b.def.r, e = k.t / k.T, s = b.def.r * 3.4; Fx.hr(b.x, y, z, s, s, GOLD, 0.5); Fx.hr(b.x, y, z, s * (1.7 - 0.7 * e), s * (1.7 - 0.7 * e), RED, 0.9); const n = 24, q = Math.ceil(n * Math.max(0, k.hp / k.max)); for (let i = 0; i < n; i++) { const a = 1.571 - i / n * 6.283; Fx.hg(b.x + Math.cos(a) * s * 0.56, y + Math.sin(a) * s * 0.56, z, 1.1, i < q ? GOLD : [0.2, 0.15, 0.3], i < q ? 1 : 0.4); } for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * 3, r = 9 * (1 - (t * 1.4 + i * 0.17) % 1); Fx.g(b.x + Math.cos(a) * r, y + Math.sin(a) * r, z, 1.8, HOT, 0.8); } }
  if (b.stun > 0) { const y = b.y + b.def.cy + b.def.r * 1.1; for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.571; Fx.g(b.x + Math.cos(a) * 3.2, y + Math.sin(a * 2) * 0.3, b.z + 2 + Math.sin(a) * 2, 2.2, GOLD, 1); } }
}
