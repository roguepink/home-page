"use client";
// お正月版: マスコットの ごあいさつ(2026-12-27 ノブさん「キャラクターだけを すごく大きく出す場面を置いて、タップすると あけましておめでとうございます と話しだす」)
//   動画ではなく、立体(chara3d.js)を その場で動かす。声は 約0.2MB。押したときだけ鳴る。画面の外では 動かない
//   ★ 言葉は Claude が書いたもの。声は AI(Gemini 3.1 Flash TTS の Zephyr・ノブさんが候補19個から選んだ7番)。声を作り直したら KUCHI(口の動き・1秒30コマ)と JIMAKU の時刻も そろえる
import { useEffect, useRef, useState } from "react";
import { announcePlay, onOtherPlay, onStopAll } from "@/lib/mediaBus";
import { UmeEda } from "./e";
import { kamifubuki } from "./kazari";

const KOE = "/shogatsu/goaisatsu.m4a";
const NAGASA = 25.9;
const KUCHI = "887410356679963112787410000159987776446633799955863687655689996211000000002598545554247620122331146478862100000000000000000002688898765444433100000003675555576656655443431489756655556764444577557740011597776898432698543100000000001566689972003862256641289730000015787520279887766655664432499339985478469753467434899764200000000000000000000124420145434678996200000011000244333338964433200000000000012599730026644799401489831121366541266359977841289899983499995101221575457888532100000000000000001233344312457899975200001344446554346789851254256676511359867633987642126752000399742699875699875678842100000000000000000012431156434788864349889957974110001379965569953311377787467535676445643576679962110000000000000";
const JIMAKU: { t: number; e: number; s: string[] }[] = [
  { t: 2.4, e: 3.9, s: ["ローグピンク", "です。"] },
  { t: 3.9, e: 7.6, s: ["去年は、", "ゲームも、歌も、", "アニメも", "作りました。"] },
  { t: 7.6, e: 11.1, s: ["見に来てくれて、", "本当に、", "ありがとう", "ございました!"] },
  { t: 11.1, e: 13.0, s: ["今年は、", "ひつじ年!"] },
  { t: 13.0, e: 16.3, s: ["もっと", "わくわくすることを、", "どんどん作ります!"] },
  { t: 16.3, e: 20.4, s: ["これからも、", "いろいろなことに", "挑戦していきたいと", "思います。"] },
  { t: 20.4, e: 99, s: ["今年も、どうぞ、", "よろしく", "お願いします!"] },
];
// 声に合わせて ドンと出る 大きな字
const OOJI: { t: number; e: number; s: string[]; k?: string }[] = [
  { t: 0.0, e: 2.6, s: ["あけまして", "おめでとう", "ございます"] },
  { t: 11.9, e: 13.4, s: ["ひつじ年!"], k: "midori" },
  { t: 4.68, e: 5.42, s: ["ゲーム"], k: "ao" },
  { t: 5.46, e: 5.9, s: ["歌"], k: "midori" },
  { t: 5.92, e: 7.5, s: ["アニメ"] },
  { t: 9.2, e: 11.0, s: ["ありがとう"] },
  { t: 13.6, e: 16.1, s: ["わくわく!"], k: "ao" },
  { t: 18.2, e: 20.0, s: ["挑戦"] },
  { t: 21.46, e: 99, s: ["今年も", "よろしく!"] },
];
const ima = <T extends { t: number; e: number }>(L: T[], t: number) => L.findIndex((x) => t >= x.t && t < x.e);

export default function Goaisatsu() {
  const wakuRef = useRef<HTMLElement>(null), cvRef = useRef<HTMLCanvasElement>(null), koe = useRef<HTMLAudioElement>(null);
  const oseru = useRef<() => void>(() => {});
  const [hanashi, setHanashi] = useState(false); // 話している間
  const [sumi, setSumi] = useState(false); // 1回 聞いた
  const [ji, setJi] = useState(-1);
  const [oo, setOo] = useState(-1);
  const [hira, setHira] = useState(false); // 立体が出せない端末 → 絵

  useEffect(() => {
    const waku = wakuRef.current, a = koe.current;
    if (!waku || !a) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dead = false, raf = 0, mieru = false, last = 0, komado = 0;
    let mode: "mada" | "hairu" | "matsu" | "hanasu" = "mada", t = 0, t2 = 0; // t2 = 前の形から うつる時間
    let m: typeof import("./chara3d") | null = null, c: import("./chara3d").Chara | null = null, mae: import("./chara3d").Katachi | null = null, moto: import("./chara3d").Katachi | null = null;
    let sJi = -1, sOo = -1, don = false;

    const kawaru = (n: typeof mode, at = 0) => {
      moto = mae;
      t2 = 0;
      mode = n;
      t = at;
    };
    const oshimai = () => {
      a.pause();
      setHanashi(false);
      setJi((sJi = -1));
      setOo((sOo = -1));
      kawaru("matsu");
    };
    const frame = (now: number) => {
      raf = 0;
      if (dead || !mieru || document.hidden) {
        last = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
      const dt = Math.min(last ? (now - last) / 1000 : 0, 1 / 20);
      // 待っている間は 1秒30コマで じゅうぶん(電池のため)
      if (mode === "matsu" && t2 > 0.4 && last && now - last < 30) return;
      last = now;
      t += dt;
      t2 += dt;
      if (mode === "hanasu") {
        // 声の時刻に そろえる(少しずつ。大きくずれたら 合わせる)
        if (!a.paused && !a.ended && t >= 0) {
          const zure = a.currentTime - t;
          t = Math.abs(zure) > 0.15 ? a.currentTime : t + zure * 0.06;
        }
        const j = ima(JIMAKU, t), o = ima(OOJI, t);
        if (j !== sJi) setJi((sJi = j));
        if (o !== sOo) setOo((sOo = o));
        if (t > NAGASA) {
          setSumi(true);
          oshimai();
        }
      } else if (mode === "hairu") {
        if (!don && t > 1.2) {
          don = true;
          setOo((sOo = -1));
          waku.dataset.don = "1";
          kamifubuki();
        }
        if (m && t > m.HAIRU) kawaru("matsu");
      }
      if (!m || !c || c.lost()) return;
      const k = Math.floor(Math.max(0, t) * 30), oto = mode === "hanasu" && t >= 0 ? (Number(KUCHI[k] ?? 0) + Number(KUCHI[k + 1] ?? 0)) / 18 : 0;
      let p = mode === "hanasu" ? m.hanasu(t, oto) : mode === "hairu" ? m.hairu(t) : m.matsu(t);
      if (calm) p = { ...m.TATSU, kuchi: oto };
      else if (moto && t2 < 0.3) p = m.aida(moto, p, t2 / 0.3);
      mae = p;
      kaku(p);
    };
    const kaku = (p: import("./chara3d").Katachi) => {
      const cv = cvRef.current;
      if (!cv || !c) return;
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / Math.max(1, w * h)));
      c.size(w * d, h * d);
      // 画面の縦に入る長さ。細い画面では 横が切れないように 広くとる
      const H = Math.max(15.4, (8.2 * h) / w);
      c.draw(p, { h: H, y: H * 0.5 - H * 0.185, kado: Math.min(6.6, ((H * w) / h / 2) * 1.177 - 1.05) });
    };
    const ugoku = () => {
      if (!raf && mieru && mode !== "mada" && !dead) raf = requestAnimationFrame(frame);
    };
    const junbi = async () => {
      try {
        const x = await import("./chara3d");
        await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 500))]);
        if (dead || !cvRef.current) return;
        const s = x.createChara(cvRef.current, getComputedStyle(waku).fontFamily);
        if (!s) setHira(true);
        m = x;
        c = s;
      } catch {
        if (!dead) setHira(true);
      }
      if (dead) {
        c?.dispose();
        return;
      }
      if (mode === "mada" && komado) hajimeru();
    };
    const hajimeru = () => {
      if (mode !== "mada" || (!m && !dead)) return;
      if (calm || !c) {
        waku.dataset.don = "1";
        kawaru("matsu");
      } else kawaru("hairu");
      ugoku();
    };
    // 用意は 最初の画面の動きが終わってから(じゃまをして カクッとさせない)
    const machi = window.setInterval(() => {
      if (document.documentElement.dataset.intro || (!window.__rpHero && !mieru)) return;
      window.clearInterval(machi);
      void junbi();
    }, 300);
    const io = new IntersectionObserver(
      ([e]) => {
        mieru = e.isIntersecting;
        if (e.intersectionRatio > 0.45) {
          komado = 1;
          a.preload = "auto";
          hajimeru();
        }
        if (!mieru && mode === "hanasu") oshimai();
        ugoku();
      },
      { threshold: [0, 0.46] },
    );
    io.observe(waku);
    const vis = () => ugoku();
    document.addEventListener("visibilitychange", vis);
    const off1 = onOtherPlay("goaisatsu", () => mode === "hanasu" && oshimai()), off2 = onStopAll(() => mode === "hanasu" && oshimai());

    oseru.current = () => {
      if (mode === "hanasu") return oshimai();
      if (mode === "mada") {
        waku.dataset.don = "1";
      }
      announcePlay("goaisatsu");
      setHanashi(true);
      kawaru("hanasu", -0.28);
      // iPhone は 押した その場で 鳴らしはじめないと 音が出ない → 声の頭の 0.28秒は かまえの動きに あてる
      a.currentTime = 0;
      a.volume = 1;
      const go = a.play();
      go?.catch(() => {}); // 音が出せなくても、字と動きで あいさつする
      ugoku();
    };
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.clearInterval(machi);
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      off1();
      off2();
      a.pause();
      c?.dispose();
    };
  }, []);

  return (
    <section id="goaisatsu" ref={wakuRef} className="sg-goai sg-fude relative h-[calc(100svh-72px)] max-h-[1100px] min-h-[470px] overflow-hidden" aria-label="ローグピンクから 新年のごあいさつ">
      <div aria-hidden className="sg-byoubu absolute inset-x-0 top-0 bottom-[20%]" />
      <div aria-hidden>
        <UmeEda className="absolute -left-12 top-9 h-[74px] w-auto rotate-[14deg] md:-left-4 md:top-12 md:h-40" />
        <UmeEda className="absolute -right-12 top-9 h-[74px] w-auto rotate-[-14deg] -scale-x-100 md:-right-4 md:top-12 md:h-40" />
      </div>
      <div aria-hidden className="sg-mousen absolute inset-x-0 bottom-0 h-[20%]" />
      {hira ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/shogatsu/mascot.webp" alt="" width={466} height={600} className={`absolute bottom-[12%] left-1/2 h-[62%] w-auto -translate-x-1/2 ${hanashi ? "sg-hane" : ""}`} />
      ) : (
        <canvas ref={cvRef} aria-hidden className="absolute inset-0 h-full w-full" />
      )}

      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[max(34px,6%)] flex flex-col items-center md:right-auto md:left-[3%] md:top-[16%] md:w-[35%]">
        {!hanashi && (
          <p className="sg-goai-dai text-[min(12.4vw,5.6rem)] md:text-[min(6vw,6rem)]">{sumi ? "ありがとう!" : "ごあいさつ"}</p>
        )}
        {oo >= 0 && (
          <p key={oo} className="sg-ooji" data-iro={OOJI[oo].k} data-nagai={OOJI[oo].s.length > 2 ? "1" : undefined}>
            {OOJI[oo].s.map((s, i) => (
              <span key={s} className="block" style={{ animationDelay: `${i * (OOJI[oo].s.length > 2 ? 0.5 : 0.12)}s` }}>{s}</span>
            ))}
          </p>
        )}
      </div>

      <button type="button" onClick={() => oseru.current()} aria-label={hanashi ? "ごあいさつを止める" : "ごあいさつを聞く"} className="absolute inset-0 z-10 flex cursor-pointer flex-col items-center justify-end pb-[max(20px,3.2%)]">
        {!hanashi && (
          <span className="sg-osite">
            <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current" aria-hidden><path d="M8 5v14l11-7z" /></svg>
            {sumi ? "もう一度 きく" : "タップして きく"}
          </span>
        )}
      </button>
      {hanashi && (
        <p className="sg-jimaku pointer-events-none absolute inset-x-3 bottom-[max(18px,3%)] z-20 mx-auto max-w-2xl" aria-live="polite">
          {ji >= 0 ? JIMAKU[ji].s.map((s) => <span key={s} className="inline-block">{s}</span>) : <><span className="inline-block">あけまして、</span><span className="inline-block">おめでとうございます!</span></>}
        </p>
      )}
      <audio ref={koe} src={KOE} preload="none" />
    </section>
  );
}

declare global {
  interface Window {
    /** 最初の画面の動きが 終わったしるし(HeroIntro が立てる) */
    __rpHero?: boolean;
  }
}
