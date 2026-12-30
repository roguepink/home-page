// 姿の絵: 敵・ボス・仲間の 3D の体を 小さく1枚だけ写して、ずかん・へんせい・ひっさつ で使う(1度写したら おぼえておく)。
//   <img data-pic="enemy:purun"> を置いて Sugata.fill(親) を呼ぶと、1コマに1つずつ 入る(重くしない)。
//   まだ見つけていない物は data-dark="1"(影絵)。むら の間だけ写す(すぐあとに むらを描くので 画面には出ない)。
import * as THREE from '../../vendor/three/build/three.module.js';
import { Engine } from '../engine.js';
import { lambert } from '../geo.js';
import { buildHero, HERO_DEFS } from '../heroes.js';
import { Enemies as RunEnemies } from '../enemies.js';
import { BOSSES } from '../bosses/base.js';
import { DEFS } from './enemy.js';
import { BOSS_DEFS } from './boss.js';

const SIZE = 144, BIG = 560, done = {}, wait = [];
let scene = null, cam = null, dark = null, box = null;

function build(kind, id) {
  const g = new THREE.Group();
  if (kind === 'hero') { const h = buildHero(id); h.armR.rotation.x = -0.5; h.armL.rotation.x = -0.15; g.add(h.group); g.rotation.y = Math.PI + 0.35; g.userData.hero = true; }
  else if (kind === 'enemy') { const d = DEFS[id]; g.add(new THREE.Mesh(d.geo ? d.geo() : RunEnemies.TYPES[d.src].geo(), lambert())); g.rotation.y = 0.4; }
  else { const d = BOSS_DEFS[id], m = BOSSES[d.src].build(lambert().clone()); g.add(m.group); g.rotation.y = 0.35; }
  return g;
}
function shoot(kind, id, isDark, big) {
  const r = Engine.renderer; if (!r) return null;
  if (!scene) {
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 1, 0.1, 200); box = new THREE.Box3();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8088b0, 1.9)); const s = new THREE.DirectionalLight(0xffffff, 1.9); s.position.set(-3, 5, 6); scene.add(s);
    dark = new THREE.MeshBasicMaterial({ color: 0x0c1030 });
  }
  const g = build(kind, id); scene.add(g); g.updateMatrixWorld(true); box.setFromObject(g);
  const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  // 仲間は 顔が 大きく見えるように 上半身。ほかは 体ぜんぶ
  let h = Math.max(s.y, s.x * 0.92) * 1.06; if (kind === 'hero') { h = s.y * 0.74; c.y = box.max.y - h * 0.5 + s.y * 0.02; }
  const D = h / 2 / Math.tan(13 * Math.PI / 180) + s.z * 0.5; cam.position.set(c.x, c.y + h * 0.12, c.z + D); cam.lookAt(c.x, c.y, c.z);
  scene.background = new THREE.Color(isDark ? 0x3a4478 : kind === 'hero' ? HERO_DEFS[id].chip : 0x6a86d8); if (!isDark) scene.background.lerp(new THREE.Color(0x1c2658), kind === 'hero' ? 0.45 : 0.2);
  scene.overrideMaterial = isDark ? dark : null;
  const px = r.getPixelRatio(), n = Math.min(big ? BIG : SIZE, Math.floor(Math.min(Engine.w, Engine.h) * px)), q = n / px;
  r.setViewport(0, 0, q, q); r.setScissor(0, 0, q, q); r.setScissorTest(true); r.render(scene, cam);
  const cv = document.createElement('canvas'); const o = big ? Math.min(BIG, n) : 112; cv.width = cv.height = o; const el = r.domElement;
  cv.getContext('2d').drawImage(el, 0, el.height - n, n, n, 0, 0, o, o);
  r.setScissorTest(false); r.setViewport(0, 0, Engine.w, Engine.h); scene.remove(g);
  if (kind === 'boss') g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); }); else if (kind === 'enemy') g.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  return cv.toDataURL('image/jpeg', 0.86);
}

export const Sugata = {
  // もう写してあれば その絵(無ければ null)
  get(kind, id) { return done[kind + ':' + id + ':'] || null; },
  //   data-big = 大きい絵(ずかんで 押した時)。先に 小さい絵を出しておき、写せたら 入れかえる
  fill(host, first) { if (first) { for (const el of host.querySelectorAll('img[data-big]')) { const k = el.dataset.pic + '::big'; const now = done[k] || done[el.dataset.pic + ':']; if (now) el.src = now; if (!done[k]) wait.unshift([el, k]); } return; } wait.length = 0; for (const el of host.querySelectorAll('img[data-pic]')) { const k = el.dataset.pic + ':' + (el.dataset.dark || ''); if (done[k]) el.src = done[k]; else wait.push([el, k]); } },
  // むらの毎コマ: 1つだけ写す
  step() {
    while (wait.length) {
      const [el, k] = wait.shift(); if (!el.isConnected) continue;
      if (!done[k]) { const [kind, id, d, g] = k.split(':'); try { done[k] = shoot(kind, id, !!d, g === 'big'); } catch (e) { console.warn('絵を 写せませんでした', k, e); continue; } }
      if (done[k]) el.src = done[k]; return;
    }
  },
  // ひっさつの 顔を 先に写しておく(遊びはじめる前)
  ready(ids) { for (const id of ids) if (!done['hero:' + id + ':']) try { done['hero:' + id + ':'] = shoot('hero', id, false); } catch (e) { /* 顔なしで 遊べる */ } },
};
