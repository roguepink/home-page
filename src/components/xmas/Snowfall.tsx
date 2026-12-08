import type { CSSProperties } from "react";

// ページ全体に、しずかに降る雪(クリスマス版のトップだけ)。
// 場所・大きさ・速さは決め打ち(毎回同じ形・サーバーと画面で食いちがわない)。
// さわっても邪魔にならない(押せない層)。ぼかしのフィルターは使わない(iPhone で四角いゴミが出た)。「動きを減らす」設定なら出さない
const FLAKES = Array.from({ length: 38 }, (_, i) => ({
  left: (i * 41 + 3) % 100,
  size: 4 + ((i * 7) % 9),
  dur: 11 + ((i * 5) % 13),
  delay: -((i * 2.3) % 20),
  drift: ((i % 7) - 3) * 18,
  spin: (i % 2 ? 1 : -1) * (120 + ((i * 37) % 200)),
  shape: i % 4 === 0 ? "❄" : "",
  op: 0.35 + ((i * 13) % 50) / 100,
}));

export default function Snowfall() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="xs-flake"
          style={
            {
              left: `${f.left}%`,
              opacity: f.op,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
              "--spin": `${f.spin}deg`,
              ...(f.shape
                ? { fontSize: f.size + 8, lineHeight: 1 }
                : { width: f.size, height: f.size, borderRadius: "50%", background: f.size > 9 ? "radial-gradient(circle,#fff 0%,rgba(255,255,255,0.6) 45%,transparent 72%)" : "#fff" }),
            } as unknown as CSSProperties
          }
        >
          {f.shape}
        </span>
      ))}
    </div>
  );
}
