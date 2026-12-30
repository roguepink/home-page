// 2〜10面の「走る場面」(2026-12-30)。もとの 面の表の [from, to) を 切りとって、走る場面(len 秒)を はさむ。後ろの 時間は ぜんぶ ずらす。
//   tsugu(面の表, { from, to, len, zone: 走る時の 場所(〜_w = 道が 広い), next: とびたった 先の 場所, run: [走る場面の 出来事。t は 0〜len] })
//   ところどころ 置き場が ちがう: 2・4・7・9面 = 走って はじまる / 3・5面 = とちゅうで おりる / 6面 = 外の 雪原 / 8面 = にげる 森 / 10面 = 城の ろうか
export function tsugu(d, { from, to, len, zone, next, run, spots = [] }) {
  const D = len - (to - from), mv = (t) => t < from ? t : t + D, out = (t) => t >= from && t < to;
  const ev = d.events.filter((e) => !out(e.t)).map((e) => Object.assign({}, e, { t: mv(e.t) }));
  ev.push({ t: from, foot: 1 }, { t: from + len, foot: 0 }, { t: from + len - 1, check: true }, { t: from + len, zone: next });
  if (from > 0) ev.push({ t: from, zone }, { t: from + 0.5, check: true });
  for (const e of run) ev.push(Object.assign({}, e, { t: from + e.t }));
  const cv = d.curve.filter((c) => !out(c[0])).map((c) => [mv(c[0]), c[1], c[2]]), a = 0.0007;
  for (let i = 0; i * 9 < len - 3; i++) cv.push([from + i * 9 + (from ? 0.5 : 0), i ? (i % 2 ? a : -a) : 0, 0]);
  cv.push([from + len - 2, 0, 0]); cv.sort((p, q) => p[0] - q[0]);
  const th = Object.assign({}, d.theme, { zones: d.theme.zones.concat([zone]) }); if (!from) th.zone0 = zone;
  return Object.assign({}, d, { length: d.length + D, events: ev, curve: cv, theme: th, lv: undefined, spots: (d.spots || []).filter((s) => !out(s.t)).map((s) => Object.assign({}, s, { t: mv(s.t) })).concat(spots.map((s) => Object.assign({}, s, { t: from + s.t }))) });
}
const mob = (t, n, o) => ({ t, fn: (W) => W.mob(n, o) }), gate = (t, ...g) => ({ t, gate: g }), ob = (k, ...a) => a.map(([t, x, o]) => ({ t, obst: [k, x], o }));

export const RUN = {
  // 2面: ふとい みきの あいだを 走る → はやい もりへ とびたつ
  2: { from: 0, to: 35.8, len: 52, zone: 'grove_w', next: 'deep', spots: [{ t: 26, name: 'きのこの ぐんだん', desc: 'もりの みちを うめつくす キノコたち' }], run: [
    { t: 0.3, banner: 'だい2めん', sub: 'もり' },
    mob(0.5, 12, { x: 1.6 }), gate(7, 'lock', 'kougeki'), mob(6, 14, { type: 'kinokon', s: 2.6, x: 2.4, cols: 3 }),
    ...ob('trunk', [11.6, -2.8], [13.4, 2.8], [15.2, -0.4]), mob(12, 8, { x: 4, cols: 2 }),
    gate(20, 'buki', 'yowai', 'kougeki'), mob(18, 20, { type: 'kinokon', s: 2.6, cols: 5, big: 1 }),
    { t: 22, fn: (W) => W.yoroi(3) }, ...ob('trunk', [27, 3.4], [28.6, -3.4], [30.2, 0]), { t: 28, pick: 'orb', x: 0, y: 1.4 },
    gate(34, 'chikara', 'chikara'), mob(31, 9, { x: -4, cols: 3 }), mob(31, 9, { x: 4, cols: 3 }),
    { t: 37, banner: 'きのこの ぐんだん!', sub: 'まとめて けちらせ' }, mob(37, 30, { type: 'kinokon', s: 2.6, cols: 5, big: 2 }),
    gate(45, 'ult', 'kane'), mob(43.5, 12, { cols: 4 }), { t: 48, pick: 'heart', x: 0, y: 1.4 },
  ] },
  // 3面: 急流を 飛んで くだったあと、どうくつの 底に おりて 走る → 水晶の 大広間へ とびたつ
  3: { from: 62.3, to: 87.2, len: 50, zone: 'cavein_w', next: 'cavein', spots: [{ t: 30, name: 'つちの なかの ぐんだん', desc: 'モグリンが みちから わいてくる' }], run: [
    mob(1.5, 12, { type: 'mogurin', s: 2.4, cols: 4 }), gate(8, 'kougeki', 'buki'), { t: 6, fn: (W) => W.mogu(2) },
    ...ob('drop', [12, -2.6], [13.6, 2.6], [15.2, 0], [16.8, -3.6]), mob(12, 10, { type: 'mogurin', s: 2.4, x: 3, cols: 2 }),
    gate(21, 'kougeki', 'yowai', 'lock'), { t: 19, fn: (W) => W.roll(2, { x: -3 }) }, mob(19, 18, { type: 'mogurin', s: 2.4, cols: 5, big: 1 }),
    { t: 27.6, tip: 'つちの なかから <b>わいてくる</b>!' }, { t: 26, fn: (W) => W.mogu(4) }, { t: 29, pick: 'heart', x: 0, y: 1.4 },
    gate(33.5, 'chikara', 'chikara'), mob(31, 15, { x: 0, cols: 5 }), ...ob('drop', [36.5, 2.4], [37.8, -2.4], [39, 0.4]),
    { t: 38, banner: 'いわの だいぐん!', sub: 'ひっさつの チャンス' }, mob(38, 28, { type: 'mogurin', s: 2.4, cols: 5, big: 2 }), gate(45, 'ult', 'heart'),
  ] },
  // 4面: 墓場の さんどうを 走る。墓石が せり上がる
  4: { from: 0, to: 33.8, len: 50, zone: 'graves_w', next: 'parade', spots: [{ t: 20, name: 'うごく おはか', desc: 'はしる みちに おはかが せりあがる' }], run: [
    { t: 0.3, banner: 'だい4めん', sub: 'はかば' }, mob(0.5, 12, { type: 'yurei', s: 2.7, x: -1.5 }), gate(7, 'heart', 'kougeki'),
    { t: 9, banner: 'おはかが うごく!', sub: 'あかい まるを よけて はしれ' }, ...ob('tomb', [13, -2.8], [14.6, 2.8], [16.2, 0], [17.8, -4], [17.8, 4]), mob(11, 8, { type: 'yurei', s: 2.7, x: 0, cols: 2 }),
    gate(23, 'buki', 'yowai'), mob(20.5, 16, { type: 'yurei', s: 2.7, cols: 4, big: 1 }), { t: 25, fn: (W) => W.kozu(3) },
    ...ob('tomb', [28, 1.6], [29.4, -3], [30.8, 4]), { t: 30, pick: 'orb', x: 0, y: 1.4 }, gate(35, 'chikara', 'chikara'), mob(32.5, 10, { type: 'yurei', s: 2.7, x: 3.4, cols: 2 }),
    { t: 38, banner: 'おばけの だいぐん!', sub: 'まとめて うちぬけ' }, mob(38, 26, { type: 'yurei', s: 2.7, cols: 5, big: 2 }), gate(45, 'kougeki', 'lock', 'yowai'),
  ] },
  // 5面: くずれる 山道を 走る → 火口へ とびこむ
  5: { from: 62.3, to: 87.6, len: 50, zone: 'ash_w', next: 'ash', spots: [{ t: 24, name: 'もえる やまみち', desc: 'ひばしらの あいだを はしりぬける' }], run: [
    mob(1.5, 14, { type: 'kozuchi', s: 2.4, cols: 4 }), gate(8, 'buki', 'kougeki'),
    { t: 9.4, banner: 'やまみちを のぼれ!', sub: 'ひばしらを よけて はしれ' }, ...ob('lpillar', [13, -2.8], [14.8, 2.8], [16.6, 0], [18.2, -4.4], [18.2, 3.4]), mob(12, 10, { x: 0, cols: 2 }),
    gate(23.5, 'lock', 'yowai', 'kougeki'), mob(21, 20, { type: 'kozuchi', s: 2.4, cols: 5, big: 1 }), { t: 25, fn: (W) => W.roll(2, { x: -3 }) }, { t: 28.6, pick: 'heart', x: 2, y: 1.4 },
    ...ob('lpillar', [30, 3], [31.4, -3], [32.8, 0.6]), gate(37, 'chikara', 'chikara'), mob(34, 12, { x: 0, cols: 4 }),
    { t: 39.4, banner: 'ひの だいぐん!', sub: 'かこうは もうすぐ!' }, mob(39.4, 30, { type: 'kozuchi', s: 2.4, cols: 5, big: 2 }), gate(46, 'ult', 'kane'),
  ] },
  // 6面: どうくつを 出て、オーロラの 雪原を 走る → 氷の竜の せなかへ とびたつ
  6: { from: 90.6, to: 103.6, len: 50, zone: 'aurora_w', next: 'aurora', spots: [{ t: 26, name: 'オーロラの ゆきのはら', desc: 'よぞらの したを まっすぐ はしる' }], run: [
    mob(1.5, 12, { type: 'pengin', s: 2.3, cols: 4 }), gate(8, 'kougeki', 'heart'), ...ob('cryst', [12, -2.8], [13.6, 2.8], [15.2, 0]), mob(11, 10, { type: 'pengin', s: 2.3, x: -3.6, cols: 2 }),
    gate(20.5, 'yowai', 'buki'), mob(18, 20, { type: 'pengin', s: 2.3, cols: 5, big: 1 }), { t: 22, fn: (W) => W.yoroi(3) }, { t: 26, pick: 'orb', x: -2, y: 1.4 },
    ...ob('cryst', [27.6, 3.4], [29, -3.4], [30.4, 0.4]), gate(35, 'chikara', 'chikara'), mob(32, 12, { x: 0, cols: 3 }),
    { t: 38, banner: 'ペンギンの だいぐん!', sub: 'ゆきのはらを つっきれ' }, mob(38, 30, { type: 'pengin', s: 2.3, cols: 5, big: 2 }), gate(45.5, 'lock', 'ult', 'yowai'),
  ] },
  // 7面: にじの かかる 雲の 道を 走る → 空の島へ とびたつ
  7: { from: 0, to: 17.6, len: 50, zone: 'kumomichi', next: 'skyisle', spots: [{ t: 20, name: 'くもの みち', desc: 'そらの うえに のびる しろい みち' }], run: [
    { t: 0.3, banner: 'だい7めん', sub: 'てんくう' }, mob(0.5, 12, { x: 0 }), { t: 4, tip: 'くもの うえを <b>はしっている</b>!' }, gate(7.5, 'kougeki', 'kane', 'lock'),
    ...ob('isle', [12, -4.4, { y: 2 }], [14, 4.4, { y: 2 }]), mob(11, 12, { type: 'kumokko', s: 2.2, x: 0, cols: 2 }), gate(19, 'buki', 'yowai'), mob(16.6, 20, { cols: 5, big: 1 }),
    { t: 21, fn: (W) => W.kozu(4) }, { t: 25, pick: 'heart', x: -2, y: 1.4 }, ...ob('isle', [27, 4, { y: 2 }], [29, -4, { y: 2 }]), mob(25, 12, { type: 'kumokko', s: 2.2, x: 0, cols: 3 }),
    gate(34, 'chikara', 'chikara'), { t: 37, banner: 'くもの だいぐん!', sub: 'まとめて ふきとばせ' }, mob(37, 28, { type: 'kumokko', s: 2.2, cols: 5, big: 2 }), gate(45, 'ult', 'kougeki'),
  ] },
  // 8面: まっくらな 森を 走って にげる → 沼の 上へ とびたつ
  8: { from: 113.8, to: 136.4, len: 48, zone: 'eyewood_w', next: 'swamp', spots: [{ t: 20, name: 'にげる もり', desc: 'ひかる めの なかを はしりぬける' }], run: [
    { t: 3, banner: 'めが おってくる!', sub: 'きの あいだを はしって にげろ' }, mob(1.5, 12, { type: 'medaman', s: 2.2, cols: 4 }), gate(8, 'kougeki', 'yowai', 'buki'),
    ...ob('eyetree', [12, 3], [13.4, -3], [14.8, 0.2], [16.4, -4.4], [16.4, 3.4]), mob(11, 10, { type: 'medaman', s: 2.2, x: -3.4, cols: 2 }),
    gate(22, 'lock', 'heart'), mob(19.4, 20, { type: 'medaman', s: 2.2, cols: 5, big: 1 }), ...ob('eyetree', [26, -2.6], [27.4, 2.8], [28.8, -0.4]), { t: 28, pick: 'orb', x: 3, y: 1.4 },
    gate(33, 'chikara', 'chikara'), mob(30.6, 12, { type: 'kozuchi', s: 2.4, cols: 4 }), { t: 36, banner: 'やみの だいぐん!', sub: 'ひかりで きりひらけ' }, mob(36, 28, { type: 'medaman', s: 2.2, cols: 5, big: 2 }), gate(43.4, 'ult', 'kougeki'),
  ] },
  // 9面: 矢の雨の 中を 城へ つき進む → 石の橋へ とびたつ
  9: { from: 0, to: 31.8, len: 52, zone: 'outroad_w', next: 'stbridge', spots: [{ t: 14, name: 'やの あめ', desc: 'しろから とんでくる やの すきまを はしる' }], run: [
    { t: 0.3, banner: 'だい9めん', sub: 'しろのまえ' }, mob(0.5, 15, { type: 'kozuchi', s: 2.4, cols: 5 }), gate(7, 'lock', 'kougeki'),
    { t: 9, banner: 'やの あめ!', sub: 'すきまへ はしれ' }, { t: 10.5, fn: (W) => W.arrows() }, { t: 13, fn: (W) => W.arrows({ dir: 1 }) }, { t: 15.5, fn: (W) => W.arrows({ dir: -1 }) }, mob(12, 10, { type: 'kozuchi', s: 2.4, x: 0, cols: 2 }),
    gate(21.5, 'yowai', 'buki', 'kougeki'), mob(19, 20, { type: 'kozuchi', s: 2.4, cols: 5, big: 1 }), { t: 24, fn: (W) => W.tatehei(3, { T: 5 }) }, { t: 29, pick: 'heart', x: 0, y: 1.4 },
    { t: 30, fn: (W) => W.arrows() }, gate(35.5, 'chikara', 'chikara'), mob(32.4, 14, { type: 'yoroi', s: 2.3, cols: 4 }),
    { t: 38.4, banner: 'しろの だいぐん!', sub: 'まんなかを つきやぶれ' }, mob(38.4, 32, { type: 'kozuchi', s: 2.4, cols: 5, big: 3 }), gate(46.5, 'ult', 'lock'), { t: 49, pick: 'orb', x: 0, y: 1.4 },
  ] },
  // 10面: 城の ろうかを 走る → うごく壁へ とびたつ
  10: { from: 7.4, to: 24.8, len: 50, zone: 'corridor_w', next: 'corridor', spots: [{ t: 22, name: 'しろの ろうか', desc: 'あかい じゅうたんを どこまでも はしる' }], run: [
    { t: 1, banner: 'しろへ とつにゅう!', sub: 'ろうかを かけぬけろ' }, mob(1.5, 15, { type: 'kagebo', s: 2.3, cols: 5 }), gate(8, 'kougeki', 'lock'),
    ...ob('pillar', [12, -3], [13.6, 3], [15.2, 0]), mob(11, 10, { type: 'kagebo', s: 2.3, x: 3, cols: 2 }), gate(21, 'buki', 'yowai', 'kougeki'), mob(18.6, 20, { type: 'kagebo', s: 2.3, cols: 5, big: 1 }),
    { t: 23, fn: (W) => W.arrows() }, { t: 25.6, fn: (W) => W.arrows() }, { t: 28, pick: 'heart', x: 0, y: 1.4 }, ...ob('pillar', [29, 3.4], [30.6, -3.4]), gate(35, 'chikara', 'chikara'), mob(32, 12, { type: 'kozuchi', s: 2.4, cols: 4 }),
    { t: 38, banner: 'さいごの だいぐん!', sub: 'ぜんりょくで いけ!' }, mob(38, 34, { type: 'kagebo', s: 2.3, cols: 5, big: 3 }), gate(45.6, 'ult', 'heart'),
  ] },
};
