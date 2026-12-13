"use client";
// 2026-12-13 ノブさん「入力フォームがないと、何を書いたらいいのか・何を選べばいいのか分からない」
//   →(同じ日)「初めての人でも選びやすく。ごちゃごちゃして選びづらいのはダメ。1つずつ選んで送信できる形に。
//      カードに入れる文章と名前は、ちゃんと分かるように。写真は ＋ で入れられて、なくても大丈夫」
// 作り: 1画面に1つだけ選ぶ(お花 → 手紙の形 → 曲 → 手紙 → 確認)。「LINE に送る」で、内容入りの LINE のトークがひらく
//   (LINE の公式の仕組み line.me/R/oaMessage)。お客さんは送信を押すだけ。うまく開かないときのためにコピーのボタンも出す。
// 写真: フォームの中で小さくして(撮った場所などの情報も消える)フラワーレターの受付係(Cloudflare)に7日だけ預け、
//   文には「写真番号」だけが入る。Mac の道具(digital-bouquet/tools/line_uketsuke.py fetch)が番号で取りにくる。
// 届く文は、スキル flower-letter-chumon が読む(文の形を変えたら、スキルの「1b」も直す)。
import { useEffect, useRef, useState } from "react";

const V = "/flower-letter/";
const LINE_ID = "@453qecwf";
const PHOTO_URL = "https://flower-letter-uketsuke.roguepinkstudios.workers.dev/photo";
const SAVE_KEY = "flower-letter-chumon-v2";
const OMAKASE = "omakase";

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
  { id: "ribbon", name: "リボンのカード", note: "リボンのついた ギフトカード", img: "katachi_ribbon.jpg" },
  { id: "tegami", name: "便せんの手紙", note: "白い紙の 手紙らしい形", img: "katachi_tegami.jpg" },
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

const STEPS = ["お花", "手紙の形", "曲", "手紙", "確認"];

type Photo = { state: "none" | "busy" | "ok" | "later"; code?: string; thumb?: string };
type Letter = { to: string; body: string; from: string; photo: Photo };
type State = { step: number; flower: string; katachi: string; kyoku: string; letters: Letter[]; final: string; kibou: string };

const NO_PHOTO: Photo = { state: "none" };
const newLetter = (to = ""): Letter => ({ to, body: "", from: "", photo: { ...NO_PHOTO } });
const FIRST: State = { step: 0, flower: "", katachi: "", kyoku: "", letters: [newLetter()], final: "", kibou: "" };

function flowerName(id: string) {
  return id === OMAKASE ? "おまかせ" : (FLOWERS.find((f) => f.id === id)?.name ?? "");
}
function katachiName(id: string) {
  return id === OMAKASE ? "おまかせ" : (KATACHI.find((k) => k.id === id)?.name ?? "");
}
function kyokuName(id: string) {
  if (id === OMAKASE) return "おまかせ";
  for (const g of KYOKU) for (const k of g.list) if (k.id === id) return k.name;
  return "";
}
const filled = (l: Letter) => !!(l.to.trim() || l.body.trim() || l.from.trim() || l.photo.state !== "none");
const complete = (l: Letter) => !!(l.to.trim() && l.body.trim() && l.from.trim());

// LINE に送る文(スキル flower-letter-chumon の「1b」が読む形)
function makeText(s: State) {
  const L: string[] = ["【フラワーレターのご注文】"];
  L.push(`お花:${flowerName(s.flower)}`);
  L.push(`手紙の形:${katachiName(s.katachi)}`);
  L.push(`曲:${kyokuName(s.kyoku)}`);
  if (s.final.trim()) L.push(`最後のひとこと:${s.final.trim()}`);
  s.letters.filter(complete).forEach((l, i) => {
    L.push("");
    L.push(`―${i + 1}通目―`);
    L.push(`だれへ:${l.to.trim()}`);
    L.push("言葉:");
    L.push(l.body.trim());
    L.push(`だれから:${l.from.trim()}`);
    if (l.photo.state === "ok" && l.photo.code) L.push(`写真:あり 写真番号:${l.photo.code}`);
    else if (l.photo.state === "later" || l.photo.state === "busy") L.push("写真:あり(このあと LINE で送ります)");
    else L.push("写真:なし");
  });
  if (s.kibou.trim()) {
    L.push("");
    L.push("ご希望:");
    L.push(s.kibou.trim());
  }
  return L.join("\n");
}

// 写真を小さくして JPEG にする(長い辺 1600px。撮った場所などの情報もここで消える)
async function shrink(file: File): Promise<{ blob: Blob; thumb: string }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const canvas = (max: number) => {
      const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(img.naturalWidth * r));
      c.height = Math.max(1, Math.round(img.naturalHeight * r));
      const g = c.getContext("2d");
      if (!g) throw new Error("canvas");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      return c;
    };
    const blob = await new Promise<Blob | null>((res) => canvas(1600).toBlob(res, "image/jpeg", 0.85));
    if (!blob) throw new Error("shrink");
    const thumb = canvas(200).toDataURL("image/jpeg", 0.7);
    return { blob, thumb };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const inputCls =
  "block w-full rounded-xl border border-[#c4506b]/30 bg-white px-3 py-3 text-base text-[#3a2a26] outline-none placeholder:text-[#b8a6a0] focus:border-[#c4506b] focus:ring-2 focus:ring-[#c4506b]/20";
const missCls = "border-[#d0405e] ring-2 ring-[#d0405e]/30";

function Check() {
  return (
    <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#c4506b] text-base font-bold text-white shadow">✓</span>
  );
}

function Head({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="mb-5 text-center">
      <h3 className="text-[1.45rem] font-bold leading-snug text-[#3a2a26] [text-wrap:balance] [word-break:auto-phrase]">{title}</h3>
      <p className="mt-1.5 text-[15px] leading-relaxed text-[#7a6660] [word-break:auto-phrase] [text-wrap:pretty]">{lead}</p>
    </div>
  );
}

function Omakase({ on, onClick, note }: { on: boolean; onClick: () => void; note: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`relative mt-3 flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left ${on ? "bg-[#fbe6ea] ring-[3px] ring-[#c4506b]" : "bg-[#fbf4ec] ring-1 ring-[#c4506b]/25"}`}
    >
      <span className="text-2xl">🌷</span>
      <span>
        <b className={`block text-base ${on ? "text-[#c4506b]" : "text-[#3a2a26]"}`}>おまかせ</b>
        <span className="block text-sm text-[#7a6660]">{note}</span>
      </span>
      {on && <Check />}
    </button>
  );
}

function Row({ label, onChange, children }: { label: string; onChange: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-[#c4506b]/15 py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-[#8a3a4e]">{label}</p>
        <div className="mt-0.5 text-base font-bold text-[#3a2a26]">{children}</div>
      </div>
      <button type="button" onClick={onChange} className="shrink-0 rounded-full px-3 py-1 text-[13px] text-[#c4506b] ring-1 ring-[#c4506b]/40">
        変える
      </button>
    </div>
  );
}

export default function OrderForm() {
  const [s, setS] = useState<State>(FIRST);
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState("");
  const [err, setErr] = useState("");
  const [showMiss, setShowMiss] = useState(false);
  const [movie, setMovie] = useState("");
  const [sent, setSent] = useState("");
  const [copied, setCopied] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const top = useRef<HTMLDivElement | null>(null);
  const files = useRef<(HTMLInputElement | null)[]>([]);

  // 書きかけは、この人のスマホの中にだけ残す(LINE に行って戻っても消えないように)
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const v = localStorage.getItem(SAVE_KEY);
        if (v) {
          const o = JSON.parse(v);
          if (o && Array.isArray(o.letters) && o.letters.length) {
            const letters = o.letters.map((l: Letter) => ({
              ...newLetter(),
              ...l,
              photo: !l.photo || l.photo.state === "busy" ? { ...NO_PHOTO } : l.photo,
            }));
            setS({ ...FIRST, ...o, letters });
          }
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
  // フォームが画面に出ている間は、季節の BGM のベル(右下)を隠す(「次へ」に重なるため・globals.css)
  useEffect(() => {
    const el = top.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) document.documentElement.setAttribute("data-fl-form", "");
      else document.documentElement.removeAttribute("data-fl-form");
    });
    io.observe(el);
    return () => {
      io.disconnect();
      document.documentElement.removeAttribute("data-fl-form");
    };
  }, []);

  const stopMusic = () => {
    audio.current?.pause();
    setPlaying("");
  };
  const set = (patch: Partial<State>) => {
    setErr("");
    setS((o) => ({ ...o, ...patch }));
  };
  const setLetter = (i: number, patch: Partial<Letter>) => {
    setErr("");
    setS((o) => ({ ...o, letters: o.letters.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));
  };
  const go = (step: number) => {
    stopMusic();
    setErr("");
    setShowMiss(false);
    setS((o) => ({ ...o, step }));
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const next = () => {
    if (s.step === 0 && !s.flower) return setErr("お花を1つ えらんでください。迷ったら「おまかせ」で大丈夫です。");
    if (s.step === 1 && !s.katachi) return setErr("手紙の形を1つ えらんでください。迷ったら「おまかせ」で大丈夫です。");
    if (s.step === 2 && !s.kyoku) return setErr("曲を1つ えらんでください。迷ったら「おまかせ」で大丈夫です。");
    if (s.step === 3) {
      const used = s.letters.filter(filled);
      if (!used.length) return setErr("手紙を1枚、書いてください。");
      if (used.some((l) => !complete(l))) {
        setShowMiss(true);
        return setErr("「だれへ」「言葉」「だれから」を、ぜんぶ書いてください(赤いところ)。");
      }
      if (s.letters.some((l) => l.photo.state === "busy")) return setErr("写真を入れているところです。少しだけ お待ちください。");
      // 何も書いていない手紙は消しておく
      setS((o) => ({ ...o, letters: o.letters.filter(filled) }));
    }
    go(s.step + 1);
  };

  const pickKyoku = (id: string) => {
    set({ kyoku: id });
    if (playing === id) return stopMusic();
    audio.current?.pause();
    const a = new Audio(`${V}kyoku/${id}.mp3`);
    a.onended = () => setPlaying("");
    audio.current = a;
    a.play().then(() => setPlaying(id)).catch(() => setPlaying(""));
  };

  const addPhoto = async (i: number, file: File | undefined) => {
    if (!file) return;
    setLetter(i, { photo: { state: "busy" } });
    let thumb: string | undefined;
    try {
      const r = await shrink(file);
      thumb = r.thumb;
      setLetter(i, { photo: { state: "busy", thumb } });
      const res = await fetch(PHOTO_URL, { method: "POST", headers: { "content-type": "image/jpeg" }, body: r.blob });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || typeof j.code !== "string" || !/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(j.code)) throw new Error("upload");
      setLetter(i, { photo: { state: "ok", code: j.code, thumb } });
    } catch {
      // 預けられなかったときは「あとで LINE で送る」にする(注文は止めない)
      setLetter(i, { photo: { state: "later", thumb } });
    }
  };

  const send = () => {
    stopMusic();
    const text = makeText(s);
    setSent(text);
    try {
      navigator.clipboard?.writeText(text).then(() => setCopied(true)).catch(() => {});
    } catch {}
    window.location.assign(`https://line.me/R/oaMessage/${encodeURIComponent(LINE_ID)}/?${encodeURIComponent(text)}`);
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
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const later = s.letters.filter((l) => complete(l) && l.photo.state === "later").length;
  const miss = (l: Letter, v: string) => showMiss && filled(l) && !v.trim();

  // ---------- 1. お花 ----------
  const stepFlower = (
    <>
      <Head title="どのお花にしますか?" lead="写真をさわって えらびます。「▶ 動画」で、咲くようすを見られます。" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {FLOWERS.map((f) => {
          const on = s.flower === f.id;
          return (
            <div key={f.id} className={`relative overflow-hidden rounded-2xl bg-[#fbf4ec] ${on ? "ring-[3px] ring-[#c4506b]" : "ring-1 ring-[#c4506b]/20"}`}>
              <button type="button" onClick={() => set({ flower: f.id })} aria-pressed={on} aria-label={f.name} className="block w-full text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${V}${f.id}.jpg`} alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover object-top" />
                <span className={`block whitespace-nowrap px-2 pt-2 text-center text-base font-bold ${on ? "text-[#c4506b]" : "text-[#3a2a26]"}`}>{f.name}</span>
              </button>
              <button type="button" onClick={() => setMovie(f.id)} className="mx-auto mb-2.5 mt-1 block rounded-full px-3 py-1 text-[13px] text-[#c4506b] ring-1 ring-[#c4506b]/40">
                ▶ 動画
              </button>
              {on && <Check />}
            </div>
          );
        })}
      </div>
      <Omakase on={s.flower === OMAKASE} onClick={() => set({ flower: OMAKASE })} note="手紙の言葉に合わせて、こちらで えらびます" />
    </>
  );

  // ---------- 2. 手紙の形 ----------
  const stepKatachi = (
    <>
      <Head title="手紙は、どちらの形にしますか?" lead="花が咲いたあと、花束の札から この手紙が出てきます。" />
      <div className="grid grid-cols-2 gap-3">
        {KATACHI.map((k) => {
          const on = s.katachi === k.id;
          return (
            <button
              key={k.id}
              type="button"
              onClick={() => set({ katachi: k.id })}
              aria-pressed={on}
              className={`relative overflow-hidden rounded-2xl bg-[#fbf4ec] text-left ${on ? "ring-[3px] ring-[#c4506b]" : "ring-1 ring-[#c4506b]/20"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${V}${k.img}`} alt={k.name} loading="lazy" className="block aspect-[9/14] w-full object-cover object-top" />
              <span className={`block whitespace-nowrap px-1 pt-2 text-center text-[min(4.2vw,1.05rem)] font-bold ${on ? "text-[#c4506b]" : "text-[#3a2a26]"}`}>{k.name}</span>
              <span className="block px-2 pb-3 text-center text-[13px] text-[#7a6660] [word-break:auto-phrase]">{k.note}</span>
              {on && <Check />}
            </button>
          );
        })}
      </div>
      <Omakase on={s.katachi === OMAKASE} onClick={() => set({ katachi: OMAKASE })} note="お花に合わせて、こちらで えらびます" />
    </>
  );

  // ---------- 3. 曲 ----------
  const stepKyoku = (
    <>
      <Head title="どの曲にしますか?" lead="さわると少しだけ流れます(音が出ます)。もう一度さわると止まります。" />
      <Omakase
        on={s.kyoku === OMAKASE}
        onClick={() => {
          stopMusic();
          set({ kyoku: OMAKASE });
        }}
        note="お花と言葉に合わせて、こちらで えらびます"
      />
      <div className="mt-5 grid gap-5">
        {KYOKU.map((g) => (
          <div key={g.group}>
            <p className="mb-2 text-sm font-bold text-[#8a3a4e]">{g.group}</p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {g.list.map((k) => {
                const on = s.kyoku === k.id;
                const p = playing === k.id;
                return (
                  <li key={k.id}>
                    <button
                      type="button"
                      onClick={() => pickKyoku(k.id)}
                      aria-pressed={on}
                      className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ${on ? "bg-[#fbe6ea] ring-[3px] ring-[#c4506b]" : "bg-[#fbf4ec] ring-1 ring-[#c4506b]/20"}`}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm text-white ${p ? "bg-[#8a3a4e]" : on ? "bg-[#c4506b]" : "bg-[#d98aa0]"}`}>
                        {p ? "■" : "▶"}
                      </span>
                      <span className={`min-w-0 flex-1 text-base font-bold ${on ? "text-[#c4506b]" : "text-[#3a2a26]"}`}>{k.name}</span>
                      {on && <span className="shrink-0 text-lg font-bold text-[#c4506b]">✓</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </>
  );

  // ---------- 4. 手紙 ----------
  const stepTegami = (
    <>
      <Head title="手紙を書きましょう" lead="ひとりに1枚の手紙になります。LINE で打つのと同じように、そのまま書いてください。改行もそのまま入ります。" />
      <div className="grid gap-6">
        {s.letters.map((l, i) => (
          <div key={i} className="relative overflow-hidden rounded-2xl bg-[#fffdf8] px-4 pb-5 shadow-[0_6px_18px_rgba(120,60,70,0.12)] ring-1 ring-[#c4506b]/25">
            {/* カードらしいリボンの帯 */}
            <div className="-mx-4 mb-3 h-2.5 bg-[linear-gradient(180deg,#d9798f,#e9a3b4_50%,#d9798f)]" />
            <div className="flex items-center justify-between">
              <b className="text-base text-[#c4506b]">{i + 1}枚目の手紙</b>
              {s.letters.length > 1 && (
                <button
                  type="button"
                  onClick={() => setS((o) => ({ ...o, letters: o.letters.filter((_, j) => j !== i) }))}
                  className="rounded-full px-3 py-1 text-sm text-[#8b7570] ring-1 ring-[#8b7570]/40"
                >
                  この手紙を消す
                </button>
              )}
            </div>

            <label className="mt-3 block">
              <span className="text-sm font-bold text-[#4a3832]">
                だれへ <span className="font-normal text-[#a08a84]">(手紙の いちばん上に出ます)</span>
              </span>
              <input
                value={l.to}
                onChange={(e) => setLetter(i, { to: e.target.value })}
                placeholder="例)お母さんへ"
                className={`${inputCls} mt-1 text-center font-bold ${miss(l, l.to) ? missCls : ""}`}
              />
            </label>

            {/* 写真(なくても大丈夫) */}
            <div className="mt-4">
              <input
                ref={(el) => {
                  files.current[i] = el;
                }}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  addPhoto(i, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {l.photo.state === "none" ? (
                <button
                  type="button"
                  onClick={() => files.current[i]?.click()}
                  className="mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#c4506b]/45 bg-white text-[#c4506b]"
                >
                  <span className="text-3xl leading-none">＋</span>
                  <span className="mt-1 text-sm font-bold">写真</span>
                  <span className="text-[11px] text-[#a08a84]">なくても大丈夫</span>
                </button>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-white p-1.5 shadow ring-1 ring-black/5">
                    {l.photo.thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.photo.thumb} alt="入れた写真" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-xs text-[#a08a84]">読みこみ中…</span>
                    )}
                  </div>
                  <div className="min-w-0 text-sm">
                    <p className={`font-bold ${l.photo.state === "later" ? "text-[#a33a52]" : "text-[#3a2a26]"}`}>
                      {l.photo.state === "busy" ? "写真を入れています…" : l.photo.state === "ok" ? "✓ 写真を入れました" : "写真を入れられませんでした"}
                    </p>
                    {l.photo.state === "later" && <p className="mt-0.5 text-xs text-[#7a6660]">送信のあと、LINE で送ってください</p>}
                    {l.photo.state !== "busy" && (
                      <div className="mt-2 flex gap-2">
                        <button type="button" onClick={() => files.current[i]?.click()} className="rounded-full px-3 py-1 text-[13px] text-[#c4506b] ring-1 ring-[#c4506b]/40">
                          変える
                        </button>
                        <button type="button" onClick={() => setLetter(i, { photo: { ...NO_PHOTO } })} className="rounded-full px-3 py-1 text-[13px] text-[#8b7570] ring-1 ring-[#8b7570]/40">
                          外す
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <label className="mt-4 block">
              <span className="text-sm font-bold text-[#4a3832]">言葉</span>
              <textarea
                value={l.body}
                onChange={(e) => setLetter(i, { body: e.target.value })}
                rows={Math.min(10, Math.max(4, l.body.split("\n").length + 1))}
                placeholder={"例)\nいつも ありがとう。\nこれからも げんきでいてね。"}
                className={`${inputCls} mt-1 text-center leading-relaxed ${miss(l, l.body) ? missCls : ""}`}
              />
              <span className={`mt-1 block text-right text-xs ${l.body.length > 60 ? "text-[#c4506b]" : "text-[#a08a84]"}`}>
                {l.body.length}字{l.body.length > 60 ? "(長くても大丈夫。字が少し小さくなります)" : "(60字くらいまでが 読みやすい)"}
              </span>
            </label>

            <label className="mt-1 block">
              <span className="text-sm font-bold text-[#4a3832]">
                だれから <span className="font-normal text-[#a08a84]">(手紙の 右下に出ます)</span>
              </span>
              <input
                value={l.from}
                onChange={(e) => setLetter(i, { from: e.target.value })}
                placeholder="例)なつみより"
                className={`${inputCls} mt-1 text-right font-bold ${miss(l, l.from) ? missCls : ""}`}
              />
            </label>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setS((o) => ({ ...o, letters: [...o.letters, newLetter(o.letters[o.letters.length - 1]?.to || "")] }))}
          className="rounded-2xl border-2 border-dashed border-[#c4506b]/50 bg-white px-4 py-4 text-base font-bold text-[#c4506b]"
        >
          ＋ もう1人ぶん 手紙をふやす
          <span className="mt-0.5 block text-xs font-normal text-[#8b7570]">家族みんなから、など。ひとりずつの手紙になります</span>
        </button>
      </div>
    </>
  );

  // ---------- 5. 確認 ----------
  const done = s.letters.filter(complete);
  const stepKakunin = (
    <>
      <Head title="この内容でよろしいですか?" lead="よければ、いちばん下の「LINE に送る」を押してください。" />
      <div className="rounded-2xl bg-[#fbf4ec] px-4 py-1 ring-1 ring-[#c4506b]/20">
        <Row label="お花" onChange={() => go(0)}>
          <span className="flex items-center gap-2">
            {s.flower && s.flower !== OMAKASE && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`${V}${s.flower}.jpg`} alt="" className="h-12 w-10 rounded-md object-cover object-top" />
            )}
            {flowerName(s.flower)}
          </span>
        </Row>
        <Row label="手紙の形" onChange={() => go(1)}>
          {katachiName(s.katachi)}
        </Row>
        <Row label="曲" onChange={() => go(2)}>
          {kyokuName(s.kyoku)}
        </Row>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm font-bold text-[#8a3a4e]">手紙 {done.length}枚</p>
        <button type="button" onClick={() => go(3)} className="rounded-full px-3 py-1 text-[13px] text-[#c4506b] ring-1 ring-[#c4506b]/40">
          直す
        </button>
      </div>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {done.map((l, i) => (
          <div key={i} className="rounded-xl bg-[#fffdf8] px-4 py-3 text-center shadow-[0_3px_10px_rgba(120,60,70,0.10)] ring-1 ring-[#c4506b]/20">
            <p className="font-bold text-[#c4506b]">{l.to}</p>
            {l.photo.thumb && l.photo.state !== "none" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={l.photo.thumb} alt="" className="mx-auto mt-2 h-16 w-16 rounded-md object-cover" />
            )}
            <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-[#3a2a26]">{l.body}</p>
            <p className="mt-2 text-right text-sm font-bold text-[#4a3832]">{l.from}</p>
            {l.photo.state === "later" && <p className="mt-1 text-xs text-[#a33a52]">写真は あとで LINE で送ってください</p>}
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4">
        <label className="block">
          <span className="text-sm font-bold text-[#4a3832]">
            最後に大きく出るひとこと <span className="font-normal text-[#a08a84]">(なくても大丈夫)</span>
          </span>
          <input value={s.final} onChange={(e) => set({ final: e.target.value })} placeholder="例)お誕生日おめでとう" className={`${inputCls} mt-1`} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-[#4a3832]">
            ほかに ご希望があれば <span className="font-normal text-[#a08a84]">(なくても大丈夫)</span>
          </span>
          <textarea value={s.kibou} onChange={(e) => set({ kibou: e.target.value })} rows={2} placeholder="例)色は むらさき系に" className={`${inputCls} mt-1`} />
        </label>
      </div>

      <div className="mt-8 text-center">
        <button type="button" onClick={send} className="w-full max-w-sm rounded-full bg-[#06c755] px-8 py-4 text-lg font-bold text-white shadow-md">
          LINE に送る
        </button>
        <p className="mt-3 text-[15px] leading-relaxed text-[#4a3832]">
          LINE がひらいて、この内容が入っています。
          <br />
          そのまま <b>送信</b> を押してください。
        </p>
        {later > 0 && <p className="mt-2 text-sm text-[#a33a52]">入れられなかった写真({later}枚)は、送信のあと 続けて LINE で送ってください。</p>}
      </div>

      {sent && (
        <div className="mt-6 rounded-2xl bg-[#fbf4ec] p-4 text-sm text-[#4a3832] ring-1 ring-[#c4506b]/20">
          <p className="font-bold text-[#8a3a4e]">LINE に文が入っていなかったときは</p>
          <p className="mt-1">下の文をコピーして、フラワーレターの LINE に貼りつけて送ってください。</p>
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
    </>
  );

  const body = [stepFlower, stepKatachi, stepKyoku, stepTegami, stepKakunin][s.step];

  return (
    <div ref={top} className="scroll-mt-24 rounded-3xl bg-white shadow-[0_0_0_1px_rgba(196,80,107,0.3)]">
      {/* 今どこか */}
      <ol className="flex items-start justify-between gap-1 border-b border-[#c4506b]/15 px-3 pb-3 pt-4 sm:px-6">
        {STEPS.map((name, i) => {
          const was = i < s.step;
          const now = i === s.step;
          return (
            <li key={name} className="flex min-w-0 flex-1 flex-col items-center">
              <button
                type="button"
                disabled={!was}
                onClick={() => was && go(i)}
                aria-current={now ? "step" : undefined}
                aria-label={`${i + 1} ${name}`}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${now ? "bg-[#c4506b] text-white" : was ? "bg-[#f3c9d3] text-[#8a3a4e]" : "bg-[#f1ebe6] text-[#b8a6a0]"}`}
              >
                {was ? "✓" : i + 1}
              </button>
              <span className={`mt-1 whitespace-nowrap text-[11px] ${now ? "font-bold text-[#c4506b]" : "text-[#a08a84]"}`}>{name}</span>
            </li>
          );
        })}
      </ol>

      <div className="px-4 pb-4 pt-6 sm:px-7">{body}</div>

      {/* もどる・次へ(画面の下にくっつく) */}
      {s.step < 4 ? (
        <div className="sticky bottom-0 z-10 rounded-b-3xl border-t border-[#c4506b]/15 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:px-7">
          {err && <p className="mb-2 rounded-xl bg-[#fbe6ea] px-3 py-2 text-center text-sm font-bold text-[#a33a52]">{err}</p>}
          <div className="flex items-center gap-3">
            {s.step > 0 && (
              <button type="button" onClick={() => go(s.step - 1)} className="shrink-0 rounded-full px-5 py-3.5 text-base text-[#8b7570] ring-1 ring-[#8b7570]/40">
                ← もどる
              </button>
            )}
            <button type="button" onClick={next} className="flex-1 rounded-full bg-[#c4506b] px-6 py-3.5 text-lg font-bold text-white shadow-md">
              {s.step === 3 ? "確認する →" : "次へ →"}
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 pb-6 sm:px-7">
          <button type="button" onClick={() => go(3)} className="rounded-full px-5 py-3 text-base text-[#8b7570] ring-1 ring-[#8b7570]/40">
            ← もどる
          </button>
        </div>
      )}

      {/* お花の動画 */}
      {movie && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" onClick={() => setMovie("")} role="dialog" aria-modal="true">
          <div className="w-full max-w-xs" onClick={(e) => e.stopPropagation()}>
            <video src={`${V}${movie}.mp4`} poster={`${V}${movie}.jpg`} controls autoPlay playsInline className="block aspect-[9/16] max-h-[70vh] w-full rounded-2xl bg-black object-contain" />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  set({ flower: movie });
                  setMovie("");
                }}
                className="flex-1 rounded-full bg-[#c4506b] py-3 font-bold text-white"
              >
                このお花にする
              </button>
              <button type="button" onClick={() => setMovie("")} className="rounded-full bg-white px-5 py-3 text-[#4a3832]">
                とじる
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
