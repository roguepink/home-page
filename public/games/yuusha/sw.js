'use strict';
/* 電波がなくても遊べるようにする(ホーム画面に入れたあと、オフラインでも起動する)。
   - 最初に覚える物(CORE)は 動かすのに要る物だけ。音楽と章の絵は、開いたとき・鳴らしたときに覚える。
   - 章やボスのファイルを足しても ここを直さなくてよい: ページが「いま読んだファイルの一覧」を送ってくるので、それも覚える(warm)。
   - プログラム(html・js・css)は、開くたびに まずネットで最新を取りにいく(つながらなければ 覚えている物)。
   - 絵と音楽は 覚えている物を先に出す(通信を使わない)。絵・音楽を入れかえたら VERSION を1つ上げる(古い覚えを 一斉に捨てる)。
   - おまけの むかしの 2D 版(classic/)も 同じ仕組みで動く(前の 走る版 hashiru.html は ファイルだけ 残っている。入り口は 無い)。 */
const VERSION = 'dorakue-v3-15';
const CORE = ['./', 'index.html', 'install.js', 'manifest.webmanifest', 'css/stg.css',
  'vendor/three/build/three.module.js', 'vendor/three/build/three.core.js',
  'js/stg/main.js', 'js/engine.js', 'js/config.js', 'js/util.js', 'js/audio.js', 'js/save.js', 'js/sfx.js', 'js/stg/cfg.js', 'js/stg/core.js', 'js/stg/fx.js',
  'js/geo.js', 'js/stg/scene.js', 'js/world.js', 'js/fx.js', 'js/state.js', 'js/stg/objs.js', 'js/stg/enemy.js', 'js/enemies.js', 'js/party.js', 'js/heroes.js',
  'js/bullets.js', 'js/gates.js', 'js/skills.js', 'js/formation.js', 'js/pickups.js', 'js/stg/player.js', 'js/stg/boss.js', 'js/stg/ashi.js', 'js/stg/kata.js', 'js/stg/bosskata.js', 'js/stg/bosskataura.js', 'js/stg/ura2.js', 'js/stg/bosskataura2.js', 'js/stg/bosskataura3.js', 'js/stg/bosskataura4.js', 'js/stg/bossdefsura.js', 'js/stg/bossdefsura2.js', 'js/stg/bossdefsura3.js', 'js/stg/bossdefsura4.js', 'js/stg/ura.js', 'js/stg/urakeshiki.js', 'js/stg/stages/uramen.js', 'js/stg/bosskata2.js', 'js/stg/bosskata3.js', 'js/stg/bosskata4.js', 'js/stg/katabuhin.js', 'js/stg/bossdefs.js', 'js/stg/stages/hashiri.js', 'js/stg/kamae.js', 'js/stg/wazaboss.js', 'js/bosses/base.js', 'js/hazards.js',
  'js/bosses/kingpurun.js', 'js/bosses/giantbasaky.js', 'js/bosses/iwaotoko.js', 'js/bosses/ghostlord.js', 'js/bosses/parts.js', 'js/bosses/drago.js',
  'js/bosses/icegolem.js', 'js/bosses/hellbird.js', 'js/bosses/blackdrago.js', 'js/bosses/yamikishi.js', 'js/bosses/zolga.js', 'js/stg/stage.js', 'js/stg/hud.js',
  'js/stg/auto.js', 'js/stg/stages/index.js', 'js/stg/stages/st01.js', 'js/stg/stages/st02.js', 'js/stg/stages/st03.js', 'js/stg/stages/st04.js',
  'js/stg/stages/st05.js', 'js/stg/stages/st06.js', 'js/stg/stages/st07.js', 'js/stg/stages/st08.js', 'js/stg/stages/st09.js', 'js/stg/stages/st10.js',
  'js/stg/save.js', 'js/stg/mura.js', 'js/murascene.js', 'js/stg/zukan.js', 'js/stg/power.js', 'js/stg/baria.js', 'js/stg/sugata.js', 'js/stg/ending.js', 'js/stg/waza.js', 'js/stg/ui.js', 'js/bosses/index.js', 'js/stg/share.js',
  'img/title.jpg', 'img/bg/mura.jpg', 'img/bg/ch01.jpg', 'img/bg/ch02.jpg', 'img/bg/ch03.jpg', 'img/bg/ch04.jpg', 'img/bg/ch05.jpg', 'img/bg/ch06.jpg', 'img/bg/ch07.jpg', 'img/bg/ch08.jpg', 'img/bg/ch09.jpg', 'img/bg/ch10.jpg', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png',
  'classic/', 'classic/index.html'];

// 1つ読めなくても ほかは覚える(ファイルの名前が変わっても 入れるのに失敗しない)
function addAll(cache, urls) {
  return Promise.all(urls.map((u) => fetch(u, { cache: 'no-cache' }).then((res) => { if (res.ok && res.status === 200) return cache.put(u, res); }).catch(() => {})));
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => addAll(c, CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  // このゲームの 古い覚えだけ消す(同じ場所にある ほかのアプリの覚えには さわらない)
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.indexOf('dorakue-') === 0 && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// ページから「いま読んだファイルの一覧」が届いたら、まだ覚えていない物を覚える
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type !== 'warm' || !Array.isArray(d.urls)) return;
  const urls = d.urls.filter((u) => typeof u === 'string' && u.indexOf(self.registration.scope) === 0 && !/\.mp3(\?|$)/.test(u)).slice(0, 200);
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(urls.map((u) => c.match(u).then((hit) => (hit ? null : addAll(c, [u])))))));
});

const isMedia = (url) => /\.(jpg|jpeg|png|webp|mp3|m4a|ogg)$/i.test(url.pathname);
const isAudio = (url) => /\.(mp3|m4a|ogg)$/i.test(url.pathname);

// 覚えている音楽の「一部だけ ください」(Range)に答える(iPhone は これが無いと鳴らない)
function ranged(req, res) {
  const range = req.headers.get('range');
  const m = range && /bytes=(\d+)-(\d*)/.exec(range);
  if (!m) return Promise.resolve(res);
  return res.arrayBuffer().then((buf) => {
    const start = Math.min(+m[1], buf.byteLength - 1), end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
    return new Response(buf.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength,
      'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
  });
}
// まるごと取ってきて覚える(音楽は 一部だけの返事だと覚えられないので、別に まるごと取る)
function keep(url) {
  return fetch(url).then((res) => { if (res.ok && res.status === 200) return caches.open(VERSION).then((c) => c.put(url, res)); }).catch(() => {});
}

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (isMedia(url)) {
    // 絵・音楽: 覚えていれば それを出す。無ければ ネットから(そして覚える)
    e.respondWith(caches.match(url.href, { ignoreSearch: true }).then((hit) => {
      if (hit) return isAudio(url) ? ranged(req, hit) : hit;
      if (isAudio(url)) { e.waitUntil(keep(url.href)); return fetch(req); }
      return fetch(req).then((res) => { if (res.ok && res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(VERSION).then((c) => c.put(url.href, copy))); } return res; });
    }));
    return;
  }
  // プログラム: まずネットで最新。つながらなければ 覚えている物(ページは index.html・classic/ は classic/index.html)
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(VERSION).then((c) => c.put(req, copy))); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match(/\/classic\//.test(url.pathname) ? 'classic/index.html' : 'index.html') : Response.error())))
  );
});
