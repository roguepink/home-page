"use client";
// 2026-12-27 ノブさん「年賀状を簡単に出せる仕組み。フラワーレターならではの花を咲かせる・羊年・ちゃちゃっと作れる」
// /nenga … 作る画面(デザイン → あいさつ → ひとこと → 名前 → LINE で送る / はがきの画像で保存)
// /nenga#<中身> … 受け取った人の画面(「ひらく」を押すと、花が咲いて ひつじが出て、あいさつが書かれる)
//
// 中身(あいさつ・ひとこと・名前)は リンクの # のうしろにだけ入れる。# のうしろは どこのサーバーにも送られないので、
// こちらにも 記録が残らない(ノブさんが受け取りの作業をしなくてよい)。
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Yuji_Syuku, Shippori_Mincho, Zen_Maru_Gothic, Great_Vibes } from "next/font/google";
import { CardArt, DESIGNS, GREETS, MESSAGES, NB_CSS, layoutTexts, W, H, type Card, type DesignId, type Fonts, type GreetId } from "./designs";

const brush = Yuji_Syuku({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const min = Shippori_Mincho({ weight: ["500", "600", "800"], subsets: ["latin"], display: "swap", preload: false });
const maru = Zen_Maru_Gothic({ weight: ["500", "700"], subsets: ["latin"], display: "swap", preload: false });
const script = Great_Vibes({ weight: "400", subsets: ["latin"], display: "swap", preload: false });
const FONTS: Fonts = { brush: brush.style.fontFamily, min: min.style.fontFamily, maru: maru.style.fontFamily, script: script.style.fontFamily };

const SAVE_KEY = "nenga-2027-v1";
const MAX_M = 60;
const MAX_F = 16;
const MAX_T = 14;
const BASE_URL = "https://www.roguepink.com/nenga";
const FIRST: Card = { d: "ume", g: "kinga", m: MESSAGES[0], f: "", t: "" };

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
  const g: GreetId = greets.includes(o?.g as GreetId) ? (o!.g as GreetId) : greets[0];
  return { d, g, m: clip(o?.m, MAX_M), f: clip(o?.f, MAX_F), t: clip(o?.t, MAX_T) };
}
export function encodeCard(c: Card) {
  return "c1." + toB64Url(JSON.stringify({ d: c.d, g: c.g, m: c.m, f: c.f, t: c.t }));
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
async function makePng(svg: SVGSVGElement, card: Card): Promise<string> {
  const k = PX_W / W;
  // 絵: 文字をのぞいて、動きのない形のまま画像にする(CSS を持たないので、咲き終わった見た目になる)
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.querySelector("[data-texts]")?.remove();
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
  return cv.toDataURL("image/png");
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

function SaveSheet({ url, onClose }: { url: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-4 text-center" onClick={(e) => e.stopPropagation()}>
        <p className="text-[15px] font-bold text-[#7a1f33]">はがきの大きさの画像ができました</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="年賀状の画像" className="mx-auto mt-3 max-h-[58vh] w-auto rounded-md shadow" />
        <p className="mt-3 text-[13px] leading-relaxed text-[#5a4a44]">
          画像を<b>長押し</b>して「写真に保存」できます。
          <br />
          そのまま印刷すれば、はがき(100×148mm)にぴったりです。
        </p>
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
function Receive({ card }: { card: Card }) {
  const [open, setOpen] = useState(false);
  const [play, setPlay] = useState(0);
  const [png, setPng] = useState("");
  const [busy, setBusy] = useState(false);
  const svg = useRef<SVGSVGElement | null>(null);
  const id = useId().replace(/:/g, "");
  const dark = card.d === "tsubaki";
  const save = async () => {
    if (!svg.current) return;
    setBusy(true);
    try {
      setPng(await makePng(svg.current, card));
    } catch {
      setPng("");
    }
    setBusy(false);
  };
  return (
    <main className={`min-h-[100svh] ${dark ? "bg-[#0c1631]" : card.d === "hanawa" ? "bg-[#fdeef3]" : "bg-[#f3e9d8]"} px-4 py-6`}>
      {!open ? (
        <div className="mx-auto flex min-h-[85svh] max-w-md flex-col items-center justify-center text-center">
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
          <button type="button" onClick={() => setOpen(true)} className="mt-8 rounded-full bg-[#c8283f] px-12 py-4 text-lg font-bold text-white shadow-lg ring-2 ring-[#f1d38a]">
            ひらく
          </button>
        </div>
      ) : (
        <div className="mx-auto max-w-md">
          <div className="overflow-hidden rounded-lg shadow-2xl">
            <CardArt key={play} card={card} fonts={FONTS} id={`r${id}`} svgRef={svg} className="block h-auto w-full" />
          </div>
          <div className="mt-5 grid gap-3 pb-6">
            <div className="flex justify-center gap-2">
              <button type="button" onClick={() => setPlay((n) => n + 1)} className={`rounded-full px-5 py-2.5 text-sm ring-1 ${dark ? "text-[#f1d38a] ring-[#f1d38a]/60" : "text-[#7a1f33] ring-[#7a1f33]/40"}`}>
                もう一度 見る
              </button>
              <button type="button" onClick={save} disabled={busy} className={`rounded-full px-5 py-2.5 text-sm ring-1 ${dark ? "text-[#f1d38a] ring-[#f1d38a]/60" : "text-[#7a1f33] ring-[#7a1f33]/40"}`}>
                {busy ? "つくっています…" : "画像で保存"}
              </button>
            </div>
            <Link href="/nenga" className="mx-auto mt-2 rounded-full bg-[#c8283f] px-7 py-3.5 text-center font-bold text-white shadow-md">
              わたしも 動く年賀状をつくる(無料)
            </Link>
            <p className={`text-center text-xs ${dark ? "text-[#c9bfa8]" : "text-[#8a7a70]"}`}>フラワーレター 年賀状 / ROGUE PINK</p>
          </div>
        </div>
      )}
      {png && <SaveSheet url={png} onClose={() => setPng("")} />}
    </main>
  );
}

// ---------- 作る画面 ----------
const chip = (on: boolean) =>
  `rounded-full px-4 py-2 text-[14px] ring-1 transition ${on ? "bg-[#c8283f] font-bold text-white ring-[#c8283f]" : "bg-white text-[#4a3832] ring-[#c8b8a8]"}`;
const inputCls = "w-full rounded-xl border border-[#d8c8b8] bg-white px-3 py-3 text-[16px] text-[#2a1f1c] outline-none focus:border-[#c8283f]";

function Maker() {
  const [c, setC] = useState<Card>(FIRST);
  const [loaded, setLoaded] = useState(false);
  const [play, setPlay] = useState(0);
  const [free, setFree] = useState(false);
  const [png, setPng] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState("");
  const svg = useRef<SVGSVGElement | null>(null);
  const id = useId().replace(/:/g, "");

  // 名前・デザインなどは このスマホに覚えておく(送る相手の名前は毎回 空から)
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const o = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
        if (o) {
          const v = clean({ ...o, t: "" });
          setC(v);
          setFree(!MESSAGES.includes(v.m));
        }
      } catch {}
      setLoaded(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...c, t: "" }));
    } catch {}
  }, [c, loaded]);

  const set = (p: Partial<Card>) => {
    setErr("");
    setCopied(false);
    setC((o) => clean({ ...o, ...p }));
  };
  const pickDesign = (d: DesignId) => {
    set({ d });
    setPlay((n) => n + 1);
  };
  const url = useMemo(() => `${BASE_URL}#${encodeCard(c)}`, [c]);
  const shareText = `${c.t ? `${c.t}へ\n` : ""}あけましておめでとうございます。\n${c.f ? `${c.f}より、` : ""}動く年賀状をお送りします。ひらいてみてください。\n${url}`;
  const ready = () => {
    if (!c.f.trim()) {
      setErr("「あなたのお名前」を書いてください(年賀状のいちばん下に入ります)。");
      document.getElementById("nb-f")?.focus();
      return false;
    }
    return true;
  };
  const sendLine = () => {
    if (!ready()) return;
    window.location.assign(`https://line.me/R/share?text=${encodeURIComponent(shareText)}`);
  };
  const shareOther = async () => {
    if (!ready()) return;
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ title: "年賀状", text: shareText.replace(url, "").trim(), url });
        return;
      } catch {
        return;
      }
    }
    copy();
  };
  const copy = async () => {
    if (!ready()) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
    } catch {
      setErr("コピーできませんでした。下の「LINE で送る」をお使いください。");
    }
  };
  const save = async () => {
    if (!svg.current) return;
    setBusy(true);
    try {
      setPng(await makePng(svg.current, c));
    } catch {
      setErr("画像を作れませんでした。もう一度お試しください。");
    }
    setBusy(false);
  };
  const design = DESIGNS.find((x) => x.id === c.d)!;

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
            ひつじ年の年賀状を、この場で つくれます。
            <br />
            LINE で送れて、はがきの画像にもなります。無料です。
          </p>
        </header>

        <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] md:items-start">
          {/* できあがり(動く) */}
          <section className="md:sticky md:top-4">
            <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-lg shadow-xl md:max-w-[420px]">
              <CardArt key={`${play}-${c.d}`} card={c} fonts={FONTS} id={`m${id}`} svgRef={svg} className="block h-auto w-full" />
            </div>
            <div className="mt-3 text-center">
              <button type="button" onClick={() => setPlay((n) => n + 1)} className="rounded-full px-4 py-2 text-[13px] text-[#7a1f33] ring-1 ring-[#7a1f33]/30">
                ▶ 咲くところを もう一度
              </button>
            </div>
          </section>

          {/* 選ぶ・書く */}
          <section className="grid gap-6">
            <div>
              <h2 className="text-[15px] font-bold text-[#7a1f33]">① デザイン</h2>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {DESIGNS.map((d) => (
                  <button key={d.id} type="button" onClick={() => pickDesign(d.id)} className={`overflow-hidden rounded-xl bg-white text-left ring-2 ${c.d === d.id ? "ring-[#c8283f]" : "ring-transparent"}`}>
                    <CardArt card={{ ...c, d: d.id, g: d.greets[0], m: "", f: "", t: "" }} fonts={FONTS} id={`t${d.id}${id}`} still className="block h-auto w-full" />
                    <span className="block px-2 pb-2 pt-1.5 text-[12px] font-bold leading-snug text-[#4a3832]">{d.name}</span>
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[12px] text-[#8a7a70]">{design.note}</p>
            </div>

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
              <div className="mt-2 grid gap-2">
                {MESSAGES.map((m) => (
                  <button key={m} type="button" onClick={() => (setFree(false), set({ m }))} className={`rounded-xl px-3 py-2.5 text-left text-[14px] leading-relaxed ring-1 ${!free && c.m === m ? "bg-[#fbe9ec] font-bold text-[#7a1f33] ring-[#c8283f]" : "bg-white text-[#4a3832] ring-[#e0d2c4]"}`}>
                    {m}
                  </button>
                ))}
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

            <div className="grid gap-3">
              <h2 className="text-[15px] font-bold text-[#7a1f33]">④ お名前</h2>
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
              <button type="button" onClick={sendLine} className="w-full rounded-full bg-[#06c755] px-6 py-4 text-lg font-bold text-white shadow-md">
                LINE で送る
              </button>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={save} disabled={busy} className="rounded-full px-3 py-3 text-[14px] font-bold text-[#7a1f33] ring-1 ring-[#c8283f]/50">
                  {busy ? "つくっています…" : "はがきの画像で保存"}
                </button>
                <button type="button" onClick={shareOther} className="rounded-full px-3 py-3 text-[14px] text-[#5a4a44] ring-1 ring-[#c8b8a8]">
                  {copied ? "✓ コピーしました" : "ほかの方法で送る"}
                </button>
              </div>
              <p className="mt-3 text-[12px] leading-relaxed text-[#8a7a70]">
                送った相手がリンクをひらくと、花が咲いて ひつじが出てくる年賀状が見られます。書いた言葉はリンクの中にだけ入り、どこにも保存されません。
              </p>
            </div>

            <p className="text-center text-[13px] leading-relaxed text-[#5a4a44]">
              本物のお花が咲く、特別な動画の年賀状は
              <br />
              <Link href="/flower-letter#chumon" className="font-bold text-[#c8283f] underline underline-offset-4">
                フラワーレターで ご注文
              </Link>
              いただけます(無料)。
            </p>
          </section>
        </div>
      </div>
      {png && <SaveSheet url={png} onClose={() => setPng("")} />}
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
      <style>{NB_CSS}</style>
      {!checked ? <main className="min-h-[100svh] bg-[#f6efe4]" /> : card ? <Receive card={card} /> : <Maker />}
    </>
  );
}
