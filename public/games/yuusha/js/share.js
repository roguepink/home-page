// けっかの札を 画像にして送る(「どこまでも」の きょり)。画像は その場で canvas に描く(外へは何も送らない)。
//   Share.prepare(o) で先に作っておき、ボタンを押した時に Share.send()(押してすぐ でないと スマホの「共有」が開かないため)
//   o = { dist, best, isBest, kills, maxCombo, level, loop, party:[{ name, color, alive }] }
const W = 720, H = 960, FONT = '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Meiryo", "Noto Sans JP", sans-serif';
let ready = null;       // { file, url }
let art = null, artTried = false;

function loadArt() {
  if (artTried) return Promise.resolve(art);
  artTried = true;
  return new Promise((res) => { const im = new Image(); im.onload = () => { art = im; res(im); }; im.onerror = () => res(null); im.src = 'img/title-hashiru.jpg'; });
}
function outline(c, text, x, y, size, fill, stroke, lw) {
  c.font = '900 ' + size + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(text, x, y); c.fillStyle = fill; c.fillText(text, x, y);
}
function box(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

function draw(o, im) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  // うしろ: タイトルの絵(読めなければ 夕やけの色)
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a3a8a'); g.addColorStop(0.45, '#e8704a'); g.addColorStop(0.55, '#8a9a3a'); g.addColorStop(1, '#2a4a20');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (im) { const s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s; try { c.drawImage(im, (W - w) / 2, (H - h) * 0.3, w, h); } catch (e) { /* */ } }
  const sh = c.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(14,10,40,0.35)'); sh.addColorStop(0.4, 'rgba(14,10,40,0.1)'); sh.addColorStop(0.62, 'rgba(14,10,40,0.7)'); sh.addColorStop(1, 'rgba(14,10,40,0.9)');
  c.fillStyle = sh; c.fillRect(0, 0, W, H);
  // 題名
  outline(c, 'ゆうしゃの', W / 2, 110, 76, '#ffe14a', '#3a1a78', 20);
  outline(c, 'たいれつ', W / 2, 206, 90, '#ffffff', '#3a1a78', 22);
  // きょり
  c.fillStyle = '#e8452e'; box(c, W / 2 - 130, 575, 260, 50, 25); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
  c.font = '700 28px ' + FONT; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('どこまでも', W / 2, 610);
  outline(c, o.dist + 'm', W / 2, 740, 124, '#ffe06a', '#5a3000', 18);
  c.font = '700 30px ' + FONT; c.fillStyle = '#fff';
  c.fillText(o.isBest ? 'さいこう きろく!' : 'さいこう ' + o.best + 'm', W / 2, 792);
  c.font = '400 26px ' + FONT; c.fillStyle = '#dfe6ff';
  c.fillText('たおした かず ' + o.kills + ' ・ さいだいコンボ ' + o.maxCombo, W / 2, 842);
  // 隊(色の丸)
  const ps = o.party || [], x0 = W / 2 - (ps.length - 1) * 27;
  ps.forEach((p, i) => { c.beginPath(); c.arc(x0 + i * 54, 882, 17, 0, Math.PI * 2); c.fillStyle = p.color || '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); });
  c.font = '400 22px ' + FONT; c.fillStyle = '#c8d8ff';
  c.fillText('roguepink.github.io/dorakue ・ むりょう・こうこく なし', W / 2, 936);
  return cv;
}

export const Share = {
  // 札を作っておく(けっかの画面を出す時に呼ぶ)
  prepare(o) {
    if (ready && ready.url) { try { URL.revokeObjectURL(ready.url); } catch (e) { /* */ } }
    ready = null;
    return loadArt().then((im) => new Promise((res) => {
      let cv; try { cv = draw(o, im); } catch (e) { res(null); return; }
      const done = (blob) => {
        if (!blob) { res(null); return; }
        let file = null; try { file = new File([blob], 'yuusha-' + o.dist + 'm.jpg', { type: 'image/jpeg' }); } catch (e) { /* 古い端末 */ }
        ready = { blob, file, url: URL.createObjectURL(blob), name: 'yuusha-' + o.dist + 'm.jpg', text: 'ゆうしゃの たいれつ「どこまでも」で ' + o.dist + 'm すすんだ!' };
        res(ready);
      };
      if (cv.toBlob) cv.toBlob(done, 'image/jpeg', 0.9); else res(null);
    })).catch(() => null);
  },
  canvasFor(o) { return loadArt().then((im) => draw(o, im)); },      // 確かめ用
  // 送る。もどり: 'shared'(共有を開いた) / 'saved'(画像を保存した) / 'none'(まだ用意できていない)
  send() {
    const r = ready; if (!r) return Promise.resolve('none');
    try {
      if (r.file && navigator.canShare && navigator.canShare({ files: [r.file] })) {
        return navigator.share({ files: [r.file], title: 'ゆうしゃの たいれつ', text: r.text }).then(() => 'shared', (e) => (e && e.name === 'AbortError' ? 'shared' : this.save()));
      }
    } catch (e) { /* 共有できない端末は 保存へ */ }
    return Promise.resolve(this.save());
  },
  save() {
    const r = ready; if (!r) return 'none';
    const a = document.createElement('a'); a.href = r.url; a.download = r.name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500);
    return 'saved';
  },
};
