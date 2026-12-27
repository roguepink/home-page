"use client";
// 2026-12-27 ノブさん「フラワーレターも、送ってもらって こちらで作って送り返すのではなく、全てこの中で完結して LINE で貼り付けられる形に」
// /hana … 作る画面(お花 → 手紙の形・色・書体 → 曲 → 手紙(5通まで・写真つき) → 最後のひとこと → 最後の写真 → LINE で送る)
// /hana#h1.〜 … 受け取った画面(「ひらく」を押すと、つぼみが咲いて、手紙のカードが1通ずつ出てくる。曲つき)
//
// しくみ:
//   ・花の動画(つぼみ→満開 10秒)は public/flower-letter/jibun/hana/。注文の動画と同じ、AI で作った花束の スマホ用(720x1288)
//   ・手紙のカードは、注文の動画を作る道具(digital-bouquet/tools/letter/stage.html)の写し public/flower-letter/jibun/butai.html を
//     花の動画の上に重ねて、setTime(秒) で動かす。見た目は注文の動画と同じ(手紙の形・色・書体・飾り・札から出る動き)
//   ・中身は全部 リンクの # の中(h1. + base64url の JSON)。写真だけは 受付係に60日 預ける(年賀状と同じ /nenga-photo)
//   ・曲は Flow Music で作った歌なしの曲(注文のときと同じ13曲)。public/flower-letter/jibun/kyoku/。開いただけでは鳴らない
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Zen_Maru_Gothic, Klee_One, Shippori_Mincho, Kiwi_Maru, Yomogi } from "next/font/google";

const fZen = Zen_Maru_Gothic({ weight: "700", subsets: ["latin"], display: "swap", preload: false });
const fKlee = Klee_One({ weight: "600", subsets: ["latin"], display: "swap", preload: false });
const fShippori = Shippori_Mincho({ weight: "700", subsets: ["latin"], display: "swap", preload: false });
const fKiwi = Kiwi_Maru({ weight: "500", subsets: ["latin"], display: "swap", preload: false });
const fYomogi = Yomogi({ weight: "400", subsets: ["latin"], display: "swap", preload: false });

const J = "/flower-letter/jibun/";
const BASE_URL = "https://www.roguepink.com/hana";
const WORKER = "https://flower-letter-uketsuke.roguepinkstudios.workers.dev";
const photoUrl = (id: string) => `${WORKER}/n/${id}.jpg`;
const SAVE_KEY = "hana-tsukuru-v1";
const MAX_LETTERS = 5;
const MAX_ALBUM = 5;

// ---------- お花(注文の見本 digital-bouquet/samples/mihon11 と同じ組み合わせ) ----------
type Flower = {
  id: string; name: string; video: string; style: "A" | "B"; tag?: { x: number; y: number }; pos: "naka" | "shita";
  iro: string; shotai: string; effect: string; kyoku: string;
};
const FLOWERS: Flower[] = [
  { id: "01_tsuma_himawari", name: "ひまわり", video: "03_himawari", style: "B", tag: { x: 279, y: 758 }, pos: "shita", iro: "kinari", shotai: "kiwi", effect: "hikari", kyoku: "k11" },
  { id: "05_okaasan_carnation", name: "カーネーション", video: "16_carnation", style: "B", tag: { x: 287, y: 778 }, pos: "shita", iro: "sakura", shotai: "zenmaru", effect: "heart", kyoku: "k12" },
  { id: "07_kinenbi_akabara", name: "赤いバラ", video: "01_akabara", style: "B", tag: { x: 270, y: 765 }, pos: "shita", iro: "kurenai", shotai: "klee", effect: "hikari", kyoku: "k01" },
  { id: "03_kekkon_shiro", name: "白とグリーン", video: "02_shiro_midori", style: "B", tag: { x: 297, y: 816 }, pos: "shita", iro: "midori", shotai: "shippori", effect: "kira", kyoku: "k05" },
  { id: "04_kekkon_jouhin", name: "上品な花", video: "18_ue_jouhin", style: "A", pos: "naka", iro: "kinari", shotai: "shippori", effect: "kira", kyoku: "k05" },
  { id: "02_tanjoubi_niji", name: "虹色の花", video: "12_ue_niji", style: "A", pos: "naka", iro: "sora", shotai: "kiwi", effect: "kira", kyoku: "k13" },
  { id: "06_okaasan_heart", name: "ハートの花", video: "15_ue_heart", style: "A", pos: "naka", iro: "kurenai", shotai: "klee", effect: "heart", kyoku: "k01" },
  { id: "08_itsumo_wafuu", name: "和の花束", video: "06_wafuu", style: "B", tag: { x: 330, y: 822 }, pos: "shita", iro: "fuji", shotai: "yomogi", effect: "hikari", kyoku: "k06" },
  { id: "09_itsumo_akiiro", name: "秋色の花束", video: "08_akiiro", style: "B", tag: { x: 270, y: 755 }, pos: "shita", iro: "kinari", shotai: "zenmaru", effect: "kira", kyoku: "k03" },
  { id: "10_itsumo_lavender", name: "ラベンダー", video: "04_ue_lavender", style: "A", pos: "naka", iro: "fuji", shotai: "kiwi", effect: "hikari", kyoku: "k04" },
  { id: "11_itsumo_jounetsu", name: "赤い花", video: "09_ue_jounetsu", style: "A", pos: "naka", iro: "kurenai", shotai: "shippori", effect: "kira", kyoku: "k20" },
];
const flowerOf = (id: string) => FLOWERS.find((f) => f.id === id) ?? FLOWERS[0];

const KATACHI = [
  { id: "ribbon", name: "リボンのカード", img: "/flower-letter/katachi_ribbon.jpg" },
  { id: "sukeru", name: "透けるカード", img: "/flower-letter/katachi_sukeru.jpg" },
  { id: "tegami", name: "便せんの手紙", img: "/flower-letter/katachi_tegami.jpg" },
] as const;
type Katachi = (typeof KATACHI)[number]["id"];

const IRO = [
  { id: "sakura", name: "さくら", paper: "#fffaf8", accent: "#e58ea4" },
  { id: "kinari", name: "きなり×金", paper: "#fffcf3", accent: "#c7a04c" },
  { id: "midori", name: "みどり", paper: "#f8fbf4", accent: "#7aa982" },
  { id: "sora", name: "そら", paper: "#f6f9fe", accent: "#7aa3d8" },
  { id: "fuji", name: "ふじ", paper: "#faf7fe", accent: "#a68ed2" },
  { id: "kurenai", name: "くれない", paper: "#fff8f4", accent: "#c9505b" },
];
const SHOTAI = [
  { id: "zenmaru", name: "やさしい丸文字", cls: fZen.className },
  { id: "kiwi", name: "かわいい丸文字", cls: fKiwi.className },
  { id: "klee", name: "手書き風", cls: fKlee.className },
  { id: "shippori", name: "上品な明朝", cls: fShippori.className },
  { id: "yomogi", name: "えんぴつ手書き", cls: fYomogi.className },
];
const KYOKU = [
  { group: "やさしい曲", list: [
    { id: "k01", name: "やさしいピアノ" }, { id: "k02", name: "オルゴール" }, { id: "k03", name: "ギター" }, { id: "k04", name: "ハープとフルート" },
    { id: "k05", name: "バイオリンの合奏" }, { id: "k06", name: "和の音(琴と笛)" }, { id: "k08", name: "ウクレレ" }, { id: "k10", name: "オーケストラ" },
  ] },
  { group: "明るい曲", list: [
    { id: "k11", name: "明るいピアノ" }, { id: "k12", name: "さわやかなギター" }, { id: "k13", name: "ウクレレと口笛" }, { id: "k18", name: "ボサノバ" }, { id: "k20", name: "前向きな曲" },
  ] },
];
const KYOKU_IDS = KYOKU.flatMap((g) => g.list.map((k) => k.id));
const kyokuName = (id: string) => KYOKU.flatMap((g) => g.list).find((k) => k.id === id)?.name ?? "";

/** 「ゆうたより」「ゆうた」どちらで書いても「ゆうたより」にする */
const yori = (f: string) => (f ? (/より$/.test(f.trim()) ? f.trim() : `${f.trim()}より`) : "");

const FINALS = ["お誕生日\nおめでとう", "いつも\nありがとう", "ご結婚\nおめでとう", "大好きだよ", "これからも\nよろしくね", "おつかれさまでした"];

// ---------- カードの中身(リンクの # に入る) ----------
type Item = { t: string; b: string; f: string; p?: string }; // だれへ・本文・だれから・写真の番号
type Card = { h: string; k: Katachi; i: string; s: string; m: string; z: string; L: Item[]; a?: string[] };

const s = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
const isPid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{32}$/.test(v);
function clean(o: Partial<Card> & Record<string, unknown>): Card {
  const h = FLOWERS.some((f) => f.id === o.h) ? (o.h as string) : FLOWERS[0].id;
  const fl = flowerOf(h);
  const L = (Array.isArray(o.L) ? o.L : []).slice(0, MAX_LETTERS).map((it: Item) => {
    const x: Item = { t: s(it?.t, 60), b: s(it?.b, 400), f: s(it?.f, 60) };
    if (isPid(it?.p)) x.p = it.p;
    return x;
  });
  const c: Card = {
    h,
    k: KATACHI.some((k) => k.id === o.k) ? (o.k as Katachi) : "ribbon",
    i: IRO.some((x) => x.id === o.i) ? (o.i as string) : fl.iro,
    s: SHOTAI.some((x) => x.id === o.s) ? (o.s as string) : fl.shotai,
    m: o.m === "" || KYOKU_IDS.includes(o.m as string) ? (o.m as string) : fl.kyoku,
    z: s(o.z, 40),
    L: L.length ? L : [{ t: "", b: "", f: "" }],
  };
  const a = (Array.isArray(o.a) ? o.a : []).filter(isPid).slice(0, MAX_ALBUM);
  if (a.length) c.a = a;
  return c;
}
function b64e(str: string) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64d(str: string) {
  const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
}
const encodeCard = (c: Card) => "h1." + b64e(JSON.stringify(c));
function decodeCard(hash: string): Card | null {
  const h = hash.replace(/^#/, "");
  if (!h.startsWith("h1.")) return null;
  try {
    const c = clean(JSON.parse(b64d(h.slice(3))));
    return c.L.some((it) => it.b.trim()) ? c : null;
  } catch {
    return null;
  }
}

/** カードの中身 → 重ねる画面(butai.html)の設定。photo は 写真の番号 → アドレス(作る画面では そのスマホの中の写真) */
function stageCfg(c: Card, photoOf: (i: number) => string, albumOf: string[]) {
  const fl = flowerOf(c.h);
  const cfg: Record<string, unknown> = {
    style: fl.style, pos: fl.pos, font: c.s, theme: c.i, effect: fl.effect, start: 10.6,
    final: c.z, forYou: c.k !== "sukeru", fade: c.k === "sukeru",
    items: c.L.filter((it) => it.b.trim() || it.t.trim()).map((it, i) => ({ to: it.t, body: it.b, from: it.f, photo: photoOf(i) || undefined })),
    album: albumOf,
  };
  if (fl.tag) cfg.tag = fl.tag;
  if (c.k !== "tegami") cfg.card = "ribbon";
  return cfg;
}

// ---------- 写真 ----------
function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, ng) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => ng(new Error("img"));
    im.src = src;
  });
}
/** スマホの写真を 長いほう1000px の jpeg にする(撮った場所などの情報も消える) */
async function shrinkPhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImg(url);
    const k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.round(im.naturalWidth * k);
    cv.height = Math.round(im.naturalHeight * k);
    cv.getContext("2d")!.drawImage(im, 0, 0, cv.width, cv.height);
    let q = 0.86;
    let b: Blob | null = null;
    do {
      b = await new Promise<Blob | null>((ok) => cv.toBlob(ok, "image/jpeg", q));
      q -= 0.1;
    } while (b && b.size > 600 * 1024 && q > 0.45);
    if (!b) throw new Error("jpeg");
    return b;
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function uploadPhoto(b: Blob): Promise<string> {
  const res = await fetch(`${WORKER}/nenga-photo`, { method: "POST", headers: { "content-type": "image/jpeg" }, body: b });
  if (!res.ok) throw new Error(String(res.status));
  const j = (await res.json()) as { id?: string };
  if (!isPid(j.id)) throw new Error("id");
  return j.id;
}

// ---------- 再生する部品(花の動画 + 手紙のカード + 曲) ----------
type StageWin = Window & { setTime?: (t: number) => void; TOTAL?: number; READY?: Promise<unknown> };

function Player({ card, photoOf, album, autoStart, onDone, compact }: {
  card: Card; photoOf: (i: number) => string; album: string[]; autoStart: number; onDone?: () => void; compact?: boolean;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const vid = useRef<HTMLVideoElement | null>(null);
  const frame = useRef<HTMLIFrameElement | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [w, setW] = useState(0);
  const [ready, setReady] = useState(false);
  const raf = useRef(0);
  const doneRef = useRef(onDone);
  const started = useRef(0); // どの autoStart で はじめたか(同じ数では二度はじめない)
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);
  const fl = flowerOf(card.h);
  const cfgJson = JSON.stringify(stageCfg(card, photoOf, album));
  const src = `${J}butai.html#${encodeURIComponent(cfgJson)}`;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => {
    cancelAnimationFrame(raf.current);
    audio.current?.pause();
  }, []);

  const onFrameLoad = async () => {
    const win = frame.current?.contentWindow as StageWin | null;
    try {
      await win?.READY;
    } catch {}
    setReady(true);
  };
  // 設定が変わったら 重ねる画面を読みなおす
  useEffect(() => {
    const t = setTimeout(() => setReady(false), 0);
    return () => clearTimeout(t);
  }, [src]);

  const start = useCallback(() => {
    const v = vid.current, win = frame.current?.contentWindow as StageWin | null;
    if (!v || !win?.setTime) return;
    cancelAnimationFrame(raf.current);
    const total = win.TOTAL ?? 30;
    v.currentTime = 0;
    v.play().catch(() => {});
    if (audio.current) audio.current.pause();
    if (card.m) {
      const a = new Audio(`${J}kyoku/${card.m}.m4a`);
      a.loop = true;
      a.volume = 0;
      a.play().catch(() => {});
      audio.current = a;
    }
    let endAt = 0;
    let fading = false;
    const tick = () => {
      const now = performance.now();
      let t: number;
      if (v.ended || (v.duration && v.currentTime >= v.duration - 0.04)) {
        if (!endAt) endAt = now - 0;
        t = (v.duration || 10) + (now - endAt) / 1000;
      } else t = v.currentTime;
      win.setTime?.(t);
      // 満開のあと、ゆっくり花に寄る(注文の動画と同じ)
      v.style.transform = `scale(${(1 + 0.0012 * Math.max(0, t - 10)).toFixed(4)})`;
      const a = audio.current;
      if (a) {
        // 曲は ふわっと入って、最後の4秒で小さくなる(iPhone は音の大きさを変えられないので、最後に止めるだけ)
        const vol = Math.min(1, t / 1.5) * Math.min(1, Math.max(0, (total - t) / 4));
        try {
          a.volume = Math.max(0, Math.min(1, vol));
        } catch {}
        if (t >= total && !fading) {
          fading = true;
          a.pause();
        }
      }
      if (t < total + 0.3) raf.current = requestAnimationFrame(tick);
      else doneRef.current?.();
    };
    raf.current = requestAnimationFrame(tick);
  }, [card.m]);

  // autoStart の数が変わったら はじめから(「ひらく」「もう一度」「見てみる」)
  useEffect(() => {
    if (!autoStart || !ready || started.current === autoStart) return;
    started.current = autoStart;
    start();
  }, [autoStart, ready, start]);

  const k = w / 540;
  return (
    <div ref={box} className={`relative mx-auto w-full overflow-hidden bg-[#f3ece2] ${compact ? "rounded-2xl" : ""}`} style={{ aspectRatio: "9 / 16" }}>
      <video
        ref={vid}
        key={fl.video}
        src={`${J}hana/${fl.video}.mp4`}
        poster={`${J}hana/${fl.video}.jpg`}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ transformOrigin: "50% 45%" }}
      />
      {w > 0 && (
        <iframe
          ref={frame}
          key={src}
          src={src}
          title="手紙のカード"
          onLoad={onFrameLoad}
          className="pointer-events-none absolute left-0 top-0 border-0"
          style={{ width: 540, height: 960, transform: `scale(${k})`, transformOrigin: "0 0", background: "transparent", colorScheme: "light" }}
        />
      )}
    </div>
  );
}

// ---------- 受け取った画面 ----------
function Receive({ card }: { card: Card }) {
  const [opened, setOpened] = useState(false);
  const [go, setGo] = useState(0);
  const [done, setDone] = useState(false);
  const fl = flowerOf(card.h);
  const from = card.L.map((x) => x.f).filter(Boolean)[0] ?? "";
  const album = (card.a ?? []).map(photoUrl);
  const photoOf = (i: number) => {
    const p = card.L.filter((it) => it.b.trim() || it.t.trim())[i]?.p;
    return p ? photoUrl(p) : "";
  };
  const open = () => {
    setOpened(true);
    setDone(false);
    setGo((n) => n + 1);
  };
  return (
    <main className="flex min-h-[100svh] items-center bg-[#1d1714]">
      <div className="relative mx-auto" style={{ width: "min(100vw, calc(100svh * 9 / 16))" }}>
        <Player card={card} photoOf={photoOf} album={album} autoStart={go} onDone={() => setDone(true)} />
        {!opened && (
          <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-black/70 via-black/10 to-transparent px-6 pb-[12%] text-center">
            <p className="text-[12px] tracking-[0.35em] text-[#f1d9a0]">FLOWER LETTER</p>
            <p className={`mt-2 text-[22px] font-bold leading-snug text-white ${fShippori.className}`}>
              {yori(from)}
              <br />
              フラワーレターが とどきました
            </p>
            <p className="mt-2 text-[13px] text-white/80">♪ ひらくと {fl.name}が咲いて、お手紙がひらきます{card.m ? "(音楽が流れます)" : ""}</p>
            <button type="button" onClick={open} className="mt-6 rounded-full bg-[#c8a24c] px-14 py-4 text-lg font-bold text-white shadow-lg ring-2 ring-[#f6e3b0]">
              ひらく
            </button>
          </div>
        )}
        {done && (
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-gradient-to-t from-black/75 to-transparent px-4 pb-5 pt-16">
            <div className="flex gap-2">
              <button type="button" onClick={open} className="rounded-full bg-white/90 px-5 py-2.5 text-sm font-bold text-[#5a3b2e]">
                もう一度 見る
              </button>
            </div>
            {/* 同じ /hana の中で # だけ消えるので、自分で知らせる(年賀状と同じ) */}
            <a
              href="/hana"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState(null, "", "/hana");
                window.dispatchEvent(new HashChangeEvent("hashchange"));
                window.scrollTo(0, 0);
              }}
              className="rounded-full bg-[#c8a24c] px-6 py-3 text-center text-[15px] font-bold text-white shadow-md"
            >
              わたしも フラワーレターを送る(無料)
            </a>
          </div>
        )}
      </div>
    </main>
  );
}

// ---------- 作る画面 ----------
const chip = (on: boolean) => `rounded-full px-3.5 py-2 text-[13px] ring-1 ${on ? "bg-[#7a4a3a] font-bold text-white ring-[#7a4a3a]" : "bg-white text-[#5a4a44] ring-[#e0d2c4]"}`;
const H2 = ({ n, children }: { n: string; children: React.ReactNode }) => (
  <h2 className="mb-2 flex items-baseline gap-2 text-[16px] font-bold text-[#5a3b2e]">
    <span className="text-[#c8a24c]">{n}</span>
    {children}
  </h2>
);

function Maker() {
  const [c, setC] = useState<Card>(() => clean({}));
  const [loaded, setLoaded] = useState(false);
  const [freeFinal, setFreeFinal] = useState(false);
  const [photos, setPhotos] = useState<(Blob | null)[]>([]); // 手紙ごとの写真
  const [albumB, setAlbumB] = useState<Blob[]>([]);
  const [urls, setUrls] = useState<{ letters: string[]; album: string[] }>({ letters: [], album: [] });
  const [go, setGo] = useState(0);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [hear, setHear] = useState("");
  const hearA = useRef<HTMLAudioElement | null>(null);
  const sentIds = useRef(new Map<Blob, string>());
  const fileFor = useRef<number>(-1);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const albumRef = useRef<HTMLInputElement | null>(null);
  const fl = flowerOf(c.h);

  // 書きかけは このスマホに覚えておく(写真はのぞく)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const o = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
        if (o) {
          const v = clean({ ...o, a: undefined, L: (o.L ?? []).map((x: Item) => ({ ...x, p: undefined })) });
          setC(v);
          setFreeFinal(!!v.z && !FINALS.includes(v.z));
        }
      } catch {}
      setLoaded(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(c));
    } catch {}
  }, [c, loaded]);
  // 写真の 一時的なアドレス(見てみる用)
  useEffect(() => {
    const letters = photos.map((b) => (b ? URL.createObjectURL(b) : ""));
    const album = albumB.map((b) => URL.createObjectURL(b));
    const t = setTimeout(() => setUrls({ letters, album }), 0);
    return () => {
      clearTimeout(t);
      letters.forEach((u) => u && URL.revokeObjectURL(u));
      album.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [photos, albumB]);
  useEffect(() => () => hearA.current?.pause(), []);

  const set = (p: Partial<Card>) => {
    setErr("");
    setCopied(false);
    setC((o) => clean({ ...o, ...p }));
  };
  const setItem = (i: number, p: Partial<Item>) => set({ L: c.L.map((it, j) => (j === i ? { ...it, ...p } : it)) });
  const pickFlower = (id: string) => {
    const f = flowerOf(id);
    set({ h: id, i: f.iro, s: f.shotai, m: c.m === "" ? "" : f.kyoku });
  };
  const listen = (id: string) => {
    hearA.current?.pause();
    if (hear === id) {
      setHear("");
      return;
    }
    const a = new Audio(`${J}kyoku/${id}.m4a`);
    a.play().catch(() => {});
    hearA.current = a;
    setHear(id);
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    const i = fileFor.current;
    try {
      const b = await shrinkPhoto(f);
      if (i === -2) setAlbumB((o) => [...o, b].slice(0, MAX_ALBUM));
      else setPhotos((o) => {
        const n = [...o];
        n[i] = b;
        return n;
      });
    } catch {
      setErr("写真を読みこめませんでした。べつの写真でお試しください。");
    }
  };
  const pickPhoto = (i: number) => {
    fileFor.current = i;
    if (i === -2) albumRef.current?.click();
    else fileRef.current?.click();
  };
  const addLetter = () => c.L.length < MAX_LETTERS && set({ L: [...c.L, { t: "", b: "", f: "" }] });
  const removeLetter = (i: number) => {
    set({ L: c.L.filter((_, j) => j !== i) });
    setPhotos((o) => o.filter((_, j) => j !== i));
  };
  const preview = () => {
    hearA.current?.pause();
    setHear("");
    setGo((n) => n + 1);
    document.getElementById("hana-mihon")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  // 見てみる: 写真は そのスマホの中のもの
  const filled = c.L.map((it, i) => ({ it, i })).filter((x) => x.it.b.trim() || x.it.t.trim());
  const photoOfPreview = (k: number) => urls.letters[filled[k]?.i ?? -1] ?? "";

  const ready = () => {
    if (!c.L.some((it) => it.b.trim())) {
      setErr("お手紙の本文を1通は書いてください。");
      document.getElementById("hana-l0")?.focus();
      return false;
    }
    return true;
  };
  const up = async (b: Blob) => {
    const have = sentIds.current.get(b);
    if (have) return have;
    const id = await uploadPhoto(b);
    sentIds.current.set(b, id);
    return id;
  };
  const makeUrl = async (): Promise<string | null> => {
    const need = photos.filter(Boolean).length + albumB.length;
    try {
      if (need) setBusy("写真を送っています…");
      const L: Item[] = [];
      for (let i = 0; i < c.L.length; i++) {
        const b = photos[i];
        L.push(b ? { ...c.L[i], p: await up(b) } : { ...c.L[i] });
      }
      const a: string[] = [];
      for (const b of albumB) a.push(await up(b));
      return `${BASE_URL}#${encodeCard(clean({ ...c, L, a }))}`;
    } catch {
      setErr("いま 写真を送れませんでした。少し待ってから、もう一度お試しください。");
      return null;
    } finally {
      setBusy("");
    }
  };
  const from = c.L.map((x) => x.f).filter(Boolean)[0] ?? "";
  const shareTextOf = (u: string) => `${from ? `${yori(from)}\n` : ""}フラワーレター(動く花束のお手紙)をお送りします。ひらいてみてください。\n${u}`;
  const sendLine = async () => {
    if (!ready()) return;
    const u = await makeUrl();
    if (u) window.location.assign(`https://line.me/R/share?text=${encodeURIComponent(shareTextOf(u))}`);
  };
  const shareOther = async () => {
    if (!ready()) return;
    const u = await makeUrl();
    if (!u) return;
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: "フラワーレター", text: shareTextOf("").trim(), url: u });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(shareTextOf(u));
      setCopied(true);
    } catch {
      setErr("コピーできませんでした。「LINE で送る」をお使いください。");
    }
  };

  return (
    <main className="min-h-[100svh] bg-[#f7f1e8] pb-16 text-[#4a3832]">
      <div className="mx-auto max-w-md px-4 pt-8">
        <div className="text-center">
          <Link href="/flower-letter" className="text-[11px] tracking-[0.3em] text-[#b0894a]">FLOWER LETTER</Link>
          <h1 className={`mt-2 text-[26px] font-bold leading-snug text-[#6a3a2e] ${fShippori.className}`}>つぼみが咲いて、<br />お手紙がひらく</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#6a5a52]">動く花束のお手紙を、この場でつくって LINE で送れます。無料です。</p>
        </div>

        <div id="hana-mihon" className="mt-6 scroll-mt-4">
          <div className="mx-auto w-[78%]">
            <Player card={c} photoOf={photoOfPreview} album={urls.album} autoStart={go} compact />
          </div>
          <div className="mt-3 flex justify-center">
            <button type="button" onClick={preview} className="rounded-full bg-[#7a4a3a] px-6 py-2.5 text-[14px] font-bold text-white">
              ▶ 見てみる{c.m ? "(音が出ます)" : ""}
            </button>
          </div>
        </div>

        <section className="mt-9">
          <H2 n="①">お花</H2>
          <div className="grid grid-cols-3 gap-2">
            {FLOWERS.map((f) => (
              <button key={f.id} type="button" onClick={() => pickFlower(f.id)} className={`overflow-hidden rounded-xl bg-white text-center ring-2 ${c.h === f.id ? "ring-[#c8a24c]" : "ring-transparent"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/flower-letter/hana_${f.id}.jpg`} alt="" className="aspect-[3/4] w-full object-cover" loading="lazy" />
                <span className={`block py-1.5 text-[12px] ${c.h === f.id ? "font-bold text-[#7a4a3a]" : ""}`}>{f.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <H2 n="②">お手紙の形・色・書体</H2>
          <div className="grid grid-cols-3 gap-2">
            {KATACHI.map((k) => (
              <button key={k.id} type="button" onClick={() => set({ k: k.id })} className={`overflow-hidden rounded-xl bg-white text-center ring-2 ${c.k === k.id ? "ring-[#c8a24c]" : "ring-transparent"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={k.img} alt="" className="aspect-[3/4] w-full object-cover" loading="lazy" />
                <span className={`block py-1.5 text-[12px] ${c.k === k.id ? "font-bold text-[#7a4a3a]" : ""}`}>{k.name}</span>
              </button>
            ))}
          </div>
          <p className="mb-1.5 mt-4 text-[13px] font-bold text-[#6a5a52]">色</p>
          <div className="flex flex-wrap gap-2">
            {IRO.map((x) => (
              <button key={x.id} type="button" onClick={() => set({ i: x.id })} className={`${chip(c.i === x.id)} flex items-center gap-1.5`}>
                <span className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ background: `linear-gradient(135deg, ${x.paper} 50%, ${x.accent} 50%)` }} />
                {x.name}
              </button>
            ))}
          </div>
          <p className="mb-1.5 mt-4 text-[13px] font-bold text-[#6a5a52]">書体</p>
          <div className="flex flex-wrap gap-2">
            {SHOTAI.map((x) => (
              <button key={x.id} type="button" onClick={() => set({ s: x.id })} className={`${chip(c.s === x.id)} ${x.cls}`}>
                {x.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-[#9a8a80]">お花を選ぶと、そのお花に合う色と書体が はじめから選ばれます。</p>
        </section>

        <section className="mt-8">
          <H2 n="③">曲</H2>
          {KYOKU.map((g) => (
            <div key={g.group} className="mb-3">
              <p className="mb-1.5 text-[13px] font-bold text-[#6a5a52]">{g.group}</p>
              <div className="grid grid-cols-2 gap-2">
                {g.list.map((k) => (
                  <div key={k.id} className={`flex items-center rounded-xl ring-1 ${c.m === k.id ? "bg-[#fbf0dc] ring-[#c8a24c]" : "bg-white ring-[#e0d2c4]"}`}>
                    <button type="button" onClick={() => set({ m: k.id })} className={`flex-1 px-3 py-2.5 text-left text-[13px] ${c.m === k.id ? "font-bold text-[#7a4a3a]" : ""}`}>
                      {c.m === k.id ? "✓ " : ""}
                      {k.name}
                    </button>
                    <button type="button" onClick={() => listen(k.id)} aria-label={`${k.name}を聞く`} className="px-3 py-2.5 text-[13px] text-[#b0894a]">
                      {hear === k.id ? "■" : "▶"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button type="button" onClick={() => set({ m: "" })} className={chip(c.m === "")}>
            音楽なし
          </button>
          <p className="mt-2 text-[12px] text-[#9a8a80]">歌のない曲です。▶ で試しに聞けます。受け取った人が「ひらく」を押すと流れます。</p>
        </section>

        <section className="mt-8">
          <H2 n="④">お手紙(5通まで)</H2>
          <p className="mb-3 text-[12px] leading-relaxed text-[#8a7a70]">1通ずつ カードになって、花束から出てきます。家族みんなの分を1通ずつ書けます。改行したところで、カードでも改行されます。</p>
          <div className="grid gap-4">
            {c.L.map((it, i) => (
              <div key={i} className="rounded-2xl bg-white p-4 ring-1 ring-[#eadfce]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[13px] font-bold text-[#b0894a]">{i + 1}通め</span>
                  {c.L.length > 1 && (
                    <button type="button" onClick={() => removeLetter(i)} className="text-[12px] text-[#9a8a80] underline">
                      この手紙を消す
                    </button>
                  )}
                </div>
                <input value={it.t} onChange={(e) => setItem(i, { t: e.target.value })} maxLength={60} placeholder="だれへ(例: お母さんへ)" className="w-full rounded-lg bg-[#fbf8f3] px-3 py-2.5 text-[15px] ring-1 ring-[#e8dccb]" />
                <textarea id={`hana-l${i}`} value={it.b} onChange={(e) => setItem(i, { b: e.target.value })} maxLength={400} rows={5} placeholder={"本文(例: いつも ありがとう。\nこれからも 元気でいてね。)"} className="mt-2 w-full rounded-lg bg-[#fbf8f3] px-3 py-2.5 text-[15px] leading-relaxed ring-1 ring-[#e8dccb]" />
                <input value={it.f} onChange={(e) => setItem(i, { f: e.target.value })} maxLength={60} placeholder="だれから(例: ゆうたより)" className="mt-2 w-full rounded-lg bg-[#fbf8f3] px-3 py-2.5 text-[15px] ring-1 ring-[#e8dccb]" />
                <div className="mt-2 flex items-center gap-2">
                  {urls.letters[i] ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={urls.letters[i]} alt="" className="h-14 w-14 rounded-lg object-cover" />
                      <button type="button" onClick={() => setPhotos((o) => o.map((b, j) => (j === i ? null : b)))} className="text-[12px] text-[#9a8a80] underline">
                        写真を外す
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => pickPhoto(i)} className="rounded-full px-3.5 py-2 text-[13px] text-[#7a4a3a] ring-1 ring-[#c8a24c]/60">
                      ＋ 写真を入れる(なくても大丈夫)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {c.L.length < MAX_LETTERS && (
            <button type="button" onClick={addLetter} className="mt-3 w-full rounded-full bg-white py-3 text-[14px] font-bold text-[#7a4a3a] ring-1 ring-[#c8a24c]/60">
              ＋ お手紙を足す
            </button>
          )}
        </section>

        <section className="mt-8">
          <H2 n="⑤">最後のひとこと</H2>
          <div className="flex flex-wrap gap-2">
            {FINALS.map((z) => (
              <button key={z} type="button" onClick={() => (setFreeFinal(false), set({ z }))} className={chip(!freeFinal && c.z === z)}>
                {z.replace("\n", "")}
              </button>
            ))}
            <button type="button" onClick={() => (setFreeFinal(false), set({ z: "" }))} className={chip(!freeFinal && !c.z)}>
              なし
            </button>
            <button type="button" onClick={() => setFreeFinal(true)} className={chip(freeFinal)}>
              自分で書く
            </button>
          </div>
          {freeFinal && <input value={c.z} onChange={(e) => set({ z: e.target.value })} maxLength={40} placeholder="例: 還暦おめでとう" className="mt-2 w-full rounded-lg bg-white px-3 py-2.5 text-[15px] ring-1 ring-[#e8dccb]" />}
        </section>

        <section className="mt-8">
          <H2 n="⑥">最後の写真(5枚まで・なくても大丈夫)</H2>
          <p className="mb-2 text-[12px] text-[#8a7a70]">お手紙のあとに、写真が1枚ずつ そっと置かれていきます。</p>
          <div className="flex flex-wrap gap-2">
            {urls.album.map((u, i) => (
              <button key={u} type="button" onClick={() => setAlbumB((o) => o.filter((_, j) => j !== i))} className="relative" aria-label="写真を外す">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" className="h-16 w-16 rounded-lg object-cover" />
                <span className="absolute -right-1 -top-1 rounded-full bg-[#7a4a3a] px-1.5 text-[11px] text-white">×</span>
              </button>
            ))}
            {albumB.length < MAX_ALBUM && (
              <button type="button" onClick={() => pickPhoto(-2)} className="h-16 w-16 rounded-lg bg-white text-[22px] text-[#b0894a] ring-1 ring-[#c8a24c]/60">
                ＋
              </button>
            )}
          </div>
          <p className="mt-2 text-[12px] text-[#9a8a80]">写真は、受け取った人が見られるように60日だけ預かり、そのあと自動で消えます。</p>
        </section>

        <section className="mt-10 grid gap-3">
          <button type="button" onClick={preview} className="w-full rounded-full bg-white py-3 text-[15px] font-bold text-[#7a4a3a] ring-1 ring-[#7a4a3a]/40">
            ▶ もう一度 見てみる
          </button>
          <button type="button" onClick={sendLine} disabled={!!busy} className="w-full rounded-full bg-[#06c755] px-6 py-4 text-lg font-bold text-white shadow-md disabled:opacity-60">
            {busy || "LINE で送る"}
          </button>
          <button type="button" onClick={shareOther} disabled={!!busy} className="w-full rounded-full py-3 text-[14px] text-[#5a4a44] ring-1 ring-[#c8b8a8]">
            {copied ? "✓ コピーしました" : "ほかの方法で送る(リンクをコピー)"}
          </button>
          {err && <p className="text-center text-[13px] font-bold text-[#c8283f]">{err}</p>}
          <p className="text-center text-[12px] leading-relaxed text-[#9a8a80]">
            {fl.name}・{KATACHI.find((k) => k.id === c.k)?.name}・{c.m ? kyokuName(c.m) : "音楽なし"}
          </p>
        </section>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => (onFile(e.target.files?.[0]), (e.target.value = ""))} />
      <input ref={albumRef} type="file" accept="image/*" hidden onChange={(e) => (onFile(e.target.files?.[0]), (e.target.value = ""))} />
    </main>
  );
}

// ---------- 入口 ----------
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setM(true), 0);
    return () => clearTimeout(id);
  }, []);
  return m;
}
export default function Hana() {
  const mounted = useMounted();
  const [card, setCard] = useState<Card | null>(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    if (!mounted) return;
    const read = () => {
      setCard(decodeCard(window.location.hash));
      setChecked(true);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [mounted]);
  if (!checked) return <main className="min-h-[100svh] bg-[#f7f1e8]" />;
  return card ? <Receive card={card} /> : <Maker />;
}
