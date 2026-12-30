// セーブ(localStorage 'yuusha3d_v1')。むかしの 2D 版のセーブ(yt_save など)とは別で、さわらない。
const KEY = 'yuusha3d_v1';

function fresh() {
  return {
    v: 1,
    cleared: 0,                 // クリアした一番先の章(0 = まだ)
    gold: 0,                    // ためた G(かじや で使う)
    diff: 1,                    // 0 やさしい / 1 ふつう / 2 むずかしい
    medals: {},                 // { '1': { clear:true, nodown:true, hard:true }, … }
    forge: { hp: 0, atk: 0, mp: 0, weapon: 0, reroll: 0 },   // かじや(各 Lv0〜5)。むら を作る係が UI を足す
    heroes: ['allen'],          // 仲間になった人
    party: null,                // へんせい(null = 仲間になった順に 6人まで)
    weapon: 'ken',              // アレンの最初のぶき
    zukan: { enemy: {}, skill: {}, fusion: {}, spell: {}, hero: {} },
    stats: { kills: 0, maxCombo: 0, plays: 0, clears: 0 },
    loseStreak: {},             // { '3': 2 } = 3章で2回つづけて負けた(たすけ に使う)
    settings: { bgm: true, sfx: true, shake: true, help: true, big: false, quality: 'normal' },   // big = 字を大きく / quality = 'low'(かるい) か 'normal'(ふつう)
    hints: {},                  // 1回だけ出す案内を、もう見たか
    ura: false,                 // 章えらびで「うら」を えらんでいるか(10章クリアで解放)
    uraCleared: 0,              // うらのせかい で クリアした一番先の章
    uraMedals: {},              // うらのせかい のメダル(おもて とは別)
    endlessBest: 0,             // 「どこまでも」の最高きょり(メートル)
    news: {},                   // 1回だけ出す お知らせを、もう見たか(例: { ura: 1 })
  };
}

export const Save = {
  data: fresh(),
  load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.v === 1) {
        const d = fresh();
        // 足りない項目は 新しい形で埋める(あとから項目を足しても 古いセーブが こわれない)
        for (const k in d) if (s[k] != null) d[k] = (typeof d[k] === 'object' && !Array.isArray(d[k]) && d[k] !== null) ? Object.assign(d[k], s[k]) : s[k];
        this.data = d;
      }
    } catch (e) { /* こわれていたら最初から */ }
    return this.data;
  },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* 保存できない端末は そのまま遊べる */ } },
  reset() { this.data = fresh(); this.save(); },
  see(kind, id) { const z = this.data.zukan[kind]; if (z && !z[id]) { z[id] = 1; this._dirty = true; } },
  flush() { if (this._dirty) { this._dirty = false; this.save(); } },
};
