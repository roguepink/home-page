// 右下の いちばん 大事な ボタン。しくみは これだけ:
//   ふつうに おす(S.bariS = のこり。C.BARIA.stock 回まで つづけて おせる。1つ C.BARIA.cd 秒で もどる)
//     → 隊の まわりに 光の玉(time 秒 いたくない・さわった 弾は ぜんぶ はねかえって 敵へ)+ 光の波が 奥まで 走り、画面じゅうの 敵が 光る(よわい 痛み)
//   おす・はじく たびに ゲージ S.bariG が たまる → いっぱい(C.BARIA.kin)で ボタンが 金色に
//   金色の ボタンを おす = キラキラ(kira): 奥まで 金の波 → 敵が ぜんぶ 金色に かたまる → つぎつぎ はじけて コインに。ハートも 1つ もどる
//     コインは 近くへ 行くと とれる。見た目は 豪華、もらえる G は 少し(coinG まいで 1G・1面で goldMax まで)
//   ボスには ほとんど 効かない(弾が コインに なり、体から コインが こぼれる)
//   見えている 玉の 大きさ = はじける 広さ(うそを つかない)
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine, Batch } from '../engine.js';
import { P, merge } from '../geo.js';
import { Sfx } from '../sfx.js';
import { C } from './cfg.js';
import { S, View, lam } from './core.js';
import { Fx, WHITE } from './fx.js';
import { Enemies, EB } from './enemy.js';
import { clamp, damp, rnd } from '../util.js';

const B = C.BARIA, CY = [0.35, 0.85, 1], GOLD = [1, 0.84, 0.3], SHOT_V = 95;
let mesh = null, mat = null, size = 0, hitK = 0, count = 0, first = 0, pita = false, healT = 0, kinT = 0, okT = 0, was = 0, numEl = null, numT = 0; const block = {};
const pts = new Float32Array(3);
const coins = []; let coinB = null, nami = null, kira = null, seen = {}, coinNum = null, coinT = 0, coinN = 0;
const NAMI_V = 230, KIRA_V = 200, GOLD2 = [1, 0.7, 0.15];
function coinGeo() { const cy = (r, h, c, s) => P(new THREE.CylinderGeometry(r, r, h, 14), c, { r: [Math.PI / 2, 0, 0], shade: s }); return merge([cy(1, 0.26, '#f0a010', 0.8), cy(0.76, 0.32, '#ffe066', 0.95), P(new THREE.OctahedronGeometry(0.44), '#fffbe0', { s: [1, 1.25, 0.55], shade: 1 })]); }

export const Baria = {
  onHeal: null, onHaji: null, onKira: null, coins,
  can() { return S.bariS > 0; },
  man() { return S.bariG >= B.kin; },      // ゲージ いっぱい = 金色
  kiraOn() { return !!kira; },
  init() {
    // ふちほど 明るい 光の玉。k = こさ / hit = はじいた 時の ひかり / end = おわりの ちかちか
    mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.NormalBlending, uniforms: { k: { value: 0 }, hit: { value: 0 }, t: { value: 0 }, c: { value: new THREE.Color(0.3, 0.8, 1) }, hp: { value: new THREE.Vector3(0, 0, 1) } },
      vertexShader: 'varying vec3 vN; varying vec3 vP; varying vec3 vO; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vP = -p.xyz; vO = position; gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform float k; uniform float hit; uniform float t; uniform vec3 c; uniform vec3 hp; varying vec3 vN; varying vec3 vP; varying vec3 vO; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vP))); float rim = pow(f, 2.2); float d = distance(normalize(vO), hp); float ring = hit * smoothstep(0.34, 0.0, abs(d - (1.0 - hit) * 1.7)); float band = 0.10 * smoothstep(0.82, 1.0, sin(vO.y * 9.0 - t * 7.0)); float a = k * (0.10 + rim * 0.95 + band + ring * 0.7); gl_FragColor = vec4(mix(c, vec3(1.0), clamp(rim * 0.55 + ring, 0.0, 1.0)), clamp(a, 0.0, 0.92)); #include <colorspace_fragment>\n }'.replace(' #include', '\n#include'),
    });
    mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4), mat); mesh.visible = false; mesh.renderOrder = 6; mesh.frustumCulled = false; Engine.scene.add(mesh);
    coinB = new Batch(coinGeo(), lam(), 160);
  },
  reset() { kinT = 0; coins.length = 0; nami = kira = null; coinN = coinT = 0; size = hitK = count = healT = okT = was = 0; pita = false; S.bariT = 0; for (const k in block) delete block[k]; if (mesh) mesh.visible = false; },

  // 押した。now = 「いま!」が 出ている時に 押した
  start(now) {
    S.bariT = Math.max(S.bariT, B.time); count = 0; pita = !!now; numEl = null; hitK = 0.6; pts[0] = 0; pts[1] = 0; pts[2] = -1; Sfx.play('baria'); for (const k in block) delete block[k];
    Fx.pop(S.px, S.py, 0.2, 1, B.r * 2.6, 0.26, '#8ae4ff', 1); nami = { z: 2, x: S.px, y: S.py, id: S.bariId }; this.gain(1);
  },
  // キラキラ!(金色の ボタンを おした)
  kira() {
    if (!this.man() || kira || S.phase === 'dead' || S.phase === 'clear') return false;
    S.bariG = 0; S.kiraN = (S.kiraN || 0) + 1; S.bariId++; S.bariT = Math.max(S.bariT, B.kiraT); count = 0; pita = false; hitK = 1; numEl = null; for (const k in block) delete block[k];
    kira = { t: 0, z: 3, n: 0, out: 0, x: S.px, y: S.py, boss: false }; coinN = 0; coinNum = null;
    Sfx.play('kira'); Engine.hitStop(0.09); Engine.slow(0.5, 0.75); View.pullBack(1.3, 1.5); Engine.shake(0.5);
    Fx.flash('radial-gradient(circle at 50% 62%, #fffbe0 0%, #ffd84a 38%, rgba(255,170,20,0.55) 100%)', 0.75, 620); Fx.numAt(Engine.w / 2, Engine.h * 0.27, 'キラキラ!', 'pika');
    for (let i = 0; i < 4; i++) Fx.wave(S.px, -i * 3, 1, 14 + i * 9, 0.6 + i * 0.12, i % 2 ? '#fff6c0' : '#ffc830');
    kinT = 0.62; if (S.hp < S.hpMax) healT = 0.55;
    if (this.onKira) this.onKira(); return true;
  },
  coin(x, y, z, n, sp = 9) { for (let i = 0; i < n && coins.length < 150; i++) { const a = rnd(0, 6.283), q = sp * rnd(0.5, 1.2); coins.push({ x, y, z, vx: Math.cos(a) * q, vy: Math.sin(a) * q + 6, vz: rnd(-6, 8), t: -rnd(0, 0.12), a: rnd(0, 6.28), w: rnd(7, 12), s: rnd(0.62, 0.86), sp: rnd(40, 58), gx: 0, gy: 0 }); } },
  on() { return S.bariT > 0; },

  // はじいた・ふせいだ(n = ゲージに たまる 数)
  add(n, x, y, z, fuse) {
    count++; hitK = 1; const l = Math.hypot(x - S.px, y - S.py, z) || 1; pts[0] = (x - S.px) / l; pts[1] = (y - S.py) / l; pts[2] = z / l;
    let word = fuse ? 'ふせいだ!' : 'はじいた! ×' + count;
    if (pita) { pita = false; n += B.pita; word = 'ぴったり!'; Engine.hitStop(0.06); Fx.flash('#bff0ff', 0.22, 200); Sfx.play('crit'); }
    // 字は 1つだけ。つづけて はじくと 数が ふえていく
    const now = performance.now(); if (now - numT > 700) numEl = null; numT = now; numEl = Fx.num2(S.px, S.py + 2.6, 0, word, word === 'ぴったり!' ? 'just' : 'haji', numEl);
    if (Sfx.haji) Sfx.haji(count); Engine.shake(0.22);
    this.gain(n); if (this.onHaji) this.onHaji(n, x, y, z);
  },
  gain(n) { if (kira && kira.t < B.kiraT) return; const was = this.man(); S.bariG = Math.min(B.kin, (S.bariG || 0) + n); if (!was && this.man()) { Sfx.play('kinok'); Fx.pop(S.px, S.py, 0.2, 1, 9, 0.5, '#ffd84a', 1); } },
  // こうげき(わざ・体当たり)を うけた。同じ わざで 何度も 数えない
  fusegu(src) { const t = S.time; if (block[src] && t - block[src] < 0.8) return; block[src] = t || 0.001; S.bariBlock = (S.bariBlock || 0) + 1; Fx.burst(S.px, S.py, -B.r * 0.8, '#bff0ff', 10, 10, 0.8, 0.4); this.add(B.waza, S.px, S.py, -B.r, true); },

  update(dt, dtReal, shots) {
    if (S.bariT > 0) {
      S.bariT -= dt; const x = S.px, y = S.py;
      for (let i = EB.list.length - 1; i >= 0; i--) {
        const b = EB.list[i]; if (b.z < -B.r - 2.2 || b.z > 1.5) continue;
        if (Math.hypot(b.x - x, b.y - y, Math.min(0, b.z + 1.2)) > B.r + b.r) continue;
        const big = !b.small || b.r > 0.9, tg = this.target(b);
        shots.push({ zEnd: -120, x: b.x, y: b.y, z: b.z, vx: 0, vy: 0, vz: -SHOT_V, dmg: big ? 80 : 40, r: big ? 1.6 : 1.1, pierce: 2, c: GOLD, w: big ? 2 : 1.3, len: 4, id: 'ref', ref: true, tg, hit: null });
        Fx.pop(b.x, b.y, b.z, 0.6, big ? 5 : 3.2, 0.24, '#fff0b0', 1); Fx.burst(b.x, b.y, b.z, '#ffe06a', big ? 9 : 5, 9, 0.7, 0.35);
        EB.list.splice(i, 1); S.score += big ? 100 : 50; S.reflects = (S.reflects || 0) + 1; this.add(big ? 2 : 1, b.x, b.y, b.z);
      }
      // ぶつかってきた 敵は ふきとばす
      for (const e of Enemies.list.slice()) if (!e.dead && !e.part && !e.noShot && e.bari !== S.bariId && e.z > -B.r - 1.5 && e.z < 2 && Math.hypot(e.x - x, e.y - y) < B.r + e.r * 0.6) { e.bari = S.bariId; Fx.burst(e.x, e.y, e.z, '#bff0ff', 8, 10, 0.8, 0.4); Enemies.damage(e, 60, 'reflect'); this.add(1, e.x, e.y, e.z, true); }
    } else pita = false;
    if (kinT > 0) { kinT -= dtReal; if (kinT <= 0) Fx.edge('255,196,40', 0.75, 1300); }      // ふちが しばらく 金色
    if (healT > 0 && S.hp > 0) { healT -= dtReal; if (healT <= 0 && S.hp < S.hpMax) { S.hp++; S.bariHeal = (S.bariHeal || 0) + 1; Sfx.play('heal'); Fx.pop(S.px, S.py, 0.3, 1, 8, 0.45, '#ff8ab0', 1); if (this.onHeal) this.onHeal(); } }
    this.nagare(dt);
    hitK = Math.max(0, hitK - dtReal * 3.2); if (okT > 0) okT -= dtReal;
  },
  // 光の波・金の波・コイン
  nagare(dt) {
    if (nami) {
      const z0 = nami.z; nami.z -= NAMI_V * dt;
      for (const e of Enemies.list.slice()) if (!e.dead && !e.part && !e.gold && !e.hide && !e.noShot && e.z <= z0 && e.z > nami.z && e.z > -120) { e.lit2 = 0.22; Fx.spark(e.x, e.y, e.z + e.r, '#bff0ff', 1.6, 0.25); Enemies.damage(e, B.nami, 'nami'); }
      if (nami.z < -125) nami = null;
    }
    if (kira) {
      const k = kira, z0 = k.z; k.t += dt; k.z -= KIRA_V * dt;
      for (let i = EB.list.length - 1; i >= 0; i--) if (EB.list[i].z > k.z) { const b = EB.list[i]; this.coin(b.x, b.y, Math.min(-3, b.z), 1, 4); Fx.spark(b.x, b.y, b.z, '#ffe06a', 1.4, 0.3); EB.list.splice(i, 1); }
      for (const e of Enemies.list) if (!e.dead && !e.part && !e.gold && !e.hide && e.z <= z0 + 1 && e.z > k.z && e.z > -125 && e.y > -1) {      // 金色に かたまる → 前から じゅんに はじける
        e.gold = 0.5 + k.n * 0.045; e.marks = 0; k.n++; Fx.pop(e.x, e.y, e.z + 0.5, e.r, e.r * 4, 0.3, '#ffe06a', 1); for (let i = 0; i < 3; i++) Fx.spark(e.x + rnd(-1, 1) * e.r, e.y + rnd(-1, 1) * e.r, e.z + e.r, '#fff6c0', 1.7, 0.5, 0, 3, 0);
      }
      const b = S.bossB; if (b && !k.boss && b.state === 'fight' && k.z < b.z) { k.boss = true; b.take(b.maxHp * 0.015); this.coin(b.cx, b.cy2, b.z + 4, 24, 16); Fx.burst(b.cx, b.cy2, b.z + 3, '#ffe06a', 18, 16, 1.3, 0.6); }
      // 金の こなが 画面じゅうに ふる
      if (k.t < 1.5) for (let i = 0; i < 3; i++) { const z = -rnd(4, 70), w = 7 - z * 0.3; Fx.spark(S.px * 0.6 + rnd(-w, w), rnd(9, 13) - z * 0.16, z, Math.random() < 0.6 ? '#ffd84a' : '#fffbe0', rnd(0.7, 1.5), 1.2, rnd(-1, 1), -rnd(6, 11), 10); }
      if (k.t > 2.2) kira = null;
    }
    // コイン: はじけて → 隊の 方へ ながれてくる → 近くに いると すいこむ
    const foot = S.fk > 0.5, X = foot ? C.FOOT.X : C.X;
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i]; c.t += dt; if (c.t < 0) continue; c.a += c.w * dt;
      if (c.t < 0.5) { c.vy -= 26 * dt; c.x += c.vx * dt; c.y = Math.max(0.8, c.y + c.vy * dt); c.z += c.vz * dt; if (c.y <= 0.8 && c.vy < 0) c.vy *= -0.5; c.gx = clamp(c.x, -X, X); c.gy = foot ? 1.2 + (c.a % 1) * 1.4 : clamp(c.y, 1.6, 9); continue; }
      const dx = S.px - c.x, dy = S.py - c.y, d = Math.hypot(dx, dy), v = c.sp * Math.min(1, (c.t - 0.5) * 3 + 0.3); c.z += v * dt;
      if (c.z > -34 && d < B.suu) { const q = 1 - Math.exp(-(6 + (34 + c.z) * 0.35) * dt); c.x += dx * q; c.y += dy * q; } else { c.x = damp(c.x, c.gx, 2.5, dt); c.y = damp(c.y, c.gy, 2.5, dt); }
      if (c.z >= -0.5 && d < 2.6) this.toru(c, i); else if (c.z > 5) { coins[i] = coins[coins.length - 1]; coins.pop(); }
    }
    if (coinT > 0) { coinT -= dt; if (coinT <= 0) { coinNum = null; coinN = 0; } }
  },
  toru(c, i) {
    coins[i] = coins[coins.length - 1]; coins.pop(); coinN++; coinT = 1; S.coin = (S.coin || 0) + 1; S.score += 20;
    if (S.coin % B.coinG === 0 && (S.coinG || 0) < B.goldMax) { S.coinG = (S.coinG || 0) + 1; S.goldAdd = (S.goldAdd || 0) + 1; }
    if (Sfx.coin) Sfx.coin(coinN); Fx.spark(c.x, c.y, 0.5, '#fff0a0', 1.5, 0.22, rnd(-4, 4), rnd(2, 7), 0);
    if (coinN % 3 === 1) coinNum = Fx.num2(S.px, S.py + 2.3, 0, 'コイン ×' + coinN, 'coin', coinNum); else if (coinNum && coinNum.className.includes('coin')) coinNum.textContent = 'コイン ×' + coinN;
  },
  // はねかえす 相手: 弾の 近くに 見える 敵。いなければ ボス
  target(b) { let best = null, bd = 1e9; for (const e of Enemies.list) { if (e.dead || e.noShot || e.z > -10 || e.z < -115) continue; const d = Math.hypot(e.x - b.x, e.y - b.y) - e.z * 0.05 + (e.part ? (e.lockable ? -3 : 6) : 0); if (d < bd) { bd = d; best = e; } } return best; },
  // はねかえった 弾を 敵へ 向ける(player.js の 弾の 所から)
  steer(s) { const e = s.tg; if (!e || e.dead) return; const T = Math.max(0.05, (s.z - e.z) / SHOT_V); if (s.z < e.z) { s.tg = null; return; } s.vx = (e.x - s.x) / T; s.vy = (e.y - s.y) / T; },
  // 1つ もどった(0 から もどった時は 音と 輪で しらせる)
  ready(zero) { if (!zero) return; okT = 0.4; Sfx.play('bariok'); },
  // のこりの 回数を ためる
  tameru(dt) { if (S.bariS >= B.stock) { S.bariC = 0; return; } S.bariC += dt; if (S.bariC >= S.rollCd) { S.bariC -= S.rollCd; S.bariS++; this.ready(S.bariS === 1); } },

  draw(t, dtReal = 0.016) {
    if (!mesh) return; const on = S.bariT > 0, kin = !!kira && kira.t < B.kiraT, k = on ? clamp(S.bariT / (kin ? B.kiraT : B.time), 0, 1) : 0;
    size = on ? damp(size, 1, 26, dtReal) : damp(size, 0, 18, dtReal);
    mesh.visible = size > 0.04;
    if (mesh.visible) {
      const chika = on && S.bariT < 0.2 ? 0.55 + 0.45 * Math.sin(t * 60) : 1, r = B.r * (0.75 + 0.25 * size) * (1 + 0.05 * hitK), u = mat.uniforms;
      mesh.position.set(S.px, S.py, 0.6); mesh.scale.setScalar(r); u.k.value = size * chika; u.hit.value = hitK; u.t.value = t; u.hp.value.set(pts[0], pts[1], pts[2]); u.c.value.setRGB(...(kin ? [1, 0.72, 0.12] : hitK > 0.3 ? [0.75, 0.9, 0.7] : on && S.bariT < 0.2 ? [1, 0.7, 0.35] : [0.22, 0.72, 1]));
      // のこり時間: まわりの 点が 1つずつ 消える
      if (on) { const n = 16, q = Math.ceil(n * k); for (let i = 0; i < q; i++) { const a = 1.571 - i / n * 6.283; Fx.hg(S.px + Math.cos(a) * r * 1.1, S.py + Math.sin(a) * r * 1.1, 0.4, 0.62, kin ? GOLD : WHITE, 1); } }
    }
    // 奥へ 走る 光の波(ふつう = 青)/ 金の波
    if (nami) for (let i = 0; i < 2; i++) { const z = nami.z + i * 7; if (z < 1 && z > -120) { const q = clamp(-z / 120, 0, 1), w = 9 + q * 34; Fx.r(nami.x * (1 - q), nami.y + (5 - nami.y) * q, z, w, w, CY, (0.9 - 0.4 * i) * (1 - q * 0.6)); } }
    if (kira) {
      for (let i = 0; i < 4; i++) { const z = kira.z + i * 6; if (z < 1 && z > -125) { const q = clamp(-z / 125, 0, 1), w = 10 + q * 42 + i * 2, x = kira.x * (1 - q), y = kira.y + (5 - kira.y) * q; Fx.r(x, y, z, w, w, i % 2 ? WHITE : GOLD, (1.3 - 0.25 * i) * (1 - q * 0.5), t * 2); for (let j = 0; j < 8; j++) { const a = j * 0.785 + t * 3 + i; Fx.star.add(x + Math.cos(a) * w * 0.46, y + Math.sin(a) * w * 0.46, z, 2.4 + q * 3, 2.4 + q * 3, 1, 0, 0, t * 9 + j, 1, 0.86, 0.3); } } }
      const h = clamp(1 - kira.t / 0.9, 0, 1); if (h > 0) for (let i = 0; i < 12; i++) { const a = i * 0.5236 + t * 1.2, r0 = 4, r1 = 4 + 26 * (1 - h * h); Fx.l(S.px + Math.cos(a) * r0, S.py + Math.sin(a) * r0, S.px + Math.cos(a) * r1, S.py + Math.sin(a) * r1, -4, 0.5 * h, i % 2 ? GOLD : WHITE, 0.8 * h); }      // 光の すじ
    }
    coinB.begin();
    for (const c of coins) { if (c.t < 0) continue; const f = Math.abs(Math.cos(c.a)), q = c.t < 0.12 ? c.t / 0.12 : 1, g = 1.15 + (f > 0.93 ? 1.1 : 0); coinB.add(c.x, c.y, c.z, c.s * q, c.s * q, c.s * q, c.a, 0.18, 0, g, g, g); if (f > 0.95 && c.z < -1) Fx.star.add(c.x + c.s * 0.4, c.y + c.s * 0.4, c.z + 0.6, 1.7, 1.7, 1, 0, 0, c.a, 1, 0.95, 0.7); }
    coinB.end();
    if (okT > 0) { const q = 1 - okT / 0.4; Fx.hr(S.px, S.py, 0, 2 + q * 5, 2 + q * 5, CY, 1 - q); }
  },
  count() { return count; },
};
