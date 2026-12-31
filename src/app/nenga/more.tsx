// 2026-12-31 ノブさん「年賀状のデザインを 9個から20個に。門松を使ったゴージャスなもの・シンプルなものも。
// 3D みたいな形で。お花や動きのあるものを、重くならない程度に 一つ一つ作り込んで」
// → ここに 新しい11個の絵と、全部のデザインに舞う「花びら・金の粉」(Ambient)を置く。
//
// 作りの決まりは designs.tsx と同じ(1000×1480・動きは CSS・ぼかしのフィルターは使わない・
// 「動きなし」の見た目 = 咲き終わった最後の見た目)。
// 立体らしさは、光の当たる側を明るく・反対側を暗くするグラデーションと、床に落ちる影・床への映りこみで出す。
import type { CSSProperties, ReactNode } from "react";
import { W, H, PHOTO_BOX, dl, rnd, Ume, Bud, Tsubaki, Leaf, Koban, Sheep, Sprinkles, Botan, Matsu, Seigaiha, Tama, KinKumo, Tsuru, Frame, PhotoFrame } from "./designs";

// ---------- 全部のデザインに舞うもの(画面で動いているときだけ。はがきの画像・止めた絵には出さない) ----------
export type AmbKind = "kin" | "petal" | "snow" | "pastel";
export function Ambient({ kind, color, seed = 1 }: { kind: AmbKind; color?: string; seed?: number }) {
  const r = rnd(seed * 97 + 13);
  const pastel = ["#f7a8c4", "#ffc9a3", "#c9b6f2", "#a8e0c8", "#ffe08a"];
  const fall = Array.from({ length: kind === "snow" ? 16 : 12 }, (_, i) => {
    const x = 40 + r() * 920;
    const dur = 9 + r() * 7;
    const st: CSSProperties = { animationDelay: `${(1.5 + r() * 9).toFixed(2)}s`, animationDuration: `${dur.toFixed(2)}s` };
    const cls = i % 2 ? "nb-driftA" : "nb-driftB";
    const rot = r() * 360;
    if (kind === "kin")
      return (
        <g key={i} transform={`translate(${x.toFixed(1)} -40)`}>
          <path className={cls} style={st} d="M0 -9 L 6 0 L 0 9 L -6 0Z" fill={i % 3 ? "#f3d27a" : "#fff3c4"} opacity={0.9} transform={`rotate(${rot.toFixed(0)})`} />
        </g>
      );
    if (kind === "snow") return <circle key={i} cx={x} cy={-30} r={3 + r() * 5} fill="#fff" stroke="#d6e4f0" strokeWidth={1} className={cls} style={st} />;
    const c = kind === "pastel" ? pastel[i % pastel.length] : color ?? "#f08aa6";
    return (
      <g key={i} transform={`translate(${x.toFixed(1)} -40)`}>
        <path className={cls} style={st} d="M0 -11 C 7 -6 8 6 0 11 C -8 6 -7 -6 0 -11Z" fill={c} opacity={0.88} transform={`rotate(${rot.toFixed(0)})`} />
      </g>
    );
  });
  const tw = Array.from({ length: 6 }, (_, i) => {
    const x = 70 + r() * 860;
    const y = 80 + r() * 1100;
    const s = 0.6 + r() * 0.8;
    return (
      <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`}>
        <path className="nb-tw" style={{ animationDelay: `${(2 + r() * 5).toFixed(2)}s`, animationDuration: `${(2.4 + r() * 2).toFixed(2)}s` }} d="M0 -22 C 3 -4 4 -3 22 0 C 4 3 3 4 0 22 C -3 4 -4 3 -22 0 C -4 -3 -3 -4 0 -22Z" fill={kind === "snow" ? "#ffffff" : "#fff6d0"} />
      </g>
    );
  });
  return (
    <g data-amb="1" className="nb-amb" aria-hidden>
      {fall}
      {tw}
    </g>
  );
}

// ---------- 新しい部品 ----------
/** 門松(0,0 が床。高さ 約620)。竹は光の当たる円柱、切り口は斜め */
export function Kadomatsu({ x, y, s, flip, delay, id }: { x: number; y: number; s: number; flip?: boolean; delay: number; id: string }) {
  const take = (cx: number, top: number, d: number) => {
    const w = 56;
    const nodes: number[] = [];
    for (let ny = top + 120; ny < -170; ny += 110) nodes.push(ny);
    return (
      <g key={cx} className="nb-grow" style={dl(d)}>
        <path d={`M${cx - w / 2} ${top + 40} L ${cx + w / 2} ${top} L ${cx + w / 2} -150 L ${cx - w / 2} -150Z`} fill={`url(#${id}-kTake)`} />
        <path d={`M${cx - w / 2 + 9} ${top + 34} L ${cx - w / 2 + 15} ${top + 30} L ${cx - w / 2 + 15} -150 L ${cx - w / 2 + 9} -150Z`} fill="#d8f2c0" opacity={0.55} />
        {nodes.map((ny) => (
          <g key={ny}>
            <rect x={cx - w / 2 - 2} y={ny} width={w + 4} height={7} rx={3.5} fill="#2c5f30" />
            <rect x={cx - w / 2 + 6} y={ny + 1} width={w * 0.4} height={2.2} rx={1} fill="#bfe6a0" opacity={0.6} />
          </g>
        ))}
        <ellipse cx={cx} cy={top + 20} rx={34.5} ry={11} transform={`rotate(-35.5 ${cx} ${top + 20})`} fill="#f2f6d2" stroke="#8fb36a" strokeWidth={2.5} />
        <ellipse cx={cx + 2} cy={top + 20} rx={24} ry={5.5} transform={`rotate(-35.5 ${cx} ${top + 20})`} fill="#9cb873" opacity={0.75} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className="nb-fade" style={dl(delay)}>
        <ellipse cx={0} cy={6} rx={170} ry={20} fill="#000" opacity={0.28} />
      </g>
      {/* 松(うしろ) */}
      {[
        [-96, -205, 62, -18],
        [92, -215, 66, 14],
        [-40, -265, 58, -6],
        [58, -258, 56, 10],
        [-128, -170, 48, -30],
        [128, -175, 50, 28],
      ].map(([mx, my, mr, rot], i) => (
        <Matsu key={i} x={mx} y={my} r={mr} rot={rot} delay={delay + 0.9 + i * 0.08} />
      ))}
      {take(-48, -520, delay + 0.3)}
      {take(48, -455, delay + 0.45)}
      {take(0, -620, delay + 0.15)}
      {/* 菰(こも)を巻いた鉢 */}
      <g className="nb-pop" style={dl(delay)}>
        <path d="M-118 -172 L 118 -172 L 106 0 L -106 0Z" fill={`url(#${id}-kKomo)`} />
        <g stroke="#9a6d2a" strokeWidth={2} opacity={0.5}>
          {Array.from({ length: 21 }, (_, i) => {
            const t = i / 20;
            return <line key={i} x1={-114 + t * 228} y1={-170} x2={-103 + t * 206} y2={-2} />;
          })}
        </g>
        <ellipse cx={0} cy={-172} rx={118} ry={16} fill="#d9b266" stroke="#9a6d2a" strokeWidth={2} />
        <ellipse cx={0} cy={-172} rx={100} ry={10} fill="#5a3d1a" />
        {[-138, -38].map((by) => (
          <g key={by}>
            <rect x={-116} y={by - 9} width={232} height={18} rx={4} fill="#5b3a17" />
            {Array.from({ length: 15 }, (_, i) => (
              <ellipse key={i} cx={-104 + i * 15} cy={by} rx={7} ry={6} fill="#8a5a24" />
            ))}
          </g>
        ))}
        {/* 正面の 金の水引 */}
        <g transform="translate(0 -88)">
          <path d="M-36 0 C -36 -22 -8 -22 0 0 C 8 22 36 22 36 0 C 36 -22 8 -22 0 0 C -8 22 -36 22 -36 0Z" fill="none" stroke="#e9c46a" strokeWidth={6} />
          <path d="M-36 0 C -36 -22 -8 -22 0 0 C 8 22 36 22 36 0 C 36 -22 8 -22 0 0 C -8 22 -36 22 -36 0Z" fill="none" stroke="#c8283f" strokeWidth={2.5} />
          <path d="M-6 6 L -30 44 M6 6 L 30 44" stroke="#e9c46a" strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
      {/* 梅と南天 */}
      {[
        [-72, -192, 26, `url(#${id}-kou)`],
        [70, -186, 24, `url(#${id}-shiro)`],
        [6, -204, 20, `url(#${id}-kou)`],
        [-118, -150, 18, `url(#${id}-shiro)`],
      ].map(([ux, uy, ur, c], i) => (
        <Ume key={i} x={ux as number} y={uy as number} r={ur as number} rot={i * 40} delay={delay + 1.4 + i * 0.15} fill={c as string} />
      ))}
      <g className="nb-pop" style={dl(delay + 1.9)}>
        {[
          [110, -150],
          [122, -138],
          [100, -136],
          [116, -124],
          [130, -152],
          [96, -158],
        ].map(([bx, by], i) => (
          <g key={i}>
            <circle cx={bx} cy={by} r={7.5} fill="#d01f2e" />
            <circle cx={bx - 2.5} cy={by - 2.5} r={2.4} fill="#fff" opacity={0.6} />
          </g>
        ))}
      </g>
    </g>
  );
}

/** 手まり(立体の球に、菊の かがり模様) */
function Temari({ x, y, r, c, dir, delay, id }: { x: number; y: number; r: number; c: [string, string, string, string]; dir: "L" | "R"; delay: number; id: string }) {
  const k = `${id}-tm${Math.round(x)}${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="nb-fade" style={dl(delay + 0.6)}>
        <ellipse cx={0} cy={r * 0.98} rx={r * 0.92} ry={r * 0.16} fill="#000" opacity={0.12} />
      </g>
      <g className={dir === "L" ? "nb-rollL" : "nb-rollR"} style={dl(delay)}>
        <defs>
          <radialGradient id={`${k}-g`} cx="0.36" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="0.35" stopColor={c[0]} stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.28" />
          </radialGradient>
          <clipPath id={`${k}-c`}>
            <circle r={r} />
          </clipPath>
        </defs>
        <circle r={r} fill={c[0]} />
        <g clipPath={`url(#${k}-c)`} fill="none">
          {[0, 30, 60, 90, 120, 150].map((a) => (
            <ellipse key={a} rx={r * 0.3} ry={r} transform={`rotate(${a})`} stroke={c[1]} strokeWidth={r * 0.07} />
          ))}
          <ellipse rx={r} ry={r * 0.26} stroke={c[2]} strokeWidth={r * 0.13} />
          <ellipse rx={r} ry={r * 0.26} stroke={c[3]} strokeWidth={r * 0.035} />
          <circle r={r * 0.2} fill={c[2]} stroke={c[3]} strokeWidth={r * 0.04} />
        </g>
        <circle r={r} fill={`url(#${k}-g)`} />
      </g>
    </g>
  );
}

/** 羽子板(0,0 が 面の下のはし)。面に 押絵の花 */
const HAGO_D = "M-150 -500 Q -150 -560 -90 -560 L 90 -560 Q 150 -560 150 -500 L 112 -20 Q 100 20 40 30 L 34 250 Q 0 272 -34 250 L -40 30 Q -100 20 -112 -20 Z";
const HAGO_IN = "M-122 -490 Q -122 -532 -78 -532 L 78 -532 Q 122 -532 122 -490 L 92 -40 Q 82 -8 0 -6 Q -82 -8 -92 -40 Z";
function Hagoita({ x, y, s, rot, delay, id, kind }: { x: number; y: number; s: number; rot: number; delay: number; id: string; kind: "aka" | "kon" }) {
  const k = `${id}-hg${kind}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g className="nb-pop" style={dl(delay)}>
        <defs>
          <linearGradient id={`${k}-w`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#d9b276" />
            <stop offset="0.45" stopColor="#f3dcae" />
            <stop offset="1" stopColor="#c79a5c" />
          </linearGradient>
          <linearGradient id={`${k}-f`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor={kind === "aka" ? "#d93a4a" : "#2a3f78"} />
            <stop offset="1" stopColor={kind === "aka" ? "#8a1426" : "#111c3e"} />
          </linearGradient>
          <clipPath id={`${k}-c`}>
            <path d={HAGO_IN} />
          </clipPath>
        </defs>
        {/* 板の厚み(横から見える面) */}
        <path d={HAGO_D} fill="#7a5426" transform="translate(13 10)" />
        <path d={HAGO_D} fill={`url(#${k}-w)`} stroke="#9a7038" strokeWidth={2} />
        <path d={HAGO_IN} fill={`url(#${k}-f)`} stroke="#e9c46a" strokeWidth={6} />
        <g clipPath={`url(#${k}-c)`}>
          <Seigaiha y0={-170} y1={0} r={34} bg={kind === "aka" ? "#9e1a2c" : "#17244c"} line="#e9c46a" op={0.55} delay={delay + 0.2} x0={-130} x1={130} />
          <KinKumo x={-150} y={-420} w={200} h={22} delay={delay + 0.3} id={id} />
          <KinKumo x={10} y={-210} w={170} h={20} delay={delay + 0.35} id={id} />
          {kind === "aka" ? (
            <>
              <Leaf x={-40} y={-300} len={90} rot={150} delay={delay + 0.5} fill="#2f5e3b" vein="#a7c78f" />
              <Leaf x={40} y={-300} len={90} rot={30} delay={delay + 0.5} fill="#2f5e3b" vein="#a7c78f" />
              <Botan x={0} y={-340} r={120} rot={6} delay={delay + 0.6} id={id} />
              <Ume x={-70} y={-150} r={30} delay={delay + 1.6} fill={`url(#${id}-shiro)`} />
              <Ume x={72} y={-120} r={24} rot={30} delay={delay + 1.75} fill={`url(#${id}-shiro)`} />
            </>
          ) : (
            <>
              <Leaf x={-10} y={-260} len={100} rot={140} delay={delay + 0.5} />
              <Leaf x={20} y={-280} len={90} rot={20} delay={delay + 0.55} />
              <Tsubaki x={-6} y={-330} r={96} rot={-8} delay={delay + 0.7} id={id} />
              <Ume x={-62} y={-140} r={26} delay={delay + 1.6} fill={`url(#${id}-kou)`} />
              <Ume x={66} y={-170} r={22} rot={25} delay={delay + 1.75} fill={`url(#${id}-kou)`} />
            </>
          )}
          {/* つや */}
          <path d="M-140 -560 L -60 -560 L -160 -100 L -200 -100Z" fill="#fff" opacity={0.14} />
        </g>
        {/* 柄の 金と朱の巻き */}
        <rect x={-37} y={40} width={74} height={26} rx={6} fill="#c8283f" />
        <rect x={-37} y={44} width={74} height={5} fill="#e9c46a" />
        <rect x={-37} y={57} width={74} height={5} fill="#e9c46a" />
      </g>
    </g>
  );
}

/** 羽根(むくろじの黒い玉と、色の羽) */
function Hane({ x, y, s, rot, delay }: { x: number; y: number; s: number; rot: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g className="nb-hane" style={dl(delay)}>
        {[
          [-32, "#d8283a"],
          [-11, "#f4c430"],
          [11, "#3c9a52"],
          [32, "#f07aa8"],
        ].map(([a, c]) => (
          <g key={a as number} transform={`rotate(${a})`}>
            <ellipse cx={0} cy={-58} rx={15} ry={46} fill={c as string} />
            <path d="M0 -14 L 0 -100" stroke="#fff" strokeWidth={2} opacity={0.6} />
          </g>
        ))}
        <rect x={-10} y={-20} width={20} height={14} rx={3} fill="#e9c46a" />
        <circle cx={0} cy={2} r={18} fill="#1d1a1a" />
        <circle cx={-6} cy={-4} r={5} fill="#fff" opacity={0.45} />
      </g>
    </g>
  );
}

/** 鏡餅(三方の上)。0,0 が 三方の台の下 */
function Kagami({ x, y, delay, id }: { x: number; y: number; delay: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`${id}-mochi`} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#fbf4e6" />
          <stop offset="1" stopColor="#e9dcc2" />
        </radialGradient>
        <radialGradient id={`${id}-daidai`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#ffd27a" />
          <stop offset="0.55" stopColor="#f59a1c" />
          <stop offset="1" stopColor="#d26a08" />
        </radialGradient>
        <linearGradient id={`${id}-hinoki`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9b07a" />
          <stop offset="0.5" stopColor="#f3d9ad" />
          <stop offset="1" stopColor="#c99a5e" />
        </linearGradient>
      </defs>
      <g className="nb-fade" style={dl(delay)}>
        <ellipse cx={0} cy={6} rx={240} ry={22} fill="#000" opacity={0.12} />
      </g>
      {/* 三方 */}
      <g className="nb-pop" style={dl(delay)}>
        <path d="M-130 -120 L 130 -120 L 150 0 L -150 0Z" fill={`url(#${id}-hinoki)`} stroke="#a87a44" strokeWidth={2} />
        <path d="M-40 -96 C -40 -62 40 -62 40 -96 L 40 -30 L -40 -30Z" fill="#a87a44" opacity={0.85} />
        <path d="M-200 -150 L 200 -150 L 186 -120 L -186 -120Z" fill="#c99a5e" stroke="#a87a44" strokeWidth={2} />
        <rect x={-200} y={-170} width={400} height={22} rx={3} fill={`url(#${id}-hinoki)`} stroke="#a87a44" strokeWidth={2} />
      </g>
      {/* 四方紅(よほうべに)の紙 */}
      <g className="nb-fade" style={dl(delay + 0.3)}>
        <path d="M-230 -172 L 0 -206 L 230 -172 L 0 -140Z" fill="#fffdf8" stroke="#d8283a" strokeWidth={8} strokeLinejoin="round" />
      </g>
      {/* うらじろ */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 60} -205) scale(${sd} 1)`} className="nb-leaf" style={dl(delay + 0.6)}>
          <path d="M0 0 C 60 -30 130 -40 190 -20" stroke="#3f8a4c" strokeWidth={5} fill="none" />
          {Array.from({ length: 9 }, (_, i) => {
            const t = 0.12 + i * 0.1;
            const px = 190 * t;
            const py = -30 * Math.sin(Math.PI * t) - 4;
            return <ellipse key={i} cx={px} cy={py - 14} rx={9} ry={20} fill="#4f9a5a" transform={`rotate(${20 + i * 4} ${px} ${py})`} />;
          })}
        </g>
      ))}
      {/* お餅(下・上)とだいだい */}
      <g className="nb-drop" style={dl(delay + 0.8)}>
        <ellipse cx={0} cy={-200} rx={175} ry={20} fill="#000" opacity={0.1} />
        <path d="M-178 -210 C -186 -300 -90 -330 0 -330 C 90 -330 186 -300 178 -210 C 120 -192 -120 -192 -178 -210Z" fill={`url(#${id}-mochi)`} stroke="#e2d3b6" strokeWidth={2} />
      </g>
      <g className="nb-drop" style={dl(delay + 1.2)}>
        <path d="M-136 -318 C -142 -388 -70 -410 0 -410 C 70 -410 142 -388 136 -318 C 90 -304 -90 -304 -136 -318Z" fill={`url(#${id}-mochi)`} stroke="#e2d3b6" strokeWidth={2} />
      </g>
      <g className="nb-drop" style={dl(delay + 1.6)}>
        <circle cx={0} cy={-452} r={50} fill={`url(#${id}-daidai)`} />
        <circle cx={-12} cy={-450} r={2} fill="#c06a10" />
        <circle cx={10} cy={-462} r={2} fill="#c06a10" />
        <path d="M0 -500 C 30 -528 66 -520 80 -500 C 50 -494 22 -494 0 -500Z" fill="#3f8a4c" />
        <rect x={-4} y={-510} width={8} height={14} rx={3} fill="#6b4a22" />
      </g>
    </g>
  );
}

/** 線で描く ひつじ(紺と金のデザイン)。0,0 が からだの まん中 */
function LineSheep({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  const N = 14;
  const rx = 230;
  const ry = 150;
  const pts: [number, number][] = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 + 0.2;
    return [Math.cos(a) * rx, Math.sin(a) * ry];
  });
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i <= N; i++) {
    const [px, py] = pts[i % N];
    const [qx, qy] = pts[i - 1];
    const ch = Math.hypot(px - qx, py - qy);
    d += ` A ${(ch * 0.58).toFixed(1)} ${(ch * 0.58).toFixed(1)} 0 0 1 ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  const line = { stroke: "#e9c873", strokeWidth: 6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} pathLength={1} className="nb-draw" style={dl(delay)} {...line} />
      {/* 足 */}
      {[-120, -60, 70, 130].map((lx, i) => (
        <path key={lx} d={`M${lx} ${ry * 0.82} L ${lx + (i % 2 ? 4 : -4)} ${ry + 95}`} pathLength={1} className="nb-draw" style={dl(delay + 1.2 + i * 0.1)} {...line} strokeWidth={10} />
      ))}
      {/* 頭 */}
      <ellipse cx={-238} cy={-78} rx={64} ry={76} pathLength={1} className="nb-draw" style={dl(delay + 0.9)} {...line} />
      <path d="M-290 -118 C -330 -132 -352 -112 -340 -94 C -326 -96 -304 -100 -290 -104" pathLength={1} className="nb-draw" style={dl(delay + 1.3)} {...line} />
      <path d="M-186 -118 C -146 -132 -124 -112 -136 -94 C -150 -96 -172 -100 -186 -104" pathLength={1} className="nb-draw" style={dl(delay + 1.35)} {...line} />
      <g className="nb-pop" style={dl(delay + 1.7)}>
        <circle cx={-262} cy={-82} r={7} fill="#e9c873" />
        <circle cx={-214} cy={-82} r={7} fill="#e9c873" />
        <path d="M-250 -40 Q -238 -30 -226 -40" {...line} strokeWidth={4} />
        <circle cx={-276} cy={-56} r={10} fill="#e86a8a" opacity={0.7} />
        <circle cx={-200} cy={-56} r={10} fill="#e86a8a" opacity={0.7} />
      </g>
      {/* 頭の上の もこもこ */}
      <path d="M-290 -138 A 24 24 0 0 1 -256 -160 A 26 26 0 0 1 -214 -158 A 24 24 0 0 1 -186 -136" pathLength={1} className="nb-draw" style={dl(delay + 1.0)} {...line} />
    </g>
  );
}

/** 線の梅(紺と金) */
function LineUme({ x, y, r, delay, fill }: { x: number; y: number; r: number; delay: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="nb-bloom" style={dl(delay)}>
        {[0, 1, 2, 3, 4].map((i) => {
          const a = ((i * 72 - 90) * Math.PI) / 180;
          return <circle key={i} cx={Math.cos(a) * r * 0.52} cy={Math.sin(a) * r * 0.52} r={r * 0.5} fill={fill ?? "none"} stroke="#e9c873" strokeWidth={3} />;
        })}
        <circle r={r * 0.2} fill="#e9c873" />
      </g>
    </g>
  );
}

/** ふわふわの雲(ポップ) */
function Kumo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="nb-pop" style={dl(delay)}>
        <g className="nb-float">
          <ellipse cx={0} cy={22} rx={120} ry={14} fill="#9ec9e8" opacity={0.35} />
          {[
            [-70, 0, 46],
            [-20, -26, 58],
            [40, -16, 50],
            [86, 4, 38],
            [10, 6, 52],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" />
          ))}
          <ellipse cx={-30} cy={-44} rx={22} ry={10} fill="#fff" opacity={0.9} />
        </g>
      </g>
    </g>
  );
}

// ---------- 新しい11個の絵 ----------
function KadoDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-kTake`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#24592c" />
        <stop offset="0.38" stopColor="#7cc46e" />
        <stop offset="0.62" stopColor="#4f9a4c" />
        <stop offset="1" stopColor="#1d4a24" />
      </linearGradient>
      <linearGradient id={`${id}-kKomo`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a87a34" />
        <stop offset="0.4" stopColor="#ecd08e" />
        <stop offset="0.7" stopColor="#d4ac5e" />
        <stop offset="1" stopColor="#8f6326" />
      </linearGradient>
    </defs>
  );
}

/** ① 門松と金箔(漆の黒に金。床に映りこむ) */
function ArtKadomatsu({ id }: { id: string }) {
  const r = rnd(41);
  const leaf: ReactNode[] = [];
  for (let gy = 40; gy < 1060; gy += 92)
    for (let gx = 40; gx < 960; gx += 92) if (r() < 0.55) leaf.push(<rect key={`${gx}-${gy}`} x={gx} y={gy} width={92} height={92} fill="#e9c46a" opacity={(0.04 + r() * 0.12).toFixed(3)} />);
  return (
    <>
      <KadoDefs id={id} />
      <defs>
        <radialGradient id={`${id}-ur`} cx="0.5" cy="0.32" r="0.9">
          <stop offset="0" stopColor="#3a1a1f" />
          <stop offset="0.6" stopColor="#1e0d10" />
          <stop offset="1" stopColor="#0c0506" />
        </radialGradient>
        <linearGradient id={`${id}-yuka`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1316" />
          <stop offset="1" stopColor="#0d0607" />
        </linearGradient>
        <clipPath id={`${id}-ycl`}>
          <rect x={0} y={1062} width={W} height={260} />
        </clipPath>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-ur)`} />
      <g className="nb-fade" style={dl(0.1)}>{leaf}</g>
      <g className="nb-rise" style={dl(0.2)}>
        <circle cx={500} cy={470} r={300} fill={`url(#${id}-gold)`} opacity={0.13} />
        <circle cx={500} cy={470} r={300} fill="none" stroke="#e9c46a" strokeWidth={2.5} opacity={0.55} />
        <circle cx={500} cy={470} r={284} fill="none" stroke="#e9c46a" strokeWidth={1} opacity={0.45} />
      </g>
      <KinKumo x={-40} y={300} w={300} h={28} delay={0.4} id={id} />
      <KinKumo x={730} y={660} w={320} h={28} delay={0.5} id={id} />
      <KinKumo x={-40} y={880} w={260} h={26} delay={0.55} id={id} />
      {/* 床(黒い鏡) */}
      <rect x={0} y={1062} width={W} height={H - 1062} fill={`url(#${id}-yuka)`} />
      <g clipPath={`url(#${id}-ycl)`} opacity={0.16}>
        <g transform="translate(0 2124) scale(1 -1)">
          <Kadomatsu x={180} y={1062} s={1} delay={0.3} id={id} />
          <Kadomatsu x={820} y={1062} s={1} flip delay={0.6} id={id} />
        </g>
      </g>
      <g className="nb-fade" style={dl(0.3)}>
        <rect x={0} y={1060} width={W} height={3} fill="#e9c46a" opacity={0.7} />
      </g>
      <Seigaiha y0={1300} y1={1480} r={46} bg="#120809" line="#c9a24f" op={0.3} delay={0.3} />
      <Frame color="#d9b25c" />
      <Sprinkles seed={43} n={80} box={[40, 40, 960, 1440]} colors={["#e9c46a", "#f6dc8f", "#b98b2e"]} delay={0.2} />
      <Kadomatsu x={180} y={1062} s={1} delay={0.3} id={id} />
      <Kadomatsu x={820} y={1062} s={1} flip delay={0.6} id={id} />
      <Sheep x={500} y={1046} s={0.6} kind="gold" delay={3.0} id={id} />
    </>
  );
}

/** ② 鶴と朱赤(朱の地に 金の日と 舞う鶴) */
function ArtTsuruAka({ id, dai }: { id: string; dai?: ReactNode }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-shu`} cx="0.35" cy="0.25" r="1">
          <stop offset="0" stopColor="#e8443f" />
          <stop offset="0.55" stopColor="#c62635" />
          <stop offset="1" stopColor="#8e1226" />
        </radialGradient>
        <radialGradient id={`${id}-kinbi`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset="0.55" stopColor="#f0cf72" />
          <stop offset="1" stopColor="#c8952e" />
        </radialGradient>
        <linearGradient id={`${id}-shuFade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a1182c" stopOpacity="1" />
          <stop offset="1" stopColor="#a1182c" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-shu)`} />
      <Seigaiha y0={1230} y1={1480} r={50} bg="#a5172c" line="#e9c46a" op={0.4} delay={0.3} />
      <rect x={0} y={1226} width={W} height={90} fill={`url(#${id}-shuFade)`} />
      <Sprinkles seed={47} n={90} box={[40, 40, 960, 1440]} colors={["#f3d27a", "#fff1c2", "#e0b24a"]} delay={0.2} />
      {/* 金の日(光の輪が ゆっくり回る) */}
      <g className="nb-rise" style={dl(0.3)}>
        <g transform="translate(270 430)">
          <g className="nb-spin">
            {Array.from({ length: 24 }, (_, i) => (
              <rect key={i} x={-4} y={-300} width={8} height={70} rx={4} fill="#f6d77e" opacity={0.35} transform={`rotate(${i * 15})`} />
            ))}
          </g>
          <circle r={200} fill="#000" opacity={0.08} transform="translate(10 14)" />
          <circle r={200} fill={`url(#${id}-kinbi)`} />
          <circle r={186} fill="none" stroke="#fff6cf" strokeWidth={2} opacity={0.6} />
        </g>
      </g>
      <KinKumo x={-40} y={700} w={330} h={30} delay={0.5} id={id} />
      <KinKumo x={520} y={150} w={360} h={28} delay={0.6} id={id} />
      <KinKumo x={-40} y={1010} w={300} h={28} delay={0.7} id={id} />
      {dai}
      <Frame color="#f1d38a" />
      <Tsuru x={560} y={290} s={1.45} delay={1.0} />
      <Tsuru x={330} y={640} s={1.05} delay={1.5} />
      <Tsuru x={630} y={880} s={0.8} delay={1.9} />
      {/* 右下の 松と梅 */}
      <g stroke="#5a2a1a" fill="none" strokeLinecap="round">
        <path pathLength={1} className="nb-draw" style={dl(0.8)} strokeWidth={14} d="M1010 1130 C 940 1100 880 1060 820 1040" />
        <path pathLength={1} className="nb-draw" style={dl(1.1)} strokeWidth={7} d="M900 1090 C 890 1060 900 1030 920 1010" />
      </g>
      {[
        [840, 1035, 56, -10],
        [925, 1005, 50, 12],
        [960, 1080, 46, 30],
      ].map(([mx, my, mr, rot], i) => (
        <Matsu key={i} x={mx} y={my} r={mr} rot={rot} delay={1.2 + i * 0.1} />
      ))}
      <Ume x={800} y={1060} r={30} delay={1.8} fill={`url(#${id}-shiro)`} />
      <Ume x={880} y={1112} r={26} rot={30} delay={1.95} fill={`url(#${id}-shiro)`} />
      <Bud x={760} y={1050} r={8} fill="#fff6f2" delay={2.1} />
      <Sheep x={200} y={1100} s={0.52} kind="cream" delay={2.8} id={id} />
    </>
  );
}

/** ③ ひらく扇(一本ずつ骨が開いて、金の波と梅の扇になる) */
const FAN = { px: 500, py: 1062, R: 540, r0: 175, N: 12, span: 112 };
function ArtOugi({ id, dai }: { id: string; dai?: ReactNode }) {
  const { px, py, R, r0, N, span } = FAN;
  const step = span / N;
  const ang = (i: number) => -span / 2 + (i + 0.5) * step;
  const rad = (a: number) => (a * Math.PI) / 180;
  const h = step / 2;
  const seg = `M${(r0 * Math.sin(rad(-h))).toFixed(1)} ${(-r0 * Math.cos(rad(-h))).toFixed(1)} L ${(R * Math.sin(rad(-h))).toFixed(1)} ${(-R * Math.cos(rad(-h))).toFixed(1)} A ${R} ${R} 0 0 1 ${(R * Math.sin(rad(h))).toFixed(1)} ${(-R * Math.cos(rad(h))).toFixed(1)} L ${(r0 * Math.sin(rad(h))).toFixed(1)} ${(-r0 * Math.cos(rad(h))).toFixed(1)} A ${r0} ${r0} 0 0 0 ${(r0 * Math.sin(rad(-h))).toFixed(1)} ${(-r0 * Math.cos(rad(-h))).toFixed(1)}Z`;
  const a0 = -span / 2;
  const a1 = span / 2;
  const sector = `M${(r0 * Math.sin(rad(a0))).toFixed(1)} ${(-r0 * Math.cos(rad(a0))).toFixed(1)} L ${(R * Math.sin(rad(a0))).toFixed(1)} ${(-R * Math.cos(rad(a0))).toFixed(1)} A ${R} ${R} 0 0 1 ${(R * Math.sin(rad(a1))).toFixed(1)} ${(-R * Math.cos(rad(a1))).toFixed(1)} L ${(r0 * Math.sin(rad(a1))).toFixed(1)} ${(-r0 * Math.cos(rad(a1))).toFixed(1)} A ${r0} ${r0} 0 0 0 ${(r0 * Math.sin(rad(a0))).toFixed(1)} ${(-r0 * Math.cos(rad(a0))).toFixed(1)}Z`;
  const css = Array.from({ length: N }, (_, i) => `@keyframes nbFan${i}{from{transform:rotate(${(-ang(i)).toFixed(1)}deg)}to{transform:none}}`).join("");
  const open = 0.6;
  const deco = open + 1.5;
  return (
    <>
      <style>{css}</style>
      <defs>
        <linearGradient id={`${id}-fanA`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#8e1527" />
          <stop offset="1" stopColor="#d23444" />
        </linearGradient>
        <linearGradient id={`${id}-fanB`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#74101f" />
          <stop offset="1" stopColor="#b52234" />
        </linearGradient>
        <linearGradient id={`${id}-cream`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf6e8" />
          <stop offset="1" stopColor="#f1e0be" />
        </linearGradient>
        <clipPath id={`${id}-fcl`}>
          <path d={sector} />
        </clipPath>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-cream)`} />
      <Sprinkles seed={53} n={80} box={[40, 40, 960, 1440]} colors={["#d6b25e", "#e8cf8a", "#c79a3a"]} delay={0.2} />
      <KinKumo x={-40} y={400} w={320} h={28} delay={0.3} id={id} />
      <KinKumo x={700} y={440} w={340} h={28} delay={0.4} id={id} />
      <KinKumo x={660} y={1330} w={380} h={26} delay={0.5} id={id} />
      <KinKumo x={-40} y={1300} w={230} h={24} delay={0.5} id={id} />
      {dai}
      <Frame color="#c9a24f" />
      {/* 床の影 */}
      <g className="nb-fade" style={dl(open + 1)}>
        <ellipse cx={px} cy={py + 18} rx={470} ry={26} fill="#5a3a1a" opacity={0.12} />
      </g>
      <g transform={`translate(${px} ${py})`}>
        {/* 骨と紙(1枚ずつ ひらく) */}
        {Array.from({ length: N }, (_, i) => (
          <g key={i} transform={`rotate(${ang(i).toFixed(2)})`}>
            <g style={{ transformBox: "fill-box", transformOrigin: "center", animation: `nbFan${i} 1.5s cubic-bezier(.3,.85,.3,1) ${open}s both` }}>
              <circle r={R + 4} fill="none" />
              <path d={seg} fill={`url(#${id}-${i % 2 ? "fanB" : "fanA"})`} stroke="#5e0e1a" strokeWidth={1} strokeOpacity={0.4} />
              <rect x={-5} y={-r0 - 6} width={10} height={r0 + 6} rx={4} fill="#6b4a26" />
              <rect x={-2} y={-r0 - 6} width={3} height={r0 + 6} fill="#b8915a" />
            </g>
          </g>
        ))}
        {/* 開いたあとに出る 扇の絵(金の日・波・梅) */}
        <g clipPath={`url(#${id}-fcl)`}>
          <g className="nb-fade" style={dl(deco)}>
            <circle cx={150} cy={-410} r={92} fill={`url(#${id}-gold)`} opacity={0.95} />
            {[0, 1, 2, 3].map((k) => (
              <path key={k} d={`M-560 ${-250 + k * 34} Q -420 ${-310 + k * 34} -280 ${-250 + k * 34} T 0 ${-250 + k * 34} T 280 ${-250 + k * 34} T 560 ${-250 + k * 34}`} stroke="#f1d38a" strokeWidth={5} fill="none" opacity={0.85 - k * 0.15} />
            ))}
            <path d={`M-560 -520 A ${R} ${R} 0 0 1 560 -520`} fill="none" />
            <circle r={R - 16} fill="none" stroke="#f1d38a" strokeWidth={4} />
            <circle r={R - 30} fill="none" stroke="#f1d38a" strokeWidth={1.5} />
            <circle r={r0 + 14} fill="none" stroke="#f1d38a" strokeWidth={3} />
          </g>
          <g stroke="#4a2f27" fill="none" strokeLinecap="round">
            <path pathLength={1} className="nb-draw" style={dl(deco)} strokeWidth={10} d="M-470 -230 C -380 -300 -300 -330 -190 -360" />
            <path pathLength={1} className="nb-draw" style={dl(deco + 0.3)} strokeWidth={5} d="M-330 -310 C -320 -360 -300 -400 -270 -430" />
          </g>
          {[
            [-190, -362, 34, "kou"],
            [-270, -430, 28, "shiro"],
            [-350, -300, 30, "shiro"],
            [-440, -250, 26, "kou"],
            [-240, -320, 20, "kou"],
          ].map(([ux, uy, ur, c], i) => (
            <Ume key={i} x={ux as number} y={uy as number} r={ur as number} rot={i * 33} delay={deco + 0.5 + i * 0.14} fill={`url(#${id}-${c})`} />
          ))}
        </g>
        {/* かなめ(留め具)と房 */}
        <g className="nb-pop" style={dl(open + 1.3)}>
          <circle r={20} fill={`url(#${id}-gold)`} stroke="#8a6414" strokeWidth={3} />
          <circle r={7} fill="#8a6414" />
        </g>
      </g>
      {/* 扇の左右に咲く 椿 */}
      <Leaf x={130} y={990} len={110} rot={200} delay={deco + 0.3} />
      <Leaf x={170} y={1030} len={100} rot={-20} delay={deco + 0.35} />
      <Tsubaki x={130} y={1005} r={66} rot={-10} delay={deco + 0.5} id={id} />
      <Leaf x={870} y={990} len={110} rot={-20} delay={deco + 0.4} />
      <Leaf x={830} y={1030} len={100} rot={200} delay={deco + 0.45} />
      <Tsubaki x={870} y={1005} r={58} rot={14} delay={deco + 0.7} id={id} />
      <Sheep x={860} y={1428} s={0.36} kind="cream" delay={deco + 1} id={id} />
    </>
  );
}

/** ④ 羽子板(赤と紺の羽子板に押絵の花。羽根が飛んでくる) */
function ArtHagoita({ id, dai }: { id: string; dai?: ReactNode }) {
  const tiles: ReactNode[] = [];
  for (let ty = 0; ty < H; ty += 80) for (let tx = 0; tx < W; tx += 80) if (((tx + ty) / 80) % 2 === 0) tiles.push(<rect key={`${tx}-${ty}`} x={tx} y={ty} width={80} height={80} />);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-hgBg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf3e3" />
          <stop offset="1" stopColor="#f3e3c6" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-hgBg)`} />
      <g className="nb-fade" style={dl(0.1)}>
        <g fill="#ecdcbd" opacity={0.55}>
          {tiles}
        </g>
      </g>
      <g className="nb-fade" style={dl(0.3)}>
        <circle cx={400} cy={560} r={360} fill="#e8604c" opacity={0.08} />
        <circle cx={400} cy={560} r={300} fill="#e8604c" opacity={0.08} />
      </g>
      <Sprinkles seed={59} n={70} box={[40, 40, 960, 1440]} colors={["#d6b25e", "#e8cf8a", "#c79a3a"]} delay={0.2} />
      <KinKumo x={-40} y={240} w={300} h={28} delay={0.4} id={id} />
      <KinKumo x={560} y={1050} w={480} h={28} delay={0.5} id={id} />
      {dai}
      <Frame color="#c9a24f" />
      <Hagoita x={530} y={830} s={0.82} rot={13} delay={0.6} id={id} kind="kon" />
      <Hagoita x={300} y={770} s={0.95} rot={-13} delay={0.9} id={id} kind="aka" />
      <Hane x={620} y={260} s={1} rot={-24} delay={2.6} />
      <Hane x={130} y={1090} s={0.7} rot={70} delay={3.0} />
      <Sheep x={700} y={1098} s={0.44} kind="cream" delay={3.3} id={id} />
    </>
  );
}

/** ⑤ 紅白の水引(白い和紙に、水引が結ばれていく) */
const AWAJI = "M -290 220 C -200 120 -120 60 -40 10 C 40 -40 60 -140 -20 -170 C -110 -205 -210 -150 -200 -60 C -192 10 -100 40 0 40 C 100 40 192 10 200 -60 C 210 -150 110 -205 20 -170 C -60 -140 -40 -40 40 10 C 120 60 200 120 290 220";
const AWAJI_TOP = "M -44 -150 C -84 -282 84 -282 44 -150";
function ArtMizuhiki({ id, dai }: { id: string; dai?: ReactNode }) {
  const cord = (d: string, delay: number) => (
    <>
      <path d={d} pathLength={1} className="nb-draw" style={dl(delay)} stroke="#b8862b" strokeWidth={40} fill="none" strokeLinecap="round" />
      <path d={d} pathLength={1} className="nb-draw" style={dl(delay)} stroke="#e9c46a" strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d={d} pathLength={1} className="nb-draw" style={dl(delay)} stroke="#c8283f" strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d={d} pathLength={1} className="nb-draw" style={dl(delay)} stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.55} transform="translate(-4 -6)" />
    </>
  );
  return (
    <>
      <defs>
        <linearGradient id={`${id}-shiroW`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#fffefb" />
          <stop offset="1" stopColor="#f6efe0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-shiroW)`} />
      {/* 和紙のすじ */}
      <g stroke="#e8dcc4" strokeWidth={1.5} fill="none" opacity={0.8}>
        {[160, 340, 560, 820, 1010, 1240, 1390].map((y, i) => (
          <path key={y} d={`M-20 ${y} C 300 ${y + (i % 2 ? 30 : -30)} 650 ${y + (i % 2 ? -26 : 26)} 1020 ${y}`} />
        ))}
      </g>
      <Sprinkles seed={61} n={50} box={[40, 40, 960, 1440]} colors={["#d6b25e", "#e8cf8a"]} delay={0.2} />
      {dai}
      <Frame color="#c9a24f" />
      {/* 水引の影 */}
      <g className="nb-fade" style={dl(1.8)}>
      <g transform="translate(512 432)" opacity={0.1}>
        <path d={AWAJI} stroke="#5a3a1a" strokeWidth={40} fill="none" strokeLinecap="round" />
        <path d={AWAJI_TOP} stroke="#5a3a1a" strokeWidth={40} fill="none" strokeLinecap="round" />
      </g>
      </g>
      <g transform="translate(500 420)">
        {cord(AWAJI, 0.4)}
        {cord(AWAJI_TOP, 1.5)}
      </g>
      {/* 水引の両はしに咲く 紅白の梅 */}
      {[
        [210, 650, 40, "kou"],
        [150, 600, 30, "shiro"],
        [262, 600, 26, "shiro"],
        [790, 650, 40, "shiro"],
        [850, 600, 30, "kou"],
        [738, 600, 26, "kou"],
      ].map(([ux, uy, ur, c], i) => (
        <Ume key={i} x={ux as number} y={uy as number} r={ur as number} rot={i * 37} delay={2.0 + i * 0.12} fill={`url(#${id}-${c})`} />
      ))}
      <Bud x={300} y={640} r={8} fill="#c92c4e" delay={2.6} />
      <Bud x={700} y={640} r={8} fill="#c92c4e" delay={2.7} />
      <g className="nb-fade" style={dl(2.4)}>
        <rect x={300} y={1000} width={400} height={2} fill="#c9a24f" />
        <rect x={470} y={993} width={60} height={16} rx={8} fill="none" stroke="#c9a24f" strokeWidth={2} />
      </g>
      <Sheep x={862} y={1420} s={0.32} kind="cream" delay={3.0} id={id} />
    </>
  );
}

/** ⑥ 朱の丸(白に 朱の日がのぼる。いちばんシンプル) */
function ArtHinomaru({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-hm`} cx="0.4" cy="0.36" r="0.7">
          <stop offset="0" stopColor="#ef5a4c" />
          <stop offset="0.7" stopColor="#d22c34" />
          <stop offset="1" stopColor="#b51f2b" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="#fbf7ef" />
      <Sprinkles seed={67} n={36} box={[60, 60, 940, 1420]} colors={["#d6b25e", "#e8cf8a"]} delay={0.4} />
      <g className="nb-rise" style={dl(0.3)}>
        <circle cx={510} cy={486} r={250} fill="#7a1a20" opacity={0.08} />
        <circle cx={500} cy={470} r={250} fill={`url(#${id}-hm)`} />
        <ellipse cx={420} cy={380} rx={90} ry={50} fill="#fff" opacity={0.12} transform="rotate(-30 420 380)" />
      </g>
      <g transform="translate(500 470)" className="nb-fade" style={dl(1.2)}>
        <g className="nb-spin">
          <circle r={292} fill="none" stroke="#c9a24f" strokeWidth={2} strokeDasharray="2 14" strokeLinecap="round" />
        </g>
      </g>
      <path d="M110 790 L 890 790" pathLength={1} className="nb-draw" style={dl(1.0)} stroke="#c9a24f" strokeWidth={3} />
      {/* 右はしの 梅のひと枝 */}
      <g stroke="#4a2f27" fill="none" strokeLinecap="round">
        <path pathLength={1} className="nb-draw" style={dl(1.4)} strokeWidth={8} d="M820 792 C 850 740 880 690 930 640" />
        <path pathLength={1} className="nb-draw" style={dl(1.7)} strokeWidth={4} d="M868 712 C 840 690 830 670 832 648" />
      </g>
      <Ume x={930} y={640} r={26} delay={2.0} fill={`url(#${id}-kou)`} />
      <Ume x={880} y={692} r={22} rot={30} delay={2.15} fill={`url(#${id}-kou)`} />
      <Ume x={832} y={648} r={18} rot={50} delay={2.3} fill={`url(#${id}-shiro)`} />
      <Bud x={850} y={760} r={7} fill="#c92c4e" delay={2.4} />
      <g className="nb-walk" style={dl(2.2)}>
        <Sheep x={230} y={790} s={0.3} kind="cream" delay={2.2} id={id} />
      </g>
    </>
  );
}

/** ⑦ 紺に金の線(線で描く ひつじと梅。モダンでシンプル) */
function ArtKinsen({ id }: { id: string }) {
  return (
    <>
      <rect width={W} height={H} fill={`url(#${id}-kon)`} />
      <Sprinkles seed={71} n={70} box={[40, 40, 960, 1440]} colors={["#e9c46a", "#f6dc8f", "#b98b2e"]} delay={0.2} />
      <rect x={34} y={34} width={W - 68} height={H - 68} fill="none" stroke="#d9b25c" strokeWidth={2} className="nb-fade" style={dl(0.1)} />
      <g className="nb-fade" style={dl(0.3)}>
        <circle cx={500} cy={760} r={340} fill="#e9c46a" opacity={0.05} />
      </g>
      <circle cx={500} cy={760} r={340} fill="none" stroke="#e9c873" strokeWidth={2.5} pathLength={1} className="nb-draw" style={dl(0.3)} transform="rotate(-90 500 760)" />
      <circle cx={500} cy={760} r={326} fill="none" stroke="#e9c873" strokeWidth={1} opacity={0.6} pathLength={1} className="nb-draw" style={dl(0.5)} transform="rotate(90 500 760)" />
      <LineSheep x={540} y={760} s={0.92} delay={0.8} />
      <LineUme x={760} y={470} r={42} delay={2.4} />
      <LineUme x={830} y={540} r={30} delay={2.55} fill="#c8283f" />
      <LineUme x={240} y={1040} r={40} delay={2.7} fill="#c8283f" />
      <LineUme x={175} y={980} r={28} delay={2.85} />
      <Bud x={705} y={505} r={8} fill="#e9c873" delay={2.9} />
      <Bud x={290} y={1010} r={8} fill="#e9c873" delay={3.0} />
    </>
  );
}

/** ⑧ 鏡餅とひつじ(かわいい。お餅が ぽよんと のる) */
function ArtKagami({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-momo`} cx="0.5" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#fff6ee" />
          <stop offset="1" stopColor="#fbdcd2" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-momo)`} />
      <Tama seed={73} n={14} box={[40, 60, 960, 1420]} colors={["#f7a8c4", "#ffd0a6", "#ffe08a"]} delay={0.2} />
      {/* 紅白の幕 */}
      <g className="nb-fade" style={dl(0.1)}>
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={i * 100} y={0} width={100} height={96} fill={i % 2 ? "#ffffff" : "#e23a4e"} />
        ))}
        <path d={`M0 96 ${Array.from({ length: 10 }, (_, i) => `Q ${i * 100 + 50} 130 ${(i + 1) * 100} 96`).join(" ")} L 1000 0 L 0 0Z`} fill="none" />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${i * 100} 96 Q ${i * 100 + 50} 128 ${(i + 1) * 100} 96`} fill={i % 2 ? "#ffffff" : "#e23a4e"} />
        ))}
        <rect x={0} y={90} width={W} height={8} fill="#d6a940" />
      </g>
      <Sprinkles seed={79} n={60} box={[30, 120, 970, 1450]} colors={["#f6c3d4", "#fbe1a6", "#e8cf8a"]} delay={0.3} />
      <Kagami x={500} y={1060} delay={0.6} id={id} />
      <Sheep x={190} y={1080} s={0.5} kind="crown" delay={2.6} id={id} />
      <Sheep x={810} y={1080} s={0.5} kind="cream" delay={2.8} id={id} />
      {[
        [110, 880, 34, "#f7a8c4"],
        [880, 860, 30, "#ffe08a"],
        [70, 1000, 24, "#ffc9a3"],
        [930, 990, 26, "#f9b8d6"],
        [120, 450, 26, "#ffe08a"],
        [880, 470, 30, "#f7a8c4"],
      ].map(([kx, ky, kr, c], i) => (
        <Koban key={i} x={kx as number} y={ky as number} r={kr as number} rot={i * 21} delay={2.2 + i * 0.1} fill={c as string} />
      ))}
    </>
  );
}

/** ⑨ 手まり ころころ(手まりが転がってきて、椿が咲く) */
function ArtTemari({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-mint`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6f4ee" />
          <stop offset="1" stopColor="#fff6e8" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-mint)`} />
      <Tama seed={83} n={16} box={[40, 60, 960, 1420]} colors={["#f7a8c4", "#a8e0c8", "#ffe08a", "#c9b6f2"]} delay={0.2} />
      <Sprinkles seed={89} n={60} box={[30, 30, 970, 1450]} colors={["#f6c3d4", "#fbe1a6", "#bfe8d6"]} delay={0.2} />
      <rect x={50} y={50} width={W - 100} height={H - 100} rx={30} fill="none" stroke="#e7a4b8" strokeWidth={3} strokeDasharray="1 12" strokeLinecap="round" className="nb-fade" style={dl(0.3)} />
      {/* 上の 椿 */}
      <Leaf x={110} y={130} len={90} rot={20} delay={0.5} />
      <Leaf x={120} y={150} len={80} rot={100} delay={0.55} />
      <Tsubaki x={110} y={130} r={64} rot={-10} delay={0.7} id={id} />
      <Leaf x={890} y={130} len={90} rot={160} delay={0.6} />
      <Leaf x={880} y={150} len={80} rot={80} delay={0.65} />
      <Tsubaki x={890} y={130} r={58} rot={18} delay={0.9} id={id} />
      <Sheep x={520} y={800} s={0.56} kind="crown" delay={1.0} id={id} />
      <Temari x={300} y={880} r={150} c={["#d8283a", "#f3d27a", "#ffffff", "#2a3f78"]} dir="L" delay={1.6} id={id} />
      <Temari x={680} y={890} r={128} c={["#2a3f78", "#f7a8c4", "#f3d27a", "#ffffff"]} dir="R" delay={1.9} id={id} />
      <Temari x={490} y={1010} r={88} c={["#f4c430", "#3c9a52", "#d8283a", "#ffffff"]} dir="L" delay={2.3} id={id} />
      <Temari x={860} y={1040} r={62} c={["#f7a8c4", "#ffffff", "#c9b6f2", "#d8283a"]} dir="R" delay={2.6} id={id} />
      <Temari x={130} y={1050} r={52} c={["#a8e0c8", "#d8283a", "#ffffff", "#2a3f78"]} dir="L" delay={2.8} id={id} />
    </>
  );
}

/** ⑩ もこもこ ひつじ(野原で ひつじが ぴょんぴょん) */
function ArtMokomoko({ id }: { id: string }) {
  const sheep: [number, number, number, "cream" | "crown" | "gold"][] = [
    [140, 1012, 0.36, "crown"],
    [320, 1030, 0.44, "cream"],
    [510, 1040, 0.52, "crown"],
    [700, 1030, 0.44, "cream"],
    [870, 1012, 0.36, "crown"],
  ];
  const rainbow = ["#ff9db5", "#ffc98f", "#ffe98a", "#a8e3b8", "#9fd0f5", "#c7b3f2"];
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe3ff" />
          <stop offset="0.65" stopColor="#ffe6f0" />
          <stop offset="1" stopColor="#fff4e2" />
        </linearGradient>
        <linearGradient id={`${id}-oka`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe8a4" />
          <stop offset="1" stopColor="#97d27e" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-sky)`} />
      <Sprinkles seed={97} n={50} box={[30, 30, 970, 900]} colors={["#ffffff", "#fff3b0", "#ffd6e4"]} delay={0.2} />
      {/* 虹 */}
      {rainbow.map((c, i) => (
        <path key={c} d={`M${110 + i * 22} 1000 A ${390 - i * 22} ${390 - i * 22} 0 0 1 ${890 - i * 22} 1000`} stroke={c} strokeWidth={22} fill="none" pathLength={1} className="nb-draw" style={dl(0.4 + i * 0.08)} opacity={0.85} />
      ))}
      <Kumo x={170} y={420} s={0.9} delay={0.5} />
      <Kumo x={830} y={380} s={0.75} delay={0.6} />
      <Kumo x={760} y={640} s={0.55} delay={0.7} />
      {/* 野原 */}
      <path d="M0 960 C 200 900 380 950 520 930 C 700 905 850 950 1000 920 L 1000 1480 L 0 1480Z" fill={`url(#${id}-oka)`} className="nb-fade" style={dl(0.3)} />
      <path d="M0 1010 C 240 980 420 1020 600 1000 C 780 980 900 1010 1000 995" stroke="#e6f6d6" strokeWidth={4} fill="none" opacity={0.7} />
      {sheep.map(([sx, sy, ss, k], i) => (
        <g key={i} className="nb-hop" style={{ animationDelay: `${(3 + i * 0.22).toFixed(2)}s` }}>
          <Sheep x={sx} y={sy} s={ss} kind={k} delay={1.2 + i * 0.2} id={id} />
        </g>
      ))}
      {Array.from({ length: 14 }, (_, i) => {
        const cols = ["#f7a8c4", "#ffc9a3", "#c9b6f2", "#ffe08a", "#ffffff"];
        return <Koban key={i} x={40 + i * 70} y={1062 + (i % 2) * 18} r={16 + (i % 3) * 5} rot={i * 27} delay={2.0 + i * 0.06} fill={cols[i % cols.length]} />;
      })}
      {/* ひとことの台紙 */}
      <rect x={80} y={1092} width={840} height={360} rx={44} fill="#ffffff" opacity={0.9} className="nb-pop" style={dl(1.0)} />
    </>
  );
}

/** ⑪ 写真と門松(金の地に 写真。左右に小さな門松) */
function ArtShashinKadomatsu({ id, photo }: { id: string; photo?: string }) {
  const box = PHOTO_BOX.shashin_kadomatsu!;
  return (
    <>
      <KadoDefs id={id} />
      <rect width={W} height={H} fill={`url(#${id}-kin)`} />
      <g stroke="#b8902f" strokeOpacity={0.14} strokeWidth={1.5}>
        {[125, 250, 375, 500, 625, 750, 875].map((x) => <line key={x} x1={x} y1={0} x2={x} y2={H} />)}
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={(i + 1) * 123} x2={W} y2={(i + 1) * 123} />)}
      </g>
      <Seigaiha y0={1300} y1={1480} r={44} bg="#ecd08a" line="#b8902f" op={0.32} delay={0.3} />
      <Sprinkles seed={101} n={50} box={[40, 40, 960, 1440]} colors={["#fff3c4", "#c79a3a"]} delay={0.3} />
      <KinKumo x={-40} y={220} w={260} h={26} delay={0.4} id={id} />
      <KinKumo x={780} y={240} w={280} h={26} delay={0.5} id={id} />
      <Frame color="#8a6418" inset={30} />
      <PhotoFrame id={id} box={box} photo={photo} />
      {[
        [905, 285, 32, "kou"],
        [850, 258, 24, "shiro"],
        [95, 905, 30, "kou"],
        [150, 930, 22, "shiro"],
      ].map(([ux, uy, ur, c], i) => (
        <Ume key={i} x={ux as number} y={uy as number} r={ur as number} rot={i * 29} delay={1.2 + i * 0.13} fill={`url(#${id}-${c})`} />
      ))}
      <Kadomatsu x={100} y={1462} s={0.46} delay={0.8} id={id} />
      <Kadomatsu x={900} y={1462} s={0.46} flip delay={1.0} id={id} />
      <Sheep x={500} y={1448} s={0.34} kind="cream" delay={2.6} id={id} />
    </>
  );
}

export const MORE_ART: Record<string, (p: { id: string; photo?: string; dai?: ReactNode }) => ReactNode> = {
  kadomatsu: ArtKadomatsu,
  tsuru: ArtTsuruAka,
  ougi: ArtOugi,
  hagoita: ArtHagoita,
  mizuhiki: ArtMizuhiki,
  hinomaru: ArtHinomaru,
  kinsen: ArtKinsen,
  kagami: ArtKagami,
  temari: ArtTemari,
  mokomoko: ArtMokomoko,
  shashin_kadomatsu: ArtShashinKadomatsu,
};

/** 舞うもの(デザインごと) */
export const AMB: Record<string, { kind: AmbKind; color?: string }> = {
  ume: { kind: "petal", color: "#e7607e" },
  tsubaki: { kind: "kin" },
  botan: { kind: "petal", color: "#e2779c" },
  hinode: { kind: "kin" },
  fukujuso: { kind: "snow" },
  suisen: { kind: "kin" },
  hanawa: { kind: "pastel" },
  shashin_ume: { kind: "petal", color: "#e7607e" },
  shashin_hana: { kind: "pastel" },
  kadomatsu: { kind: "kin" },
  tsuru: { kind: "kin" },
  ougi: { kind: "petal", color: "#e7607e" },
  hagoita: { kind: "petal", color: "#ec7f9c" },
  mizuhiki: { kind: "kin" },
  hinomaru: { kind: "petal", color: "#e05a66" },
  kinsen: { kind: "kin" },
  kagami: { kind: "pastel" },
  temari: { kind: "pastel" },
  mokomoko: { kind: "pastel" },
  shashin_kadomatsu: { kind: "kin" },
};
