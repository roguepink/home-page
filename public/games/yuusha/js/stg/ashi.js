// 地面モード(走る場面): 門・とびたち。面の表の { t, foot: 1/0 } と { t, gate: [...] } から 使う。くわしくは docs/SPEC-tougou.md
//   S.foot = 1 地面 / 0 空、S.fk = 見た目の まざりぐあい(1 = 地面)。隊の動きは player.js、カメラは core.js が S.fk を見て 変える。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine, Batch } from '../engine.js';
import { P, merge, box, cone } from '../geo.js';
import { C } from './cfg.js';
import { S, View, bendy, lam } from './core.js';
import { Fx, rgb } from './fx.js';
import { Pow } from './power.js';
import { Sfx } from '../sfx.js';
import { clamp, damp } from '../util.js';

// 門の中身。good = よい門 / want = 自動プレイの 好み / grow = うつと 育つ(v が 数字)
const F = C.FOOT;
export const GATES = {
  kougeki: { col: '#1fb06a', grow: true, want: 9, text: (g) => ['こうげき', '+' + Math.floor(g.v) + '%'], do: (g) => { S.atk = Math.min(F.atkMax, S.atk + g.v / 100); } },
  buki: { col: '#2f86f0', want: 8, text: () => ['ぶき', 'Lv +1'], do: () => { if (S.lv < C.WEAPON_MAX) S.lv++; else S.score += 2000; } },
  lock: { col: '#2f86f0', want: 7, text: () => ['ロックオン', '+1'], do: () => { S.lockMax++; } },
  heart: { col: '#f0508a', want: 5, text: () => ['ハート', '+1'], do: () => { if (S.hp < S.hpMax) S.hp++; else S.score += 2000; } },
  ult: { col: '#f08a1f', want: 5, text: () => ['ひっさつ', '+60%'], do: () => { S.ult = Math.min(100, S.ult + 60); } },
  kane: { col: '#d8a010', want: 3, text: () => ['おかね', '+60G'], do: () => { S.goldAdd = (S.goldAdd || 0) + 60; } },
  chikara: { col: '#9a4af0', want: 8, text: (g) => ['ちから', g.p ? g.p.name : 'なし'], do: (g) => { if (g.p) { Pow.take(g.p.id); if (Ashi.onPower) Ashi.onPower(g.p.id); } else S.score += 2000; } },
  yowai: { col: '#e0303a', bad: true, want: -9, text: () => ['こうげき', '-15%'], do: () => { S.atk = Math.max(-0.3, S.atk - 0.15); } },
};

let frameB = null, panelB = null, host = null; const rows = [], els = [];
function label(i) { while (els.length <= i) { const e = document.createElement('div'); e.className = 'mon hidden'; e.innerHTML = '<b></b><i></i>'; host.appendChild(e); els.push(e); } return els[i]; }

export const Ashi = {
  rows, onPower: null,
  init() {
    host = document.getElementById('labels');
    // 門: 2本の柱 + 上の かざり(はば 1・高さ 1 に のばして 使う)
    frameB = new Batch(merge([...[-0.5, 0.5].flatMap((x) => [P(box(0.07, 1, 0.5), '#ffffff', { p: [x, 0.5, 0], shade: 0.75 }), P(box(0.11, 0.06, 0.7), '#d8dcf0', { p: [x, 0.03, 0] }), P(cone(0.07, 0.16, 4), '#fff0a0', { p: [x, 1.12, 0], shade: 1 })]), P(box(1.08, 0.09, 0.6), '#ffffff', { p: [0, 1.0, 0], shade: 0.9 })]), lam(), 12);
    const pg = new THREE.PlaneGeometry(1, 1); pg.translate(0, 0.5, 0);
    panelB = new Batch(pg, bendy(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide, fog: false })), 12);
  },
  reset() { rows.length = 0; for (const e of els) e.classList.add('hidden'); },
  // names = ['kougeki', 'lock', …](左から)。lead 秒あとに 隊の所へ
  add(names, lead) {
    const n = names.length, w = F.X * 2 / n, pw = names.includes('chikara') ? Pow.pick3() : [];
    rows.push({ d: S.dist + lead * S.v, z: -200, gates: names.map((id, i) => ({ id, def: GATES[id], x: -F.X + w * (i + 0.5), hw: w / 2, v: 5, pop: 0, p: id === 'chikara' ? pw.shift() : null })) });
  },
  // いちばん 近い 門の列(自動プレイ用)
  get near() { let b = null; for (const r of rows) if (!r.done && (!b || r.z > b.z)) b = r; return b; },

  update(dt, shots) {
    for (let i = rows.length - 1; i >= 0; i--) {
      const r = rows[i]; r.z = -(r.d - S.dist);
      for (const g of r.gates) if (g.pop > 0) g.pop = Math.max(0, g.pop - dt * 7);
      if (!r.done && r.z > -105 && r.z < -1) for (const s of shots) {
        if (s.gr === r || s.z > r.z || s.vz >= 0) continue; s.gr = r;
        for (const g of r.gates) if (g.def.grow && Math.abs(s.x - g.x) < g.hw && g.v < F.growMax) { g.v = Math.min(F.growMax, g.v + s.dmg * F.grow); g.pop = 1; Fx.spark(s.x, 1.6, r.z + 0.4, '#a0ffc8', 1.3, 0.16); Sfx.play('grow'); break; }
      }
      if (!r.done && r.z >= 0) { r.done = true; let b = r.gates[0]; for (const g of r.gates) if (Math.abs(S.px - g.x) < Math.abs(S.px - b.x)) b = g; if (S.fk > 0.5) this.pass(b); }
      if (r.z > 5) rows.splice(i, 1);
    }
  },
  pass(g) {
    const D = g.def, tx = D.text(g), c = rgb(D.col); D.do(g); g.hit = true; S.gates = (S.gates || 0) + 1;
    Fx.num(S.px, S.py + 1.8, 0, tx.join(' '), D.bad ? 'hurt' : 'big'); Fx.flash(D.col, 0.28, 260);
    Fx.wave(S.px, 0, 0.5, 6, 0.45, D.col); for (let i = 0; i < 12; i++) Fx.spark(S.px + (Math.random() - 0.5) * 3, 0.4, Math.random() * 3, D.col, 1.2, 0.6, 0, 7 + Math.random() * 6, 0);
    Fx.g(S.px, 1.4, 0, 9, c, 0.9); Engine.shake(D.bad ? 0.5 : 0.18); Sfx.play(D.bad ? 'gatebad' : 'gate'); if (!D.bad) S.score += 500;
  },
  // とびたち: 時間が すこし ゆっくりになり、風の輪を ぬけて 空へ
  tobu() {
    S.launch = 1.25; Engine.slow(0.45, 0.55); View.pullBack(1.5, 1.3); Sfx.play('ultready'); Sfx.play('wind'); Fx.flash('#ffffff', 0.35, 420);
    for (let i = 0; i < 4; i++) Fx.wave(S.px, -i * 2, 0.6, 9 + i * 3, 0.6 + i * 0.12, i % 2 ? '#bff4ff' : '#ffffff');
    for (let i = 0; i < 26; i++) Fx.spark(S.px + (Math.random() - 0.5) * 7, 0.4, Math.random() * 5 - 2, i % 3 ? '#dff8ff' : '#ffe9a0', 1.5, 0.9, (Math.random() - 0.5) * 8, 9 + Math.random() * 13, 6);
  },
  // 集めた物の まとめ(とびたつ時に 出す)
  matome() { const a = Math.round(S.atk * 100), o = []; if (a) o.push('こうげき ' + (a > 0 ? '+' : '') + a + '%'); o.push('ぶき Lv' + S.lv); o.push('ロックオン ' + S.lockMax); return o.join(' ・ '); },

  draw(t) {
    frameB.begin(); panelB.begin(); let k = 0;
    for (const r of rows) {
      if (r.z < C.SPAWN_Z || r.z > 4) continue; const u = clamp((r.z + 170) / 30, 0, 1), fade = r.z > 0 ? 1 - r.z / 4 : 1;
      for (const g of r.gates) {
        const c = rgb(g.def.col), h = 4.6 * u * (1 + g.pop * 0.03), w = g.hw * 2 - 0.3, p = 0.8 + 0.14 * Math.sin(t * 5 + g.x);
        frameB.add(g.x, 0, r.z, w, h, 1, 0, 0, 0, 0.35 + c[0], 0.35 + c[1], 0.35 + c[2]); panelB.add(g.x, 0.1, r.z, w * 0.96, h * 0.94, 1, 0, 0, 0, c[0] * p * fade, c[1] * p * fade, c[2] * p * fade);
        if (r.z < -8) Fx.g(g.x, 0.6, r.z, w * 1.1, c, 0.35);
        const e = label(k++), q = View.toScreen(g.x, h + 0.3, r.z), sc = clamp(26 / (14.5 - r.z), 0.42, 1.25) * (1 + g.pop * 0.18), on = r.z > -112 && r.z < -0.5 && q.ok !== false && S.fk > 0.4;
        e.classList.toggle('hidden', !on);
        if (on) { const x = g.def.text(g), key = g.id + x[1]; if (e._k !== key) { e._k = key; e.firstChild.textContent = x[0]; e.lastChild.textContent = x[1]; e.style.background = g.def.col; e.classList.toggle('nagai', x[1].length > 5); } e.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px) translate(-50%,-55%) scale(' + sc.toFixed(3) + ')'; }
      }
    }
    for (; k < els.length; k++) els[k].classList.add('hidden');
    frameB.end(); panelB.end();
  },
  // まざりぐあいを すすめる
  blend(dt) { S.fk = damp(S.fk, S.foot, S.foot ? 3.4 : 2.6, dt); if (Math.abs(S.fk - S.foot) < 0.004) S.fk = S.foot; if (S.launch > 0) S.launch -= dt; },
};
