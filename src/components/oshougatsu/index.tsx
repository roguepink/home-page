"use client";
// お正月版の入口(2026-12-27 ノブさん)。期間(src/lib/toki.ts の SHOGATSU_START〜END)の間だけ、飾りを読みこんで出す。
//   1月1日0時に 自分で切りかわり、1月11日0時に 自分で いつもの版にもどる。手で切りかえる物は ない。
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { shogatsuNow, useShogatsu } from "@/lib/toki";

const L = {
  Moji: dynamic(() => import("./kazari").then((m) => m.Moji), { ssr: false }),
  Shimenawa: dynamic(() => import("./kazari").then((m) => m.Shimenawa), { ssr: false }),
  HeroKazari: dynamic(() => import("./kazari").then((m) => m.HeroKazari), { ssr: false }),
  Aisatsu: dynamic(() => import("./kazari").then((m) => m.Aisatsu), { ssr: false }),
  Waku: dynamic(() => import("./kazari").then((m) => m.WakuKazari), { ssr: false }),
  Kugiri: dynamic(() => import("./kazari").then((m) => m.Kugiri), { ssr: false }),
  UmeMark: dynamic(() => import("./kazari").then((m) => m.UmeMark), { ssr: false }),
  Ashimoto: dynamic(() => import("./kazari").then((m) => m.Ashimoto), { ssr: false }),
  Corner: dynamic(() => import("./kazari").then((m) => m.OnengaCorner), { ssr: false }),
  Goaisatsu: dynamic(() => import("./Goaisatsu"), { ssr: false }),
  Maku: dynamic(() => import("./kazari").then((m) => m.Maku), { ssr: false }),
};

/** layout に1つ。色の切りかえ・文字・0時の幕 */
export function ShogatsuMain({ futsuu }: { futsuu: string }) {
  const on = useShogatsu();
  const mae = useRef<boolean | null>(null);
  const [maku, setMaku] = useState(false);
  const end = useCallback(() => setMaku(false), []);
  useEffect(() => {
    // 開いた直後の一瞬は、組み立て済みの「いつもの版」として動く。そこで色をもどしたり 幕を出したりしない
    if (on !== shogatsuNow()) return;
    const r = document.documentElement, m = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    r.dataset.season = on ? "oshougatsu" : futsuu;
    if (m) m.content = on ? "#fbf5e8" : "#0d0f16";
    // ページを開いたまま 0時をまたいだ人だけ、幕を見せる
    const kawatta = mae.current === false && on;
    mae.current = on;
    if (!kawatta) return;
    const t = window.setTimeout(() => setMaku(true), 0);
    return () => window.clearTimeout(t);
  }, [on, futsuu]);
  return (
    <>
      {on && <L.Moji />}
      {maku && <L.Maku onEnd={end} />}
    </>
  );
}
export const SgShimenawa = () => (useShogatsu() ? <L.Shimenawa /> : null);
export const SgHero = ({ delay }: { delay: number }) => (useShogatsu() ? <L.HeroKazari delay={delay} /> : null);
export const SgAisatsu = ({ delay }: { delay: number }) => (useShogatsu() ? <L.Aisatsu delay={delay} /> : null);
export const SgUme = () => (useShogatsu() ? <L.UmeMark /> : null);
export const SgKugiri = ({ e }: { e: "ume" | "tsuru" | "hitsuji" | "hane" }) => (useShogatsu() ? <L.Kugiri e={e} /> : null);
export const SgCorner = () => (useShogatsu() ? <L.Corner /> : null);
/** キャラクターの ごあいさつ(1画面まるごと) */
export const SgGoaisatsu = () => (useShogatsu() ? <L.Goaisatsu /> : null);
export const SgAshimoto = () => (useShogatsu() ? <L.Ashimoto /> : null);

/** カードの着せかえ。mon = まわりの柄、kanji = 角の朱印。ふだんは ただの箱(見た目に何もしない) */
export function SgWaku({ mon, kanji, children }: { mon: "asanoha" | "seigaiha" | "ichimatsu" | "shippo" | "yagasuri" | "kikko"; kanji: string; children: ReactNode }) {
  const on = useShogatsu();
  return (
    <div className="sg-waku" data-mon={mon}>
      {on && <L.Waku kanji={kanji} />}
      <div className="sg-naka">{children}</div>
    </div>
  );
}
