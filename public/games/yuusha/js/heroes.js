// 仲間: 体の形(低ポリ・2〜2.5頭身)と、自動のこうげき。
//   体は「まん中(体・頭・帽子)」「うで2本」「あし2本」「ぶき」に分けて、走る・ふる動きをつける。手は2本。
import * as THREE from '../vendor/three/build/three.module.js';
import { CONFIG } from './config.js';
import { G } from './state.js';
import { P, merge, box, sph, cyl, cone, ico, lambert } from './geo.js';
import { Shots } from './bullets.js';
import { Enemies } from './enemies.js';
import { Party } from './party.js';
import { FORMS } from './formation.js';
import { Fx } from './fx.js';
import { Sfx } from './sfx.js';
import { Pickups } from './pickups.js';
import { rnd, clamp } from './util.js';

const SKIN = '#ffd9b0', EYE = '#2a2030';

// ---- 体の部品
function coreParts(o) {
  const a = [];
  // 体
  if (o.body === 'armor') { a.push(P(cyl(0.25, 0.3, 0.46, 8), o.c1, { p: [0, 0.53, 0] }), P(sph(0.15, 6, 4), o.c2, { p: [-0.3, 0.72, 0] }), P(sph(0.15, 6, 4), o.c2, { p: [0.3, 0.72, 0] }), P(box(0.5, 0.08, 0.5), o.c2, { p: [0, 0.36, 0] })); }
  else if (o.body === 'robe') { a.push(P(cyl(0.17, 0.36, 0.62, 8), o.c1, { p: [0, 0.45, 0] }), P(cyl(0.19, 0.2, 0.08, 8), o.c2, { p: [0, 0.72, 0] })); }
  else { a.push(P(cyl(0.2, 0.27, 0.42, 8), o.c1, { p: [0, 0.52, 0] }), P(cyl(0.275, 0.275, 0.07, 8), o.c2, { p: [0, 0.4, 0] })); }
  // 頭・目(前 = -z)
  a.push(P(sph(0.3, 9, 7), SKIN, { p: [0, 1.02, 0], shade: 0.85 }));
  a.push(P(box(0.07, 0.11, 0.04), EYE, { p: [-0.11, 1.03, -0.28] }), P(box(0.07, 0.11, 0.04), EYE, { p: [0.11, 1.03, -0.28] }));
  // 帽子・かみ
  const h = o.hat;
  if (h === 'hair') { a.push(P(sph(0.32, 8, 5), o.c3, { p: [0, 1.1, 0.05], s: [1, 0.85, 1] }), P(cone(0.12, 0.3, 4), o.c3, { p: [0, 1.42, 0], r: [0.3, 0, 0] }), P(cone(0.1, 0.26, 4), o.c3, { p: [-0.17, 1.36, 0.05], r: [0.2, 0, 0.5] }), P(cone(0.1, 0.26, 4), o.c3, { p: [0.17, 1.36, 0.05], r: [0.2, 0, -0.5] }), P(box(0.5, 0.06, 0.5), '#ffd24a', { p: [0, 1.17, -0.02], s: [1, 1, 1.02] })); }
  else if (h === 'horn') { a.push(P(sph(0.33, 8, 5), o.c3, { p: [0, 1.12, 0.02], s: [1, 0.8, 1] }), P(cone(0.08, 0.34, 5), '#f4ead0', { p: [-0.3, 1.32, 0], r: [0, 0, 0.7] }), P(cone(0.08, 0.34, 5), '#f4ead0', { p: [0.3, 1.32, 0], r: [0, 0, -0.7] }), P(box(0.08, 0.2, 0.06), o.c3, { p: [0, 1.0, -0.3] })); }
  else if (h === 'witch') { a.push(P(cyl(0.5, 0.5, 0.05, 10), o.c3, { p: [0, 1.24, 0] }), P(cone(0.3, 0.7, 8), o.c3, { p: [0, 1.6, 0.06], r: [0.25, 0, 0] }), P(cyl(0.31, 0.31, 0.08, 8), '#ffd24a', { p: [0, 1.3, 0] }), P(sph(0.3, 7, 5), o.c4 || '#f7c9e0', { p: [0, 0.98, 0.1], s: [1.05, 1, 0.9] })); }
  else if (h === 'mitre') { a.push(P(box(0.42, 0.5, 0.36), o.c3, { p: [0, 1.48, 0], s: [1, 1, 1] }), P(box(0.44, 0.1, 0.38), '#ffd24a', { p: [0, 1.28, 0] }), P(box(0.17, 0.17, 0.03), '#3ab880', { p: [0, 1.54, -0.19] })); }
  else if (h === 'hood') {
    // リーフ: みどりの ずきん + 赤い はね + 金の まえがみ
    a.push(P(cone(0.36, 0.62, 7), o.c3, { p: [0, 1.32, 0.1], r: [0.35, 0, 0] }), P(sph(0.335, 8, 5), o.c3, { p: [0, 1.07, 0.08], s: [1, 0.95, 1] }),
      P(box(0.34, 0.09, 0.06), '#ffe08a', { p: [0, 1.2, -0.27], r: [0.2, 0, 0] }), P(cone(0.06, 0.42, 4), '#ff5a4a', { p: [0.27, 1.42, 0.02], r: [0, 0, -0.5] }), P(ico(0.07, 0), '#ffd24a', { p: [0, 0.76, -0.2], shade: 1 }));
  } else if (h === 'bandana') {
    // ジン: オレンジの バンダナ(うしろに たれる)+ くちもとの ぬの
    a.push(P(sph(0.318, 8, 5), o.c3, { p: [0, 1.11, 0.02], s: [1, 0.72, 1] }), P(box(0.09, 0.36, 0.05), o.c3, { p: [0.1, 0.95, 0.33], r: [0.45, 0, 0.2] }), P(box(0.08, 0.28, 0.05), o.c3, { p: [-0.06, 0.98, 0.34], r: [0.6, 0, -0.25] }),
      P(box(0.42, 0.13, 0.3), '#3a3a4a', { p: [0, 0.9, -0.13] }), P(ico(0.05, 0), '#ffe06a', { p: [0.24, 1.13, -0.2], shade: 1 }));
  } else if (h === 'ribbon') {
    // ルル: おだんごの かみ + 大きい リボン + うしろで ゆれる かみ
    a.push(P(sph(0.33, 8, 5), o.c3, { p: [0, 1.1, 0.05], s: [1, 0.85, 1] }), P(sph(0.15, 6, 5), o.c3, { p: [-0.26, 1.34, 0.08] }), P(sph(0.15, 6, 5), o.c3, { p: [0.26, 1.34, 0.08] }),
      P(cone(0.14, 0.3, 4), '#ff4a8a', { p: [-0.16, 1.42, -0.08], r: [0, 0, 1.25] }), P(cone(0.14, 0.3, 4), '#ff4a8a', { p: [0.16, 1.42, -0.08], r: [0, 0, -1.25] }), P(ico(0.07, 0), '#ffe06a', { p: [0, 1.42, -0.1], shade: 1 }),
      P(cone(0.13, 0.5, 5), o.c3, { p: [0, 0.82, 0.36], r: [Math.PI - 0.3, 0, 0] }));
  } else if (h === 'dragon') {
    // ドラコ: りゅうの かぶと + 右の かたに 子りゅう(あたま・つの・はね・しっぽ)
    a.push(P(sph(0.335, 8, 5), o.c3, { p: [0, 1.12, 0.02], s: [1, 0.8, 1] }), P(box(0.06, 0.3, 0.52), o.c2, { p: [0, 1.36, 0.02] }), P(cone(0.07, 0.3, 4), '#f4ead0', { p: [-0.26, 1.36, 0.06], r: [0.3, 0, 0.5] }), P(cone(0.07, 0.3, 4), '#f4ead0', { p: [0.26, 1.36, 0.06], r: [0.3, 0, -0.5] }),
      P(sph(0.17, 7, 5), '#ff8a3a', { p: [0.42, 0.98, 0.06], s: [1, 0.95, 1.1] }), P(sph(0.12, 6, 5), '#ffa04a', { p: [0.42, 0.95, -0.12], s: [0.9, 0.8, 1.2] }), P(sph(0.14, 6, 4), '#ff8a3a', { p: [0.43, 0.8, 0.14] }),
      P(sph(0.035, 4, 3), EYE, { p: [0.35, 1.03, -0.07] }), P(sph(0.035, 4, 3), EYE, { p: [0.49, 1.03, -0.07] }), P(cone(0.04, 0.14, 4), '#fff0c0', { p: [0.35, 1.15, 0.1] }), P(cone(0.04, 0.14, 4), '#fff0c0', { p: [0.49, 1.15, 0.1] }),
      P(box(0.26, 0.03, 0.2), '#ffc04a', { p: [0.6, 0.98, 0.2], r: [0.3, 0, -0.6] }), P(box(0.26, 0.03, 0.2), '#ffc04a', { p: [0.28, 0.98, 0.24], r: [0.3, 0, 0.6] }), P(cone(0.05, 0.3, 4), '#ff8a3a', { p: [0.44, 0.72, 0.32], r: [-1.9, 0, 0] }));
  }
  // せなか
  if (o.back === 'cape') a.push(P(box(0.46, 0.56, 0.05), o.c4, { p: [0, 0.5, 0.25], r: [0.25, 0, 0] }));
  if (o.back === 'shield') a.push(P(cyl(0.3, 0.3, 0.07, 8), o.c4, { p: [0, 0.56, 0.3], r: [Math.PI / 2, 0, 0] }), P(cyl(0.1, 0.1, 0.09, 6), '#ffd24a', { p: [0, 0.56, 0.31], r: [Math.PI / 2, 0, 0] }));
  if (o.back === 'quiver') a.push(P(cyl(0.09, 0.09, 0.52, 6), '#7a4a2a', { p: [0.1, 0.6, 0.27], r: [0, 0, 0.4] }), P(box(0.03, 0.2, 0.03), '#ffe08a', { p: [-0.04, 0.92, 0.27], r: [0, 0, 0.4] }), P(box(0.03, 0.2, 0.03), '#ff5a4a', { p: [0.02, 0.94, 0.3], r: [0, 0, 0.3] }), P(box(0.4, 0.5, 0.04), '#3a7a2a', { p: [0, 0.48, 0.22], r: [0.22, 0, 0] }));
  if (o.back === 'pouch') a.push(P(box(0.2, 0.2, 0.16), '#8a5a2a', { p: [-0.26, 0.4, 0.12] }), P(box(0.21, 0.06, 0.17), '#ffd24a', { p: [-0.26, 0.47, 0.12] }), P(box(0.5, 0.06, 0.06), '#f0a03a', { p: [0, 0.62, -0.19], r: [0, 0, 0.5] }));
  if (o.back === 'sash') a.push(P(cyl(0.38, 0.4, 0.07, 8), '#ffe06a', { p: [0, 0.17, 0] }), P(box(0.07, 0.4, 0.04), '#ff4a8a', { p: [0.2, 0.44, 0.2], r: [0.3, 0, -0.3] }), P(box(0.07, 0.4, 0.04), '#ff4a8a', { p: [-0.2, 0.44, 0.2], r: [0.3, 0, 0.3] }));
  if (o.back === 'dcape') a.push(P(box(0.5, 0.5, 0.05), '#5a1a14', { p: [0, 0.5, 0.27], r: [0.25, 0, 0] }), P(box(0.5, 0.06, 0.06), '#ffb03a', { p: [0, 0.74, 0.22] }));
  return merge(a);
}
const armGeo = (c) => merge([P(cyl(0.075, 0.07, 0.3, 6), c, { p: [0, -0.15, 0] }), P(sph(0.085, 6, 4), SKIN, { p: [0, -0.32, 0] })]);
const legGeo = (c) => merge([P(box(0.15, 0.26, 0.17), c, { p: [0, -0.13, 0] }), P(box(0.17, 0.09, 0.24), '#5a3a20', { p: [0, -0.275, -0.03] })]);
// ぶき(右手に持つ。手の位置が原点・上が刃)
const WEAPONS = {
  ken: () => merge([P(box(0.07, 0.62, 0.03), '#e8f0ff', { p: [0, 0.4, 0], shade: 0.9 }), P(box(0.26, 0.06, 0.07), '#ffd24a', { p: [0, 0.07, 0] }), P(box(0.05, 0.14, 0.05), '#7a4a2a', { p: [0, -0.02, 0] })]),
  yumi: () => merge([P(box(0.04, 0.34, 0.04), '#9a6a3a', { p: [0, 0.2, -0.08], r: [0.5, 0, 0] }), P(box(0.04, 0.34, 0.04), '#9a6a3a', { p: [0, -0.2, -0.08], r: [-0.5, 0, 0] }), P(box(0.015, 0.7, 0.015), '#fff', { p: [0, 0, 0.02] })]),
  boom: () => merge([P(box(0.38, 0.05, 0.1), '#ffb03a', { p: [0.13, 0.2, 0], r: [0, 0, 0.5] }), P(box(0.38, 0.05, 0.1), '#ffb03a', { p: [-0.13, 0.2, 0], r: [0, 0, -0.5] })]),
  axe: () => merge([P(cyl(0.035, 0.035, 0.9, 5), '#7a4a2a', { p: [0, 0.3, 0] }), P(box(0.36, 0.3, 0.05), '#d0d8e8', { p: [0.16, 0.62, 0], shade: 0.8 }), P(box(0.16, 0.2, 0.05), '#d0d8e8', { p: [-0.1, 0.62, 0], shade: 0.8 })]),
  staff: (c) => merge([P(cyl(0.03, 0.03, 0.95, 5), '#7a4a2a', { p: [0, 0.3, 0] }), P(ico(0.13, 0), c || '#ff6ad5', { p: [0, 0.85, 0], shade: 1 })]),
  mace: () => merge([P(cyl(0.03, 0.03, 0.9, 5), '#f4ead0', { p: [0, 0.3, 0] }), P(cyl(0.14, 0.14, 0.04, 8), '#ffd24a', { p: [0, 0.82, 0], r: [Math.PI / 2, 0, 0] }), P(ico(0.07, 0), '#7ae0ff', { p: [0, 0.82, 0], shade: 1 })]),
  dagger: () => merge([P(box(0.05, 0.3, 0.02), '#e8f0ff', { p: [0, 0.2, 0] }), P(box(0.14, 0.04, 0.05), '#444', { p: [0, 0.05, 0] })]),
  fan: () => merge([-0.7, -0.35, 0, 0.35, 0.7].map((a, i) => P(box(0.09, 0.34, 0.015), i % 2 ? '#ffe06a' : '#ff7ab0', { p: [Math.sin(a) * 0.17, 0.05 + Math.cos(a) * 0.17, 0], r: [0, 0, -a], shade: 0.95 })).concat([P(ico(0.04, 0), '#ffd24a', { p: [0, 0.04, 0] })])),
  longbow: () => merge([P(box(0.045, 0.42, 0.045), '#3a8a3a', { p: [0, 0.24, -0.1], r: [0.5, 0, 0] }), P(box(0.045, 0.42, 0.045), '#3a8a3a', { p: [0, -0.24, -0.1], r: [-0.5, 0, 0] }), P(box(0.06, 0.14, 0.06), '#ffd24a', { p: [0, 0, -0.2] }), P(box(0.015, 0.84, 0.015), '#fff', { p: [0, 0, 0.02] }), P(box(0.02, 0.02, 0.36), '#ffe08a', { p: [0, 0, -0.1] })]),
  spear: () => merge([P(cyl(0.03, 0.03, 1.25, 5), '#5a3a20', { p: [0, 0.4, 0] }), P(cone(0.08, 0.3, 4), '#ffe0a0', { p: [0, 1.17, 0], shade: 1 }), P(box(0.24, 0.16, 0.02), '#e0403a', { p: [0.13, 0.9, 0] })]),
};

// ---- 仲間の一覧(名前・役・色・加入する章・体の作り)。数字(HP・こうげき)は config.js
export const HERO_DEFS = {
  allen: { name: 'アレン', role: 'ゆうしゃ', chip: '#3a7bf0', joinCh: 1, look: { body: 'tunic', hat: 'hair', back: 'cape', c1: '#3a6cf0', c2: '#ffd24a', c3: '#f5b731', c4: '#e0403a', arm: '#3a6cf0', leg: '#2a3a70' }, weapons: ['ken', 'yumi', 'boom'] },
  garudo: { name: 'ガルド', role: 'せんし', chip: '#c0c8d8', joinCh: 2, big: 1.14, look: { body: 'armor', hat: 'horn', back: 'shield', c1: '#aab4c8', c2: '#7a8498', c3: '#8a94a8', c4: '#b0483a', arm: '#aab4c8', leg: '#5a6478' }, weapons: ['axe'] },
  mina: { name: 'ミーナ', role: 'まほうつかい', chip: '#b06af0', joinCh: 3, big: 0.95, look: { body: 'robe', hat: 'witch', c1: '#8a4ad8', c2: '#ffd24a', c3: '#5a2aa8', c4: '#ffb0d0', arm: '#8a4ad8', leg: '#3a2060' }, weapons: ['staff'] },
  clif: { name: 'テオ', role: 'そうりょ', chip: '#5ad8a0', joinCh: 4, look: { body: 'robe', hat: 'mitre', c1: '#f4f4ff', c2: '#3ab880', c3: '#fbfbff', arm: '#f4f4ff', leg: '#4a6a5a' }, weapons: ['mace'] },
  // ここから下の4人は、5〜8章クリアで むら で選べるようになる
  leaf: { name: 'リーフ', role: 'ゆみつかい', chip: '#7ac84a', joinCh: 5, look: { body: 'tunic', hat: 'hood', back: 'quiver', c1: '#5a9a3a', c2: '#7a4a2a', c3: '#3a7a2a', arm: '#5a9a3a', leg: '#4a3a20' }, weapons: ['longbow'] },
  jin: { name: 'ジン', role: 'とうぞく', chip: '#f0a03a', joinCh: 6, big: 0.95, look: { body: 'tunic', hat: 'bandana', back: 'pouch', c1: '#4a4a5a', c2: '#f0a03a', c3: '#f0a03a', arm: '#4a4a5a', leg: '#2a2a3a' }, weapons: ['dagger'], weaponL: 'dagger' },
  lulu: { name: 'ルル', role: 'おどりこ', chip: '#ff7ab0', joinCh: 7, big: 0.95, look: { body: 'robe', hat: 'ribbon', back: 'sash', c1: '#ff9ac0', c2: '#ffe06a', c3: '#ffb03a', arm: '#ffd9b0', leg: '#d05a8a' }, weapons: ['fan'], weaponL: 'fan' },
  drako: { name: 'ドラコ', role: 'りゅうつかい', chip: '#f0603a', joinCh: 8, big: 1.05, look: { body: 'armor', hat: 'dragon', back: 'dcape', c1: '#b0402a', c2: '#ffb03a', c3: '#7a2a1a', arm: '#b0402a', leg: '#4a2a1a' }, weapons: ['spear'] },
};
export const HERO_ORDER = ['allen', 'garudo', 'mina', 'clif', 'leaf', 'jin', 'lulu', 'drako'];

const geoCache = {};
let coffinGeo = null;

// 体を作る(同じ人は形を使い回す)
export function buildHero(id) {
  const def = HERO_DEFS[id], o = def.look;
  const gc = geoCache[id] || (geoCache[id] = { core: coreParts(o), arm: armGeo(o.arm), leg: legGeo(o.leg), weapons: {} });
  const mat = lambert();
  const group = new THREE.Group();
  const core = new THREE.Mesh(gc.core, mat);
  const armL = new THREE.Mesh(gc.arm, mat), armR = new THREE.Mesh(gc.arm, mat);
  armL.position.set(-0.3, 0.7, 0); armR.position.set(0.3, 0.7, 0);
  const legL = new THREE.Mesh(gc.leg, mat), legR = new THREE.Mesh(gc.leg, mat);
  legL.position.set(-0.11, 0.32, 0); legR.position.set(0.11, 0.32, 0);
  const weapons = {};
  for (const w of def.weapons) {
    const g = gc.weapons[w] || (gc.weapons[w] = WEAPONS[w](id === 'mina' ? '#ff6ad5' : null));
    const m = new THREE.Mesh(g, mat); m.position.set(0, -0.32, 0); m.rotation.x = -1.2;
    armR.add(m); weapons[w] = m; m.visible = false;
  }
  weapons[def.weapons[0]].visible = true;
  if (def.weaponL) { const g = gc.weapons[def.weaponL] || (gc.weapons[def.weaponL] = WEAPONS[def.weaponL]()); const m = new THREE.Mesh(g, mat); m.position.set(0, -0.32, 0); m.rotation.x = -1.2; armL.add(m); }      // 左手にも持つ人(手は2本。右と左に1つずつ)
  group.add(core, armL, armR, legL, legR);
  group.scale.setScalar(1.3 * (def.big || 1));
  return { group, core, armL, armR, legL, legR, weapons };
}
// ひつぎ(倒れた仲間。隊のうしろをついてくる)
export function buildCoffin() {
  if (!coffinGeo) coffinGeo = merge([P(box(0.62, 0.4, 1.25), '#6a4628', { p: [0, 0.32, 0] }), P(box(0.68, 0.08, 1.31), '#8a5e36', { p: [0, 0.55, 0] }), P(box(0.3, 0.03, 0.3), '#ffd24a', { p: [0, 0.6, -0.2], r: [0, Math.PI / 4, 0] }), P(box(0.7, 0.1, 0.1), '#3a2a18', { p: [0, 0.12, -0.4] }), P(box(0.7, 0.1, 0.1), '#3a2a18', { p: [0, 0.12, 0.4] })]);
  const m = new THREE.Mesh(coffinGeo, lambert()); m.visible = false; m.scale.setScalar(1.1);
  return m;
}

// 走る・ふる動き(t = 走りの時間、swing = ふった直後 1 → 0)
export function animHero(h, t, swing, run = 1) {
  const s = Math.sin(t * 13) * run, c = Math.cos(t * 13) * run;
  h.legL.rotation.x = s * 0.95; h.legR.rotation.x = -s * 0.95;
  h.armL.rotation.x = -s * 0.8;
  h.armR.rotation.x = swing > 0 ? -2.6 + (1 - swing) * 2.9 : s * 0.5 - 0.3;
  h.core.position.y = Math.abs(c) * 0.05;
  h.core.rotation.x = -0.12 * run;
}

// ---- 自動のこうげき(仲間ごと)。m = 仲間、dt = 時間。Party が呼ぶ
const form = () => FORMS[Party.form];
const baseDmg = (m) => m.def.stat.atk * G.mods.atk * (G.buffs.atkT > 0 ? 1.3 : 1) * form().dmg;
const rate = () => G.mods.rate;
// n 個を左右に並べるときの x のずれ
const lanes = (n, i, spread) => (i - (n - 1) / 2) * spread;

export const ATTACK = {
  allen(m, dt) {
    m.cd -= dt * rate(); if (m.cd > 0) return;
    const f = form(), star = G.weaponStar, sm = 1 + (star - 1) * CONFIG.WEAPON_STAR_ATK;
    const n = 1 + G.mods.multi + (star >= 3 ? 1 : 0) + (star >= 5 ? 1 : 0);
    const d = baseDmg(m) * sm;
    m.swing = 1;
    if (G.weapon === 'ken') {
      m.cd = 0.55;
      for (let i = 0; i < n; i++) Shots.fire({ kind: 'slash', x: m.x + lanes(n, i, f.spread), z: m.z - 0.8, vz: -24, dmg: d, hw: 1.05 * f.width, hd: 0.5, pierce: 2 + G.mods.pierce, life: 0.62, color: G.mods.burn ? '#ff9a3a' : '#bfe6ff', el: true });
      Sfx.play('slash');
    } else if (G.weapon === 'yumi') {
      m.cd = 0.36;
      for (let i = 0; i < n; i++) { const a = lanes(n, i, f.fan + 0.02); Shots.fire({ kind: 'arrow', x: m.x + lanes(n, i, 0.35), z: m.z - 0.8, vx: Math.sin(a) * 42, vz: -Math.cos(a) * 42, dmg: d * 0.8, hw: 0.3, hd: 0.9, pierce: 3 + G.mods.pierce, life: 1.3, color: G.mods.ice ? '#9ae6ff' : '#ffffc0', el: true }); }
      Sfx.play('arrow');
    } else {
      m.cd = 0.95;
      for (let i = 0; i < n; i++) Shots.fire({ kind: 'boom', x: m.x, z: m.z - 0.6, vx: lanes(n, i, 5) + rnd(-1, 1), vz: -17, dmg: d * 0.7, hw: 0.55, hd: 0.55, pierce: 99, life: 2.6, home: 5, back: true, owner: m, color: '#ffb03a', el: true, rehit: 0.45 });
      Sfx.play('boom');
    }
  },
  garudo(m, dt) {
    m.cd -= dt * rate(); m.spinCd -= dt;
    const d = baseDmg(m) * (1 + 0.4 * G.mods.garudo);
    if (m.spinCd <= 0 && Enemies.nearest(m.x, m.z, 4.2)) {
      // かいてんぎり
      m.spinCd = CONFIG.SPIN_CD - G.mods.garudo; m.spin = 0.5; m.swing = 1;
      Enemies.hitCircle(m.x, m.z, 3.4, d * 2.4, { kb: 4 });
      Fx.ringOut(m.x, m.z, 0.6, 3.6, 0.3, '#ffd080'); Sfx.play('axe');
      return;
    }
    if (m.cd > 0) return;
    m.cd = 1.25; m.swing = 1;
    // 近くをなぎ払う + 前へ飛ぶ「かぜきり」
    Enemies.hitCircle(m.x, m.z - 1.2, 2.5, d * 1.5, { kb: 2 });
    Shots.fire({ kind: 'slash', x: m.x, z: m.z - 1, vz: -20, dmg: d, hw: 1.3 * form().width, hd: 0.6, pierce: 1 + G.mods.pierce, life: 0.85, color: '#ffd080', el: true });
    Sfx.play('axe');
  },
  mina(m, dt) {
    m.cd -= dt * rate(); if (m.cd > 0) return;
    const t = Enemies.nearest(m.x, m.z - 4, 40); if (!t) { m.cd = 0.2; return; }
    m.cd = 0.9; m.swing = 1;
    const n = 1 + G.mods.mina, col = G.mods.burn ? '#ff8a3a' : G.mods.ice ? '#7ad8ff' : G.mods.chain ? '#fff06a' : '#ff6ad5';
    for (let i = 0; i < n; i++) Shots.fire({ kind: 'orb', x: m.x, z: m.z - 0.6, y: 1.5, vx: lanes(n, i, 6) + rnd(-2, 2), vz: -14, dmg: baseDmg(m) * 1.3, hw: 0.45, hd: 0.45, pierce: 0, life: 3, home: 7, color: col, el: true });
    Sfx.play('magic');
  },
  clif(m, dt) {
    m.cd -= dt * rate(); m.cureCd -= dt; m.reviveCd -= dt;
    if (m.cureCd <= 0) {
      // キュア: いちばん へった仲間を回復
      const t = Party.mostHurt();
      if (t && t.hp < t.maxHp * 0.8) { m.cureCd = CONFIG.CURE_CD - G.mods.clif; Party.heal(t, t.maxHp * (CONFIG.CURE_HEAL + 0.08 * G.mods.clif)); m.swing = 1; Sfx.play('heal'); }
      else m.cureCd = 1;
    }
    if (m.reviveCd <= 0) {
      // リヴァイブ: 倒れた仲間を たまに 生き返らせる
      const dead = Party.members.find((x) => !x.alive);
      if (dead) { m.reviveCd = CONFIG.REVIVE_CD; Party.revive(dead, CONFIG.REVIVE_HP); } else m.reviveCd = 3;
    }
    if (m.cd > 0) return;
    const t = Enemies.nearest(m.x, m.z - 4, 36); if (!t) { m.cd = 0.2; return; }
    m.cd = 1.1; m.swing = 1;
    const dx = t.x - m.x, dz = t.z - m.z, l = Math.hypot(dx, dz) || 1;
    Shots.fire({ kind: 'orb', x: m.x, z: m.z - 0.6, y: 1.3, vx: dx / l * 20, vz: dz / l * 20, dmg: baseDmg(m), hw: 0.45, hd: 0.45, pierce: 1, life: 2.2, color: '#c8ffe0', el: true });
    Sfx.play('magic');
  },
  // リーフ: いちばん遠くの敵を ねらいうち(空の敵に 1.6倍)。4発めは 光る「つらぬきの や」(一直線に全部つらぬく)
  leaf(m, dt) {
    m.cd -= dt * rate(); if (m.cd > 0) return;
    let t = null; for (const e of G.enemies) if (!e.dead && !e.hidden && e.z < m.z - 2 && e.z > -52 && (!t || (e.fly && !t.fly) || (e.fly === t.fly && e.z < t.z))) t = e;
    if (!t) { m.cd = 0.2; return; }
    m.cd = 1.6; m.swing = 1; m.shotN = (m.shotN || 0) + 1;
    const big = m.shotN % 4 === 0, dx = t.x - m.x, dz = t.z - m.z, l = Math.hypot(dx, dz) || 1, d = baseDmg(m) * (t.fly ? 1.6 : 1);
    Shots.fire({ kind: 'arrow', x: m.x, z: m.z - 0.8, vx: dx / l * 58, vz: dz / l * 58, dmg: d * (big ? 1.7 : 1), hw: big ? 0.6 : 0.36, hd: 1, pierce: big ? 99 : 1 + G.mods.pierce, life: 1.2, color: big ? '#f0ffb0' : '#b0ff7a', el: true });
    m.aim = { x: t.x, z: t.z, t: big ? 0.28 : 0.16, big };
    if (big) { Fx.ringOut(m.x, m.z, 0.3, 1.6, 0.25, '#d0ff9a'); Sfx.play('crit'); } else Sfx.play('arrow');
  },
  // ジン: 両手の短剣を かわるがわる 速く投げる。ときどき おたからを 見つける(G が ふえる・ミミッカを見やぶる)
  jin(m, dt) {
    m.cd -= dt * rate(); if (m.cd > 0) return;
    m.cd = 0.28; m.shotN = (m.shotN || 0) + 1; const side = m.shotN % 2 ? 1 : -1;
    if (side > 0) m.swing = 1; else m.swingL = 1;
    const t = Enemies.nearest(m.x, m.z - 5, 13), vx = t ? clamp((t.x - m.x) * 2.6, -9, 9) : side * rnd(0.5, 3) * form().width;
    Shots.fire({ kind: 'arrow', x: m.x + side * 0.3, z: m.z - 0.6, vx, vz: -36, dmg: baseDmg(m), hw: 0.3, hd: 0.5, pierce: G.mods.pierce, life: 0.8, color: '#ffe0a0', el: true });
    if (m.shotN % 5 === 0) Sfx.play('arrow');
    if (m.shotN % 26 === 0 && t) { Pickups.drop('gold', t.x, t.z, 2 + G.chNo); Fx.num(t.x, 1.6, t.z, 'おたから!', 'gold'); }
  },
  // ルル: まわりを回る2枚の刃 + おどりながら 扇を投げる。いるだけで 全員のこうげきが 10% 速い(skills.js)
  lulu(m, dt) {
    m.orb = (m.orb || 0) + dt * 5.2; m.cd -= dt * rate(); m.tick = (m.tick || 0) - dt; m.danceCd = (m.danceCd == null ? 5 : m.danceCd) - dt;
    if (m.tick <= 0) { m.tick = 0.28; for (let i = 0; i < 2; i++) { const a = m.orb + i * Math.PI; Enemies.hitCircle(m.x + Math.cos(a) * 2.0, m.z + Math.sin(a) * 2.0, 1.0, baseDmg(m) * 1.2, { kb: 1 }); } }
    if (m.danceCd <= 0) { m.danceCd = 7; m.spin = 0.55; for (const p of Party.alive()) Fx.rise(p.x, p.z, '#ff9ad0', 3, 0.4); }
    if (m.cd > 0) return;
    const t = Enemies.nearest(m.x, m.z - 4, 22); if (!t) { m.cd = 0.2; return; }
    m.cd = 0.8; m.shotN = (m.shotN || 0) + 1; if (m.shotN % 2) m.swing = 1; else m.swingL = 1;
    Shots.fire({ kind: 'boom', x: m.x, z: m.z - 0.6, vx: clamp((t.x - m.x) * 1.2, -8, 8), vz: -19, dmg: baseDmg(m) * 1.5, hw: 0.6, hd: 0.6, pierce: 99, life: 1.7, home: 4, back: true, owner: m, color: '#ff8ac8', el: true, rehit: 0.5 });
    Sfx.play('boom');
  },
  // ドラコ: 肩の子竜が 近くの敵へ ほのおの ブレス(まっすぐ のびる はんいこうげき・もえる)
  drako(m, dt) {
    m.cd -= dt * rate(); if (m.fireT > 0) m.fireT -= dt; if (m.cd > 0) return;
    const t = Enemies.nearest(m.x, m.z - 3, 10.5); if (!t) { m.cd = 0.2; return; }
    m.cd = 1.0; m.swing = 1; m.fireT = 0.42; m.fx = t.x; m.fz = t.z;
    const d = baseDmg(m) * 1.25, sx = m.x + 0.5, sz = m.z - 0.3;
    for (const k of [0.45, 0.75, 1.05]) Enemies.hitCircle(sx + (t.x - sx) * k, sz + (t.z - sz) * k, 1.0 + k * 0.9, d * (k > 1 ? 1 : 0.5), { burn: 1, quiet: k < 1 });
    Sfx.play('fire');
  },
};

// ---- 仲間ごとの「見える効果」(Party.draw から毎コマ呼ばれる。止まっている間も出る)
const C_LEAF = [0.7, 1, 0.45], C_FAN = [1, 0.5, 0.75], C_FIRE = [1, 0.5, 0.12], C_FIRE2 = [1, 0.9, 0.4];
export const HERO_DRAW = {
  leaf(m) { const a = m.aim; if (a && a.t > 0) { a.t -= 0.016; Fx.seg(m.x, 0.9, m.z - 0.6, a.x, a.z, a.big ? 0.5 : 0.16, C_LEAF, a.big ? 1.2 : 0.6); if (a.big) Fx.g(m.x, 1, m.z - 0.7, 1.6, C_LEAF, 1); } },
  jin(m) { m.model.armL.rotation.x = m.swingL > 0 ? -2.6 + (1 - m.swingL) * 2.9 : m.model.armL.rotation.x; if (m.swingL > 0) m.swingL -= 0.09; },
  lulu(m, t) {
    const o = m.orb || 0;
    for (let i = 0; i < 2; i++) { const a = o + i * Math.PI, x = m.x + Math.cos(a) * 2.0, z = m.z + Math.sin(a) * 2.0; Fx.cres.add(x, 0.75, z, 1.9, 1, 1.1, -a + Math.PI, 0, 0, 1.2, 0.5, 0.85); Fx.g(x, 0.75, z, 0.9, C_FAN, 0.8); }
    m.model.armL.rotation.x = m.swingL > 0 ? -2.6 + (1 - m.swingL) * 2.9 : -1.9 + Math.sin(t * 6) * 0.5; if (m.swingL > 0) m.swingL -= 0.09;
    m.model.armL.rotation.z = -0.5; m.model.core.rotation.z = Math.sin(t * 6) * 0.08;
  },
  drako(m, t) {
    Fx.g(m.x + 0.56, 1.3, m.z - 0.2, 0.5 + 0.1 * Math.sin(t * 9), C_FIRE, 0.5);      // 子竜の 口もとの 火
    if (!(m.fireT > 0)) return;
    const k = 1 - m.fireT / 0.42, sx = m.x + 0.56, sz = m.z - 0.3;
    for (let i = 1; i <= 7; i++) { const u = i / 7 * Math.min(1, k * 2.2 + 0.25) * 1.08, w = (0.5 + u * 1.9) * (1 - k * 0.5); Fx.g(sx + (m.fx - sx) * u + Math.sin(t * 40 + i) * 0.15, 1.25 - u * 0.55, sz + (m.fz - sz) * u, w, i % 2 ? C_FIRE : C_FIRE2, 1 - k * 0.6); }
  },
};
