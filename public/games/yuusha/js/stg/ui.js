// 画面の共通の部品: 印(SVG)・窓の出し入れ(ふわっと)・画面の切りかえ(短い暗転)。
//   印は index.html の <symbol id="i-…">。ic('heart') で 字の大きさに合った印の html を返す。
//   動きは css の .overlay.out / #fade。端末の「動きを減らす」が入っている時は すぐ出し入れする。
const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
export const still = () => !!(mq && mq.matches);
export const ic = (id, cls = '') => '<svg class="i ' + cls + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + id + '"/></svg>';

let dark = false;      // 暗転の まん中(すぐ 消してよい)
// 中身が はみ出して まだ下がある時だけ 下を うすくする(css の .more)
export function more(el) {
  if (!el) return; const f = () => el.classList.toggle('more', el.scrollHeight - el.scrollTop - el.clientHeight > 6);
  if (!el._more) { el._more = true; el.addEventListener('scroll', f, { passive: true }); } f();
}

// el を出す・消す。class="overlay" の窓は 消す時に 0.15秒で うすくなってから 消える
export function show(el, on) {
  if (!el) return; const c = el.classList; clearTimeout(el._out); c.remove('out');
  if (on) { c.remove('hidden'); return; }
  if (c.contains('hidden')) return;
  if (dark || !(c.contains('overlay') || c.contains('ov')) || still()) { c.add('hidden'); return; }
  c.add('out'); el._out = setTimeout(() => { c.add('hidden'); c.remove('out'); }, 150);
}
// ボタンに さわった時の 手ごたえ(ぜんぶの ボタン 共通): くっと 小さくなって もどる。押せない物は 横に ぷるっと
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest && e.target.closest('button, .zcell[data-a]'); if (!b || !b.animate || still()) return;
  const no = b.matches('.off, .lock, .fixed'), k = b.offsetWidth > 200 ? 0.965 : 0.9;
  b.animate(no ? [{ transform: 'none' }, { transform: 'translateX(-0.2rem)' }, { transform: 'translateX(0.2rem)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'scale(' + k + ')', offset: 0.35 }, { transform: 'none' }], { duration: no ? 160 : 190, easing: 'ease-out' });
}, { passive: true });
// 暗くして → fn(画面を切りかえる) → 明るくする。切りかえの とちゅうの 2度押しは 受けつけない
let busy = false;
export function fade(fn) {
  if (busy) return; const f = document.getElementById('fade'); if (!f || still()) { fn(); return; }
  busy = true; f.className = 'on';
  setTimeout(() => { busy = false; dark = true; try { fn(); } finally { dark = false; setTimeout(() => { f.className = ''; }, 40); } }, 130);
}
