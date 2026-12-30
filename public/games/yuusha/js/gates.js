// 門(ゲート): 青(とく)・赤(そん)・紫(のろい)・育つ門(撃つと数字が上がる)。くぐった先頭の位置で決まる。
import * as THREE from '../vendor/three/build/three.module.js';
import { CONFIG } from './config.js';
import { G } from './state.js';
import { Engine } from './engine.js';
import { P, merge, box, cyl, lambert } from './geo.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Party } from './party.js';
import { Skills } from './skills.js';
import { pick, shuffle, wpick } from './util.js';

const COLORS = { blue: '#3aa0ff', red: '#ff4a4a', purple: '#b04aff', grow: '#3ae08a' };
const visuals = [];      // 3つを使い回す
let labelEls = [];

// 門の中身。apply() でききめ。score は自動プレイが選ぶ時の目安
const C = CONFIG.GATE;
const BLUE = {
  atk: { w: 5, text: () => ['こうげき', '+' + Math.round(C.atk * 100) + '%'], apply() { G.gateMods.atk += C.atk; }, score: 8 },
  rate: { w: 5, text: () => ['れんしゃ', '+' + Math.round(C.rate * 100) + '%'], apply() { G.gateMods.rate += C.rate; }, score: 7 },
  multi: { w: 2, ok: () => G.gateMods.multi < 2, text: () => ['たま', '+1'], apply() { G.gateMods.multi += 1; }, score: 9 },
  heal: { w: 3, wf: () => (Party.hpRate() < 0.6 ? 12 : 2), text: () => ['なかま', 'かいふく'], apply() { Party.healAll(C.heal); Sfx.play('heal'); }, score: () => (Party.hpRate() < 0.55 ? 12 : 3) },
  revive: { w: 0, wf: () => (Party.members.some((m) => !m.alive) ? 14 : 0), text: () => ['みんな', 'ふっかつ'], apply() { Party.reviveAll(0.5); Party.healAll(0.2); }, score: 14 },
  mp: { w: 3, text: () => ['MP', '+' + C.mp], apply() { G.mp = Math.min(G.mpMax, G.mp + C.mp); }, score: 4 },
  star: { w: 2.5, ok: () => G.weaponStar < CONFIG.WEAPON_STAR_MAX, text: () => ['ぶき', '★+1'], apply() { Skills.weaponUp(true); }, score: 9 },
  honoo: { w: 1.5, ok: () => Skills.canGain('honoo'), text: () => ['ほのおの', 'ちから'], apply() { Skills.take('honoo', true); }, score: 7 },
  koori: { w: 1.5, ok: () => Skills.canGain('koori'), text: () => ['こおりの', 'ちから'], apply() { Skills.take('koori', true); }, score: 6 },
  ikazuchi: { w: 1.5, ok: () => Skills.canGain('ikazuchi'), text: () => ['いかずちの', 'ちから'], apply() { Skills.take('ikazuchi', true); }, score: 7 },
};
const RED = {
  atk: { text: () => ['こうげき', '-' + Math.round(C.redAtk * 100) + '%'], apply() { G.gateMods.atk -= C.redAtk; } },
  rate: { text: () => ['れんしゃ', '-' + Math.round(C.redRate * 100) + '%'], apply() { G.gateMods.rate -= C.redRate; } },
  hp: { text: () => ['HP', '-20%'], apply() { for (const m of Party.members) if (m.alive) m.hp = Math.max(1, Math.round(m.hp - m.maxHp * 0.2)); } },
};
const CURSE = { text: () => ['てき つよく', 'たから 2ばい'], apply() { G.buffs.curse = true; }, score: 2 };
const GROW = {
  atk: { name: 'こうげき', apply(v) { G.gateMods.atk += v / 100; } },
  rate: { name: 'れんしゃ', apply(v) { G.gateMods.rate += v / 100; } },
};

function makeGate(type, key) {
  if (type === 'blue') { const d = BLUE[key]; return { type, key, d, lines: d.text(), score: typeof d.score === 'function' ? d.score() : d.score }; }
  if (type === 'red') { const d = RED[key]; return { type, key, d, lines: d.text(), score: -10 }; }
  if (type === 'purple') return { type, key: 'curse', d: CURSE, lines: CURSE.text(), score: CURSE.score };
  const d = GROW[key]; return { type: 'grow', key, d, val: C.growStart, lines: [d.name, '+' + C.growStart + '%'], score: 10 };
}
function pickBlue(used) {
  const t = {};
  for (const k in BLUE) { const d = BLUE[k]; if (used.includes(k) || (d.ok && !d.ok())) continue; const w = d.wf ? d.wf() : d.w; if (w > 0) t[k] = w; }
  return wpick(t);
}

export const Gates = {
  row: null,           // { z, gates:[{ x, hw, type, lines, score, … }], kind }
  growing: false,      // 育つ門が出ている(弾が当たるか調べる)

  init() {
    const frameGeo = merge([P(box(0.16, 3.6, 0.3), '#f4f4ff', { p: [-0.46, 1.8, 0] }), P(box(0.16, 3.6, 0.3), '#f4f4ff', { p: [0.46, 1.8, 0] }), P(box(1.08, 0.36, 0.34), '#ffffff', { p: [0, 3.7, 0] }), P(box(1.14, 0.12, 0.4), '#ffd24a', { p: [0, 3.94, 0] })]);
    const host = document.getElementById('gateLabels');
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
      const frame = new THREE.Mesh(frameGeo, mat);
      const pmat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 3.5), pmat); panel.position.y = 1.78;
      const g = new THREE.Group(); g.add(frame, panel); g.visible = false;
      Engine.scene.add(g);
      visuals.push({ g, mat, pmat });
      const el = document.createElement('div'); el.className = 'glabel hidden'; el.innerHTML = '<b></b><i></i>'; host.appendChild(el); labelEls.push(el);
    }
  },
  clear() { this.row = null; this.growing = false; for (const v of visuals) v.g.visible = false; for (const el of labelEls) el.classList.add('hidden'); },

  // kind: 'normal'(青2つ か 3つ=1つは赤か紫) / 'grow'(育つ門2つ) / 'final'(ボスの前。回復が出やすい)
  spawnRow(kind = 'normal') {
    let gates;
    if (kind === 'grow') gates = shuffle(['atk', 'rate']).map((k) => makeGate('grow', k));
    else {
      const three = Math.random() < 0.55, used = [];
      const n = three ? 2 : 2;
      gates = [];
      for (let i = 0; i < n; i++) { const k = pickBlue(used); used.push(k); gates.push(makeGate('blue', k)); }
      if (three) gates.push(Math.random() < 0.3 ? makeGate('purple') : makeGate('red', pick(Object.keys(RED))));
      shuffle(gates);
    }
    const n = gates.length, w = 9.8 / n;
    gates.forEach((g, i) => { g.x = -4.9 + w * (i + 0.5); g.hw = w / 2; });
    this.row = { z: kind === 'grow' ? -74 : -62, gates, kind };
    this.growing = kind === 'grow';
    gates.forEach((g, i) => {
      const v = visuals[i]; v.g.visible = true; v.g.scale.set(g.hw * 2, 1, 1);
      v.mat.color.set(COLORS[g.type]); v.pmat.color.set(COLORS[g.type]);
      const el = labelEls[i]; el.className = 'glabel ' + g.type; el.firstChild.textContent = g.lines[0]; el.lastChild.textContent = g.lines[1];
    });
    for (let i = n; i < 3; i++) { visuals[i].g.visible = false; labelEls[i].classList.add('hidden'); }
  },

  // 育つ門: 弾が通ると数字が上がる(たて だと集まって早い)
  shotCheck(s) {
    const r = this.row; if (!r || s.gateHit) return;
    if (Math.abs(s.z - r.z) > Math.abs(s.vz) * 0.03 + 0.6) return;
    for (let i = 0; i < r.gates.length; i++) {
      const g = r.gates[i];
      if (g.type !== 'grow' || Math.abs(s.x - g.x) > g.hw || g.val >= C.growMax) continue;
      s.gateHit = true;
      g.val = Math.min(C.growMax, g.val + C.growPerHit * Math.max(0.5, Math.min(3, s.dmg / 10)));
      const el = labelEls[i]; el.lastChild.textContent = '+' + Math.floor(g.val) + '%';
      g.pop = 1; Fx.spark(s.x, 1.5, r.z, '#7affb0', 0.7, 0.2); Sfx.play('grow');
      return;
    }
  },

  update(dt) {
    const r = this.row; if (!r) return;
    r.z += G.scroll * dt;
    if (r.z >= 0.2) {
      const l = Party.leader(), x = l ? l.x : 0;
      let best = r.gates[0];
      for (const g of r.gates) if (Math.abs(x - g.x) < Math.abs(x - best.x)) best = g;
      this.pass(best, l);
      r.passed = true;
      this.row = null; this.growing = false;
      for (const v of visuals) v.g.visible = false; for (const el of labelEls) el.classList.add('hidden');
      if (G.hook.gatePassed) G.hook.gatePassed(best);
    }
  },
  pass(g, l) {
    const x = l ? l.x : 0, good = g.type === 'blue' || g.type === 'grow';
    if (g.type === 'grow') g.d.apply(Math.floor(g.val)); else g.d.apply();
    Skills.recalc();
    G.gatesPassed++;
    const text = g.type === 'grow' ? g.d.name + ' +' + Math.floor(g.val) + '%' : g.lines.join(' ');
    Fx.num(x, 2.4, -0.5, text, good ? 'gate' : 'hurt');
    Fx.flash(COLORS[g.type], 0.35, 300); Fx.ringOut(x, 0, 0.5, 4, 0.4, COLORS[g.type]); Fx.pillar(x, 0, COLORS[g.type], 0.5, 2, 8);
    for (const m of Party.alive()) Fx.rise(m.x, m.z, COLORS[g.type], 5);
    Engine.pushIn(1.0); Engine.shake(0.25);
    Sfx.play(good ? 'gate' : 'gatebad');
  },

  draw() {
    const r = this.row; if (!r) return;
    r.gates.forEach((g, i) => {
      const v = visuals[i]; v.g.position.set(g.x, 0, r.z);
      v.pmat.opacity = 0.26 + 0.08 * Math.sin(G.time * 5 + i);
      // 中身の字は 画面の文字で出す(遠くからでも読めるように)
      const el = labelEls[i], p = Engine.toScreen(g.x, 4.5, r.z);
      const far = Math.max(0, Math.min(1, (-r.z - 4) / 50)), sc = (1.05 - far * 0.45) * (g.pop ? 1 + g.pop * 0.25 : 1);
      if (g.pop) g.pop = Math.max(0, g.pop - 0.12);
      if (r.z < -66 || !p.ok) el.classList.add('hidden');
      else { el.classList.remove('hidden'); el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,-100%) scale(' + sc.toFixed(2) + ')'; }
    });
  },
};
