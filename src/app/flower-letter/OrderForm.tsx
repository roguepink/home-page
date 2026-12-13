"use client";
// 2026-12-13 ノブさん「入力フォームがないと、何を書いたらいいのか・何を選べばいいのか分からない」
// → 花・手紙の形・曲を絵と音で選び、手紙(だれへ・言葉・だれから)を ＋ で1通ずつ増やす。
//   「LINE に送る」で、入力した内容が入った状態の LINE のトークが開く。お客さんは送信を押すだけ。
//   (LINE の公式の仕組み line.me/R/oaMessage。うまく開かないときのために、コピーのボタンも出す)
// 受け取った文は、スキル flower-letter-chumon が読む(文の形を変えたら、スキルの読み方も直す)。
import { useEffect, useRef, useState } from "react";

const V = "/flower-letter/";
const LINE_ID = "@453qecwf";
const SAVE_KEY = "flower-letter-chumon-v1";

const FLOWERS = [
  { id: "01_tsuma_himawari", name: "ひまわり" },
  { id: "05_okaasan_carnation", name: "カーネーション" },
  { id: "07_kinenbi_akabara", name: "赤いバラ" },
  { id: "03_kekkon_shiro", name: "白とグリーン" },
  { id: "04_kekkon_jouhin", name: "上品な花" },
  { id: "02_tanjoubi_niji", name: "虹色の花" },
  { id: "06_okaasan_heart", name: "ハートの花" },
  { id: "08_itsumo_wafuu", name: "和の花束" },
  { id: "09_itsumo_akiiro", name: "秋色の花束" },
  { id: "10_itsumo_lavender", name: "ラベンダー" },
  { id: "11_itsumo_jounetsu", name: "赤い花" },
  { id: "00_xmas", name: "クリスマス" },
];

const KATACHI = [
  { id: "ribbon", name: "リボンのカード", note: "リボンのついたギフトカード", img: "katachi_ribbon.jpg" },
  { id: "tegami", name: "便せんの手紙", note: "白い紙の、手紙らしい形", img: "katachi_tegami.jpg" },
];

const KYOKU: { group: string; list: { id: string; name: string }[] }[] = [
  {
    group: "やさしい曲",
    list: [
      { id: "k01", name: "やさしいピアノ" },
      { id: "k02", name: "オルゴール" },
      { id: "k03", name: "ギター" },
      { id: "k04", name: "ハープとフルート" },
      { id: "k05", name: "バイオリンの合奏" },
      { id: "k06", name: "和の音(琴と笛)" },
      { id: "k08", name: "ウクレレ" },
      { id: "k10", name: "オーケストラ" },
    ],
  },
  {
    group: "明るい曲",
    list: [
      { id: "k11", name: "明るいピアノ" },
      { id: "k12", name: "さわやかなギター" },
      { id: "k13", name: "ウクレレと口笛" },
      { id: "k18", name: "ボサノバ" },
      { id: "k20", name: "前向きな曲" },
    ],
  },
  {
    group: "クリスマス",
    list: [
      { id: "k21", name: "クリスマス(楽しく)" },
      { id: "k22", name: "クリスマス(鈴の音)" },
    ],
  },
];

type Letter = { to: string; body: string; from: string; photo: boolean };
type State = { flower: string; katachi: string; kyoku: string; letters: Letter[]; final: string; kibou: string };

const EMPTY_LETTER: Letter = { to: "", body: "", from: "", photo: false };
const FIRST: State = { flower: "", katachi: "", kyoku: "", letters: [{ ...EMPTY_LETTER }], final: "", kibou: "" };
const OMAKASE = "omakase";

function flowerName(id: string) {
  if (id === OMAKASE) return "おまかせ";
  return FLOWERS.find((f) => f.id === id)?.name ?? "";
}
function katachiName(id: string) {
  if (id === OMAKASE) return "おまかせ";
  return KATACHI.find((k) => k.id === id)?.name ?? "";
}
function kyokuName(id: string) {
  if (id === OMAKASE) return "おまかせ";
  for (const g of KYOKU) for (const k of g.list) if (k.id === id) return k.name;
  return "";
}

// LINE に送る文(スキル flower-letter-chumon が読む形)
function makeText(s: State) {
  const L: string[] = ["【フラワーレターのご注文】"];
  L.push(`お花:${flowerName(s.flower)}`);
  L.push(`手紙の形:${katachiName(s.katachi)}`);
  L.push(`曲:${kyokuName(s.kyoku)}`);
  if (s.final.trim()) L.push(`最後のひとこと:${s.final.trim()}`);
  const ls = s.letters.filter((l) => l.body.trim());
  ls.forEach((l, i) => {
    L.push("");
    L.push(`―${i + 1}通目―`);
    L.push(`だれへ:${l.to.trim()}`);
    L.push("言葉:");
    L.push(l.body.trim());
    L.push(`だれから:${l.from.trim()}`);
    L.push(`写真:${l.photo ? "あり(このあと送ります)" : "なし"}`);
  });
  if (s.kibou.trim()) {
    L.push("");
    L.push("ご希望:");
    L.push(s.kibou.trim());
  }
  return L.join("\n");
}

function Check() {
  return (
    <span className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#c4506b] text-sm font-bold text-white shadow">
      ✓
    </span>
  );
}

function Step({ n, title, children, hint }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 first:mt-0">
      <h3 className="flex items-center gap-2 text-lg font-bold text-[#3a2a26]">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c4506b] text-base text-white">{n}</span>
        {title}
      </h3>
      {hint && <p className="mt-1 pl-10 text-sm text-[#7a6660] [word-break:auto-phrase]">{hint}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

const inputCls =
  "mt-1 block w-full rounded-xl border border-[#c4506b]/30 bg-white px-3 py-2.5 text-base text-[#3a2a26] outline-none focus:border-[#c4506b] focus:ring-2 focus:ring-[#c4506b]/20";

export default function OrderForm() {
  const [s, setS] = useState<State>(FIRST);
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState<string>("");
  const [err, setErr] = useState<string>("");
  const [sent, setSent] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  // 書きかけを、この人のスマホの中にだけ残す(LINE に行って戻っても消えないように)
  // (サーバーで作るページと最初の表示をそろえるため、開いたあとで読みこむ)
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const v = localStorage.getItem(SAVE_KEY);
        if (v) {
          const o = JSON.parse(v);
          if (o && Array.isArray(o.letters) && o.letters.length) setS({ ...FIRST, ...o });
        }
      } catch {}
      setLoaded(true);
    }, 0);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    } catch {}
  }, [s, loaded]);
  useEffect(() => () => audio.current?.pause(), []);

  const set = (patch: Partial<State>) => {
    setErr("");
    setS((o) => ({ ...o, ...patch }));
  };
  const setLetter = (i: number, patch: Partial<Letter>) => {
    setErr("");
    setS((o) => ({ ...o, letters: o.letters.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));
  };
  const addLetter = () => setS((o) => ({ ...o, letters: [...o.letters, { ...EMPTY_LETTER }] }));
  const removeLetter = (i: number) => setS((o) => ({ ...o, letters: o.letters.filter((_, j) => j !== i) }));

  const play = (id: string) => {
    if (playing === id) {
      audio.current?.pause();
      setPlaying("");
      return;
    }
    audio.current?.pause();
    const a = new Audio(`${V}kyoku/${id}.mp3`);
    a.onended = () => setPlaying("");
    audio.current = a;
    a.play().then(() => setPlaying(id)).catch(() => setPlaying(""));
  };

  const send = () => {
    const miss: string[] = [];
    if (!s.flower) miss.push("お花");
    if (!s.katachi) miss.push("手紙の形");
    if (!s.kyoku) miss.push("曲");
    if (!s.letters.some((l) => l.body.trim())) miss.push("手紙の言葉");
    if (miss.length) {
      setErr(`「${miss.join("」「")}」を選んでください(わからないときは「おまかせ」で大丈夫です)。`);
      if (!s.letters.some((l) => l.body.trim())) setErr(`「${miss.join("」「")}」がまだです。手紙の言葉は1通ぶん以上、書いてください。`);
      return;
    }
    audio.current?.pause();
    setPlaying("");
    const text = makeText(s);
    setSent(text);
    // 念のためコピーもしておく(LINE に文が入らなかったときに、貼りつけられるように)
    try {
      navigator.clipboard?.writeText(text).then(() => setCopied(true)).catch(() => {});
    } catch {}
    window.location.href = `https://line.me/R/oaMessage/${encodeURIComponent(LINE_ID)}/?${encodeURIComponent(text)}`;
  };

  const copyAgain = async () => {
    try {
      await navigator.clipboard.writeText(sent);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const reset = () => {
    setS(FIRST);
    setSent("");
    setCopied(false);
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {}
  };

  const photoCount = s.letters.filter((l) => l.body.trim() && l.photo).length;

  return (
    <div className="rounded-3xl bg-white px-4 py-6 shadow-[0_0_0_1px_rgba(196,80,107,0.3)] sm:px-7 sm:py-8">
      {/* 1 花 */}
      <Step n={1} title="お花をえらぶ" hint="上の見本の花束です">
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
          {FLOWERS.map((f) => {
            const on = s.flower === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => set({ flower: f.id })}
                aria-pressed={on}
                className={`relative overflow-hidden rounded-xl bg-[#fbf4ec] text-left transition ${on ? "ring-[3px] ring-[#c4506b]" : "ring-1 ring-[#c4506b]/20"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${V}${f.id}.jpg`} alt="" loading="lazy" className="block aspect-[3/4] w-full object-cover object-top" />
                <span className={`block whitespace-nowrap px-1 py-1.5 text-center text-[min(3.3vw,13px)] font-bold leading-tight ${on ? "text-[#c4506b]" : "text-[#4a3832]"}`}>{f.name}</span>
                {on && <Check />}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => set({ flower: OMAKASE })}
            aria-pressed={s.flower === OMAKASE}
            className={`relative flex flex-col items-center justify-center rounded-xl bg-[#fbf4ec] px-2 py-4 text-center ${s.flower === OMAKASE ? "ring-[3px] ring-[#c4506b]" : "ring-1 ring-[#c4506b]/20"}`}
          >
            <span className="text-3xl">💐</span>
            <span className="mt-1 text-[13px] font-bold text-[#4a3832]">おまかせ</span>
            <span className="text-[11px] leading-snug text-[#7a6660]">言葉に合わせて えらびます</span>
            {s.flower === OMAKASE && <Check />}
          </button>
        </div>
      </Step>

      {/* 2 手紙の形 */}
      <Step n={2} title="手紙の形をえらぶ">
        <div className="grid grid-cols-3 gap-2.5">
          {KATACHI.map((k) => {
            const on = s.katachi === k.id;
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => set({ katachi: k.id })}
                aria-pressed={on}
                className={`relative overflow-hidden rounded-xl bg-[#fbf4ec] text-left ${on ? "ring-[3px] ring-[#c4506b]" : "ring-1 ring-[#c4506b]/20"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${V}${k.img}`} alt={k.name} loading="lazy" className="block aspect-[9/16] w-full object-cover" />
                <span className={`block whitespace-nowrap px-1 pt-1.5 text-center text-[min(3.3vw,13px)] font-bold leading-tight ${on ? "text-[#c4506b]" : "text-[#4a3832]"}`}>{k.name}</span>
                <span className="block px-1 pb-1.5 text-center text-[11px] leading-snug text-[#7a6660] [word-break:auto-phrase]">{k.note}</span>
                {on && <Check />}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => set({ katachi: OMAKASE })}
            aria-pressed={s.katachi === OMAKASE}
            className={`relative flex flex-col items-center justify-center rounded-xl bg-[#fbf4ec] px-2 py-4 text-center ${s.katachi === OMAKASE ? "ring-[3px] ring-[#c4506b]" : "ring-1 ring-[#c4506b]/20"}`}
          >
            <span className="text-3xl">💌</span>
            <span className="mt-1 text-[13px] font-bold text-[#4a3832]">おまかせ</span>
            {s.katachi === OMAKASE && <Check />}
          </button>
        </div>
      </Step>

      {/* 3 曲 */}
      <Step n={3} title="曲をえらぶ" hint="▶ を押すと、少しだけ聞けます(音が出ます)">
        <div className="grid gap-4">
          {KYOKU.map((g) => (
            <div key={g.group}>
              <p className="text-sm font-bold text-[#8a3a4e]">{g.group}</p>
              <ul className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                {g.list.map((k) => {
                  const on = s.kyoku === k.id;
                  return (
                    <li key={k.id} className={`flex items-center gap-2 rounded-xl px-2 py-1.5 ${on ? "bg-[#fbe6ea] ring-2 ring-[#c4506b]" : "bg-[#fbf4ec] ring-1 ring-[#c4506b]/15"}`}>
                      <button
                        type="button"
                        onClick={() => play(k.id)}
                        aria-label={`${k.name}を${playing === k.id ? "止める" : "聞く"}`}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${playing === k.id ? "bg-[#8a3a4e]" : "bg-[#c4506b]"}`}
                      >
                        {playing === k.id ? "■" : "▶"}
                      </button>
                      <button type="button" onClick={() => set({ kyoku: k.id })} aria-pressed={on} className="flex min-w-0 flex-1 items-center justify-between gap-2 py-1.5 text-left">
                        <span className={`text-[15px] font-bold ${on ? "text-[#c4506b]" : "text-[#3a2a26]"}`}>{k.name}</span>
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${on ? "bg-[#c4506b] text-white" : "bg-white text-[#c4506b] ring-1 ring-[#c4506b]/40"}`}>
                          {on ? "✓ えらんだ" : "えらぶ"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <button
            type="button"
            onClick={() => set({ kyoku: OMAKASE })}
            aria-pressed={s.kyoku === OMAKASE}
            className={`rounded-xl px-4 py-3 text-left text-[15px] font-bold ${s.kyoku === OMAKASE ? "bg-[#fbe6ea] text-[#c4506b] ring-2 ring-[#c4506b]" : "bg-[#fbf4ec] text-[#3a2a26] ring-1 ring-[#c4506b]/15"}`}
          >
            {s.kyoku === OMAKASE ? "✓ " : ""}おまかせ(花と言葉に合わせて えらびます)
          </button>
        </div>
      </Step>

      {/* 4 手紙 */}
      <Step n={4} title="手紙を書く" hint="ひとりに1通ずつ。何人ぶんでも、＋ で増やせます">
        <div className="grid gap-4">
          {s.letters.map((l, i) => (
            <div key={i} className="rounded-2xl bg-[#fbf4ec] p-4 ring-1 ring-[#c4506b]/20">
              <div className="flex items-center justify-between">
                <b className="text-[#c4506b]">{i + 1}通目</b>
                {s.letters.length > 1 && (
                  <button type="button" onClick={() => removeLetter(i)} className="rounded-full px-3 py-1 text-sm text-[#8b7570] ring-1 ring-[#8b7570]/40">
                    この手紙を消す
                  </button>
                )}
              </div>
              <label className="mt-3 block text-sm font-bold text-[#4a3832]">
                だれへ
                <input value={l.to} onChange={(e) => setLetter(i, { to: e.target.value })} placeholder="例: お母さんへ" className={inputCls} />
              </label>
              <label className="mt-3 block text-sm font-bold text-[#4a3832]">
                言葉
                <textarea
                  value={l.body}
                  onChange={(e) => setLetter(i, { body: e.target.value })}
                  rows={4}
                  placeholder={"例: いつも ありがとう。\nこれからも げんきでいてね。"}
                  className={inputCls}
                />
                <span className={`mt-1 block text-right text-xs font-normal ${l.body.length > 60 ? "text-[#c4506b]" : "text-[#8b7570]"}`}>
                  {l.body.length}字 {l.body.length > 60 ? "(長くても大丈夫です。少し小さい字になります)" : "(60字くらいまでが いちばん読みやすい)"}
                </span>
              </label>
              <label className="mt-1 block text-sm font-bold text-[#4a3832]">
                だれから
                <input value={l.from} onChange={(e) => setLetter(i, { from: e.target.value })} placeholder="例: なつみより" className={inputCls} />
              </label>
              <label className="mt-3 flex items-center gap-2 text-sm text-[#4a3832]">
                <input type="checkbox" checked={l.photo} onChange={(e) => setLetter(i, { photo: e.target.checked })} className="h-5 w-5 accent-[#c4506b]" />
                写真を入れる(1枚まで。あとで LINE で送ります)
              </label>
            </div>
          ))}
          <button
            type="button"
            onClick={addLetter}
            className="rounded-2xl border-2 border-dashed border-[#c4506b]/50 px-4 py-4 text-base font-bold text-[#c4506b]"
          >
            ＋ 手紙をもう1通ふやす
          </button>
        </div>
      </Step>

      {/* 5 さいご */}
      <Step n={5} title="さいごに(なくても大丈夫です)">
        <label className="block text-sm font-bold text-[#4a3832]">
          最後に大きく出るひとこと
          <input value={s.final} onChange={(e) => set({ final: e.target.value })} placeholder="例: お誕生日おめでとう" className={inputCls} />
        </label>
        <label className="mt-3 block text-sm font-bold text-[#4a3832]">
          ほかにご希望があれば
          <textarea value={s.kibou} onChange={(e) => set({ kibou: e.target.value })} rows={2} placeholder="例: 色はむらさき系にしてほしい" className={inputCls} />
        </label>
      </Step>

      {/* 送る */}
      <div className="mt-9 text-center">
        {err && <p className="mb-3 rounded-xl bg-[#fbe6ea] px-4 py-3 text-sm font-bold text-[#a33a52]">{err}</p>}
        <button type="button" onClick={send} className="inline-flex items-center gap-2 rounded-full bg-[#06c755] px-9 py-4 text-lg font-bold text-white shadow-md">
          LINE に送る
        </button>
        <p className="mt-3 text-sm leading-relaxed text-[#5a4640]">
          LINE がひらいて、書いた内容が入っています。
          <br />
          そのまま<b>送信ボタン</b>を押してください。
        </p>
        {photoCount > 0 && (
          <p className="mt-2 text-sm leading-relaxed text-[#5a4640]">
            写真は、送信のあとに続けて、<b>1通目の写真から順番に</b>送ってください({photoCount}枚)。
          </p>
        )}
      </div>

      {sent && (
        <div className="mt-6 rounded-2xl bg-[#fbf4ec] p-4 text-sm text-[#4a3832] ring-1 ring-[#c4506b]/20">
          <p className="font-bold text-[#8a3a4e]">LINE に文が入っていなかったときは</p>
          <p className="mt-1">下の文をコピーして、フラワーレターの LINE のトークに貼りつけて送ってください。</p>
          <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-white p-3 text-[13px] leading-relaxed">{sent}</pre>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={copyAgain} className="rounded-full bg-[#c4506b] px-5 py-2.5 font-bold text-white">
              {copied ? "✓ コピーしました" : "文をコピーする"}
            </button>
            <button type="button" onClick={reset} className="rounded-full px-5 py-2.5 text-[#8b7570] ring-1 ring-[#8b7570]/40">
              送り終わったので、入力を消す
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
