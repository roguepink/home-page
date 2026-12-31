"use client";
// 2026-12-31 ノブさん:「今日の夜10時からオープンで。今夜 始めます、みたいな形で。文章はちゃんと考えて、ちょっとかっこいい形で。一番上に」
//   → 居酒屋ノブの はじめての開店のお知らせ。絵は 本物のお店の中(3D)を写したもの。見えたときに1回だけ、明かりがつき のれんがゆれる。
// 同じ日の夜 ノブさん:「一番上のカードを、今回プレオープンします、の形で かっこよく作り込んで。ちょっとだけ 3D を取り入れて。今日の10時からプレオープンします、の文言も かっこよく」
//   → 言葉を「プレオープン」に。のれんの奥に 立体の赤ちょうちん(izakaya/chochin3d.ts・外の部品なし)を下げた。
//     見えたときに くるっと回って明かりがつき、おもての「ノブ」を向いて止まる。さわると もう一度回る。止まったら何も計算しない。
//   時刻は src/lib/izakaya-konya.ts。開店前 → 営業中 → 夜11時すぎ で言葉が変わり、0時に自分で消える。見本は ?toki=2026-12-31T22:10:00
import { useEffect, useRef, useState, type ReactNode } from "react";
import { fude, maru } from "@/lib/fonts";
import { tokiNow, useAida } from "@/lib/toki";
import { KONYA } from "@/lib/izakaya-konya";
import type { Chochin } from "@/components/izakaya/chochin3d";
import "./konya.css";

const NOREN = ["居", "酒", "屋", "ノ", "ブ"];
const STEPS = ["ボタンを押す", "呼び名を書く", "席に座る"];
// 「、」「。」は 幅を数えずに ぶら下げる(題字が まんなかに見えるように)
const Ten = ({ c }: { c: string }) => <span className="inline-block w-0 overflow-visible">{c}</span>;
const Ku = ({ children }: { children: ReactNode }) => <span className="inline-block">{children}</span>;

function nokori(ms: number) {
  const m = Math.ceil(ms / 60000);
  const h = Math.floor(m / 60);
  return h ? `${h}時間${m % 60 ? `${m % 60}分` : ""}` : `${m}分`;
}

export default function KonyaIzakayaCard() {
  const over = useAida(KONYA.END, Infinity);
  const doors = useAida(KONYA.DOORS, KONYA.END);
  const open = useAida(KONYA.OPEN, KONYA.CLOSE);
  const ato = useAida(KONYA.CLOSE, KONYA.END);
  const stage = useRef<HTMLDivElement>(null);
  const [akari, setAkari] = useState(""); // "" = はじめから明るい / kn-machi = 明かりを待つ / kn-tsuku = ついた
  const [now, setNow] = useState<number | null>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const cho = useRef<Chochin | null>(null);
  const [cho3d, setCho3d] = useState(false); // 立体のちょうちんが使える

  useEffect(() => {
    const t0 = window.setTimeout(() => setNow(tokiNow()), 0);
    const t = window.setInterval(() => setNow(tokiNow()), 15000);
    return () => {
      window.clearTimeout(t0);
      window.clearInterval(t);
    };
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hajime = true;
    const io = new IntersectionObserver(
      (es) => {
        if (es[es.length - 1].intersectionRatio >= 0.45) {
          io.disconnect();
          setAkari("kn-tsuku");
        } else if (hajime) setAkari("kn-machi");
        hajime = false;
      },
      { threshold: [0, 0.45] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 立体のちょうちん(使えない端末では 何も出さない)
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    let dead = false;
    import("@/components/izakaya/chochin3d").then(
      (m) => {
        if (dead) return;
        const s = m.makeChochin(c, fude.style.fontFamily);
        if (!s) return;
        cho.current = s;
        setCho3d(true);
      },
      () => {},
    );
    return () => {
      dead = true;
      cho.current?.dispose();
      cho.current = null;
    };
  }, [over]);
  useEffect(() => {
    const s = cho.current;
    if (!s || !cho3d) return;
    if (akari === "kn-tsuku") s.play(true);
    else if (akari === "kn-machi") s.dark();
    else s.still();
  }, [akari, cho3d]);

  if (over) return null;
  const nokoriMs = now === null ? 0 : Date.parse(KONYA.OPEN) - now;

  return (
    <section id="konya" className="mx-auto max-w-xl px-5 pt-14 sm:px-6 sm:pt-20">
      <article className={`kn-card relative rounded-[28px] p-[3px] ${akari}`}>
        <div className="rounded-[25px] bg-[#140b12] text-[#fff4e0]">
          <div className={`${maru.className} flex items-center justify-between gap-2 px-5 py-4 text-[clamp(11px,3.2vw,14px)] font-bold sm:px-7`}>
            <span className="whitespace-nowrap rounded-full bg-[#c8261c] px-3 py-1 text-white">{open ? "ただいま プレオープン中" : "今夜 プレオープン"}</span>
            <span className="whitespace-nowrap text-[#ffcf8a]">12月31日 大みそか</span>
          </div>

          <div ref={stage} className="kn-stage relative">
            <div className="absolute inset-0 overflow-hidden bg-[linear-gradient(180deg,#1c0d08,#2b140b_16%,#140b12_40%)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/izakaya/konya.webp" width={1080} height={1400} alt="居酒屋ノブの店内。赤いちょうちんの下、空いているカウンターの向こうで 大将ノブが待っている" className="absolute left-0 top-[14%] block h-full w-full object-cover" />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#140b12] via-[#140b12]/80 to-transparent" />
              <span aria-hidden className="kn-yami absolute inset-0" />
            </div>
            {/* のれん(竹ざおは カードの外まで出る) */}
            <span aria-hidden className="kn-sao absolute -left-3 -right-3 top-0 z-10 block h-[10px] rounded-full" />
            {/* 立体の赤ちょうちん(のれんの奥に下がる。カードの右に少し はみ出す) */}
            <span aria-hidden className={`kn-hikari absolute left-[55%] top-[8%] block h-[54%] w-[48%] ${cho3d ? "" : "hidden"}`} />
            <canvas ref={cv} aria-hidden onClick={() => cho.current?.play(false)} className={`absolute left-[55%] top-0 block h-[60%] w-[48%] ${cho3d ? "" : "invisible"}`} />
            <div aria-hidden className="kn-noren absolute inset-x-[4%] top-[8px] flex h-[17%] gap-[3px]">
              {NOREN.map((c, i) => (
                <span key={c} style={{ "--i": i } as React.CSSProperties} className={`${fude.className} kn-nuno kn-ji flex flex-1 items-center justify-center rounded-b-[5px] text-[clamp(34px,11vw,60px)] leading-none`}>
                  {c}
                </span>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 px-3 text-center">
              <h2 className={`${fude.className} kn-kin leading-[1.14]`}>
                {ato ? (
                  <>
                    <span className="block whitespace-nowrap text-[clamp(31px,9.6vw,56px)]">今夜の営業は<Ten c="、" /></span>
                    <span className="block whitespace-nowrap text-[clamp(31px,9.6vw,56px)]">夜11時まで<Ten c="。" /></span>
                  </>
                ) : open ? (
                  <>
                    <span className="block whitespace-nowrap text-[clamp(31px,9.6vw,56px)]">のれん<Ten c="、" /></span>
                    <span className="block whitespace-nowrap text-[clamp(42px,13.4vw,80px)]">出ています<Ten c="。" /></span>
                  </>
                ) : (
                  <>
                    <span className={`${maru.className} kn-pre mb-[0.9em] block whitespace-nowrap text-[clamp(11px,3.3vw,15px)] font-bold`}>PRE OPEN</span>
                    <span className="block whitespace-nowrap text-[clamp(46px,16vw,96px)]">今夜10時<Ten c="、" /></span>
                    <span className="block whitespace-nowrap text-[clamp(36px,12.4vw,76px)]">プレオープン<Ten c="。" /></span>
                  </>
                )}
              </h2>
            </div>
          </div>

          <div className={`${maru.className} px-5 pb-9 pt-6 text-center font-bold sm:px-10 sm:pb-11`}>
            <p className="text-[clamp(14px,4.5vw,20px)] leading-[2]">
              <Ku>スマホの中に、</Ku>
              <Ku>小さな居酒屋をつくりました。</Ku>
              <br />
              <Ku>カウンターは7席。</Ku>
              <Ku>大将ノブが、中で待っています。</Ku>
            </p>
            <p className="mt-4 text-[clamp(15px,4.2vw,18px)] leading-[2] text-[#ffdcae]">
              <Ku>正式な開店の前に、</Ku>
              <br />
              <Ku>今夜は ひと足早く、</Ku>
              <Ku>のれんを出します。</Ku>
              <br />
              <Ku>今年のこと、来年のこと、</Ku>
              <Ku>なんでもない話。</Ku>
              <br />
              <Ku>年越しの前に、</Ku>
              <Ku>一杯 やっていきませんか。</Ku>
            </p>

            {!doors && nokoriMs > 0 && (
              <p className="mt-6 text-[15px] text-[#ffcf8a]">
                開店まで あと <span className="text-[clamp(22px,6.4vw,30px)] text-white">{nokori(nokoriMs)}</span>
              </p>
            )}

            <a
              href={KONYA.URL}
              target="_blank"
              rel="noopener"
              className="mx-auto mt-6 flex min-h-[68px] w-full max-w-[400px] items-center justify-center rounded-full bg-[linear-gradient(180deg,#f0503a,#b81f16)] px-4 text-[clamp(18px,5.4vw,24px)] font-black text-white shadow-[0_0_0_3px_#ffcf7a,0_7px_0_3px_#6d120c,0_22px_40px_-12px_rgba(0,0,0,0.8)] transition-transform active:translate-y-1"
            >
              {ato ? "🏮 お店をのぞいてみる" : doors ? "🏮 のれんをくぐる" : "🏮 お店の前まで行く"}
            </a>
            <p className="mt-6 text-[14px] leading-[1.9] text-[#ffdcae]">
              {ato ? (
                <>
                  <Ku>営業がのびていたら、</Ku>
                  <Ku>まだ入れます。</Ku>
                </>
              ) : doors ? (
                <>
                  <Ku>満席のときは、</Ku>
                  <Ku>少し待って もう一度どうぞ。</Ku>
                </>
              ) : (
                <>
                  <Ku>夜9時50分から入れます。</Ku>
                  <Ku>アバターは、今から作れます。</Ku>
                </>
              )}
            </p>

            <ol className="mx-auto mt-6 grid max-w-[420px] grid-cols-3 gap-2">
              {STEPS.map((s, i) => (
                <li key={s} className="rounded-2xl bg-white/[0.07] px-1 py-3 text-[clamp(12px,3.5vw,15px)]">
                  <span className={`${fude.className} block text-[26px] leading-none text-[#ffcf7a]`}>{"一二三"[i]}</span>
                  <span className="mt-2 block whitespace-nowrap">{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[14px] leading-[1.9] text-[#ffcf8a]">
              <Ku>すべて無料</Ku> ・ <Ku>登録なし</Ku> ・ <Ku>ひとりでも、はじめてでも</Ku>
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}
