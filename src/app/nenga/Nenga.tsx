"use client";
// 2026-12-27 ノブさん「年賀状を簡単に出せる仕組み。フラワーレターならではの花を咲かせる・羊年・ちゃちゃっと作れる」
// /nenga … 作る画面(デザイン → あいさつ → ひとこと → 名前 → LINE で送る / はがきの画像で保存)
// /nenga#<中身> … 受け取った人の画面(「ひらく」を押すと、花が咲いて ひつじが出て、あいさつが書かれる)
//
// 同じ日の2回目「写真を入れて そのまま LINE で送れる形・言葉をたくさん・花が咲くものを何種類も」→ デザイン9つ・写真・ひとこと約40。
//   写真は フラワーレターの受付係(Cloudflare)に60日だけ預けて、リンクには その番号だけ入れる。
//   預けられないとき(受付係が古い・混んでいる)は、写真入りの「はがきの画像」を LINE などに そのまま送る。
//
// 中身(あいさつ・ひとこと・名前)は リンクの # のうしろにだけ入れる。# のうしろは どこのサーバーにも送られないので、
// こちらにも 記録が残らない(ノブさんが受け取りの作業をしなくてよい)。
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { fude as brush, maru, mincho, minchoNenga, script } from "@/lib/fonts";
import { CATS, CardArt, DESIGNS, GREETS, MESSAGES, MESSAGE_GROUPS, NB_CSS, PHOTO_BOX, layoutTexts, W, H, type Card, type Cat, type DesignId, type Fonts, type GreetId } from "./designs";
import { BGMS, DEFAULT_BGM, bgmPlay, bgmPlaying, bgmStop, bgmSubscribe, isBgm } from "./bgm";

// 明朝は 500・800(minchoNenga)と 600(mincho)の2つを合わせて使う
const min = { className: `${mincho.className} ${minchoNenga.className}`, style: minchoNenga.style };
const FONTS: Fonts = { brush: brush.style.fontFamily, min: min.style.fontFamily, maru: maru.style.fontFamily, script: script.style.fontFamily };

const SAVE_KEY = "nenga-2027-v1";
const MAX_M = 60;
const MAX_F = 16;
const MAX_T = 14;
const BASE_URL = "https://www.roguepink.com/nenga";
const WORKER = "https://flower-letter-uketsuke.roguepinkstudios.workers.dev";
const PHOTO_KEY = "nenga-2027-photo";
const photoUrl = (p: string) => `${WORKER}/n/${p}.jpg`;
const isPhotoDesign = (d: DesignId) => !!DESIGNS.find((x) => x.id === d)?.photo;
const FIRST: Card = { d: "kadomatsu", g: "kinga", m: MESSAGES[0], f: "", t: "", b: DEFAULT_BGM };
const useBgmNow = () => useSyncExternalStore(bgmSubscribe, bgmPlaying, () => 0);

// ---------- リンクの中身 ----------
function toB64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(s: string) {
  const b = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b + "===".slice((b.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
const clip = (v: unknown, n: number) => (typeof v === "string" ? Array.from(v.replace(/[\u0000-\u001f]/g, " ")).slice(0, n).join("") : "");
function clean(o: Partial<Card> | null | undefined): Card {
  const d: DesignId = DESIGNS.some((x) => x.id === o?.d) ? (o!.d as DesignId) : "ume";
  const greets = DESIGNS.find((x) => x.id === d)!.greets;
  let g = o?.g as GreetId;
  if (!greets.includes(g)) g = g === "akeome" && greets.includes("akeome2") ? "akeome2" : g === "akeome2" && greets.includes("akeome") ? "akeome" : greets[0];
  const p = isPhotoDesign(d) && typeof o?.p === "string" && /^[0-9a-f]{32}$/.test(o.p) ? o.p : undefined;
  const b = isBgm(o?.b) ? o!.b : 0;
  return { d, g, m: clip(o?.m, MAX_M), f: clip(o?.f, MAX_F), t: clip(o?.t, MAX_T), ...(p ? { p } : {}), ...(b ? { b } : {}) };
}
export function encodeCard(c: Card) {
  return "c1." + toB64Url(JSON.stringify({ d: c.d, g: c.g, m: c.m, f: c.f, t: c.t, ...(c.p ? { p: c.p } : {}), ...(c.b ? { b: c.b } : {}) }));
}
function decodeCard(hash: string): Card | null {
  const h = hash.replace(/^#/, "");
  if (!h.startsWith("c1.")) return null;
  try {
    return clean(JSON.parse(fromB64Url(h.slice(3))));
  } catch {
    return null;
  }
}

// ---------- はがきの画像(1200×1776 = はがき 100×148mm を約300dpi)----------
const PX_W = 1200;
const PX_H = Math.round((PX_W * H) / W);
function loadImg(src: string, cors: boolean) {
  return new Promise<HTMLImageElement>((ok, ng) => {
    const im = new Image();
    if (cors) im.crossOrigin = "anonymous";
    im.onload = () => ok(im);
    im.onerror = () => ng(new Error("img"));
    im.src = src;
  });
}
/** 角の丸い四角(古い iPhone には roundRect がないので、自分で描く) */
function rrPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
async function makePng(svg: SVGSVGElement, card: Card, photo?: string): Promise<Blob> {
  const k = PX_W / W;
  // 絵: 文字をのぞいて、動きのない形のまま画像にする(CSS を持たないので、咲き終わった見た目になる)
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.querySelector("[data-texts]")?.remove();
  clone.querySelectorAll("[data-amb]").forEach((el) => el.remove());
  clone.querySelectorAll("[data-photo]").forEach((el) => el.remove()); // 写真は あとで canvas に直接描く(iPhone で画像が描けなくなるのをさける)
  clone.setAttribute("width", String(PX_W));
  clone.setAttribute("height", String(PX_H));
  clone.querySelectorAll("[style]").forEach((el) => el.removeAttribute("style"));
  const xml = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  img.decoding = "async";
  const loaded = new Promise<void>((ok, ng) => {
    img.onload = () => ok();
    img.onerror = () => ng(new Error("svg"));
  });
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  await loaded;
  const cv = document.createElement("canvas");
  cv.width = PX_W;
  cv.height = PX_H;
  const ctx = cv.getContext("2d")!;
  ctx.drawImage(img, 0, 0, PX_W, PX_H);
  const box = PHOTO_BOX[card.d];
  if (box && photo) {
    try {
      const im = await loadImg(photo, !photo.startsWith("data:"));
      const bx = box.x * k, by = box.y * k, bw = box.w * k, bh = box.h * k;
      const s = Math.max(bw / im.naturalWidth, bh / im.naturalHeight);
      const sw = bw / s, sh = bh / s;
      const rr = (card.d === "shashin_hana" ? 26 : 4) * k;
      ctx.save();
      rrPath(ctx, bx, by, bw, bh, rr);
      ctx.clip();
      ctx.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, bx, by, bw, bh);
      ctx.restore();
      ctx.strokeStyle = "#d9c79a";
      ctx.lineWidth = 2 * k;
      rrPath(ctx, bx, by, bw, bh, rr);
      ctx.stroke();
    } catch {}
  }
  // 文字: 画面と同じ並びで、書体を読みこんでから描く
  const texts = layoutTexts(card);
  await Promise.all(texts.map((t) => document.fonts.load(`${t.weight ?? 400} ${Math.round(t.size * k)}px ${FONTS[t.font]}`, t.s).catch(() => [])));
  for (const t of texts) {
    ctx.font = `${t.weight ?? 400} ${t.size * k}px ${FONTS[t.font]}`;
    ctx.fillStyle = t.fill;
    ctx.textAlign = t.anchor === "middle" ? "center" : t.anchor === "end" ? "right" : "left";
    ctx.textBaseline = t.mid ? "middle" : "alphabetic";
    const c2 = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
    if ("letterSpacing" in c2) c2.letterSpacing = `${(t.spacing ?? 0) * k}px`;
    ctx.fillText(t.s, t.x * k, t.y * k);
  }
  return await new Promise<Blob>((ok, ng) => cv.toBlob((b) => (b ? ok(b) : ng(new Error("png"))), "image/png"));
}

/** 選んだ写真を、額の形(横4:縦3)に切って 1200×900 にする。y = 縦の位置(0=上 100=下) */
async function cropPhoto(src: string, y: number): Promise<string> {
  const im = await loadImg(src, false);
  const OW = 1200, OH = 900;
  const s = Math.max(OW / im.naturalWidth, OH / im.naturalHeight);
  const sw = OW / s, sh = OH / s;
  const sx = (im.naturalWidth - sw) / 2;
  const sy = (im.naturalHeight - sh) * (y / 100);
  const cv = document.createElement("canvas");
  cv.width = OW;
  cv.height = OH;
  cv.getContext("2d")!.drawImage(im, sx, sy, sw, sh, 0, 0, OW, OH);
  let q = 0.85;
  let out = cv.toDataURL("image/jpeg", q);
  while (out.length * 0.75 > 600 * 1024 && q > 0.5) out = cv.toDataURL("image/jpeg", (q -= 0.1));
  return out;
}
/** スマホの写真は大きいので、長いほうを 1600 にちぢめて持っておく */
async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImg(url, false);
    const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.round(im.naturalWidth * s);
    cv.height = Math.round(im.naturalHeight * s);
    cv.getContext("2d")!.drawImage(im, 0, 0, cv.width, cv.height);
    return cv.toDataURL("image/jpeg", 0.9);
  } finally {
    URL.revokeObjectURL(url);
  }
}
async function uploadPhoto(dataUrl: string): Promise<string> {
  const blob = await (await fetch(dataUrl)).blob();
  const res = await fetch(`${WORKER}/nenga-photo`, { method: "POST", headers: { "content-type": "image/jpeg" }, body: blob });
  if (!res.ok) throw new Error(String(res.status));
  const j = (await res.json()) as { id?: string };
  if (!j.id || !/^[0-9a-f]{32}$/.test(j.id)) throw new Error("id");
  return j.id;
}

// ---------- 画面の部品 ----------
function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setM(true), 0);
    return () => clearTimeout(id);
  }, []);
  return m;
}

type Png = { url: string; file: File };
async function toPng(blob: Blob): Promise<Png> {
  return { url: URL.createObjectURL(blob), file: new File([blob], "nengajo-2027.png", { type: "image/png" }) };
}
function SaveSheet({ png, note, onClose }: { png: Png; note?: string; onClose: () => void }) {
  const url = png.url;
  const nav = typeof navigator !== "undefined" ? (navigator as Navigator & { canShare?: (d: ShareData) => boolean }) : null;
  const canShareFile = !!(nav && typeof nav.canShare === "function" && typeof nav.share === "function" && nav.canShare({ files: [png.file] }));
  const [msg, setMsg] = useState("");
  const shareFile = async () => {
    try {
      await navigator.share({ files: [png.file], title: "年賀状" });
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setMsg("送れませんでした。画像を長押しして保存してから、LINE で送ってください。");
    }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-4 text-center" onClick={(e) => e.stopPropagation()}>
        <p className="text-[15px] font-bold text-[#7a1f33]">はがきの大きさの画像ができました</p>
        {note && <p className="mt-2 rounded-lg bg-[#fff4e0] px-3 py-2 text-[12px] leading-relaxed text-[#7a5a2a]">{note}</p>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="年賀状の画像" className="mx-auto mt-3 max-h-[58vh] w-auto rounded-md shadow" />
        <p className="mt-3 text-[13px] leading-relaxed text-[#5a4a44]">
          画像を<b>長押し</b>して「写真に保存」できます。
          <br />
          そのまま印刷すれば、はがき(100×148mm)にぴったりです。
        </p>
        {msg && <p className="mt-2 text-[12px] font-bold text-[#a3243a]">{msg}</p>}
        {canShareFile && (
          <button type="button" onClick={shareFile} className="mt-3 w-full rounded-full bg-[#06c755] px-5 py-3 text-[15px] font-bold text-white">
            この画像を LINE などで送る
          </button>
        )}
        <div className="mt-3 flex justify-center gap-2">
          <a href={url} download="nengajo-2027.png" className="rounded-full bg-[#c8283f] px-5 py-2.5 text-sm font-bold text-white">
            画像を保存
          </a>
          <button type="button" onClick={onClose} className="rounded-full px-5 py-2.5 text-sm text-[#7a6a64] ring-1 ring-[#7a6a64]/40">
            とじる
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- 受け取った人の画面 ----------
const PAGE_BG: Partial<Record<DesignId, string>> = {
  tsubaki: "#0c1631",
  hinode: "#1d2a5c",
  botan: "#efe0b8",
  fukujuso: "#e8f1f9",
  suisen: "#eef1ea",
  hanawa: "#fdeef3",
  shashin_hana: "#fdeef3",
  kadomatsu: "#140809",
  tsuru: "#8e1226",
  kinsen: "#0c1631",
  kagami: "#fde6dc",
  temari: "#eaf5ee",
  mokomoko: "#e6f2fd",
  shashin_kadomatsu: "#efe0b8",
};
/** 受け取る画面。preview のときは「送る前の見本」として、作る画面の中に出す(写真はまだ預けていないので、手元の写真を使う) */
function Receive({ card, preview }: { card: Card; preview?: { photo?: string } }) {
  const [open, setOpen] = useState(false);
  const [play, setPlay] = useState(0);
  const [png, setPng] = useState<Png | null>(null);
  const [busy, setBusy] = useState(false);
  const svg = useRef<SVGSVGElement | null>(null);
  const id = useId().replace(/:/g, "");
  const dark = card.d === "tsubaki" || card.d === "hinode" || card.d === "kadomatsu" || card.d === "tsuru" || card.d === "kinsen";
  const photo = preview ? preview.photo : card.p ? photoUrl(card.p) : undefined;
  const now = useBgmNow();
  const song = BGMS.find((x) => x.n === card.b);
  useEffect(() => () => bgmStop(), []);
  // 「ひらく」を押したときに 曲も流す(押したときなので iPhone でも鳴る)
  const openCard = () => {
    setOpen(true);
    if (song) bgmPlay(song.n);
  };
  const save = async () => {
    if (!svg.current) return;
    setBusy(true);
    try {
      setPng(await toPng(await makePng(svg.current, card, photo)));
    } catch {
      setPng(null);
    }
    setBusy(false);
  };
  return (
    <main className={preview ? "rounded-2xl px-3 py-6" : "min-h-[100svh] px-4 py-6"} style={{ background: PAGE_BG[card.d] ?? "#f3e9d8" }}>
      {!open ? (
        <div className={`mx-auto flex max-w-md flex-col items-center justify-center text-center ${preview ? "min-h-[440px]" : "min-h-[85svh]"}`}>
          <div className="relative w-64 rounded-xl bg-[#c8283f] px-6 pb-8 pt-10 shadow-xl">
            <div className="absolute inset-x-0 top-0 h-16 rounded-t-xl bg-[#a91d33] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f1d38a] text-3xl font-bold text-[#7a1f33]" style={{ fontFamily: FONTS.min }}>
              賀
            </div>
            <p className="relative mt-5 text-[15px] leading-relaxed text-white" style={{ fontFamily: FONTS.min }}>
              {card.f ? (
                <>
                  <b className="text-lg">{card.f}</b> さんから
                  <br />
                </>
              ) : null}
              年賀状が とどきました
            </p>
          </div>
          <button type="button" onClick={openCard} className="mt-8 rounded-full bg-[#c8283f] px-12 py-4 text-lg font-bold text-white shadow-lg ring-2 ring-[#f1d38a]">
            ひらく
          </button>
          {song && <p className={`mt-3 text-[12px] ${dark ? "text-[#c9bfa8]" : "text-[#8a7a70]"}`}>♪ ひらくと お正月の音楽が流れます</p>}
        </div>
      ) : (
        <div className="mx-auto max-w-md">
          {song && (
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => (now ? bgmStop() : bgmPlay(song.n))}
                aria-label={now ? "音楽を止める" : "音楽を流す"}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold ring-1 ${dark ? "text-[#f1d38a] ring-[#f1d38a]/60" : "text-[#7a1f33] ring-[#7a1f33]/40"}`}
              >
                <span aria-hidden>{now ? "♪" : "🔇"}</span>
                {now ? `${song.name}(止める)` : "音楽を流す"}
              </button>
            </div>
          )}
          <Tilt3D>
            <CardArt key={play} card={card} fonts={FONTS} id={`r${id}`} svgRef={svg} photo={photo} className="block h-auto w-full" />
          </Tilt3D>
          <div className="mt-5 grid gap-3 pb-6">
            <div className="flex justify-center gap-2">
              <button type="button" onClick={() => setPlay((n) => n + 1)} className={`rounded-full px-5 py-2.5 text-sm ring-1 ${dark ? "text-[#f1d38a] ring-[#f1d38a]/60" : "text-[#7a1f33] ring-[#7a1f33]/40"}`}>
                もう一度 見る
              </button>
              {preview ? (
                <button type="button" onClick={() => (bgmStop(), setOpen(false))} className={`rounded-full px-5 py-2.5 text-sm ring-1 ${dark ? "text-[#f1d38a] ring-[#f1d38a]/60" : "text-[#7a1f33] ring-[#7a1f33]/40"}`}>
                  封筒から 見なおす
                </button>
              ) : (
                <button type="button" onClick={save} disabled={busy} className={`rounded-full px-5 py-2.5 text-sm ring-1 ${dark ? "text-[#f1d38a] ring-[#f1d38a]/60" : "text-[#7a1f33] ring-[#7a1f33]/40"}`}>
                  {busy ? "つくっています…" : "画像で保存"}
                </button>
              )}
            </div>
            {!preview && (
              <>
            {/* 同じ /nenga の中で # だけ消えるので、Link では画面が切りかわらない(# の変化の知らせが出ない)。自分で知らせる */}
            <a
              href="/nenga"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState(null, "", "/nenga");
                window.dispatchEvent(new HashChangeEvent("hashchange"));
                window.scrollTo(0, 0);
              }}
              className="mx-auto mt-2 rounded-full bg-[#c8283f] px-7 py-3.5 text-center font-bold text-white shadow-md"
            >
              わたしも 動く年賀状をつくる(無料)
            </a>
            <p className={`text-center text-xs ${dark ? "text-[#c9bfa8]" : "text-[#8a7a70]"}`}>フラワーレター 年賀状 / ROGUE PINK</p>
              </>
            )}
          </div>
        </div>
      )}
      {png && <SaveSheet png={png} onClose={() => setPng(null)} />}
    </main>
  );
}

// ---------- 立体のカード(2026-12-31 ノブさん「3D みたいな形で」) ----------
// ゆっくり傾いて 光が走る。パソコンはマウスで、Android はスマホを傾けると 動く(iPhone は許可が要るので ゆっくり動くだけ)
const TILT_CSS = `
.nb-tilt{perspective:1200px}
.nb-tilt-in{position:relative;transform-style:preserve-3d;animation:nbTiltIdle 9s ease-in-out infinite;transition:transform .35s ease-out}
.nb-tilt-back{position:absolute;inset:0;border-radius:10px;background:#4a2e22;transform:translateZ(-14px) translate(6px,8px);box-shadow:0 30px 50px -18px rgba(40,20,10,.55)}
.nb-tilt-face{position:relative;overflow:hidden;border-radius:10px;box-shadow:0 18px 40px -14px rgba(40,20,10,.5)}
.nb-sheen{pointer-events:none;position:absolute;inset:0;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.3) 48%,rgba(255,255,255,.08) 54%,transparent 62%);background-size:300% 100%;animation:nbSheen 7s ease-in-out 1.2s infinite}
@keyframes nbTiltIdle{0%,100%{transform:rotateX(4deg) rotateY(-6deg)}50%{transform:rotateX(-3deg) rotateY(6deg) translateZ(10px)}}
@keyframes nbSheen{0%{background-position:130% 0}35%,100%{background-position:-40% 0}}
.nb-noscroll{scrollbar-width:none}.nb-noscroll::-webkit-scrollbar{display:none}
.nb-luck{animation:nbLuck .6s cubic-bezier(.3,1.5,.5,1) both}
@keyframes nbLuck{from{transform:scale(.4) translateY(10px);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.nb-tilt-in,.nb-sheen{animation:none!important}}
`;
function Tilt3D({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const tilt = (rx: number, ry: number) => {
    const el = ref.current;
    if (!el) return;
    el.style.animation = "none";
    el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    tilt(-((e.clientY - r.top) / r.height - 0.5) * 12, ((e.clientX - r.left) / r.width - 0.5) * 16);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.animation = "";
  };
  useEffect(() => {
    const D = (window as unknown as { DeviceOrientationEvent?: { requestPermission?: unknown } }).DeviceOrientationEvent;
    if (!D || typeof D.requestPermission === "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let base: [number, number] | null = null;
    const on = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      if (!base) base = [e.beta, e.gamma];
      tilt(-Math.max(-10, Math.min(10, (e.beta - base[0]) * 0.5)), Math.max(-12, Math.min(12, (e.gamma - base[1]) * 0.6)));
    };
    window.addEventListener("deviceorientation", on);
    return () => window.removeEventListener("deviceorientation", on);
  }, []);
  return (
    <div className={`nb-tilt ${className ?? ""}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div ref={ref} className="nb-tilt-in">
        <div className="nb-tilt-back" aria-hidden />
        <div className="nb-tilt-face">
          {children}
          <div className="nb-sheen" aria-hidden />
        </div>
      </div>
    </div>
  );
}

// ---------- デザインを選ぶ(くるくる回す・ならべて見る・おみくじ) ----------
const LUCK = ["大吉", "大吉", "中吉", "吉", "大吉", "中吉"];
function DesignPicker({ cur, card, photo, onPick, onLuck }: { cur: DesignId; card: Card; photo: string; onPick: (d: DesignId) => void; onLuck: (t: string) => void }) {
  const [cat, setCat] = useState<Cat | "all">("all");
  const [grid, setGrid] = useState(false);
  const [spin, setSpin] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  const uid = useId().replace(/:/g, "");
  const list = DESIGNS.filter((d) => cat === "all" || d.cat.includes(cat));
  // まん中から はなれたものほど、奥へ回って 小さく見える
  const paint = () => {
    const el = box.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    el.querySelectorAll<HTMLElement>("[data-id]").forEach((it) => {
      const d = (it.offsetLeft + it.offsetWidth / 2 - mid) / it.offsetWidth;
      const a = Math.max(-1.6, Math.min(1.6, d));
      it.style.transform = `perspective(700px) rotateY(${(-a * 34).toFixed(1)}deg) scale(${(1 - Math.abs(a) * 0.14).toFixed(3)})`;
      it.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      it.style.opacity = String(1 - Math.abs(a) * 0.22);
    });
  };
  const center = (id: DesignId, smooth = true) => {
    const el = box.current;
    const it = el?.querySelector<HTMLElement>(`[data-id="${id}"]`);
    if (!el || !it) return;
    el.scrollTo({ left: it.offsetLeft + it.offsetWidth / 2 - el.clientWidth / 2, behavior: smooth ? "smooth" : "auto" });
  };
  useEffect(() => {
    if (grid) return;
    const first = list.some((d) => d.id === cur) ? cur : list[0]?.id;
    if (first) center(first, false);
    paint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, grid]);
  const onScroll = () => {
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      paint();
    });
  };
  const pick = (id: DesignId) => {
    onPick(id);
    if (!grid) center(id);
  };
  const step = (k: number) => {
    const i = list.findIndex((d) => d.id === cur);
    const n = list[(Math.max(i, 0) + k + list.length) % list.length];
    if (n) pick(n.id);
  };
  // おみくじ: くるくる回って、止まったデザインになる
  const omikuji = () => {
    if (spin) return;
    if (grid) setGrid(false);
    const pool = list.filter((d) => !d.photo || cat === "photo");
    const goal = pool[Math.floor(Math.random() * pool.length)];
    if (!goal) return;
    setSpin(true);
    let n = 0;
    const total = 13;
    const tick = () => {
      n++;
      const d = n >= total ? goal : pool[Math.floor(Math.random() * pool.length)];
      center(d.id);
      if (n >= total) {
        onPick(d.id);
        setSpin(false);
        onLuck(LUCK[Math.floor(Math.random() * LUCK.length)]);
        return;
      }
      setTimeout(tick, 70 + n * n * 2.4);
    };
    setTimeout(tick, grid ? 120 : 0);
  };
  const thumb = (d: (typeof DESIGNS)[number]) => (
    <>
      <CardArt card={{ ...card, d: d.id, g: d.greets[0], m: "", f: "", t: "" }} fonts={FONTS} id={`t${d.id}${uid}`} still photo={d.photo ? photo || undefined : undefined} className="block h-auto w-full" />
      {d.photo && <span className="absolute left-1.5 top-1.5 rounded-full bg-[#c8283f] px-2 py-0.5 text-[10px] font-bold text-white">写真</span>}
      {d.isNew && <span className="absolute right-1.5 top-1.5 rounded-full bg-[#e9c46a] px-2 py-0.5 text-[10px] font-bold text-[#5a3a0a]">NEW</span>}
    </>
  );
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold text-[#7a1f33]">① デザイン <span className="text-[12px] font-normal text-[#9a8a80]">(20こ)</span></h2>
        <button type="button" onClick={() => setGrid((g) => !g)} className="rounded-full px-3 py-1.5 text-[12px] text-[#7a1f33] ring-1 ring-[#7a1f33]/30">
          {grid ? "くるくる回して見る" : "ならべて見る"}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {CATS.map((k) => (
          <button key={k.k} type="button" onClick={() => setCat(k.k)} className={`rounded-full px-3 py-1.5 text-[13px] ring-1 ${cat === k.k ? "bg-[#7a1f33] font-bold text-white ring-[#7a1f33]" : "bg-white text-[#5a4a44] ring-[#d8c8b8]"}`}>
            {k.name}
          </button>
        ))}
      </div>
      {grid ? (
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {list.map((d) => (
            <button key={d.id} type="button" onClick={() => pick(d.id)} className={`relative overflow-hidden rounded-xl bg-white text-left ring-2 ${cur === d.id ? "ring-[#c8283f]" : "ring-transparent"}`}>
              {thumb(d)}
              <span className="block px-2 pb-2 pt-1.5 text-[12px] font-bold leading-snug text-[#4a3832]">{d.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="relative -mx-4 mt-1 min-w-0 overflow-hidden sm:mx-0">
          <div ref={box} onScroll={onScroll} className="nb-noscroll flex snap-x snap-mandatory items-center gap-3 overflow-x-auto py-5" style={{ paddingInline: "calc(50% - min(21vw, 92px))" }}>
            {list.map((d) => (
              <button
                key={d.id}
                data-id={d.id}
                type="button"
                onClick={() => pick(d.id)}
                className={`relative shrink-0 snap-center overflow-hidden rounded-xl bg-white text-left shadow-[0_14px_24px_-14px_rgba(60,30,20,0.6)] ring-[3px] ${cur === d.id ? "ring-[#c8283f]" : "ring-transparent"}`}
                style={{ width: "min(42vw, 184px)" }}
              >
                {thumb(d)}
                <span className="block truncate px-2 pb-2 pt-1.5 text-center text-[12px] font-bold text-[#4a3832]">{d.name}</span>
              </button>
            ))}
          </div>
          <button type="button" aria-label="前のデザイン" onClick={() => step(-1)} className="absolute left-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-[#7a1f33] shadow-md">
            ‹
          </button>
          <button type="button" aria-label="次のデザイン" onClick={() => step(1)} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl text-[#7a1f33] shadow-md">
            ›
          </button>
        </div>
      )}
      <button type="button" onClick={omikuji} disabled={spin} className="mt-2 w-full rounded-full bg-[linear-gradient(135deg,#c8283f,#8e1527)] px-5 py-3 text-[15px] font-bold text-white shadow-md ring-2 ring-[#e9c46a] disabled:opacity-80">
        {spin ? "🎍 くるくる…" : "🎍 おみくじで えらぶ"}
      </button>
    </div>
  );
}

// ---------- 作る画面 ----------
const chip = (on: boolean) =>
  `rounded-full px-4 py-2 text-[14px] ring-1 transition ${on ? "bg-[#c8283f] font-bold text-white ring-[#c8283f]" : "bg-white text-[#4a3832] ring-[#c8b8a8]"}`;
const inputCls = "w-full rounded-xl border border-[#d8c8b8] bg-white px-3 py-3 text-[16px] text-[#2a1f1c] outline-none focus:border-[#c8283f]";

// ---------- 送る前の見本(2026-12-31 ノブさん「LINE で送る前に、送る見本を表示して」) ----------
// 「LINE で送る」を押すと、すぐ LINE をひらかずに、まずこの画面を出す。
// ① LINE に届くときの見え方(文とリンクのカード) ② 相手が封筒を「ひらく」と見える年賀状(受け取る画面と同じ部品)。
// 「これで送る」を押して はじめて 写真を預け、LINE をひらく(見るだけなら どこにも送らない)。
type SendMode = "line" | "other";
function MihonSheet({ card, photo, mode, text, busy, err, done, onSend, onClose }: { card: Card; photo?: string; mode: SendMode; text: string; busy: string; err: string; done: boolean; onSend: () => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  // スマホの「戻る」は 見本を閉じるだけ(ページから出ない)
  const isMine = () => (window.history.state as { nbMihon?: number } | null)?.nbMihon === 1;
  const requestClose = () => (isMine() ? window.history.back() : onClose());
  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.scrollTo(0, 0);
    window.history.pushState({ ...(window.history.state ?? {}), nbMihon: 1 }, "");
    const onPop = () => closeRef.current();
    window.addEventListener("popstate", onPop);
    return () => {
      document.body.style.overflow = old;
      window.removeEventListener("popstate", onPop);
      if (isMine()) window.history.back();
    };
  }, []);
  const lines = text.split("\n");
  return (
    <div ref={box} role="dialog" aria-modal="true" aria-label="送る前の見本" data-mihon className="fixed inset-0 z-50 overflow-y-auto bg-[#f6efe4]">
      <div className="sticky top-0 z-10 border-b border-[#e6d8c8] bg-[#f6efe4] px-4 pb-2.5 pt-[max(10px,env(safe-area-inset-top))]">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <p className="text-[16px] font-bold text-[#7a1f33]">送る前の 見本</p>
          <button type="button" onClick={requestClose} className="rounded-full px-4 py-1.5 text-[13px] font-bold text-[#7a1f33] ring-1 ring-[#c8283f]/40">
            ✕ なおす
          </button>
        </div>
      </div>
      <div className="mx-auto grid max-w-md gap-6 px-4 pb-44 pt-4">
        <section>
          <h3 className="text-[14px] font-bold text-[#4a3832]">① {mode === "line" ? "LINE では" : "LINE などでは"} こう とどきます</h3>
          <div className="mt-2 rounded-2xl bg-[#8fa9cf] p-3">
            <div className="ml-auto max-w-[88%]">
              <div className="rounded-2xl rounded-tr-sm bg-[#8de055] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#1d2a12] shadow-sm">
                {lines.map((l, i) =>
                  l.startsWith("https://") ? (
                    <span key={i} className="block break-all text-[#1a4fb0] underline">
                      {l.length > 46 ? `${l.slice(0, 44)}…` : l}
                    </span>
                  ) : (
                    <span key={i} className="block">
                      {l}
                    </span>
                  ),
                )}
              </div>
              <div className="mt-1.5 overflow-hidden rounded-xl bg-white shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/nenga/ogp.jpg" alt="" className="block aspect-[1200/630] w-full object-cover" />
                <div className="px-3 py-2">
                  <p className="text-[13px] font-bold leading-snug text-[#222]">年賀状が とどきました | 花がひらく、動く年賀状</p>
                  <p className="mt-0.5 text-[11px] text-[#888]">www.roguepink.com</p>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-1.5 text-[11px] text-[#9a8a80]">※ 見え方は だいたいです(スマホによって 少しちがいます)。</p>
        </section>
        <section>
          <h3 className="text-[14px] font-bold text-[#4a3832]">② 相手が リンクをひらくと こう 見えます</h3>
          <p className="mt-0.5 text-[12px] text-[#8a7a70]">「ひらく」を押して、たしかめてみてください{card.b ? "(音楽も流れます)" : ""}。</p>
          <div className="mt-2 overflow-hidden rounded-2xl shadow-[0_0_0_1px_rgba(200,40,63,0.15)]">
            <Receive card={card} preview={{ photo }} />
          </div>
        </section>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[#e6d8c8] bg-white px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_20px_-12px_rgba(40,20,10,0.4)]">
        <div className="mx-auto max-w-md">
          {err && <p className="mb-2 rounded-xl bg-[#fbe6ea] px-3 py-2 text-center text-[13px] font-bold text-[#a3243a]">{err}</p>}
          {done ? (
            <p className="mb-2 text-center text-[13px] font-bold text-[#2e7d32]">✓ {mode === "line" ? "LINE をひらきました" : "送る準備ができました"}。ほかの人にも送るときは「なおす」で 相手の名前を かえてください。</p>
          ) : (
            <p className="mb-2 text-center text-[12px] text-[#8a7a70]">この見本のとおりに とどきます。よければ 送ってください。</p>
          )}
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <button type="button" onClick={requestClose} className="rounded-full px-5 py-3.5 text-[15px] font-bold text-[#7a1f33] ring-1 ring-[#c8283f]/50">
              なおす
            </button>
            <button type="button" onClick={onSend} disabled={!!busy} className={`rounded-full px-4 py-3.5 text-[16px] font-bold text-white shadow-md disabled:opacity-60 ${mode === "line" ? "bg-[#06c755]" : "bg-[#c8283f]"}`}>
              {busy || (mode === "line" ? "これで LINE で送る" : "これで送る")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Maker() {
  const [c, setC] = useState<Card>(FIRST);
  const [loaded, setLoaded] = useState(false);
  const [play, setPlay] = useState(0);
  const [free, setFree] = useState(false);
  const [group, setGroup] = useState(0);
  const [png, setPng] = useState<Png | null>(null);
  const [pngNote, setPngNote] = useState("");
  const [busy, setBusy] = useState("");
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState("");
  // 写真: もと(ちぢめたもの)・縦の位置・額の形に切ったもの・預けた番号
  const [photoSrc, setPhotoSrc] = useState("");
  const [photoY, setPhotoY] = useState(30);
  const [photo, setPhoto] = useState("");
  const [tall, setTall] = useState(false);
  const [luck, setLuck] = useState<{ t: string; k: number } | null>(null);
  const [mihon, setMihon] = useState<SendMode | null>(null);
  const [sentOk, setSentOk] = useState(false);
  const sent = useRef<{ data: string; id: string } | null>(null);
  const svg = useRef<SVGSVGElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const id = useId().replace(/:/g, "");
  const design = DESIGNS.find((x) => x.id === c.d)!;

  // 名前・デザインなどは このスマホに覚えておく(送る相手の名前は毎回 空から)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const o = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
        if (o) {
          const v = clean({ ...o, t: "", p: undefined, b: o.b === undefined ? DEFAULT_BGM : o.b });
          setC(v);
          setFree(!MESSAGES.includes(v.m));
          const gi = MESSAGE_GROUPS.findIndex((g) => g.list.includes(v.m));
          if (gi >= 0) setGroup(gi);
          if (typeof o.py === "number") setPhotoY(Math.max(0, Math.min(100, o.py)));
        }
        const ph = localStorage.getItem(PHOTO_KEY);
        if (ph && ph.startsWith("data:image/")) setPhotoSrc(ph);
      } catch {}
      setLoaded(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ d: c.d, g: c.g, m: c.m, f: c.f, b: c.b ?? 0, py: photoY }));
    } catch {}
  }, [c, loaded, photoY]);
  // 写真を額の形に切る
  useEffect(() => {
    if (!photoSrc) return;
    let alive = true;
    loadImg(photoSrc, false)
      .then((im) => alive && setTall(im.naturalHeight / im.naturalWidth > 0.76))
      .catch(() => {});
    cropPhoto(photoSrc, photoY)
      .then((d) => alive && setPhoto(d))
      .catch(() => alive && setErr("写真を読みこめませんでした。べつの写真でお試しください。"));
    return () => {
      alive = false;
    };
  }, [photoSrc, photoY]);

  const set = (p: Partial<Card>) => {
    setErr("");
    setCopied(false);
    setC((o) => clean({ ...o, ...p }));
  };
  const pickDesign = (d: DesignId) => {
    set({ d });
    setPlay((n) => n + 1);
    if (isPhotoDesign(d) && !photoSrc) setTimeout(() => document.getElementById("nb-photo")?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setErr("");
    try {
      const d = await shrinkPhoto(f);
      setPhotoY(30);
      setPhotoSrc(d);
      sent.current = null;
      try {
        localStorage.setItem(PHOTO_KEY, d);
      } catch {}
      setPlay((n) => n + 1);
    } catch {
      setErr("写真を読みこめませんでした。べつの写真でお試しください。");
    }
  };
  const needPhoto = design.photo && !photo;
  const shareTextOf = (u: string) => `${c.t ? `${c.t}へ\n` : ""}あけましておめでとうございます。\n${c.f ? `${c.f}より、` : ""}動く年賀状をお送りします。ひらいてみてください。\n${u}`;
  const ready = () => {
    if (needPhoto) {
      setErr("写真を選んでください(写真のデザインです)。");
      document.getElementById("nb-photo")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    if (!c.f.trim()) {
      setErr("「あなたのお名前」を書いてください(年賀状のいちばん下に入ります)。");
      document.getElementById("nb-f")?.focus();
      return false;
    }
    return true;
  };
  /** 送るリンクを作る(写真のデザインは、写真を預けてから) */
  const makeUrl = async (): Promise<string | null> => {
    if (!design.photo) return `${BASE_URL}#${encodeCard(c)}`;
    if (sent.current?.data !== photo) {
      setBusy("写真を送っています…");
      try {
        sent.current = { data: photo, id: await uploadPhoto(photo) };
      } catch {
        setBusy("");
        return null;
      } finally {
        setBusy("");
      }
    }
    return `${BASE_URL}#${encodeCard({ ...c, p: sent.current!.id })}`;
  };
  const photoFallback = async () => {
    setPngNote("いま 写真つきの「動く年賀状」のリンクを作れませんでした。かわりに、写真入りの はがきの画像で送れます。");
    await save();
  };
  // 送るボタン → まず見本を出す(名前・写真が足りないときは、見本の前に そこへ案内する)
  const openMihon = (m: SendMode) => {
    if (!ready()) return;
    bgmStop();
    setErr("");
    setSentOk(false);
    setMihon(m);
  };
  const closeMihon = () => {
    bgmStop();
    setErr("");
    setMihon(null);
  };
  const sendLine = async () => {
    if (!ready()) return;
    const u = await makeUrl();
    if (!u) return (setMihon(null), photoFallback());
    bgmStop();
    setSentOk(true);
    window.location.assign(`https://line.me/R/share?text=${encodeURIComponent(shareTextOf(u))}`);
  };
  const shareOther = async () => {
    if (!ready()) return;
    const u = await makeUrl();
    if (!u) return (setMihon(null), photoFallback());
    bgmStop();
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: "年賀状", text: shareTextOf("").trim(), url: u });
        setSentOk(true);
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(shareTextOf(u));
      setCopied(true);
      setSentOk(true);
      setErr("");
    } catch {
      setErr("コピーできませんでした。「LINE で送る」をお使いください。");
    }
  };
  const save = async () => {
    if (!svg.current) return;
    if (needPhoto) {
      ready();
      return;
    }
    setBusy("画像をつくっています…");
    try {
      setPng(await toPng(await makePng(svg.current, c, design.photo ? photo : undefined)));
    } catch {
      setErr("画像を作れませんでした。もう一度お試しください。");
    }
    setBusy("");
  };
  const curGroup = MESSAGE_GROUPS[group] ?? MESSAGE_GROUPS[0];
  // 送る相手のグループを選ぶと、そのグループの最初のひとことと、合うあいさつに そろえる(すぐ作れるように)
  const pickGroup = (i: number) => {
    setGroup(i);
    const g = MESSAGE_GROUPS[i];
    if (!g) return;
    const greet = g.g.find((x) => design.greets.includes(x));
    setFree(false);
    set({ m: g.list.includes(c.m) ? c.m : g.list[0], ...(greet ? { g: greet } : {}) });
  };
  const omakase = () => {
    const list = curGroup.list.filter((m) => m !== c.m);
    setFree(false);
    set({ m: list[Math.floor(Math.random() * list.length)] ?? curGroup.list[0] });
  };
  const now = useBgmNow();
  useEffect(() => () => bgmStop(), []);
  // 曲を選ぶと そのまま試しに流れる。同じ曲をもう一度押すと止まる
  const pickBgm = (n: number) => {
    set({ b: n });
    if (!n || now === n) bgmStop();
    else bgmPlay(n, false);
  };

  return (
    <main className="min-h-[100svh] bg-[#f6efe4] text-[#2a1f1c]">
      <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
        <header className="text-center">
          <Link href="/flower-letter" className="text-[11px] tracking-[0.3em] text-[#b0894a]">
            FLOWER LETTER ・ 2027
          </Link>
          <h1 className="mt-2 text-[28px] font-bold leading-tight text-[#7a1f33] sm:text-4xl" style={{ fontFamily: FONTS.min }}>
            <span className="inline-block">花がひらく、</span>
            <span className="inline-block">動く年賀状</span>
          </h1>
          <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[#5a4a44]">
            ひつじ年の年賀状を、20のデザインから この場で つくれます。
            <br />
            写真も入れられて、LINE で送れて、はがきの画像にもなります。無料です。
          </p>
        </header>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] md:items-start">
          {/* できあがり(動く) */}
          <section className="min-w-0 md:sticky md:top-4">
            <Tilt3D className="mx-auto w-full max-w-[340px] md:max-w-[420px]">
              <CardArt key={`${play}-${c.d}`} card={c} fonts={FONTS} id={`m${id}`} svgRef={svg} photo={design.photo ? photo || undefined : undefined} className="block h-auto w-full" />
            </Tilt3D>
            {luck && (
              <p key={luck.k} className="nb-luck mx-auto mt-3 w-fit rounded-full bg-[#c8283f] px-5 py-2 text-center text-[15px] font-bold text-white shadow-md">
                🎍 {luck.t}!「{design.name}」
              </p>
            )}
            <div className="mt-3 text-center">
              <button type="button" onClick={() => setPlay((n) => n + 1)} className="rounded-full px-4 py-2 text-[13px] text-[#7a1f33] ring-1 ring-[#7a1f33]/30">
                ▶ 咲くところを もう一度
              </button>
            </div>
          </section>

          {/* 選ぶ・書く */}
          <section className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
            <DesignPicker cur={c.d} card={c} photo={photo} onPick={pickDesign} onLuck={(t) => setLuck({ t, k: Date.now() })} />
            <p className="-mt-4 text-[12px] text-[#8a7a70]">{design.note}</p>

            {design.photo && (
              <div id="nb-photo" className="rounded-2xl bg-white p-4 ring-1 ring-[#e0d2c4]">
                <h2 className="text-[15px] font-bold text-[#7a1f33]">📷 写真</h2>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => (onFile(e.target.files?.[0]), (e.target.value = ""))} />
                <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 w-full rounded-full bg-[#c8283f] px-5 py-3 text-[15px] font-bold text-white">
                  {photoSrc ? "写真を えらびなおす" : "写真を えらぶ"}
                </button>
                {photoSrc && tall && (
                  <label className="mt-3 block">
                    <span className="text-[13px] font-bold text-[#4a3832]">写真の上下の位置</span>
                    <input type="range" min={0} max={100} value={photoY} onChange={(e) => setPhotoY(Number(e.target.value))} className="mt-1 w-full accent-[#c8283f]" />
                    <span className="flex justify-between text-[11px] text-[#9a8a80]">
                      <span>上のほう</span>
                      <span>下のほう</span>
                    </span>
                  </label>
                )}
                <p className="mt-2 text-[12px] leading-relaxed text-[#8a7a70]">
                  横長の写真がきれいに入ります。送るときに、写真は 受け取った人が見られるように60日だけ預かり、そのあと自動で消えます。
                </p>
              </div>
            )}

            <div>
              <h2 className="text-[15px] font-bold text-[#7a1f33]">② あいさつ</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {design.greets.map((g) => (
                  <button key={g} type="button" onClick={() => set({ g })} className={chip(c.g === g)}>
                    {GREETS[g].label}
                    <span className={`ml-1.5 text-[11px] font-normal ${c.g === g ? "text-white/85" : "text-[#9a8a80]"}`}>{GREETS[g].note}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-[15px] font-bold text-[#7a1f33]">③ ひとこと</h2>
              <p className="mt-1 text-[12px] text-[#8a7a70]">送る相手を えらぶと、合うひとこと・あいさつに かわります。</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {MESSAGE_GROUPS.map((g, i) => (
                  <button key={g.name} type="button" onClick={() => pickGroup(i)} className={`rounded-full px-3 py-1.5 text-[13px] ring-1 ${group === i ? "bg-[#7a1f33] font-bold text-white ring-[#7a1f33]" : "bg-white text-[#5a4a44] ring-[#d8c8b8]"}`}>
                    {g.name}
                  </button>
                ))}
              </div>
              <div className="mt-2 grid gap-2">
                {curGroup.list.map((m) => (
                  <button key={m} type="button" onClick={() => (setFree(false), set({ m }))} className={`rounded-xl px-3 py-2.5 text-left text-[14px] leading-relaxed ring-1 ${!free && c.m === m ? "bg-[#fbe9ec] font-bold text-[#7a1f33] ring-[#c8283f]" : "bg-white text-[#4a3832] ring-[#e0d2c4]"}`}>
                    {m}
                  </button>
                ))}
                <button type="button" onClick={omakase} className="rounded-xl bg-[#fff7e6] px-3 py-2.5 text-left text-[14px] font-bold text-[#8a5a14] ring-1 ring-[#e9c46a]">
                  🎲 おまかせで えらぶ
                </button>
                <button type="button" onClick={() => setFree(true)} className={`rounded-xl px-3 py-2.5 text-left text-[14px] ring-1 ${free ? "bg-[#fbe9ec] font-bold text-[#7a1f33] ring-[#c8283f]" : "bg-white text-[#4a3832] ring-[#e0d2c4]"}`}>
                  ✎ 自分で書く
                </button>
                {free && (
                  <label className="block">
                    <textarea value={c.m} onChange={(e) => set({ m: e.target.value })} rows={3} maxLength={MAX_M} placeholder="例)昨年は大変お世話になりました。" className={inputCls} />
                    <span className="mt-1 block text-right text-[11px] text-[#9a8a80]">
                      {Array.from(c.m).length}/{MAX_M}字 ・「去年」は「昨年」がおすすめです
                    </span>
                  </label>
                )}
              </div>
            </div>

            <div id="nb-bgm">
              <h2 className="text-[15px] font-bold text-[#7a1f33]">④ お正月の音楽</h2>
              <p className="mt-1 text-[12px] text-[#8a7a70]">受け取った人が「ひらく」を押すと流れます。押すと試しに聞けます(もう一度押すと止まります)。歌のない曲です。</p>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {BGMS.map((m) => {
                  const on = c.b === m.n;
                  const playing = now === m.n;
                  return (
                    <button key={m.n} type="button" onClick={() => pickBgm(m.n)} aria-pressed={on} className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left ring-1 ${on ? "bg-[#fbe9ec] ring-[#c8283f]" : "bg-white ring-[#e0d2c4]"}`}>
                      <span aria-hidden className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] ${playing ? "bg-[#c8283f] text-white" : "bg-[#f3e6d6] text-[#7a1f33]"}`}>
                        {playing ? "❚❚" : "▶"}
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-[14px] ${on ? "font-bold text-[#7a1f33]" : "text-[#4a3832]"}`}>{m.name}</span>
                        <span className="block text-[11px] leading-snug text-[#9a8a80]">{m.note}</span>
                      </span>
                    </button>
                  );
                })}
                <button type="button" onClick={() => pickBgm(0)} aria-pressed={!c.b} className={`rounded-xl px-3 py-2.5 text-left text-[14px] ring-1 ${!c.b ? "bg-[#fbe9ec] font-bold text-[#7a1f33] ring-[#c8283f]" : "bg-white text-[#4a3832] ring-[#e0d2c4]"}`}>
                  🔇 音楽なし
                </button>
              </div>
            </div>

            <div className="grid gap-3">
              <h2 className="text-[15px] font-bold text-[#7a1f33]">⑤ お名前</h2>
              <label className="block">
                <span className="text-[13px] font-bold text-[#4a3832]">あなたのお名前</span>
                <input id="nb-f" value={c.f} onChange={(e) => set({ f: e.target.value })} maxLength={MAX_F} placeholder="例)中村 花子 ・ 田中家一同" className={`${inputCls} mt-1`} />
              </label>
              <label className="block">
                <span className="text-[13px] font-bold text-[#4a3832]">
                  送る相手 <span className="font-normal text-[#9a8a80]">(なくても大丈夫・1人ずつ変えて送れます)</span>
                </span>
                <input value={c.t} onChange={(e) => set({ t: e.target.value })} maxLength={MAX_T} placeholder="例)山田さま ・ ゆきちゃん" className={`${inputCls} mt-1`} />
              </label>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(200,40,63,0.18)]">
              {err && <p className="mb-3 rounded-xl bg-[#fbe6ea] px-3 py-2 text-center text-[13px] font-bold text-[#a3243a]">{err}</p>}
              <button type="button" onClick={() => openMihon("line")} disabled={!!busy} className="w-full rounded-full bg-[#06c755] px-6 py-4 text-lg font-bold text-white shadow-md disabled:opacity-60">
                {busy || "LINE で送る"}
              </button>
              <p className="mt-1.5 text-center text-[12px] text-[#8a7a70]">押すと、送る前に 見本が出ます</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => (setPngNote(""), save())} disabled={!!busy} className="rounded-full px-3 py-3 text-[14px] font-bold text-[#7a1f33] ring-1 ring-[#c8283f]/50">
                  はがきの画像にする
                </button>
                <button type="button" onClick={() => openMihon("other")} disabled={!!busy} className="rounded-full px-3 py-3 text-[14px] text-[#5a4a44] ring-1 ring-[#c8b8a8]">
                  {copied ? "✓ コピーしました" : "ほかの方法で送る"}
                </button>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-[#8a7a70]">
                送った相手がリンクをひらくと、花が咲いて ひつじが出てくる年賀状が見られます。「はがきの画像にする」は、画像のまま LINE で送ったり、印刷したりできます。書いた言葉はリンクの中にだけ入り、どこにも保存されません。
              </p>
            </div>

            <p className="text-center text-[13px] leading-relaxed text-[#5a4a44]">
              本物のお花が咲く 動くお手紙は、
              <br />
              <Link href="/hana" className="font-bold text-[#c8283f] underline underline-offset-4">
                フラワーレター
              </Link>
              でも つくれます(無料)。
            </p>
          </section>
        </div>
      </div>
      {mihon && (
        <MihonSheet
          card={c}
          photo={design.photo ? photo : undefined}
          mode={mihon}
          text={shareTextOf(`${BASE_URL}#…`)}
          busy={busy}
          err={err}
          done={sentOk}
          onSend={mihon === "line" ? sendLine : shareOther}
          onClose={closeMihon}
        />
      )}
      {png && <SaveSheet png={png} note={pngNote} onClose={() => (setPng(null), setPngNote(""))} />}
    </main>
  );
}

export default function Nenga() {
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
  return (
    <>
      <style>{NB_CSS + TILT_CSS}</style>
      {!checked ? <main className="min-h-[100svh] bg-[#f6efe4]" /> : card ? <Receive card={card} /> : <Maker />}
    </>
  );
}
