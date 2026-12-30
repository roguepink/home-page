// むら の場面(3D): 夕方の村の絵(img/bg/mura.jpg)の前で、隊が たき火を かこんでいる。
//   描くのは 50回くらい(軽い)。絵が読めなくても 色の空で動く。main.js が むら の間だけ draw() を呼ぶ。
import * as THREE from '../vendor/three/build/three.module.js';
import { Engine } from './engine.js';
import { buildHero, animHero, HERO_DEFS } from './heroes.js';
import { P, merge, box, cyl, cone, ico, lambert, canvasTex } from './geo.js';

const IMG_ASPECT = 1280 / 714, IMG_CENTER = 0.55;      // 絵の たてよこ と、縦長の画面で見せる まん中(風車と家が入る所)
let scene = null, cam = null, bg = null, fireLight = null, flames = [], glow = null, halo = null, sparks = [];
let heroes = [];        // [{ model, shadow, a, i }]
let key = '', t = 0, shadowTex = null, shadowGeo = null, shadowMat = null;

function build() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1c1838);
  cam = new THREE.PerspectiveCamera(38, 0.56, 0.5, 80);
  scene.add(new THREE.HemisphereLight(0xa89ae0, 0x4a4068, 1.5));
  const sun = new THREE.DirectionalLight(0xffa878, 0.7); sun.position.set(3, 4, -6); scene.add(sun);   // 夕やけの ふちの光
  fireLight = new THREE.PointLight(0xff9a40, 17, 12, 1.5); fireLight.position.set(0, 1.0, 0.2); scene.add(fireLight);
  // 絵(あとから読む。読めたら空の色と入れかえる)
  new THREE.TextureLoader().load('img/bg/mura.jpg', (tex) => { tex.colorSpace = THREE.SRGBColorSpace; bg = tex; scene.background = tex; fit(); }, undefined, () => { /* 絵が無くても動く */ });
  // たき火: 石の輪・まき・ほのお
  const parts = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; parts.push(P(ico(0.17, 0), '#8a8498', { p: [Math.cos(a) * 0.62, 0.08, Math.sin(a) * 0.62], s: [1.2, 0.8, 1], shade: 0.55 })); }
  for (let i = 0; i < 3; i++) parts.push(P(cyl(0.08, 0.09, 1.0, 5), '#6a4628', { p: [0, 0.16, 0], r: [Math.PI / 2 - 0.25, i * 2.1, 0] }));
  scene.add(new THREE.Mesh(merge(parts), lambert()));
  // ほのお(色の三角を ならべて ゆらす)+ うしろの ぼんやりした光
  const fmat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.94, depthWrite: false });
  [['#ffc23a', 0.2, 1.0, 0, 0], ['#ff8a22', 0.19, 0.72, 0.2, 0.06], ['#ff6a1a', 0.18, 0.62, -0.2, 0.02], ['#ffa02a', 0.15, 0.55, 0.05, 0.2], ['#ff5a1a', 0.16, 0.5, -0.06, -0.18]].forEach(([c, r, h, x, z]) => {
    const m = new THREE.Mesh(P(cone(r, h, 5), c, { p: [0, h / 2, 0], shade: 0.78 }), fmat); m.position.set(x, 0.16, z); scene.add(m); flames.push(m);
  });
  const ht = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,220,130,0.8)'); g.addColorStop(0.4, 'rgba(255,150,50,0.3)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: ht, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.position.set(0, 0.7, -0.1); scene.add(halo);
  // 地面にうつる 火のあかり
  const gt = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,170,70,0.75)'); g.addColorStop(0.5, 'rgba(255,120,40,0.25)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  glow = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.5), new THREE.MeshBasicMaterial({ map: gt, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.02; scene.add(glow);
  // 火の粉
  const smat = new THREE.MeshBasicMaterial({ color: 0xffc050, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const sgeo = new THREE.PlaneGeometry(0.07, 0.07);
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(sgeo, smat); m.userData = { p: i / 7, x: (i * 0.37 % 1 - 0.5) * 0.7, s: 0.6 + (i * 0.61 % 1) * 0.7 }; scene.add(m); sparks.push(m); }
  // 足もとの かげ
  shadowTex = canvasTex(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 1, 16, 16, 16); g.addColorStop(0, 'rgba(10,8,30,0.55)'); g.addColorStop(1, 'rgba(10,8,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); });
  shadowGeo = new THREE.PlaneGeometry(1.5, 1.5);
  shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
}

// 絵を 画面いっぱいに(はみ出す分は切る)。カメラは 細い画面ほど引く
function fit() {
  const a = Engine.w / Math.max(1, Engine.h);
  cam.aspect = a;
  // たき火が 画面の上から 3分の2 くらいの所(ボタンの すぐ上の 草の上)に来るように
  const k = 1.12 * Math.max(1, 0.56 / a);
  cam.position.set(0, 5.2 * k, 12.5 * k); cam.lookAt(0, 1.5 * k, 0);
  cam.updateProjectionMatrix();
  if (bg) {
    // 縦長: 絵を 少し大きくして 下に そろえる(下の草はらが たき火の 足もとに来る)
    if (a < IMG_ASPECT) { const ry = 1 / 1.12, rx = a / IMG_ASPECT * ry; bg.repeat.set(rx, ry); bg.offset.set(Math.min(1 - rx, Math.max(0, IMG_CENTER - rx / 2)), 0); }
    else { const ry = IMG_ASPECT / a; bg.repeat.set(1, ry); bg.offset.set(0, 0); }
  }
}

export const MuraScene = {
  // ids = たき火のまわりに立つ仲間(6人まで)、weapon = アレンの ぶき
  set(ids, weapon) {
    if (!scene) build();
    const k = ids.join(',') + '|' + weapon;
    if (k === key) return; key = k;
    for (const h of heroes) { scene.remove(h.model.group); scene.remove(h.shadow); }
    heroes = [];
    const n = ids.length, R = 1.75;
    // 火の むこうがわに 弓なりに並ぶ(顔が こちらを向く)
    const span = n <= 1 ? 0 : Math.min(200, 56 * (n - 1));
    ids.forEach((id, i) => {
      if (!HERO_DEFS[id]) return;
      const deg = n <= 1 ? -32 : -span / 2 + span * i / (n - 1), a = deg * Math.PI / 180;
      const x = Math.sin(a) * R, z = -Math.cos(a) * R * 0.92;
      const model = buildHero(id);
      model.group.position.set(x, 0, z); model.group.rotation.y = Math.atan2(x, z);
      if (id === 'allen' && model.weapons[weapon]) for (const w in model.weapons) model.weapons[w].visible = w === weapon;
      const shadow = new THREE.Mesh(shadowGeo, shadowMat); shadow.rotation.x = -Math.PI / 2; shadow.position.set(x, 0.03, z);
      scene.add(model.group, shadow);
      heroes.push({ model, shadow, i });
    });
  },
  draw(dt) {
    if (!scene) build();
    t += dt;
    if (cam.aspect !== Engine.w / Engine.h) fit();
    const f = 0.86 + 0.1 * Math.sin(t * 11) + 0.06 * Math.sin(t * 23.7);
    fireLight.intensity = 17 * f;
    flames.forEach((m, i) => { const s = 0.85 + 0.2 * Math.sin(t * (9 + i * 2.3) + i * 1.7); m.scale.set(0.9 + 0.12 * Math.sin(t * 7 + i), s, 0.9 + 0.12 * Math.cos(t * 6 + i)); m.rotation.y = t * (1 + i * 0.4); });
    glow.scale.setScalar(0.92 + 0.1 * f); halo.scale.setScalar(0.9 + 0.14 * f); halo.quaternion.copy(cam.quaternion);
    for (const m of sparks) { const u = m.userData, p = (u.p + t * 0.22 * u.s) % 1; m.position.set(u.x * (1 - p * 0.4) + Math.sin(t * 2 + u.p * 9) * 0.12, 0.5 + p * 2.6, 0.1); m.scale.setScalar(1 - p); m.quaternion.copy(cam.quaternion); }
    for (const h of heroes) {
      const md = h.model, ph = t * 1.6 + h.i * 1.3;
      animHero(md, 0, 0, 0);
      md.core.position.y = Math.sin(ph) * 0.018; md.core.rotation.x = 0.03 + Math.sin(ph) * 0.02;       // いきをする
      md.armL.rotation.x = -0.25 + Math.sin(ph) * 0.06; md.armR.rotation.x = -0.45 + Math.sin(ph + 1) * 0.06;
      // ときどき 火に 手を かざす
      const w = (t * 0.13 + h.i * 0.37) % 1; if (w < 0.14) { const k = Math.sin(w / 0.14 * Math.PI); md.armL.rotation.x = -0.25 - k * 1.1; }
    }
    Engine.render(dt, scene, cam);
  },
};
