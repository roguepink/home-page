"use client";
// 2026-12-27 ノブさん「フラワーレターも、送ってもらって こちらで作って送り返すのではなく、全てこの中で完結して LINE で貼り付けられる形に」
// /hana … 作る画面(お花 → 手紙の形・色・書体 → 曲 → 手紙(5通まで・写真つき) → 最後のひとこと → 最後の写真 → LINE で送る)
// /hana#h1.〜 … 受け取った画面(「ひらく」を押すと、つぼみが咲いて、手紙のカードが1通ずつ出てくる。曲つき)
// /hana#r1.〜 … お返しの一輪(2026-12-28)。お花10本・曲5つ(rin/kyoku/)から選ぶ。受け取った画面の「一輪 お返しする」や、作る画面の「一輪だけ送る」から
//
// しくみ:
//   ・花の動画(つぼみ→満開 10秒)は public/flower-letter/jibun/hana/。注文の動画と同じ、AI で作った花束の スマホ用(720x1288)
//   ・手紙のカードは、注文の動画を作る道具(digital-bouquet/tools/letter/stage.html)の写し public/flower-letter/jibun/butai.html を
//     花の動画の上に重ねて、setTime(秒) で動かす。見た目は注文の動画と同じ(手紙の形・色・書体・飾り・札から出る動き)
//   ・中身は全部 リンクの # の中(h1. + base64url の JSON)。写真だけは 受付係に60日 預ける(年賀状と同じ /nenga-photo)
//   ・★ 2027-01-01 ノブさん「フラワーレターの方も LINE の送った時の見え方をシンプルに。ちゃんと作り込んで」→ 送るときは 中身を 60日だけ預けて
//     短い番号のリンク(/hana/k3x9a2mq)にする(src/lib/hana-store.ts・年賀状と同じ)。預けられないときは 今までの長いリンクで送る。
//     前に送った長いリンクも そのまま開ける。LINE の文は2行、題名は「〇〇さんから フラワーレターが届きました」
//   ・曲は Flow Music で作った歌なしの曲(注文のときと同じ13曲)。public/flower-letter/jibun/kyoku/。開いただけでは鳴らない
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Zen_Maru_Gothic, Klee_One, Shippori_Mincho, Kiwi_Maru, Yomogi } from "next/font/google";
import { script } from "@/lib/fonts";
import { RIN, rinMini } from "@/lib/hana-rin";
import { Kakomi, KinSen, RinRing, PAPER_GRID } from "@/components/flower-letter/Kazari";
import { chiisai } from "@/lib/chiisai";
import { sanKara } from "@/lib/hana-san";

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
// 2026-12-29 ノブさん「中に ROGUE PINK が入っているので、名前の後に"さん"を。ゆうたさん みたいな形で。
// 呼び捨ては直接送る分にはいいけど、今回は会社を通しているので 全てのものに」
// → こちら(ROGUE PINK)の言葉として出る所(LINE の文・受け取った画面の「とどきました」)は「ゆうたさんから」。
//   お手紙・カードの中の「〇〇より」は 送る人が自分で書く署名なので そのまま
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
// ---------- お返しの一輪(2026-12-28 ノブさん「一輪だけ返す みたいなやつも」) ----------
// /hana#r1.〜 … 一輪のお花が咲いて、小さなカードが1枚出る。つぼみ→満開の動画(10秒)。
//   2027-01-01 作り直し(ノブさん「カクカクしすぎ。一輪ならではの良さを。お花にこだわりたい」): 絵は Google Flow、動きは Higgsfield。お花を大きく・葉っぱつき
// 12-28 夜 ノブさん「全部で10本に」。一覧は src/lib/hana-rin.ts(紹介のページと共通)
// 一輪の曲(Flow Music で作った歌なしの曲・public/flower-letter/jibun/rin/kyoku/)。"" は音楽なし
const RIN_KYOKU = [
  { id: "r1", name: "オルゴール" },
  { id: "r2", name: "ピアノ" },
  { id: "r3", name: "ギター" },
  { id: "r4", name: "ハープ" },
  { id: "r5", name: "明るいウクレレ" },
];
const rinOf = (id: string) => RIN.find((r) => r.id === id) ?? RIN[0];
const RIN_WORDS = ["ありがとう", "うれしかった!", "大切にするね", "わたしも\n大好きだよ", "また会おうね"];
type Rin = { r: string; t: string; b: string; f: string; m: string }; // お花・だれへ・ひとこと・だれから・曲
const cleanRin = (o: Partial<Rin>): Rin => ({
  r: RIN.some((x) => x.id === o.r) ? (o.r as string) : RIN[0].id,
  t: s(o.t, 40),
  b: s(o.b, 60),
  f: s(o.f, 40),
  m: o.m === "" || RIN_KYOKU.some((k) => k.id === o.m) ? (o.m as string) : RIN_KYOKU[0].id, // 前のリンク(曲なし)はオルゴール
});
const encodeRin = (r: Rin) => "r1." + b64e(JSON.stringify(r));
function decodeRin(hash: string): Rin | null {
  const h = hash.replace(/^#/, "");
  if (!h.startsWith("r1.")) return null;
  try {
    const r = cleanRin(JSON.parse(b64d(h.slice(3))));
    return r.b.trim() ? r : null;
  } catch {
    return null;
  }
}
/** 「ゆうたより」→「ゆうたへ」(お返しの宛名に) */
const heOf = (f: string) => {
  const n = f.trim().replace(/より$/, "").trim();
  return n ? (/へ$/.test(n) ? n : `${n}へ`) : "";
};

const encodeCard = (c: Card) => "h1." + b64e(JSON.stringify(c));

// ---------- 短いリンク(2027-01-01) ----------
// 中身を預けて /hana/<8字> にする。できないときは 今までの長いリンク(# のうしろに中身)を そのまま返す。同じ中身は 1回しか預けない
const shortMemo = new Map<string, Promise<string>>();
function shorten(v: "h" | "r", c: Card | Rin, long: string): Promise<string> {
  const key = JSON.stringify({ v, c });
  const have = shortMemo.get(key);
  if (have) return have;
  const url = (async () => {
    try {
      const ctl = new AbortController();
      const timer = window.setTimeout(() => ctl.abort(), 6000);
      const r = await fetch("/api/hana", { method: "POST", headers: { "content-type": "application/json" }, body: key, signal: ctl.signal });
      window.clearTimeout(timer);
      const j = (await r.json()) as { id?: string | null };
      if (r.ok && typeof j.id === "string" && /^[a-z0-9]{8}$/.test(j.id)) return `${BASE_URL}/${j.id}`;
    } catch {}
    shortMemo.delete(key); // 次に押したとき もう一度ためす
    return long;
  })();
  shortMemo.set(key, url);
  return url;
}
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

// ---------- 曲は いつも1曲だけ ----------
// 2026-12-29 ノブさん「一輪を返すときに音楽を選ぶと、最初に流れている音楽の上に他の音楽が重なる。
// 音楽を押した途端に、他で流れている曲は止めて、1曲だけ流れるように」
// → 曲を流すところは全部 soloPlay を通す(花束の曲・一輪の曲・試し聞き)。流す前に ほかの曲を全部止める
const SOUNDS = new Set<HTMLAudioElement>();
function soloPlay(a: HTMLAudioElement) {
  SOUNDS.forEach((x) => {
    if (x !== a) x.pause();
  });
  SOUNDS.clear();
  SOUNDS.add(a);
  a.play().catch(() => {});
}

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
      soloPlay(a);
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

// ---------- お返しの一輪: 再生する部品(一輪の動画 + 小さなカード) ----------
function RinPlayer({ rin, go, onDone, music }: { rin: Rin; go: number; onDone?: () => void; music?: boolean }) {
  const box = useRef<HTMLDivElement | null>(null);
  const vid = useRef<HTMLVideoElement | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const doneRef = useRef(onDone);
  const [w, setW] = useState(0);
  const [card, setCard] = useState(false);
  const fl = rinOf(rin.r);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    audio.current?.pause();
  }, []);
  // go の数が変わったら はじめから(「ひらく」「もう一度」「見てみる」)
  useEffect(() => {
    const v = vid.current;
    if (!go || !v) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    audio.current?.pause();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setCard(true);
      timers.current.push(setTimeout(() => doneRef.current?.(), 2800));
    };
    timers.current.push(setTimeout(() => setCard(false), 0));
    v.currentTime = 0;
    v.play().catch(() => {
      // 動画が流せないとき(省電力など)は、咲いた絵にしてカードを出す
      v.poster = `${J}rin/${fl.id}_hiraki.jpg`;
      timers.current.push(setTimeout(finish, 400));
    });
    v.addEventListener("ended", finish);
    timers.current.push(setTimeout(finish, 15000)); // 予備(動画は10秒。読みこみが おそいときのため 少し長めに)
    if (music && rin.m) {
      const a = new Audio(`${J}rin/kyoku/${rin.m}.m4a`);
      soloPlay(a);
      audio.current = a;
    }
    return () => v.removeEventListener("ended", finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 曲は「ひらく」「見てみる」のときの選択で鳴らす
  }, [go, music, fl.id]);

  const long = rin.b.replace(/\n/g, "").length > 12;
  return (
    <div ref={box} className="relative mx-auto w-full overflow-hidden bg-[#f3ece2]" style={{ aspectRatio: "9 / 16" }}>
      <video
        ref={vid}
        key={fl.id}
        src={`${J}rin/${fl.id}.mp4`}
        poster={`${J}rin/${fl.id}.jpg`}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ transformOrigin: "50% 30%", transform: card ? "scale(1.05)" : "scale(1)", transition: card ? "transform 9s ease-out" : "none" }}
      />
      {w > 0 && (
        <div
          className="absolute left-1/2"
          style={{
            bottom: w * 0.1,
            width: w * 0.8,
            opacity: card ? 1 : 0,
            transform: `translate(-50%, ${card ? 0 : w * 0.06}px)`,
            transition: "opacity 1.2s ease, transform 1.4s ease",
          }}
        >
          <div
            className={fKlee.className}
            style={{
              background: fl.paper,
              borderRadius: w * 0.035,
              padding: `${w * 0.05}px ${w * 0.065}px`,
              boxShadow: "0 8px 28px rgba(60,30,20,0.28)",
              outline: `${Math.max(1, w * 0.004)}px solid ${fl.accent}66`,
              outlineOffset: -w * 0.02,
            }}
          >
            {rin.t && <p style={{ fontSize: w * 0.042, color: fl.accent, fontWeight: 600 }}>{rin.t}</p>}
            <p style={{ fontSize: w * (long ? 0.056 : 0.072), color: "#4a3530", textAlign: "center", whiteSpace: "pre-line", lineHeight: 1.45, margin: `${w * 0.025}px 0`, fontWeight: 600 }}>
              {rin.b}
            </p>
            {rin.f && <p style={{ fontSize: w * 0.042, color: "#6a5048", textAlign: "right", fontWeight: 600 }}>{yori(rin.f)}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- 見本(送る前に、受け取る人と同じ形で見る) ----------
// 2026-12-29 ノブさん「LINE で送る時にどんな形で送られるのか、完成したものがどんな感じなのかがわからない。
// 完成したら1回 見本を見せてもらって、それを LINE で送る形に」
// ① LINE のトークにどう届くか(吹き出し+リンクのカード) ② ひらくとどう見えるか(受け取る画面そのもの) → この内容で送る
/** 見本の中の 受け取る画面の幅(下の送るボタンの分をあけて、縦長のまま入るように) */
const MIHON_W = "min(100%, max(240px, calc((100svh - 230px) * 9 / 16)))";
function Mihon({ lineText, ogTitle, ogImg, children, onBack, onSend, onOther, busy, copied, err }: {
  lineText: string; ogTitle: string; ogImg: string; children: React.ReactNode; onBack: () => void; onSend: () => void; onOther: () => void;
  busy?: string; copied?: boolean; err?: string;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-[radial-gradient(120%_70%_at_50%_0%,#3a1d22,#140d0c)] text-[#fbf1e4]" role="dialog" aria-modal="true" aria-label="見本">
      <div className="mx-auto max-w-md px-4 pb-[calc(170px+env(safe-area-inset-bottom,0px))] pt-[calc(12px+env(safe-area-inset-top,0px))]">
        <div className="flex items-center justify-between">
          <button type="button" onClick={onBack} className="rounded-full bg-white/10 px-4 py-2 text-[13px] text-[#f3e3d6] ring-1 ring-[#e2c690]/40">
            ← 直す
          </button>
          <p className={`${script.className} text-[24px] leading-none text-[#e2c690]`}>Preview</p>
        </div>
        <div className="mt-3 text-center">
          <p className={`text-[22px] font-bold tracking-[0.08em] text-[#fff6e6] ${fShippori.className}`}>見本</p>
          <p className="mt-1 text-[13px] leading-relaxed text-[#e9d6c6]">受け取った人には、こう届きます。<br />よければ、下のボタンで送ってください。</p>
        </div>

        <p className={`mb-2 mt-6 flex items-center gap-2 text-[15px] font-bold text-[#f1d9a0] ${fShippori.className}`}>
          <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full border border-[#e2c690]/70 text-[12px]">一</span>
          LINE には、こう届きます
        </p>
        <div className="rounded-2xl bg-[#8fa7c9] px-3 pb-4 pt-3 text-[#1e1e1e]">
          <div className="flex items-start gap-2">
            <span aria-hidden className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dfe6ef] text-[15px] text-[#8b98a8]">●</span>
            <div className="min-w-0 max-w-[85%]">
              <div className="whitespace-pre-wrap break-all rounded-[18px] rounded-tl-[4px] bg-white px-3 py-2 text-[13.5px] leading-relaxed">
                {lineText}
                {"\n"}
                <span className="text-[#2a62c4] underline">{BASE_URL.replace("https://", "")}/…</span>
              </div>
              <div className="mt-1.5 w-[min(100%,236px)] overflow-hidden rounded-[14px] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ogImg} alt="" className="aspect-[1.91/1] w-full object-cover" />
                <div className="px-3 py-2">
                  <p className="text-[12.5px] font-bold leading-snug">{ogTitle}</p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-[#666]">押すと ひらきます。つぼみが咲いて、お手紙がひらきます。</p>
                  <p className="mt-0.5 text-[10.5px] text-[#8a8a8a]">www.roguepink.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#cdb8a8]">※ 押すと、下の画面がひらきます。送ったお手紙は、相手が見られるように 60日だけ預かり、そのあと自動で消えます。</p>

        <p className={`mb-2 mt-7 flex items-center gap-2 text-[15px] font-bold text-[#f1d9a0] ${fShippori.className}`}>
          <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full border border-[#e2c690]/70 text-[12px]">二</span>
          ひらくと、こう見えます
        </p>
        <p className="mb-2 text-[12px] text-[#e9d6c6]">「ひらく」を押すと、受け取った人と同じように流れます。</p>
        {children}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[#e2c690]/25 bg-[#1a0f10] px-4 pt-3" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom, 0px))", paddingLeft: "max(16px, env(safe-area-inset-left, 0px))", paddingRight: "max(16px, env(safe-area-inset-right, 0px))" }}>
        <div className="mx-auto grid max-w-md gap-2">
          <button type="button" onClick={onSend} disabled={!!busy} className="w-full rounded-full bg-[#06c755] px-6 py-3.5 text-[17px] font-bold text-white shadow-md disabled:opacity-60">
            {busy || "この内容で LINE で送る"}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onBack} className="rounded-full py-2.5 text-[13px] text-[#f3e3d6] ring-1 ring-[#e2c690]/40">
              ← 直す
            </button>
            <button type="button" onClick={onOther} disabled={!!busy} className="rounded-full py-2.5 text-[13px] text-[#f3e3d6] ring-1 ring-[#e2c690]/40">
              {copied ? "✓ コピーしました" : "ほかの方法で送る"}
            </button>
          </div>
          {err && <p className="text-center text-[13px] font-bold text-[#ff8a9a]">{err}</p>}
        </div>
      </div>
    </div>
  );
}

// ---------- お返しの一輪: 作る画面(下から出る全画面のシート) ----------
const RIN_FROM_KEY = "hana-rin-from";
function RinSheet({ to, first, onClose }: { to: string; first?: string; onClose: () => void }) {
  const [r, setR] = useState<Rin>(() => cleanRin({ r: first, t: to, b: RIN_WORDS[0] }));
  const [free, setFree] = useState(false);
  const [go, setGo] = useState(0);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [hear, setHear] = useState("");
  const [mihon, setMihon] = useState(false);
  const [pk, setPk] = useState(0);
  const hearA = useRef<HTMLAudioElement | null>(null);
  useEffect(() => () => hearA.current?.pause(), []);
  const stopHear = () => {
    hearA.current?.pause();
    setHear("");
  };
  /** 曲をえらぶ。押したときだけ、その曲を少し聞かせる(もう一度押すと止まる) */
  const pickKyoku = (id: string) => {
    set({ m: id });
    hearA.current?.pause();
    if (!id || hear === id) {
      setHear("");
      return;
    }
    const a = new Audio(`${J}rin/kyoku/${id}.m4a`);
    soloPlay(a);
    a.addEventListener("ended", () => setHear(""));
    a.addEventListener("pause", () => setHear((h) => (h === id && hearA.current === a ? "" : h))); // ほかの曲に止められたら ■ を戻す
    hearA.current = a;
    setHear(id);
  };
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const f = localStorage.getItem(RIN_FROM_KEY);
        if (f) setR((o) => (o.f ? o : cleanRin({ ...o, f })));
      } catch {}
    }, 0);
    return () => clearTimeout(t);
  }, []);
  const set = (p: Partial<Rin>) => {
    setErr("");
    setCopied(false);
    setR((o) => cleanRin({ ...o, ...p }));
  };
  const ok = () => {
    if (!r.b.trim()) {
      setErr("ひとことを えらぶか、書いてください。");
      return false;
    }
    try {
      if (r.f.trim()) localStorage.setItem(RIN_FROM_KEY, r.f.trim());
    } catch {}
    return true;
  };
  const url = () => shorten("r", cleanRin(r), `${BASE_URL}#${encodeRin(r)}`);
  const openMihon = () => {
    if (!ok()) return;
    void url(); // 見本を見ている間に 短いリンクを作っておく(送るボタンで待たせない)
    stopHear();
    setGo(0); // 上の小さい見本が流れていたら止める(作りなおす・勝手に流れないよう合図も0に)
    setPk((n) => n + 1);
    setMihon(true);
  };
  // 2027-01-01 LINE の文を2行に(だれから・押してね)+短いリンク
  const textOf = (u: string) => `${r.f ? `${sanKara(r.f)} ` : ""}一輪のお花です🌷\n▼ 押すと ひらきます\n${u}`;
  const sendLine = async () => {
    if (ok()) window.location.assign(`https://line.me/R/share?text=${encodeURIComponent(textOf(await url()))}`);
  };
  const shareOther = async () => {
    if (!ok()) return;
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: "一輪のお花", text: textOf("").trim(), url: await url() });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(textOf(await url()));
      setCopied(true);
    } catch {
      setErr("コピーできませんでした。「LINE で送る」をお使いください。");
    }
  };
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#fbf6ee] text-[#4a3832]" style={{ backgroundImage: PAPER_GRID }} role="dialog" aria-modal="true" aria-label="一輪 お返しする">
      <div className="mx-auto max-w-md px-4 pb-14 pt-4">
        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="rounded-full bg-[#fffdf8] px-4 py-2 text-[13px] text-[#5a4640] ring-1 ring-[#b08d4a]/40">
            ✕ とじる
          </button>
        </div>
        <div className="text-center">
          <p className={`${script.className} text-[28px] leading-none text-[#b08d4a]`}>One Flower</p>
          <h2 className={`mt-1 text-[24px] font-bold tracking-[0.04em] text-[#5e1a2e] ${fShippori.className}`}>一輪 お返しする</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-[#6a5a52]">お花を1本えらんで、ひとこと添えて送れます。無料です。</p>
        </div>

        <div className="mx-auto mt-4 w-[64%]">
          <div className="relative rounded-[8px] bg-white p-2 shadow-[0_22px_40px_-22px_rgba(60,30,20,0.6)] ring-1 ring-[#b08d4a]/55">
            <RinPlayer key={pk} rin={r} go={go} music />
          </div>
        </div>
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={() => (stopHear(), setGo((n) => n + 1))} className="rounded-full bg-[#8e2c48] px-7 py-3 text-[14px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(94,26,46,0.9)] ring-2 ring-[#e2c690]/70">
            ▶ 見てみる
          </button>
        </div>

        <section className="mt-5 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="①">お花</H2>
          <div className="grid grid-cols-5 gap-1.5">
            {RIN.map((x) => (
              <button key={x.id} type="button" onClick={() => set({ r: x.id })} className={`overflow-hidden rounded-lg bg-white p-[2px] text-center ring-2 ${r.r === x.id ? "ring-[#8e2c48] shadow-[0_8px_18px_-10px_rgba(94,26,46,0.8)]" : "ring-[#b08d4a]/15"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={rinMini(x.id)} alt="" className="aspect-[3/4] w-full rounded-[5px] object-cover" loading="lazy" />
                <span className={`block whitespace-nowrap px-0.5 py-1 leading-tight tracking-tighter ${x.name.length >= 7 ? "text-[8.5px]" : "text-[10px]"} ${r.r === x.id ? "font-bold text-[#8e2c48]" : ""}`}>{x.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-5 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="②">ひとこと</H2>
          <div className="flex flex-wrap gap-2">
            {RIN_WORDS.map((b) => (
              <button key={b} type="button" onClick={() => (setFree(false), set({ b }))} className={chip(!free && r.b === b)}>
                {b.replace("\n", "")}
              </button>
            ))}
            <button type="button" onClick={() => setFree(true)} className={chip(free)}>
              自分で書く
            </button>
          </div>
          {free && (
            <textarea value={r.b} onChange={(e) => set({ b: e.target.value })} maxLength={60} rows={2} placeholder={"例: お花 ありがとう。\nとっても うれしかったよ"} className="mt-2 w-full rounded-lg bg-white px-3 py-2.5 text-[15px] leading-relaxed ring-1 ring-[#b08d4a]/30" />
          )}
        </section>

        <section className="mt-5 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="③">曲</H2>
          <div className="grid grid-cols-2 gap-2">
            {RIN_KYOKU.map((k) => (
              <button key={k.id} type="button" onClick={() => pickKyoku(k.id)} className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13px] ring-1 ${r.m === k.id ? "bg-[#f8ece8] font-bold text-[#8e2c48] ring-[#8e2c48]/60" : "bg-[#fffdf8] ring-[#b08d4a]/30"}`}>
                <span>
                  {r.m === k.id ? "✓ " : ""}
                  {k.name}
                </span>
                <span className="text-[#b0894a]" aria-hidden>{hear === k.id ? "■" : "▶"}</span>
              </button>
            ))}
            <button type="button" onClick={() => pickKyoku("")} className={`rounded-xl px-3 py-2.5 text-left text-[13px] ring-1 ${r.m === "" ? "bg-[#f8ece8] font-bold text-[#8e2c48] ring-[#8e2c48]/60" : "bg-[#fffdf8] ring-[#b08d4a]/30"}`}>
              {r.m === "" ? "✓ " : ""}音楽なし
            </button>
          </div>
          <p className="mt-2 text-[12px] text-[#75665c]">押すと少し聞けます。もう一度押すと止まります。</p>
        </section>

        <section className="mt-5 grid gap-2 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="④">名前(なくても大丈夫)</H2>
          <input value={r.t} onChange={(e) => set({ t: e.target.value })} maxLength={40} placeholder="だれへ(例: ゆうたへ)" className="w-full rounded-lg bg-white px-3 py-2.5 text-[15px] ring-1 ring-[#b08d4a]/30" />
          <input value={r.f} onChange={(e) => set({ f: e.target.value })} maxLength={40} placeholder="だれから(例: おばあちゃんより)" className="w-full rounded-lg bg-white px-3 py-2.5 text-[15px] ring-1 ring-[#b08d4a]/30" />
        </section>

        <section className="mt-8 grid gap-2">
          <button type="button" onClick={openMihon} className="w-full rounded-full bg-[#8e2c48] px-6 py-4 text-[17px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(94,26,46,0.9)] ring-2 ring-[#e2c690]/70">
            できあがりを見る(見本)
          </button>
          <p className="text-center text-[12px] text-[#75665c]">受け取る人に届く形を見てから、LINE で送れます。</p>
          {err && !mihon && <p className="text-center text-[13px] font-bold text-[#c8283f]">{err}</p>}
        </section>
      </div>
      {mihon && (
        <Mihon lineText={textOf("").trim()} ogTitle={`${r.f ? `${sanKara(r.f)} ` : ""}一輪のお花が届きました`} ogImg="/flower-letter/todoita_rin.jpg" onBack={() => setMihon(false)} onSend={sendLine} onOther={shareOther} copied={copied} err={err}>
          <RinReceive rin={r} mihon />
        </Mihon>
      )}
    </div>
  );
}

/** 同じ /hana の中で # だけ消えるので、自分で知らせる(年賀状と同じ) */
function goMaker(e: React.MouseEvent) {
  if (window.location.pathname.replace(/\/$/, "") !== "/hana") return; // 番号のページ(/hana/xxxx)からは ふつうに移る
  e.preventDefault();
  window.history.pushState(null, "", "/hana");
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  window.scrollTo(0, 0);
}

// ---------- お返しの一輪: 受け取った画面 ----------
function RinReceive({ rin, mihon }: { rin: Rin; mihon?: boolean }) {
  const [opened, setOpened] = useState(false);
  const [go, setGo] = useState(0);
  const [done, setDone] = useState(false);
  const [sheet, setSheet] = useState(false);
  const fl = rinOf(rin.r);
  const open = () => {
    setOpened(true);
    setDone(false);
    setGo((n) => n + 1);
  };
  const Outer = mihon ? "div" : "main";
  return (
    <Outer className={mihon ? "flex justify-center" : "flex min-h-[100svh] items-center bg-[radial-gradient(120%_80%_at_50%_0%,#3a1d22,#140d0c)]"}>
      <div className={`relative mx-auto ${mihon ? "overflow-hidden rounded-[14px] ring-1 ring-[#e2c690]/40" : ""}`} style={{ width: mihon ? MIHON_W : "min(100vw, calc(100svh * 9 / 16))" }}>
        <RinPlayer rin={rin} go={go} onDone={() => setDone(true)} music />
        {!opened && (
          // 字のうしろの影: 新しい一輪の絵は 下に葉っぱがあるので、下 半分だけ しっかり暗く(つぼみ には かけない・2027-01-01)
          <div className="absolute inset-0 flex flex-col items-center justify-end bg-[linear-gradient(to_top,rgba(0,0,0,0.8)_0%,rgba(0,0,0,0.55)_32%,rgba(0,0,0,0)_58%)] px-6 pb-[12%] text-center">
            <p className={`${script.className} text-[30px] leading-none text-[#f1d9a0] [text-shadow:0_2px_6px_rgba(0,0,0,0.7)]`}>Flower Letter</p>
            <p className={`mt-2 text-[clamp(17px,5.6vw,22px)] font-bold leading-snug text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.7)] ${fShippori.className}`}>
              {sanKara(rin.f)}
              {rin.f && <br />}
              {/* 小さい iPhone で「とどきま/した」と半端に折れないように(2027-01-01) */}
              <span className="inline-block">一輪のお花が</span> <span className="inline-block">とどきました</span>
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-white/90 [text-shadow:0_1px_5px_rgba(0,0,0,0.8)]">
              ひらくと {fl.name}が咲きます
              {rin.m && (
                <>
                  <br />♪ 音楽が流れます
                </>
              )}
            </p>
            <button type="button" onClick={open} className={`mt-6 rounded-full bg-[linear-gradient(180deg,#9c3352,#6e1f37)] px-14 py-4 text-lg font-bold tracking-[0.3em] text-[#fff6e6] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.7)] ring-2 ring-[#e2c690] ${fShippori.className}`}>
              ひらく
            </button>
          </div>
        )}
        {/* カードが下に出るので、ボタンは上に */}
        {done && mihon && (
          <div className="absolute inset-x-0 top-0 flex justify-center bg-gradient-to-b from-black/60 to-transparent px-4 pb-10 pt-4">
            <button type="button" onClick={open} className="rounded-full bg-[#fffdf8]/95 px-5 py-2.5 text-[13px] font-bold text-[#5e1a2e] ring-1 ring-[#e2c690]/70">
              もう一度 見る
            </button>
          </div>
        )}
        {done && !mihon && (
          <div className="absolute inset-x-0 top-0 flex flex-col items-center gap-2 bg-gradient-to-b from-black/60 to-transparent px-4 pb-14 pt-4">
            <div className="flex gap-2">
              <button type="button" onClick={open} className="rounded-full bg-[#fffdf8]/95 px-4 py-2.5 text-[13px] font-bold text-[#5e1a2e] ring-1 ring-[#e2c690]/70">
                もう一度 見る
              </button>
              <button type="button" onClick={() => setSheet(true)} className="rounded-full bg-[#fffdf8]/95 px-4 py-2.5 text-[13px] font-bold text-[#5e1a2e] ring-1 ring-[#e2c690]/70">
                一輪 お返しする
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- 番号のページからは 読みこみ直して 作る画面へ */}
            <a href="/hana" onClick={goMaker} className="rounded-full bg-[#8e2c48] px-5 py-2.5 text-center text-[14px] font-bold text-white shadow-md ring-1 ring-[#e2c690]/70">
              わたしも フラワーレターを送る(無料)
            </a>
          </div>
        )}
      </div>
      {sheet && <RinSheet to={heOf(rin.f)} onClose={() => setSheet(false)} />}
    </Outer>
  );
}

// ---------- 受け取った画面 ----------
/** mihon … 見本で使うとき。写真は まだ送っていないので、このスマホの中の写真を使う */
function Receive({ card, mihon }: { card: Card; mihon?: { photoOf: (i: number) => string; album: string[] } }) {
  const [opened, setOpened] = useState(false);
  const [go, setGo] = useState(0);
  const [done, setDone] = useState(false);
  const [sheet, setSheet] = useState(false);
  const fl = flowerOf(card.h);
  const from = card.L.map((x) => x.f).filter(Boolean)[0] ?? "";
  const album = mihon ? mihon.album : (card.a ?? []).map(photoUrl);
  const photoOf = (i: number) => {
    if (mihon) return mihon.photoOf(i);
    const p = card.L.filter((it) => it.b.trim() || it.t.trim())[i]?.p;
    return p ? photoUrl(p) : "";
  };
  const open = () => {
    setOpened(true);
    setDone(false);
    setGo((n) => n + 1);
  };
  const Outer = mihon ? "div" : "main";
  return (
    <Outer className={mihon ? "flex justify-center" : "flex min-h-[100svh] items-center bg-[radial-gradient(120%_80%_at_50%_0%,#3a1d22,#140d0c)]"}>
      <div className={`relative mx-auto ${mihon ? "overflow-hidden rounded-[14px] ring-1 ring-[#e2c690]/40" : ""}`} style={{ width: mihon ? MIHON_W : "min(100vw, calc(100svh * 9 / 16))" }}>
        <Player card={card} photoOf={photoOf} album={album} autoStart={go} onDone={() => setDone(true)} />
        {!opened && (
          <div className="absolute inset-0 flex flex-col items-center justify-end bg-gradient-to-t from-black/70 via-black/10 to-transparent px-6 pb-[12%] text-center">
            <p className={`${script.className} text-[30px] leading-none text-[#f1d9a0] drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]`}>Flower Letter</p>
            <p className={`mt-2 text-[clamp(17px,5.6vw,22px)] font-bold leading-snug text-white ${fShippori.className}`}>
              {sanKara(from)}
              {from && <br />}
              {/* 小さい iPhone で「とどきま/した」と半端に折れないように(2027-01-01) */}
              <span className="inline-block">フラワーレターが</span> <span className="inline-block">とどきました</span>
            </p>
            <p className="mt-2 text-[13px] text-white/80">♪ ひらくと {fl.name}が咲いて、お手紙がひらきます{card.m ? "(音楽が流れます)" : ""}</p>
            <button type="button" onClick={open} className={`mt-6 rounded-full bg-[linear-gradient(180deg,#9c3352,#6e1f37)] px-14 py-4 text-lg font-bold tracking-[0.3em] text-[#fff6e6] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.7)] ring-2 ring-[#e2c690] ${fShippori.className}`}>
              ひらく
            </button>
          </div>
        )}
        {done && mihon && (
          <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/75 to-transparent px-4 pb-5 pt-16">
            <button type="button" onClick={open} className="rounded-full bg-[#fffdf8]/90 px-5 py-2.5 text-[13px] font-bold text-[#5e1a2e] ring-1 ring-[#e2c690]/70">
              もう一度 見る
            </button>
          </div>
        )}
        {done && !mihon && (
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-gradient-to-t from-black/75 to-transparent px-4 pb-5 pt-16">
            <button type="button" onClick={() => setSheet(true)} className="rounded-full bg-[#fffdf8] px-7 py-3 text-[15px] font-bold text-[#8e2c48] shadow-md ring-2 ring-[#e2c690]">
              🌹 一輪 お返しする
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={open} className="rounded-full bg-[#fffdf8]/90 px-4 py-2 text-[13px] font-bold text-[#5e1a2e] ring-1 ring-[#e2c690]/70">
                もう一度 見る
              </button>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- 番号のページからは 読みこみ直して 作る画面へ */}
              <a href="/hana" onClick={goMaker} className="rounded-full bg-[#8e2c48] px-4 py-2 text-center text-[13px] font-bold text-white shadow-md ring-1 ring-[#e2c690]/70">
                わたしも つくる(無料)
              </a>
            </div>
          </div>
        )}
      </div>
      {sheet && <RinSheet to={heOf(from)} onClose={() => setSheet(false)} />}
    </Outer>
  );
}

// ---------- 作る画面 ----------
// 12-28 見た目をトップのカードと同じ「贈り物の紙」にそろえた(アイボリー・金・ワインレッド・明朝)
const chip = (on: boolean) => `rounded-full px-3.5 py-2 text-[13px] ring-1 transition-colors ${on ? "bg-[#8e2c48] font-bold text-white ring-[#8e2c48] shadow-[0_6px_14px_-8px_rgba(94,26,46,0.9)]" : "bg-[#fffdf8] text-[#5a4640] ring-[#b08d4a]/35"}`;
const NUM = ["", "一", "二", "三", "四", "五", "六"];
const H2 = ({ n, children }: { n: string; children: React.ReactNode }) => {
  const k = "①②③④⑤⑥".indexOf(n) + 1;
  return (
    <h2 className={`mb-3 flex items-center gap-2.5 text-[17px] font-bold text-[#5e1a2e] ${fShippori.className}`}>
      <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#b08d4a]/70 bg-[#fffdf8] text-[13px] text-[#8a6a3a] shadow-[inset_0_0_0_2px_#fffdf8,inset_0_0_0_3px_rgba(176,141,74,0.3)]">{NUM[k] || n}</span>
      <span className="sr-only">{n}</span>
      {children}
    </h2>
  );
};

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
  const [rinOpen, setRinOpen] = useState("");
  const [mihon, setMihon] = useState(false);
  const [pk, setPk] = useState(0); // 上の小さい見本を止めるとき 作りなおす
  // /hana#rin-<お花> で来たら、一輪のシートを そのお花で開く(紹介のページの立体の輪から)
  useEffect(() => {
    const m = window.location.hash.match(/^#rin(?:-([a-z]+))?$/);
    if (!m) return;
    const t = setTimeout(() => setRinOpen(RIN.some((x) => x.id === m[1]) ? (m[1] as string) : RIN[0].id), 0);
    return () => clearTimeout(t);
  }, []);
  const closeRin = () => {
    setRinOpen("");
    if (/^#rin/.test(window.location.hash)) window.history.replaceState(null, "", "/hana");
  };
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
    soloPlay(a);
    a.addEventListener("pause", () => setHear((h) => (h === id && hearA.current === a ? "" : h))); // ほかの曲に止められたら ■ を戻す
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

  const openMihon = () => {
    if (!ready()) return;
    hearA.current?.pause();
    setHear("");
    setGo(0); // 上の小さい見本が流れていたら止める(作りなおす・勝手に流れないよう合図も0に)
    setPk((n) => n + 1);
    setMihon(true);
    // 見本を見ている間に 短いリンクを作っておく(送るボタンで待たせない)。写真があるときは 送るときに 写真を預けてから
    if (!photos.some(Boolean) && !albumB.length) void makeUrl();
  };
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
      const full = clean({ ...c, L, a });
      return await shorten("h", full, `${BASE_URL}#${encodeCard(full)}`);
    } catch {
      setErr("いま 写真を送れませんでした。少し待ってから、もう一度お試しください。");
      return null;
    } finally {
      setBusy("");
    }
  };
  const from = c.L.map((x) => x.f).filter(Boolean)[0] ?? "";
  // 2027-01-01 LINE の文を2行に(だれから・押してね)+短いリンク
  const shareTextOf = (u: string) => `${from ? `${sanKara(from)} ` : ""}フラワーレターです💐\n▼ 押すと ひらきます\n${u}`;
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
    <main className="min-h-[100svh] bg-[#fbf6ee] pb-16 text-[#4a3832]" style={{ backgroundImage: PAPER_GRID }}>
      <div className="mx-auto max-w-md px-4 pt-8">
        <div className="text-center">
          <Link href="/flower-letter" className={`${script.className} block text-[30px] leading-none text-[#b08d4a]`}>Flower Letter</Link>
          <h1 className={`mt-2 text-[26px] font-bold leading-snug tracking-[0.04em] text-[#5e1a2e] ${fShippori.className}`}>つぼみが咲いて、<br />お手紙がひらく</h1>
          <KinSen className="mt-3">FREE · LINE</KinSen>
          <p className="mt-2 text-[14px] leading-relaxed text-[#6b5a4e]">動く花束のお手紙を、この場でつくって LINE で送れます。無料です。</p>
        </div>

        <div id="hana-mihon" className="mt-6 scroll-mt-4">
          <div className="mx-auto w-[80%]">
            <div className="relative rounded-[8px] bg-white p-2 shadow-[0_22px_40px_-22px_rgba(60,30,20,0.6)] ring-1 ring-[#b08d4a]/55">
              <Player key={pk} card={c} photoOf={photoOfPreview} album={urls.album} autoStart={go} compact />
            </div>
          </div>
          <div className="mt-4 flex justify-center">
            <button type="button" onClick={preview} className="rounded-full bg-[#8e2c48] px-7 py-3 text-[14px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(94,26,46,0.9)] ring-2 ring-[#e2c690]/70">
              ▶ 見てみる{c.m ? "(音が出ます)" : ""}
            </button>
          </div>
        </div>

        <section className="mt-8 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="①">お花</H2>
          <div className="grid grid-cols-3 gap-2">
            {FLOWERS.map((f) => (
              <button key={f.id} type="button" onClick={() => pickFlower(f.id)} className={`overflow-hidden rounded-xl bg-white text-center ring-2 ${c.h === f.id ? "ring-[#8e2c48] shadow-[0_8px_18px_-10px_rgba(94,26,46,0.8)]" : "ring-[#b08d4a]/15"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/flower-letter/hana_${f.id}.jpg`} {...chiisai(`/flower-letter/hana_${f.id}.jpg`, "125px")} alt="" className="aspect-[3/4] w-full object-cover" loading="lazy" />
                <span className={`block py-1.5 text-[12px] ${c.h === f.id ? "font-bold text-[#8e2c48]" : ""}`}>{f.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-5 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="②">お手紙の形・色・書体</H2>
          <div className="grid grid-cols-3 gap-2">
            {KATACHI.map((k) => (
              <button key={k.id} type="button" onClick={() => set({ k: k.id })} className={`overflow-hidden rounded-xl bg-white text-center ring-2 ${c.k === k.id ? "ring-[#8e2c48] shadow-[0_8px_18px_-10px_rgba(94,26,46,0.8)]" : "ring-[#b08d4a]/15"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={k.img} {...chiisai(k.img, "125px")} alt="" className="aspect-[3/4] w-full object-cover" loading="lazy" />
                <span className={`block py-1.5 text-[12px] ${c.k === k.id ? "font-bold text-[#8e2c48]" : ""}`}>{k.name}</span>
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
          <p className="mt-2 text-[12px] text-[#75665c]">お花を選ぶと、そのお花に合う色と書体が はじめから選ばれます。</p>
        </section>

        <section className="mt-5 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="③">曲</H2>
          {KYOKU.map((g) => (
            <div key={g.group} className="mb-3">
              <p className="mb-1.5 text-[13px] font-bold text-[#6a5a52]">{g.group}</p>
              <div className="grid grid-cols-2 gap-2">
                {g.list.map((k) => (
                  <div key={k.id} className={`flex items-center rounded-xl ring-1 ${c.m === k.id ? "bg-[#f8ece8] ring-[#8e2c48]/60" : "bg-[#fffdf8] ring-[#b08d4a]/30"}`}>
                    <button type="button" onClick={() => set({ m: k.id })} className={`flex-1 py-2.5 pl-3 pr-1 text-left text-[12.5px] leading-snug ${c.m === k.id ? "font-bold text-[#8e2c48]" : ""}`}>
                      {c.m === k.id ? "✓ " : ""}
                      {k.name}
                    </button>
                    <button type="button" onClick={() => listen(k.id)} aria-label={`${k.name}を聞く`} className="px-2.5 py-2.5 text-[12px] text-[#b0894a]">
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
          <p className="mt-2 text-[12px] text-[#75665c]">歌のない曲です。▶ で試しに聞けます。受け取った人が「ひらく」を押すと流れます。</p>
        </section>

        <section className="mt-5 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="④">お手紙(5通まで)</H2>
          <p className="mb-3 text-[12px] leading-relaxed text-[#6b5c53]">1通ずつ カードになって、花束から出てきます。家族みんなの分を1通ずつ書けます。改行したところで、カードでも改行されます。</p>
          <div className="grid gap-4">
            {c.L.map((it, i) => (
              <div key={i} className="rounded-xl bg-[#fbf6ee] p-4 ring-1 ring-[#b08d4a]/25">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[13px] font-bold text-[#b0894a]">{i + 1}通め</span>
                  {c.L.length > 1 && (
                    <button type="button" onClick={() => removeLetter(i)} className="text-[12px] text-[#75665c] underline">
                      この手紙を消す
                    </button>
                  )}
                </div>
                <input value={it.t} onChange={(e) => setItem(i, { t: e.target.value })} maxLength={60} placeholder="だれへ(例: お母さんへ)" className="w-full rounded-lg bg-white px-3 py-2.5 text-[15px] ring-1 ring-[#b08d4a]/30" />
                <textarea id={`hana-l${i}`} value={it.b} onChange={(e) => setItem(i, { b: e.target.value })} maxLength={400} rows={5} placeholder={"本文(例: いつも ありがとう。\nこれからも 元気でいてね。)"} className="mt-2 w-full rounded-lg bg-white px-3 py-2.5 text-[15px] leading-relaxed ring-1 ring-[#b08d4a]/30" />
                <input value={it.f} onChange={(e) => setItem(i, { f: e.target.value })} maxLength={60} placeholder="だれから(例: ゆうたより)" className="mt-2 w-full rounded-lg bg-white px-3 py-2.5 text-[15px] ring-1 ring-[#b08d4a]/30" />
                <div className="mt-2 flex items-center gap-2">
                  {urls.letters[i] ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={urls.letters[i]} alt="" className="h-14 w-14 rounded-lg object-cover" />
                      <button type="button" onClick={() => setPhotos((o) => o.map((b, j) => (j === i ? null : b)))} className="text-[12px] text-[#75665c] underline">
                        写真を外す
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => pickPhoto(i)} className="rounded-full px-3.5 py-2 text-[13px] text-[#8e2c48] ring-1 ring-[#b08d4a]/50">
                      ＋ 写真を入れる(なくても大丈夫)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {c.L.length < MAX_LETTERS && (
            <button type="button" onClick={addLetter} className="mt-3 w-full rounded-full bg-white py-3 text-[14px] font-bold text-[#8e2c48] ring-1 ring-[#b08d4a]/50">
              ＋ お手紙を足す
            </button>
          )}
        </section>

        <section className="mt-5 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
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
          {freeFinal && <input value={c.z} onChange={(e) => set({ z: e.target.value })} maxLength={40} placeholder="例: 還暦おめでとう" className="mt-2 w-full rounded-lg bg-white px-3 py-2.5 text-[15px] ring-1 ring-[#b08d4a]/30" />}
        </section>

        <section className="mt-5 relative rounded-[18px] bg-[#fffdf8] px-3.5 pb-5 pt-4 shadow-[0_18px_36px_-28px_rgba(60,30,20,0.55),0_0_0_1px_rgba(176,141,74,0.28)]">
          <H2 n="⑥">最後の写真(5枚まで・なくても大丈夫)</H2>
          <p className="mb-2 text-[12px] text-[#6b5c53]">お手紙のあとに、写真が1枚ずつ そっと置かれていきます。</p>
          <div className="flex flex-wrap gap-2">
            {urls.album.map((u, i) => (
              <button key={u} type="button" onClick={() => setAlbumB((o) => o.filter((_, j) => j !== i))} className="relative" aria-label="写真を外す">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" className="h-16 w-16 rounded-lg object-cover" />
                <span className="absolute -right-1 -top-1 rounded-full bg-[#8e2c48] px-1.5 text-[11px] text-white">×</span>
              </button>
            ))}
            {albumB.length < MAX_ALBUM && (
              <button type="button" onClick={() => pickPhoto(-2)} className="h-16 w-16 rounded-lg bg-white text-[22px] text-[#b0894a] ring-1 ring-[#b08d4a]/50">
                ＋
              </button>
            )}
          </div>
          <p className="mt-2 text-[12px] text-[#75665c]">写真は、受け取った人が見られるように60日だけ預かり、そのあと自動で消えます。</p>
        </section>

        <section className="mt-10 grid gap-2">
          <button type="button" onClick={openMihon} className="w-full rounded-full bg-[#8e2c48] px-6 py-4 text-[17px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(94,26,46,0.9)] ring-2 ring-[#e2c690]/70">
            できあがりを見る(見本)
          </button>
          <p className="text-center text-[12px] text-[#75665c]">受け取る人に届く形を見てから、LINE で送れます。</p>
          {err && !mihon && <p className="text-center text-[13px] font-bold text-[#c8283f]">{err}</p>}
          <p className="text-center text-[12px] leading-relaxed text-[#75665c]">
            {fl.name}・{KATACHI.find((k) => k.id === c.k)?.name}・{c.m ? kyokuName(c.m) : "音楽なし"}
          </p>
        </section>

        {/* 2026-12-28 ノブさん「一輪だけ返すみたいなやつも」。夜「おしゃれに・3D も」→ 10本が立体の輪で回る。12-29 オーダーメイドの箱はやめた */}
        <section className="relative mt-12 overflow-hidden rounded-[18px] bg-[linear-gradient(165deg,#fffdf8_0%,#fbf4e8_55%,#f4e9d6_100%)] px-5 pb-6 pt-7 text-center shadow-[0_24px_50px_-30px_rgba(60,30,20,0.7),0_0_0_1px_rgba(176,141,74,0.35)]">
          <Kakomi inset={9} soft />
          <p className={`${script.className} text-[26px] leading-none text-[#b08d4a]`}>One Flower</p>
          <p className={`mt-1 text-[19px] font-bold text-[#5e1a2e] ${fShippori.className}`}>一輪だけ送る</p>
          <p className="mx-auto mt-1.5 max-w-[19rem] text-[12px] leading-relaxed text-[#6b5a4e]">お手紙を書くほどでもないときや、お礼のお返しに。お花が1本咲いて、ひとことのカードが出ます。お花は10種類、曲は5つから選べます。</p>
          <div className="mt-2">
            <RinRing items={RIN.map((x) => ({ id: x.id, name: x.name, src: rinMini(x.id) }))} onPick={(id) => setRinOpen(id)} label="一輪のお花(押すと そのお花で つくれます)" />
          </div>
          <button type="button" onClick={() => setRinOpen(RIN[0].id)} className="relative mt-3 w-full rounded-full bg-[#8e2c48] py-3 text-[14px] font-bold text-white shadow-[0_10px_24px_-10px_rgba(94,26,46,0.9)]">
            一輪をえらぶ
          </button>
        </section>

      </div>
      {rinOpen && <RinSheet to="" first={rinOpen} onClose={closeRin} />}
      {mihon && (
        <Mihon lineText={shareTextOf("").trim()} ogTitle={`${from ? `${sanKara(from)} ` : ""}フラワーレターが届きました`} ogImg="/flower-letter/todoita.jpg" onBack={() => setMihon(false)} onSend={sendLine} onOther={shareOther} busy={busy} copied={copied} err={err}>
          <Receive card={c} mihon={{ photoOf: photoOfPreview, album: urls.album }} />
        </Mihon>
      )}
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
/** saved … 番号のページ(/hana/xxxx)が 預かっていた中身を渡す。ふつうの /hana では 無し */
export default function Hana({ saved }: { saved?: { v: "h" | "r"; c: { [k: string]: unknown } } }) {
  const mounted = useMounted();
  const [card, setCard] = useState<Card | null>(null);
  const [rin, setRin] = useState<Rin | null>(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    if (!mounted) return;
    const read = () => {
      if (saved) {
        setCard(saved.v === "h" ? clean(saved.c as Partial<Card> & Record<string, unknown>) : null);
        setRin(saved.v === "r" ? cleanRin(saved.c as Partial<Rin>) : null);
      } else {
        setCard(decodeCard(window.location.hash));
        setRin(decodeRin(window.location.hash));
      }
      setChecked(true);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [mounted, saved]);
  if (!checked) return <main className="min-h-[100svh] bg-[#fbf6ee]" />;
  if (rin) return <RinReceive rin={rin} />;
  return card ? <Receive card={card} /> : <Maker />;
}
