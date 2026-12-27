import { IS_XMAS } from "@/lib/season";

type BackgroundFXProps = {
  /**
   * 下へ読み進めるにつれて、背景の色がゆっくり変わる(トップページだけ)。
   * 読むページは静かなままにしたいので、既定では変えない
   */
  scrollTint?: boolean;
};

// 読み進める位置ごとの、3つのぼかしの色。
// 上から: 最初の画面 → コンセプト → やっていくこと → 世界観 → 連絡先
const TINTS = [
  [
    "rgba(255,46,136,0.25)",
    "rgba(178,60,255,0.22)",
    "rgba(255,46,136,0.28)",
    "rgba(122,44,255,0.24)",
    "rgba(255,94,107,0.24)",
  ],
  [
    "rgba(255,143,196,0.20)",
    "rgba(255,46,136,0.18)",
    "rgba(255,143,196,0.22)",
    "rgba(255,46,136,0.16)",
    "rgba(255,170,120,0.20)",
  ],
  [
    "rgba(255,46,136,0.15)",
    "rgba(122,44,255,0.16)",
    "rgba(178,60,255,0.14)",
    "rgba(255,46,136,0.18)",
    "rgba(255,46,136,0.14)",
  ],
];

// クリスマス版の色(赤・緑・金)
const XMAS_TINTS = [
  ["rgba(227,40,58,0.22)", "rgba(30,140,80,0.24)", "rgba(227,40,58,0.24)", "rgba(30,140,80,0.22)", "rgba(227,40,58,0.22)"],
  ["rgba(255,207,90,0.16)", "rgba(227,40,58,0.16)", "rgba(255,207,90,0.18)", "rgba(227,40,58,0.14)", "rgba(255,207,90,0.16)"],
  ["rgba(30,140,80,0.2)", "rgba(255,207,90,0.12)", "rgba(30,140,80,0.2)", "rgba(227,40,58,0.16)", "rgba(30,140,80,0.2)"],
];
const PALETTE = IS_XMAS ? XMAS_TINTS : TINTS;

// ★ 2026-12-10 ノブさん「軽くして・見た目はなるべく変えずに」:
// 前は 強いぼかし(blur 120〜140px)の丸を3つ、ずっと動かしていた。iPhone ではスクロールのたびに ぼかしを計算しなおして重かった。
// 今は 同じ色の「やわらかいグラデーションの丸」(フィルターなし)を、動かさずに置く。見た目はほぼ同じ
export default function BackgroundFX({ scrollTint = false }: BackgroundFXProps) {
  void scrollTint; // 読み進めると色が変わるしかけも、スクロールのたびに描きなおすので やめた
  const blob = (c: string) => ({ background: `radial-gradient(closest-side, ${c} 0%, ${c.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * 0.55).toFixed(3)})`)} 45%, transparent 100%)` });
  return (
    <div aria-hidden className="rp-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
      <div className="absolute -left-[22rem] -top-[22rem] h-[52rem] w-[52rem]" style={blob(PALETTE[0][0])} />
      <div className="absolute -right-[24rem] top-[calc(33%-8rem)] h-[48rem] w-[48rem]" style={blob(PALETTE[1][0])} />
      <div className="absolute -bottom-[22rem] left-[calc(33%-9rem)] h-[50rem] w-[50rem]" style={blob(PALETTE[2][0])} />
    </div>
  );
}
