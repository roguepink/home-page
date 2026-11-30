"use client";

// オブラ・エテルナの工事の時間(2026-11-30 ノブさん「工事の日数を今日から進める形で。できればリアルタイムの秒数まで測ってもらえれば楽しい」
//   「開始の時刻は今現在で大丈夫。その中途半端さがとてもいい。7時ちょうどとかにはしたくない」)
// 着工 = 2026-11-30 18:17:40(日本時間)。日数は 日本時間の日付で数えて、着工の日が 1日目。
// 秒まで動くのは ここだけ(ノブさんの頼み)。開くまでは「—」。

import { useEffect, useState } from "react";

export const OBRA_START = Date.parse("2026-11-30T18:17:40+09:00");
const START_DAY_UTC = Date.UTC(2026, 10, 30); // 着工の日(日本時間の日付)

function dayOf(now: number) {
  const jst = new Date(now + 9 * 60 * 60 * 1000);
  const today = Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate());
  return Math.max(1, Math.floor((today - START_DAY_UTC) / 86400000) + 1);
}

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** 「1日目」 */
export function ObraDay() {
  const now = useNow();
  return <>{now === null ? "—" : `${dayOf(now)}日目`}</>;
}

/** 「着工から 0日 0時間 03分 21秒」(秒ごとに進む) */
export function ObraElapsed({ numFont, color, unitColor }: { numFont: string; color: string; unitColor: string }) {
  const now = useNow();
  const s = now === null ? null : Math.max(0, Math.floor((now - OBRA_START) / 1000));
  const parts =
    s === null
      ? null
      : [
          { n: String(Math.floor(s / 86400)), u: "日" },
          { n: String(Math.floor((s % 86400) / 3600)), u: "時間" },
          { n: String(Math.floor((s % 3600) / 60)).padStart(2, "0"), u: "分" },
          { n: String(s % 60).padStart(2, "0"), u: "秒" },
        ];
  return (
    <span aria-label={parts ? `着工から ${parts.map((p) => p.n + p.u).join(" ")}` : "着工からの時間"}>
      {parts
        ? parts.map((p) => (
            <span key={p.u} className="inline-block whitespace-nowrap" style={{ marginRight: "0.35em" }}>
              <span style={{ fontFamily: numFont, color, fontVariantNumeric: "tabular-nums" }}>{p.n}</span>
              <span style={{ color: unitColor, fontSize: "0.62em", marginLeft: "0.12em" }}>{p.u}</span>
            </span>
          ))
        : "—"}
    </span>
  );
}
