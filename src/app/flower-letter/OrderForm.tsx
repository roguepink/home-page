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
import { Zen_Maru_Gothic, Klee_One, Shippori_Mincho, Kiwi_Maru, Yomogi } from "next/font/google";
import { GENTEI, activeGentei, useGentei, untilText, type Gentei } from "@/lib/flower-letter-gentei";
import { chiisai } from "@/lib/chiisai";

// 書体の見本(動画と同じ5つ。見本のカードにだけ使う。preload しないので、選ぶ画面を開いた人だけが読みこむ)
const fZen = Zen_Maru_Gothic({ weight: "700", subsets: ["latin"], display: "swap", preload: false });
const fKlee = Klee_One({ weight: "600", subsets: ["latin"], display: "swap", preload: false });
const fShippori = Shippori_Mincho({ weight: "700", subsets: ["latin"], display: "swap", preload: false });
const fKiwi = Kiwi_Maru({ weight: "500", subsets: ["latin"], display: "swap", preload: false });
const fYomogi = Yomogi({ weight: "400", subsets: ["latin"], display: "swap", preload: false });

const V = "/flower-letter/";
const LINE_ID = "@453qecwf";
const PHOTO_URL = "https://flower-letter-uketsuke.roguepinkstudios.workers.dev/photo";
const SAVE_KEY = "flower-letter-chumon-v2";
// 2026-12-18 ノブさん「前に1回送った人は、前に作ったものが全部出てくる。新しく作りたいときに作れる仕組みに」
// → 「LINE に送る」を押した時刻(sentAt)を覚えておき、
//    ・送ってから 30分以内にまた開いた → 送ったあとの画面のまま(LINE に文が入っていなかった人がコピーできるように)
//    ・それより後に開いた → まっさらから。前の内容は「前回の内容を使って作る」で呼び戻せる
//    ・送っていない書きかけ → つづきから。上の「新しく作る」でいつでも消せる
const SENT_KEEP_MS = 30 * 60 * 1000;
const PREV_KEY = "flower-letter-chumon-prev"; // 前回の内容(「前回の内容を使って作る」用)
// 写真は受付係に 7日だけ預けるので、6日より前の写真は使わない(LINE で送り直してもらう)
const PHOTO_KEEP_MS = 6 * 24 * 3600 * 1000;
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
];
// 「クリスマス」(00_xmas)の花・クリスマスの曲(k21・k22)は、2026-12-14 から季節の限定版(クリスマス限定)に移した。
// 季節の限定のお花・手紙の形・曲は src/lib/flower-letter-gentei.json から、開催中のときだけ足される。

const KATACHI = [
  { id: "ribbon", name: "リボンのカード", note: "リボンつきの カード", img: "katachi_ribbon.jpg" },
  { id: "tegami", name: "便せんの手紙", note: "白い紙の 手紙", img: "katachi_tegami.jpg" },
  // 2026-12-18 ノブさん「両端をぼかして薄くして、裏側が見えるカードも選べるように」(動画では ribbon + fade・For you なし)
  { id: "sukeru", name: "透けるカード", note: "ふちが ぼけて 花が 透ける", img: "katachi_sukeru.jpg" },
];

// 透けるカードの見本: 左右と下のふちを ぼかす(動画の stage.html と同じ考え方)
const SUKERU_GRAD =
  "linear-gradient(90deg,transparent 0,rgba(0,0,0,.35) 8%,#000 26%,#000 74%,rgba(0,0,0,.35) 92%,transparent 100%),linear-gradient(180deg,#000 0,#000 86%,transparent 100%)";
const SUKERU_MASK = {
  WebkitMaskImage: SUKERU_GRAD,
  maskImage: SUKERU_GRAD,
  WebkitMaskComposite: "source-in",
  maskComposite: "intersect",
} as const;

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
];

// ---- 季節の限定版の名前さがし(おわった季節の名前も引けるように、全部の季節から探す) ----
const G_FLOWERS = GENTEI.flatMap((g) => g.flowers);
const G_SONGS = GENTEI.flatMap((g) => g.songs);
const gCard = (id: string) => GENTEI.find((g) => g.card.id === id) ?? null;
const hanaOf = (id: string) => G_FLOWERS.find((f) => f.id === id)?.hana ?? `${V}hana_${id}.jpg`;
const previewOf = (id: string) => G_SONGS.find((k) => k.id === id)?.preview ?? `${V}kyoku/${id}.mp3`;

// 2026-12-13 ノブさん「書体・手紙の色・リボンの色を選べるように。でも統一したい(1つ選んだら全部の手紙が同じ)。ごちゃごちゃはダメ」
//   → 選べるのは 形・色・書体 の3つだけ(1つの画面)。色 = カード・リボン・字の色の組(動画の theme)。飾りと最後の写真の形は、こちらで決める。
//   はじめから「この花のおすすめ」(見本と同じ組)が選んである。名前は動画の道具(digital-bouquet/tools/letter/stage.html)の THEMES・FONTS と同じ。
const IRO = [
  { id: "sakura", name: "さくら", paper: "#fffaf8", ink: "#5b3b42", accent: "#e58ea4", soft: "#f8d3dc" },
  { id: "kinari", name: "きなり×金", paper: "#fffcf3", ink: "#4b3c26", accent: "#c7a04c", soft: "#efe0b8" },
  { id: "midori", name: "みどり", paper: "#f8fbf4", ink: "#2f4a37", accent: "#7aa982", soft: "#d6e8d4" },
  { id: "sora", name: "そら", paper: "#f6f9fe", ink: "#2c3e5e", accent: "#7aa3d8", soft: "#d4e2f5" },
  { id: "fuji", name: "ふじ", paper: "#faf7fe", ink: "#46395e", accent: "#a68ed2", soft: "#e2d8f3" },
  { id: "kurenai", name: "くれない", paper: "#fff8f4", ink: "#5c2629", accent: "#c9505b", soft: "#f4cdcf" },
];
const SHOTAI = [
  { id: "zenmaru", name: "やさしい丸文字", cls: fZen.className },
  { id: "kiwi", name: "かわいい丸文字", cls: fKiwi.className },
  { id: "klee", name: "手書き風", cls: fKlee.className },
  { id: "shippori", name: "上品な明朝", cls: fShippori.className },
  { id: "yomogi", name: "えんぴつ手書き", cls: fYomogi.className },
];
// 花ごとのおすすめ(digital-bouquet/samples/mihon11 の見本と同じ組)
const OSUSUME: Record<string, { iro: string; shotai: string }> = {
  "00_xmas": { iro: "kurenai", shotai: "zenmaru" },
  "01_tsuma_himawari": { iro: "kinari", shotai: "kiwi" },
  "02_tanjoubi_niji": { iro: "sora", shotai: "kiwi" },
  "03_kekkon_shiro": { iro: "midori", shotai: "shippori" },
  "04_kekkon_jouhin": { iro: "kinari", shotai: "shippori" },
  "05_okaasan_carnation": { iro: "sakura", shotai: "zenmaru" },
  "06_okaasan_heart": { iro: "kurenai", shotai: "klee" },
  "07_kinenbi_akabara": { iro: "kurenai", shotai: "klee" },
  "08_itsumo_wafuu": { iro: "fuji", shotai: "yomogi" },
  "09_itsumo_akiiro": { iro: "kinari", shotai: "zenmaru" },
  "10_itsumo_lavender": { iro: "fuji", shotai: "kiwi" },
  "11_itsumo_jounetsu": { iro: "kurenai", shotai: "shippori" },
};
const osusume = (flower: string) => {
  const g = G_FLOWERS.find((f) => f.id === flower)?.osusume;
  if (g) return { iro: g.theme ?? "sakura", shotai: g.font ?? "zenmaru" };
  return OSUSUME[flower] ?? { iro: "sakura", shotai: "zenmaru" };
};

const STEPS = ["お花", "デザイン", "曲", "手紙", "写真", "確認"];
// 2026-12-13 ノブさん「基本の人数を決めておきたい。多い人数はオーダーメイドで相談」→ 手紙は5枚まで(1枚に何人かの名前を並べてよい)・最後の写真は5枚まで(動画が2分くらいに収まる)
const MAX_LETTERS = 5;
const MAX_ALBUM = 5;

type Photo = { state: "none" | "busy" | "ok" | "later"; code?: string; thumb?: string; key?: string };
type Letter = { to: string; body: string; from: string; photo: Photo };
type State = { step: number; flower: string; katachi: string; iro: string; shotai: string; kyoku: string; letters: Letter[]; album: Photo[]; final: string; kibou: string; sentAt?: number; savedAt?: number };

const NO_PHOTO: Photo = { state: "none" };
const newLetter = (to = ""): Letter => ({ to, body: "", from: "", photo: { ...NO_PHOTO } });
const FIRST: State = { step: 0, flower: "", katachi: "ribbon", iro: "", shotai: "", kyoku: "", letters: [newLetter()], album: [], final: "", kibou: "" };

function flowerName(id: string) {
  return id === OMAKASE ? "おまかせ" : (FLOWERS.find((f) => f.id === id)?.name ?? G_FLOWERS.find((f) => f.id === id)?.name ?? "");
}
function katachiName(id: string) {
  return id === OMAKASE ? "おまかせ" : (KATACHI.find((k) => k.id === id)?.name ?? gCard(id)?.card.name ?? "");
}
// 色・書体: 選んでいなければ その花のおすすめ(iro・shotai が空 = おすすめのまま)
const iroOf = (s: State) => IRO.find((x) => x.id === (s.iro || osusume(s.flower).iro)) ?? IRO[0];
const shotaiOf = (s: State) => SHOTAI.find((x) => x.id === (s.shotai || osusume(s.flower).shotai)) ?? SHOTAI[0];
function kyokuName(id: string) {
  if (id === OMAKASE) return "おまかせ";
  for (const g of KYOKU) for (const k of g.list) if (k.id === id) return k.name;
  return G_SONGS.find((k) => k.id === id)?.name ?? "";
}
const filled = (l: Letter) => !!(l.to.trim() || l.body.trim() || l.from.trim() || l.photo.state !== "none");
const complete = (l: Letter) => !!(l.to.trim() && l.body.trim() && l.from.trim());

// LINE に送る文(スキル flower-letter-chumon の「1b」が読む形)
function makeText(s: State) {
  const L: string[] = ["【フラワーレターのご注文】"];
  L.push(`お花:${flowerName(s.flower)}`);
  L.push(`手紙の形:${katachiName(s.katachi)}`);
  const gc = gCard(s.katachi);
  L.push(gc ? `色:${gc.name}の色(限定カード)` : `色:${iroOf(s).name}${s.iro ? "" : "(おすすめ)"}`);
  L.push(`書体:${shotaiOf(s).name}${s.shotai ? "" : "(おすすめ)"}`);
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
  // 最後の写真(手紙のあとに、写真だけが1枚ずつ出る)
  const album = s.album.filter((p) => p.state !== "none");
  if (album.length) {
    L.push("");
    L.push(`―最後の写真 ${album.length}枚―`);
    album.forEach((p, i) => {
      if (p.state === "ok" && p.code) L.push(`${i + 1}枚目 写真番号:${p.code}`);
      else L.push(`${i + 1}枚目(このあと LINE で送ります)`);
    });
  }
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
  "block w-full rounded-xl border border-[#8e2c48]/30 bg-white px-3 py-3 text-base text-[#3a2a26] outline-none placeholder:text-[#b8a6a0] focus:border-[#8e2c48] focus:ring-2 focus:ring-[#8e2c48]/20";
const missCls = "border-[#a3304e] ring-2 ring-[#a3304e]/30";

function Check() {
  return (
    <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#8e2c48] text-base font-bold text-white shadow">✓</span>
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
      className={`relative mt-3 flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left ${on ? "bg-[#f6ebe3] ring-[3px] ring-[#8e2c48]" : "bg-[#fbf6ee] ring-1 ring-[#8e2c48]/25"}`}
    >
      <span className="text-2xl">🌷</span>
      <span>
        <b className={`block text-base ${on ? "text-[#8e2c48]" : "text-[#3a2a26]"}`}>おまかせ</b>
        <span className="block text-sm text-[#7a6660]">{note}</span>
      </span>
      {on && <Check />}
    </button>
  );
}

function Row({ label, onChange, children }: { label: string; onChange: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-[#8e2c48]/15 py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-[#5e1a2e]">{label}</p>
        <div className="mt-0.5 text-base font-bold text-[#3a2a26]">{children}</div>
      </div>
      <button type="button" onClick={onChange} className="shrink-0 rounded-full px-3 py-1 text-[13px] text-[#8e2c48] ring-1 ring-[#8e2c48]/40">
        変える
      </button>
    </div>
  );
}

// デザインの見本のカードの中身(書いた手紙があれば、その1枚目の言葉で見せる)
function PreviewText({ cls, ink, accent, l }: { cls: string; ink: string; accent: string; l?: Letter }) {
  const body = l ? l.body.trim().split("\n").slice(0, 3).join("\n") : "いつも ありがとう。\nげんきでいてね。";
  return (
    <div className={cls}>
      <p className="text-center text-[13px]" style={{ color: accent }}>
        {l ? l.to.trim() : "お母さんへ"}
      </p>
      <p className="mt-1 whitespace-pre-wrap text-center text-[15px] leading-relaxed" style={{ color: ink }}>
        {body}
      </p>
      <p className="mt-1.5 text-right text-[12px]" style={{ color: ink }}>
        {l ? l.from.trim() : "なつみより"}
      </p>
    </div>
  );
}

// 季節の限定の印(お花・手紙の形・曲に付ける)
function GenteiBadge({ g }: { g: Gentei }) {
  return (
    <span
      className="absolute left-1.5 top-1.5 z-[1] rounded-full px-2 py-0.5 text-[11px] font-bold leading-tight text-white shadow"
      style={{ background: g.colors.main ?? "#a3283a", boxShadow: `0 0 0 1.5px ${g.colors.gold ?? "#c9a24c"}` }}
    >
      限定
    </span>
  );
}
function GenteiLabel({ g, what }: { g: Gentei; what: string }) {
  return (
    <p className="mb-2 flex flex-wrap items-center gap-x-2 text-sm font-bold" style={{ color: g.colors.main ?? "#a3283a" }}>
      <span className="rounded-full px-2 py-0.5 text-[11px] text-white" style={{ background: g.colors.main ?? "#a3283a" }}>限定</span>
      {g.name}
      {what}
      <span className="text-xs font-normal text-[#a08a84]">{untilText(g)}</span>
    </p>
  );
}

export default function OrderForm() {
  const [s, setS] = useState<State>(FIRST);
  const gentei = useGentei();
  const [loaded, setLoaded] = useState(false);
  const [playing, setPlaying] = useState("");
  const [err, setErr] = useState("");
  const [showMiss, setShowMiss] = useState(false);
  const [sent, setSent] = useState("");
  const [copied, setCopied] = useState(false);
  // 上に出す お知らせ: draft=書きかけのつづき / sent=送ったあと / fresh=前に送ったので新しく
  const [notice, setNotice] = useState<"" | "draft" | "sent" | "fresh">("");
  const [prev, setPrev] = useState<State | null>(null);
  const [askNew, setAskNew] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const top = useRef<HTMLDivElement | null>(null);
  const files = useRef<(HTMLInputElement | null)[]>([]);
  const albumInput = useRef<HTMLInputElement | null>(null);

  // 書きかけは、この人のスマホの中にだけ残す(LINE に行って戻っても消えないように)
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const v = localStorage.getItem(SAVE_KEY);
        if (v) {
          const o = JSON.parse(v);
          if (o && Array.isArray(o.letters) && o.letters.length) {
            const now = Date.now();
            const sentAt = Number(o.sentAt) || 0;
            const oldPhotos = now - (Number(o.savedAt) || sentAt || now) > PHOTO_KEEP_MS;
            const letters = o.letters.map((l: Letter) => ({
              ...newLetter(),
              ...l,
              photo: !l.photo || l.photo.state === "busy" || oldPhotos ? { ...NO_PHOTO } : l.photo,
            }));
            const album = oldPhotos ? [] : Array.isArray(o.album) ? o.album.filter((p: Photo) => p && p.state !== "busy" && p.state !== "none").slice(0, MAX_ALBUM) : [];
            // 季節の限定のもの(お花・手紙の形・曲)は、その季節が開催中のときだけ残す(おわっていたら選び直し)
            const ga = activeGentei();
            const okFlower = (id: string) => !id || id === OMAKASE || FLOWERS.some((f) => f.id === id) || !!ga?.flowers.some((f) => f.id === id);
            const okKyoku = (id: string) => !id || id === OMAKASE || KYOKU.some((g) => g.list.some((k) => k.id === id)) || !!ga?.songs.some((k) => k.id === id);
            const katachi = o.katachi === "tegami" || o.katachi === "sukeru" ? o.katachi : ga && o.katachi === ga.card.id ? ga.card.id : "ribbon";
            const back: State = { ...FIRST, ...o, flower: okFlower(o.flower) ? o.flower : "", kyoku: okKyoku(o.kyoku) ? o.kyoku : "", katachi, letters, album, step: Math.min(Number(o.step) || 0, STEPS.length - 1) };
            if (sentAt && now - sentAt > SENT_KEEP_MS) {
              // 前に送ったもの → まっさらから(前の内容は「前回の内容を使って作る」で戻せる)
              setPrev({ ...back, step: 0, sentAt: undefined, savedAt: Number(o.savedAt) || sentAt });
              setNotice("fresh");
            } else if (sentAt) {
              setS(back);
              setSent(makeText(back));
              setNotice("sent");
            } else {
              setS(back);
              if (back.step > 0 || back.letters.some(filled)) setNotice("draft");
            }
          }
        }
        // 前回の内容(新しく作りはじめたあとも残しておく)
        const pv = localStorage.getItem(PREV_KEY);
        if (pv) {
          const p = JSON.parse(pv);
          if (p && Array.isArray(p.letters) && p.letters.length && Date.now() - (Number(p.savedAt) || 0) < 60 * 24 * 3600 * 1000) {
            const oldPhotos = Date.now() - (Number(p.savedAt) || 0) > PHOTO_KEEP_MS;
            const pr: State = {
              ...FIRST,
              ...p,
              step: 0,
              sentAt: undefined,
              letters: p.letters.map((l: Letter) => ({ ...newLetter(), ...l, photo: oldPhotos || !l.photo || l.photo.state === "busy" ? { ...NO_PHOTO } : l.photo })),
              album: oldPhotos || !Array.isArray(p.album) ? [] : p.album.filter((x: Photo) => x && x.state !== "busy" && x.state !== "none"),
            };
            setPrev((cur) => cur ?? pr);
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
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...s, savedAt: Date.now() }));
    } catch {}
  }, [s, loaded]);
  useEffect(() => {
    if (!loaded || !prev) return;
    try {
      // 預けた日(savedAt)は もとの日のまま(写真の古さを正しく数えるため)
      localStorage.setItem(PREV_KEY, JSON.stringify({ ...prev, savedAt: prev.savedAt || Date.now() }));
    } catch {}
  }, [prev, loaded]);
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
    setS((o) => ({ ...o, sentAt: undefined, ...patch }));
  };
  const setLetter = (i: number, patch: Partial<Letter>) => {
    setErr("");
    setS((o) => ({ ...o, sentAt: undefined, letters: o.letters.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));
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
    if (s.step === 1 && !s.katachi) return setErr("手紙の形を1つ えらんでください。");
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
    if (s.step === 4 && s.album.some((p) => p.state === "busy")) return setErr("写真を入れているところです。少しだけ お待ちください。");
    go(s.step + 1);
  };

  const pickKyoku = (id: string) => {
    set({ kyoku: id });
    if (playing === id) return stopMusic();
    audio.current?.pause();
    const a = new Audio(previewOf(id));
    a.onended = () => setPlaying("");
    audio.current = a;
    a.play().then(() => setPlaying(id)).catch(() => setPlaying(""));
  };

  // 写真を小さくして受付係に7日だけ預ける。預けられなかったときは「あとで LINE で送る」にする(注文は止めない)
  const upload = async (file: File, put: (p: Photo) => void) => {
    put({ state: "busy" });
    let thumb: string | undefined;
    try {
      const r = await shrink(file);
      thumb = r.thumb;
      put({ state: "busy", thumb });
      const res = await fetch(PHOTO_URL, { method: "POST", headers: { "content-type": "image/jpeg" }, body: r.blob });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || typeof j.code !== "string" || !/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(j.code)) throw new Error("upload");
      put({ state: "ok", code: j.code, thumb });
    } catch {
      put({ state: "later", thumb });
    }
  };
  const addPhoto = (i: number, file: File | undefined) => {
    if (file) upload(file, (photo) => setLetter(i, { photo }));
  };
  // 最後の写真: えらんだ順に並べる(1つずつ番号の札で置き場所を決める)
  const albumIds = useRef(0);
  const addAlbum = (list: FileList | null | undefined) => {
    if (!list) return;
    const room = MAX_ALBUM - s.album.length;
    const picked = Array.from(list).slice(0, Math.max(0, room));
    if (list.length > room) setErr(`最後の写真は ${MAX_ALBUM}枚までです。はじめの ${picked.length}枚を入れました。`);
    picked.forEach((file) => {
      const id = `a${Date.now()}-${++albumIds.current}`;
      setS((o) => ({ ...o, album: [...o.album, { state: "busy", key: id }] }));
      upload(file, (p) => setS((o) => ({ ...o, album: o.album.map((x) => (x.key === id ? { ...p, key: id } : x)) })));
    });
  };

  const send = () => {
    stopMusic();
    const text = makeText(s);
    setSent(text);
    setS((o) => ({ ...o, sentAt: Date.now() }));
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
    // 消す前の内容は、この画面にいる間「前回の内容を使って作る」で戻せるように取っておく
    if (s.step > 0 || s.letters.some(filled)) setPrev({ ...s, step: 0, sentAt: undefined, savedAt: Date.now() });
    setS(FIRST);
    setSent("");
    setCopied(false);
    setAskNew(false);
    setNotice(s.sentAt ? "fresh" : "");
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {}
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const usePrev = () => {
    if (!prev) return;
    setS(prev);
    setPrev(null);
    setNotice("");
    setSent("");
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const hasInput = s.step > 0 || s.letters.some(filled) || s.album.length > 0;

  // いちばん上の お知らせと「新しく作る」
  const topBar = (notice || hasInput || prev) && (
    <div className="mx-4 mt-4 rounded-2xl bg-[#fbf6ee] px-4 py-3 text-[14px] leading-relaxed text-[#4a3832] ring-1 ring-[#8e2c48]/20 sm:mx-7">
      {askNew ? (
        <div className="text-center">
          <p className="font-bold text-[#5e1a2e]">いま入っている内容を消して、はじめから作りますか?</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={reset} className="rounded-full bg-[#8e2c48] px-5 py-2 font-bold text-white">
              はい、新しく作る
            </button>
            <button type="button" onClick={() => setAskNew(false)} className="rounded-full px-5 py-2 text-[#8b7570] ring-1 ring-[#8b7570]/40">
              やめる
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 flex-1">
            {notice === "sent"
              ? "さきほど LINE に送った内容です。"
              : notice === "fresh"
                ? "新しい手紙を はじめから作れます。"
                : notice === "draft"
                  ? "書きかけの つづきです。"
                  : "入力した内容は、このスマホに残ります。"}
          </p>
          {hasInput ? (
            <button type="button" onClick={() => setAskNew(true)} className="shrink-0 rounded-full bg-white px-4 py-2 font-bold text-[#8e2c48] ring-1 ring-[#8e2c48]/50">
              ＋ 新しく作る
            </button>
          ) : (
            prev && (
              <button type="button" onClick={usePrev} className="shrink-0 rounded-full bg-white px-4 py-2 text-[#8b7570] ring-1 ring-[#8b7570]/40">
                前回の内容を使って作る
              </button>
            )
          )}
        </div>
      )}
    </div>
  );

  const later = s.letters.filter((l) => complete(l) && l.photo.state === "later").length + s.album.filter((p) => p.state === "later").length;
  const miss = (l: Letter, v: string) => showMiss && filled(l) && !v.trim();

  // ---------- 1. お花 ----------
  // 2026-12-13 ノブさん「手紙が出ているとお花が見えない。開いているところ(満開)で。咲き方・手紙の出方は見本で見られるので、ここはお花を選ぶだけ」
  //   → 絵は花束の動画の最後のコマ(満開・手紙なし)= public/flower-letter/hana_<見本>.jpg
  const stepFlower = (
    <>
      <Head title="どのお花にしますか?" lead="好きな花束を さわって えらびます。" />
      {gentei && gentei.flowers.length > 0 && (
        <>
          <GenteiLabel g={gentei} what="のお花" />
          <div className="mb-5 grid grid-cols-3 gap-2.5">
            {gentei.flowers.map((f) => {
              const on = s.flower === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => set({ flower: f.id, ...(s.katachi === "ribbon" ? { katachi: gentei.card.id } : {}) })}
                  aria-pressed={on}
                  className={`relative overflow-hidden rounded-2xl bg-[#fbf6ee] text-left ${on ? "ring-[3px] ring-[#8e2c48]" : "ring-1"}`}
                  style={on ? undefined : { ["--tw-ring-color" as string]: `${gentei.colors.gold ?? "#c9a24c"}aa` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.hana} alt="" loading="lazy" width={540} height={960} className="block aspect-[9/16] h-auto w-full object-cover" />
                  <GenteiBadge g={gentei} />
                  <span className={`block whitespace-nowrap px-0.5 py-2 text-center text-[min(3.15vw,0.95rem)] font-bold ${on ? "text-[#8e2c48]" : "text-[#3a2a26]"}`}>{f.name}</span>
                  {on && <Check />}
                </button>
              );
            })}
          </div>
          <p className="mb-2 text-sm font-bold text-[#5e1a2e]">いつものお花</p>
        </>
      )}
      <div className="grid grid-cols-3 gap-2.5">
        {FLOWERS.map((f) => {
          const on = s.flower === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => set({ flower: f.id })}
              aria-pressed={on}
              className={`relative overflow-hidden rounded-2xl bg-[#fbf6ee] text-left ${on ? "ring-[3px] ring-[#8e2c48]" : "ring-1 ring-[#8e2c48]/20"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${V}hana_${f.id}.jpg`} {...chiisai(`${V}hana_${f.id}.jpg`, "(min-width: 640px) 215px, 33vw")} alt="" loading="lazy" width={540} height={960} className="block aspect-[9/16] h-auto w-full object-cover" />
              <span className={`block whitespace-nowrap px-0.5 py-2 text-center text-[min(3.15vw,0.95rem)] font-bold ${on ? "text-[#8e2c48]" : "text-[#3a2a26]"}`}>{f.name}</span>
              {on && <Check />}
            </button>
          );
        })}
      </div>
      <Omakase on={s.flower === OMAKASE} onClick={() => set({ flower: OMAKASE })} note="手紙の言葉に合わせて、こちらで えらびます" />
    </>
  );

  // ---------- 2. 手紙のデザイン(形・色・書体。全部の手紙が同じデザインになる) ----------
  const iro = iroOf(s);
  const shotai = shotaiOf(s);
  const osu = osusume(s.flower);
  const hasOsusume = s.flower !== "" && s.flower !== OMAKASE;
  const ribbonDark = `color-mix(in srgb, ${iro.accent} 70%, #000)`;
  const ribbonLight = `color-mix(in srgb, ${iro.accent} 55%, #fff)`;
  const sample = s.letters.find(complete);
  const gcard = gCard(s.katachi);
  const katachiList: { id: string; name: string; note: string; gentei?: boolean }[] = gentei
    ? [{ id: gentei.card.id, name: gentei.card.name, note: gentei.card.note, gentei: true }, ...KATACHI]
    : KATACHI;
  const preview = gcard ? (
    <div className="sticky top-[78px] z-10 -mx-4 bg-white px-4 pb-3 pt-3 shadow-[0_6px_8px_-6px_rgba(120,60,70,0.25)] sm:-mx-7 sm:px-7" aria-label="手紙の見本">
      <div className="mx-auto w-full max-w-[14.5rem]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={gcard.card.img} alt={`${gcard.card.name}の見本`} className="block h-auto w-full rounded-lg shadow-[0_8px_22px_rgba(80,40,40,0.22)]" />
      </div>
    </div>
  ) : (
    // 下の色・書体をさわったときも見えるように、画面の上に残す(sticky。ヘッダーの下)
    <div className="sticky top-[78px] z-10 -mx-4 bg-white px-4 pb-3 pt-3 shadow-[0_6px_8px_-6px_rgba(120,60,70,0.25)] sm:-mx-7 sm:px-7" aria-label="手紙の見本">
    <div
      className={`mx-auto w-full max-w-[14.5rem] ${s.katachi === "sukeru" ? "rounded-lg bg-cover bg-center py-3" : ""}`}
      style={s.katachi === "sukeru" ? { backgroundImage: `url(${hanaOf(s.flower && s.flower !== OMAKASE ? s.flower : "07_kinenbi_akabara")})` } : undefined}
    >
      {s.katachi === "tegami" ? (
        <div className="relative rounded-md px-5 pb-3 pt-8 shadow-[0_8px_22px_rgba(80,40,40,0.22)]" style={{ background: iro.paper, border: `1.5px solid ${iro.soft}` }}>
          <span className="absolute left-1/2 top-3 h-6 w-6 -translate-x-1/2 rounded-full shadow" style={{ background: `radial-gradient(circle at 35% 35%, ${iro.soft}, ${iro.accent} 70%)` }} />
          <PreviewText cls={shotai.cls} ink={iro.ink} accent={iro.accent} l={sample} />
        </div>
      ) : (
        <div
          className={`relative overflow-hidden rounded-lg px-5 pb-3 pt-12 ${s.katachi === "sukeru" ? "" : "shadow-[0_8px_22px_rgba(80,40,40,0.22)]"}`}
          style={s.katachi === "sukeru" ? { background: `color-mix(in srgb, ${iro.paper} 88%, transparent)`, ...SUKERU_MASK } : { background: iro.paper }}
        >
          <span
            className="absolute inset-x-0 top-4 h-3.5"
            style={{ background: `linear-gradient(180deg, ${ribbonDark}, ${iro.accent} 28%, ${ribbonLight} 50%, ${iro.accent} 72%, ${ribbonDark})` }}
          />
          <svg viewBox="0 0 60 34" className="absolute left-1/2 top-1 h-9 w-14 -translate-x-1/2" aria-hidden>
            <path d="M30 17 C18 2 4 4 6 14 C8 24 20 22 30 17 Z" fill={iro.accent} />
            <path d="M30 17 C42 2 56 4 54 14 C52 24 40 22 30 17 Z" fill={iro.accent} />
            <path d="M30 17 C20 12 12 12 10 15" stroke={ribbonDark} strokeWidth="1.4" fill="none" />
            <path d="M30 17 C40 12 48 12 50 15" stroke={ribbonDark} strokeWidth="1.4" fill="none" />
            <rect x="25" y="12" width="10" height="10" rx="3" fill={ribbonDark} />
          </svg>
          {s.katachi !== "sukeru" && <p className="mb-1 text-center font-serif text-xs italic" style={{ color: iro.accent }}>For you</p>}
          <PreviewText cls={shotai.cls} ink={iro.ink} accent={iro.accent} l={sample} />
        </div>
      )}
    </div>
    </div>
  );
  const stepKatachi = (
    <>
      <Head title="手紙のデザインを えらびます" lead="ここで えらんだデザインで、全部の手紙が そろいます。はじめから おすすめが えらんであるので、そのままでも大丈夫です。" />
      {preview}

      <p className="mb-2 mt-7 text-sm font-bold text-[#5e1a2e]">手紙の形</p>
      <div className="grid grid-cols-2 gap-2.5">
        {katachiList.map((k) => {
          const on = s.katachi === k.id;
          return (
            <button
              key={k.id}
              type="button"
              onClick={() => set({ katachi: k.id })}
              aria-pressed={on}
              className={`relative rounded-2xl px-2 py-3 text-center ${k.gentei ? "col-span-2" : ""} ${on ? "bg-[#f6ebe3] ring-[3px] ring-[#8e2c48]" : "bg-[#fbf6ee] ring-1 ring-[#8e2c48]/25"}`}
            >
              {k.gentei && gentei && <GenteiBadge g={gentei} />}
              {k.id === "sukeru" && (
                <span className="absolute -top-2 right-2 rounded-full bg-[#8e2c48] px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-white shadow">NEW</span>
              )}
              <b className={`block whitespace-nowrap text-[min(4.2vw,1.02rem)] ${on ? "text-[#8e2c48]" : "text-[#3a2a26]"}`}>{k.name}</b>
              <span className="block text-[12px] text-[#7a6660]">{k.note}</span>
            </button>
          );
        })}
      </div>

      {gcard ? (
        <p className="mt-6 rounded-2xl bg-[#fbf6ee] px-4 py-3 text-sm leading-relaxed text-[#5a4640]">
          <b className="text-[#5e1a2e]">色</b>:{gcard.card.name}は、{gcard.name}の色で そろえます(えらばなくて大丈夫です)。
        </p>
      ) : (
      <>
      <p className="mb-2 mt-6 text-sm font-bold text-[#5e1a2e]">
        色 <span className="font-normal text-[#a08a84]">(カード・リボン・字の色が そろいます)</span>
      </p>
      <div className="grid grid-cols-3 gap-2.5">
        {IRO.map((c) => {
          const on = iro.id === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => set({ iro: c.id })}
              aria-pressed={on}
              className={`relative flex flex-col items-center rounded-2xl px-1 pb-2 pt-3 ${on ? "bg-[#f6ebe3] ring-[3px] ring-[#8e2c48]" : "bg-[#fbf6ee] ring-1 ring-[#8e2c48]/25"}`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full shadow-inner" style={{ background: c.paper, border: `5px solid ${c.accent}` }}>
                <span className="h-3 w-3 rounded-full" style={{ background: c.ink }} />
              </span>
              <span className={`mt-1.5 whitespace-nowrap text-[min(3.6vw,0.9rem)] font-bold ${on ? "text-[#8e2c48]" : "text-[#3a2a26]"}`}>{c.name}</span>
              {hasOsusume && osu.iro === c.id && <span className="text-[11px] text-[#a08a84]">おすすめ</span>}
            </button>
          );
        })}
      </div>

      </>
      )}

      <p className="mb-2 mt-6 text-sm font-bold text-[#5e1a2e]">書体(字の形)</p>
      <div className="grid gap-2">
        {SHOTAI.map((f) => {
          const on = shotai.id === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => set({ shotai: f.id })}
              aria-pressed={on}
              className={`relative flex items-center gap-3 rounded-2xl px-4 py-2.5 text-left ${on ? "bg-[#f6ebe3] ring-[3px] ring-[#8e2c48]" : "bg-[#fbf6ee] ring-1 ring-[#8e2c48]/25"}`}
            >
              <span className={`${f.cls} min-w-0 flex-1 text-[1.35rem] leading-tight text-[#3a2a26]`}>ありがとう</span>
              <span className="shrink-0 text-right">
                <b className={`block text-sm ${on ? "text-[#8e2c48]" : "text-[#5a4640]"}`}>{f.name}</b>
                {hasOsusume && osu.shotai === f.id && <span className="block text-[11px] text-[#a08a84]">おすすめ</span>}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-center text-[13px] leading-relaxed text-[#7a6660]">
        飾り(キラキラなど)と、最後の写真の形は、
        <br />
        お花に合わせて こちらで そろえます。
      </p>
    </>
  );

  // ---------- 3. 曲 ----------
  const genteiKyoku: { group: string; gentei?: boolean; list: { id: string; name: string }[] }[] = gentei
    ? [...new Set(gentei.songs.map((k) => k.group))].map((grp) => ({ group: grp, gentei: true, list: gentei.songs.filter((k) => k.group === grp) }))
    : [];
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
        {([...genteiKyoku, ...KYOKU] as { group: string; gentei?: boolean; list: { id: string; name: string }[] }[]).map((g) => (
          <div key={g.group}>
            {g.gentei && gentei ? <GenteiLabel g={gentei} what={`の曲・${g.group}`} /> : <p className="mb-2 text-sm font-bold text-[#5e1a2e]">{g.group}</p>}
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
                      className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ${on ? "bg-[#f6ebe3] ring-[3px] ring-[#8e2c48]" : "bg-[#fbf6ee] ring-1 ring-[#8e2c48]/20"}`}
                    >
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm text-white ${p ? "bg-[#5e1a2e]" : on ? "bg-[#8e2c48]" : "bg-[#d98aa0]"}`}>
                        {p ? "■" : "▶"}
                      </span>
                      <span className={`min-w-0 flex-1 text-base font-bold ${on ? "text-[#8e2c48]" : "text-[#3a2a26]"}`}>{k.name}</span>
                      {on && <span className="shrink-0 text-lg font-bold text-[#8e2c48]">✓</span>}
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
      <Head title="手紙を書きましょう" lead={`手紙は${MAX_LETTERS}枚まで。1枚に 何人かの名前を並べることもできます。LINE で打つのと同じように、そのまま書いてください。改行もそのまま入ります。`} />
      <div className="grid gap-6">
        {s.letters.map((l, i) => (
          <div key={i} className="relative overflow-hidden rounded-2xl bg-[#fffdf8] px-4 pb-5 shadow-[0_6px_18px_rgba(120,60,70,0.12)] ring-1 ring-[#8e2c48]/25">
            {/* カードらしいリボンの帯 */}
            <div className="-mx-4 mb-3 h-2.5 bg-[linear-gradient(180deg,#c9a77a,#e9a3b4_50%,#c9a77a)]" />
            <div className="flex items-center justify-between">
              <b className="text-base text-[#8e2c48]">{i + 1}枚目の手紙</b>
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
                だれへ <span className="font-normal text-[#a08a84]">(手紙の いちばん上に出ます。2人あてでも大丈夫)</span>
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
                  className="mx-auto flex h-28 w-28 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#8e2c48]/45 bg-white text-[#8e2c48]"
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
                    <p className={`font-bold ${l.photo.state === "later" ? "text-[#7a2440]" : "text-[#3a2a26]"}`}>
                      {l.photo.state === "busy" ? "写真を入れています…" : l.photo.state === "ok" ? "✓ 写真を入れました" : "写真を入れられませんでした"}
                    </p>
                    {l.photo.state === "later" && <p className="mt-0.5 text-xs text-[#7a6660]">送信のあと、LINE で送ってください</p>}
                    {l.photo.state !== "busy" && (
                      <div className="mt-2 flex gap-2">
                        <button type="button" onClick={() => files.current[i]?.click()} className="rounded-full px-3 py-1 text-[13px] text-[#8e2c48] ring-1 ring-[#8e2c48]/40">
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
              <span className={`mt-1 block text-right text-xs ${l.body.length > 60 ? "text-[#8e2c48]" : "text-[#a08a84]"}`}>
                {l.body.length}字{l.body.length > 60 ? "(長くても大丈夫。字が少し小さくなります)" : "(60字くらいまでが 読みやすい)"}
              </span>
            </label>

            <label className="mt-1 block">
              <span className="text-sm font-bold text-[#4a3832]">
                だれから <span className="font-normal text-[#a08a84]">(手紙の 右下に出ます。何人かの名前を並べても大丈夫)</span>
              </span>
              <input
                value={l.from}
                onChange={(e) => setLetter(i, { from: e.target.value })}
                placeholder="例)なつみより / パパと ママより"
                className={`${inputCls} mt-1 text-right font-bold ${miss(l, l.from) ? missCls : ""}`}
              />
            </label>
          </div>
        ))}
        {s.letters.length < MAX_LETTERS ? (
          <button
            type="button"
            onClick={() => setS((o) => ({ ...o, letters: [...o.letters, newLetter(o.letters[o.letters.length - 1]?.to || "")] }))}
            className="rounded-2xl border-2 border-dashed border-[#8e2c48]/50 bg-white px-4 py-4 text-base font-bold text-[#8e2c48]"
          >
            ＋ もう1枚 手紙をふやす
            <span className="mt-0.5 block text-xs font-normal text-[#8b7570]">{MAX_LETTERS}枚まで。何人かの名前を 並べても大丈夫</span>
          </button>
        ) : (
          <p className="rounded-2xl bg-[#fbf6ee] px-4 py-3 text-center text-sm leading-relaxed text-[#4a3832]">
            このフォームでは、手紙は {MAX_LETTERS}枚までです。
            <br />
            1枚に 何人かの名前を並べると、もっと大勢の気持ちを入れられます。
            <br />
            それより多いときは、オーダーメイドでお作りします。
            <br />
            ページの下の「LINE で相談する」から お声がけください。
          </p>
        )}
      </div>
    </>
  );

  // ---------- 5. 最後の写真 ----------
  // 2026-12-13 ノブさん「C: 手紙に写真 + 最後に写真だけ」。動画は入れない(動かないほうがお花が目立つ)
  const albumBusy = s.album.some((p) => p.state === "busy");
  const stepShashin = (
    <>
      <Head title="最後に出る写真" lead={`手紙のあと、写真が1枚ずつ そっと出てきます。${MAX_ALBUM}枚まで。なくても大丈夫です。`} />
      <input
        ref={albumInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          addAlbum(e.target.files);
          e.target.value = "";
        }}
      />
      {s.album.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {s.album.map((p, i) => (
            <div key={p.key ?? i} className="relative rounded-md bg-white p-1.5 pb-5 shadow-[0_4px_12px_rgba(0,0,0,0.15)] ring-1 ring-black/5">
              <div className="aspect-square overflow-hidden bg-[#f4eee9]">
                {p.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.thumb} alt={`${i + 1}枚目の写真`} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-[11px] text-[#a08a84]">読みこみ中…</span>
                )}
              </div>
              <span className="absolute bottom-0.5 left-2 text-[11px] font-bold text-[#5e1a2e]">{i + 1}</span>
              {p.state === "later" && <span className="absolute bottom-0.5 right-1.5 text-[10px] text-[#7a2440]">あとで LINE</span>}
              {p.state !== "busy" && (
                <button
                  type="button"
                  aria-label={`${i + 1}枚目の写真を外す`}
                  onClick={() => set({ album: s.album.filter((_, j) => j !== i) })}
                  className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm text-[#8b7570] shadow ring-1 ring-[#8b7570]/30"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      {s.album.length < MAX_ALBUM && (
        <button
          type="button"
          onClick={() => albumInput.current?.click()}
          className="mt-4 w-full rounded-2xl border-2 border-dashed border-[#8e2c48]/50 bg-white px-4 py-5 text-base font-bold text-[#8e2c48]"
        >
          ＋ 写真をえらぶ
          <span className="mt-0.5 block text-xs font-normal text-[#8b7570]">
            あと {MAX_ALBUM - s.album.length}枚 入れられます(何枚かまとめて えらべます)
          </span>
        </button>
      )}
      {albumBusy && <p className="mt-3 text-center text-sm text-[#7a6660]">写真を入れています…</p>}
      <p className="mt-4 text-center text-xs leading-relaxed text-[#8b7570]">家族みんなの写真・思い出の写真などがおすすめです。えらんだ順に出てきます。</p>
    </>
  );

  // ---------- 6. 確認 ----------
  const done = s.letters.filter(complete);
  const stepKakunin = (
    <>
      <Head title="この内容でよろしいですか?" lead="よければ、いちばん下の「LINE に送る」を押してください。" />
      <div className="rounded-2xl bg-[#fbf6ee] px-4 py-1 ring-1 ring-[#8e2c48]/20">
        <Row label="お花" onChange={() => go(0)}>
          <span className="flex items-center gap-2">
            {s.flower && s.flower !== OMAKASE && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hanaOf(s.flower)} alt="" className="h-14 w-8 rounded-md object-cover" />
            )}
            {flowerName(s.flower)}
          </span>
        </Row>
        <Row label="手紙のデザイン" onChange={() => go(1)}>
          <span className="block">{katachiName(s.katachi)}</span>
          <span className="mt-0.5 flex items-center gap-1.5 text-sm font-normal text-[#5a4640]">
            {gcard ? (
              <>{gcard.name}の色・</>
            ) : (
              <>
                <span className="inline-block h-3.5 w-3.5 rounded-full" style={{ background: iroOf(s).accent }} />
                {iroOf(s).name}・
              </>
            )}
            <span className={shotaiOf(s).cls}>{shotaiOf(s).name}</span>
          </span>
        </Row>
        <Row label="曲" onChange={() => go(2)}>
          {kyokuName(s.kyoku)}
        </Row>
        <Row label="最後の写真" onChange={() => go(4)}>
          {s.album.length ? (
            <span className="flex flex-wrap items-center gap-1.5">
              {s.album.map((p, i) =>
                p.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={p.key ?? i} src={p.thumb} alt="" className="h-9 w-9 rounded object-cover" />
                ) : null
              )}
              <span className="text-sm">{s.album.length}枚</span>
            </span>
          ) : (
            "なし"
          )}
        </Row>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm font-bold text-[#5e1a2e]">手紙 {done.length}枚</p>
        <button type="button" onClick={() => go(3)} className="rounded-full px-3 py-1 text-[13px] text-[#8e2c48] ring-1 ring-[#8e2c48]/40">
          直す
        </button>
      </div>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {done.map((l, i) => (
          <div key={i} className="rounded-xl bg-[#fffdf8] px-4 py-3 text-center shadow-[0_3px_10px_rgba(120,60,70,0.10)] ring-1 ring-[#8e2c48]/20">
            <p className="font-bold text-[#8e2c48]">{l.to}</p>
            {l.photo.thumb && l.photo.state !== "none" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={l.photo.thumb} alt="" className="mx-auto mt-2 h-16 w-16 rounded-md object-cover" />
            )}
            <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-[#3a2a26]">{l.body}</p>
            <p className="mt-2 text-right text-sm font-bold text-[#4a3832]">{l.from}</p>
            {l.photo.state === "later" && <p className="mt-1 text-xs text-[#7a2440]">写真は あとで LINE で送ってください</p>}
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
        {later > 0 && <p className="mt-2 text-sm text-[#7a2440]">入れられなかった写真({later}枚)は、送信のあと 続けて LINE で送ってください。</p>}
      </div>

      {sent && (
        <div className="mt-6 rounded-2xl bg-[#fbf6ee] p-4 text-sm text-[#4a3832] ring-1 ring-[#8e2c48]/20">
          <p className="font-bold text-[#5e1a2e]">LINE に文が入っていなかったときは</p>
          <p className="mt-1">下の文をコピーして、フラワーレターの LINE に貼りつけて送ってください。</p>
          <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap rounded-xl bg-white p-3 text-[13px] leading-relaxed">{sent}</pre>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={copyAgain} className="rounded-full bg-[#8e2c48] px-5 py-2.5 font-bold text-white">
              {copied ? "✓ コピーしました" : "文をコピーする"}
            </button>
            <button type="button" onClick={reset} className="rounded-full px-5 py-2.5 text-[#8b7570] ring-1 ring-[#8b7570]/40">
              送り終わったので、新しく作る
            </button>
          </div>
        </div>
      )}
    </>
  );

  const body = [stepFlower, stepKatachi, stepKyoku, stepTegami, stepShashin, stepKakunin][s.step];

  return (
    <div ref={top} className="scroll-mt-24 rounded-3xl bg-white shadow-[0_0_0_1px_rgba(142,44,72,0.3)]">
      {/* 今どこか */}
      <ol className="flex items-start justify-between gap-1 border-b border-[#8e2c48]/15 px-3 pb-3 pt-4 sm:px-6">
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
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${now ? "bg-[#8e2c48] text-white" : was ? "bg-[#f3c9d3] text-[#5e1a2e]" : "bg-[#f1ebe6] text-[#b8a6a0]"}`}
              >
                {was ? "✓" : i + 1}
              </button>
              <span className={`mt-1 whitespace-nowrap text-[11px] ${now ? "font-bold text-[#8e2c48]" : "text-[#a08a84]"}`}>{name}</span>
            </li>
          );
        })}
      </ol>

      {topBar}
      <div className="px-4 pb-4 pt-6 sm:px-7">{body}</div>

      {/* もどる・次へ(画面の下にくっつく) */}
      {s.step < 5 ? (
        <div className="sticky bottom-0 z-10 rounded-b-3xl border-t border-[#8e2c48]/15 bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:px-7">
          {err && <p className="mb-2 rounded-xl bg-[#f6ebe3] px-3 py-2 text-center text-sm font-bold text-[#7a2440]">{err}</p>}
          <div className="flex items-center gap-3">
            {s.step > 0 && (
              <button type="button" onClick={() => go(s.step - 1)} className="shrink-0 rounded-full px-5 py-3.5 text-base text-[#8b7570] ring-1 ring-[#8b7570]/40">
                ← もどる
              </button>
            )}
            <button type="button" onClick={next} className="flex-1 rounded-full bg-[#8e2c48] px-6 py-3.5 text-lg font-bold text-white shadow-md">
              {s.step === 4 ? (s.album.length ? "確認する →" : "写真なしで 確認する →") : "次へ →"}
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 pb-6 sm:px-7">
          <button type="button" onClick={() => go(4)} className="rounded-full px-5 py-3 text-base text-[#8b7570] ring-1 ring-[#8b7570]/40">
            ← もどる
          </button>
        </div>
      )}

    </div>
  );
}
