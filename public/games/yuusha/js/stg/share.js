// けっかの札を 画像にして送る(シューティング版)。その場で canvas に描くだけ(外へは 何も送らない)。
//   Share.prepare(o) で 先に作っておき、ボタンを押した時に Share.send()(押してすぐ でないと スマホの「共有」が開かないため)
//   o = { head: '1めん そうげん', diff: 'ふつう', big: 'S'(ランク。無ければ ''), score, isBest, sub: '下の1行', medals: [true, false, true] か null }
const W = 720, H = 960, FONT = '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Meiryo", "Noto Sans JP", sans-serif';
let ready = null, art = null, artP = null, job = 0;

function loadArt() {
  return artP || (artP = new Promise((res) => { const im = new Image(); im.onload = () => { art = im; res(im); }; im.onerror = () => res(null); im.src = 'img/title.jpg'; }));
}
function outline(c, text, x, y, size, fill, stroke, lw) {
  c.font = '900 ' + size + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.lineWidth = lw; c.strokeStyle = stroke; c.strokeText(text, x, y); c.fillStyle = fill; c.fillText(text, x, y);
}
function pill(c, x, y, w, h) { const r = h / 2; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

function draw(o) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#4a3a8a'); g.addColorStop(0.45, '#e8704a'); g.addColorStop(1, '#2a4a20');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (art) { const s = Math.max(W / art.width, H / art.height), w = art.width * s, h = art.height * s; try { c.drawImage(art, (W - w) / 2, (H - h) * 0.3, w, h); } catch (e) { /* 絵が無くても 札は作れる */ } }
  const sh = c.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(14,10,40,0.35)'); sh.addColorStop(0.3, 'rgba(14,10,40,0.1)'); sh.addColorStop(0.52, 'rgba(14,10,40,0.72)'); sh.addColorStop(1, 'rgba(14,10,40,0.92)');
  c.fillStyle = sh; c.fillRect(0, 0, W, H);
  outline(c, 'ゆうしゃの', W / 2, 106, 72, '#ffe14a', '#3a1a78', 20);
  outline(c, 'たいれつ', W / 2, 200, 86, '#ffffff', '#3a1a78', 22);
  // 面の名前
  c.font = '700 32px ' + FONT; const hw = c.measureText(o.head).width + 60;
  c.fillStyle = '#d8432c'; pill(c, (W - hw) / 2, 470, hw, 58); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(o.head, W / 2, 511);
  // ランク(左)と 点(右)。ランクが無い時は 点だけ
  const score = Math.round(o.score).toLocaleString('en-US');
  if (o.big) { outline(c, o.big, 165, 716, 156, { S: '#ffe06a', B: '#9ad8ff', C: '#e0c8a8' }[o.big] || '#ffe06a', { B: '#1a4a8a' }[o.big] || '#5a3000', 20); c.font = '700 26px ' + FONT; c.fillStyle = '#fff'; c.fillText('ランク', 165, 566); }
  const sx = o.big ? 455 : W / 2;
  outline(c, score, sx, 672, o.big ? 76 : 100, '#ffffff', '#3a1a78', 16);
  c.font = '700 30px ' + FONT; c.fillStyle = '#ffe9a0'; c.fillText('てん ・ ' + o.diff + (o.isBest ? ' ・ しんきろく!' : ''), sx, 722);
  // メダル
  if (o.medals) o.medals.forEach((on, i) => {
    const x = W / 2 + (i - 1) * 170, y = 776; c.beginPath(); c.arc(x, y, 28, 0, Math.PI * 2);
    if (on) { const m = c.createRadialGradient(x - 9, y - 10, 3, x, y, 30); m.addColorStop(0, '#fff6c0'); m.addColorStop(0.6, '#f0b030'); m.addColorStop(1, '#a86008'); c.fillStyle = m; } else c.fillStyle = 'rgba(255,255,255,0.14)';
    c.fill(); c.lineWidth = 4; c.strokeStyle = on ? '#fff' : 'rgba(255,255,255,0.35)'; c.stroke();
    c.textAlign = 'center'; if (on) { c.font = '900 34px ' + FONT; c.fillStyle = '#a85a08'; c.fillText('★', x, y + 12); }
    c.font = '700 22px ' + FONT; c.fillStyle = on ? '#ffe9a0' : 'rgba(205,217,255,0.55)'; c.fillText(['クリア', 'ノーダメージ', 'ランク S'][i], x, y + 58);
  });
  c.font = '400 27px ' + FONT; c.fillStyle = '#dfe6ff'; c.fillText(o.sub || '', W / 2, 880);
  c.font = '400 22px ' + FONT; c.fillStyle = '#c8d8ff'; c.fillText('roguepink.github.io/dorakue ・ むりょう ・ こうこくなし', W / 2, 928);
  return cv;
}

export const Share = {
  // 札を作っておく(けっかの画面を出す時に呼ぶ)
  prepare(o) {
    if (ready) { try { URL.revokeObjectURL(ready.url); } catch (e) { /* */ } }
    ready = null; const my = ++job;
    return loadArt().then(() => new Promise((res) => {
      let cv; try { cv = draw(o); } catch (e) { res(null); return; }
      if (!cv.toBlob) { res(null); return; }
      cv.toBlob((blob) => {
        if (!blob || my !== job) { res(null); return; }
        const name = 'yuusha-kekka.jpg'; let file = null; try { file = new File([blob], name, { type: 'image/jpeg' }); } catch (e) { /* 古い端末 */ }
        ready = { file, name, url: URL.createObjectURL(blob), text: 'ゆうしゃの たいれつ「' + o.head + '」 ' + (o.big ? 'ランク ' + o.big + '・' : '') + Math.round(o.score).toLocaleString('en-US') + 'てん!' };
        res(ready);
      }, 'image/jpeg', 0.9);
    }));
  },
  canvasFor(o) { return loadArt().then(() => draw(o)); },      // 確かめ用
  // もどり: 'shared'(共有を開いた) / 'saved'(画像を保存した) / 'none'(まだ用意できていない)
  send() {
    const r = ready; if (!r) return Promise.resolve('none');
    try {
      if (r.file && navigator.canShare && navigator.canShare({ files: [r.file] })) return navigator.share({ files: [r.file], title: 'ゆうしゃの たいれつ', text: r.text }).then(() => 'shared', (e) => (e && e.name === 'AbortError' ? 'shared' : this.keep()));
    } catch (e) { /* 共有できない端末は 保存へ */ }
    return Promise.resolve(this.keep());
  },
  keep() {
    const r = ready; if (!r) return 'none';
    const a = document.createElement('a'); a.href = r.url; a.download = r.name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500);
    return 'saved';
  },
};
