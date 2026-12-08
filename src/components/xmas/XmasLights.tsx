// ヘッダーの下に下がる、クリスマスの電球のひも。ゆっくり交互に点滅する
const COLORS = ["#ff4d5e", "#ffcf5a", "#4fd18b", "#6ab8ff", "#ff8fc4"];
const N = 22;

export default function XmasLights() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-full h-5 overflow-visible">
      <svg viewBox={`0 0 ${N * 40} 20`} preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-3 w-full">
        <path
          d={"M 0 2 " + Array.from({ length: N }, (_, i) => `Q ${i * 40 + 20} 14 ${i * 40 + 40} 2`).join(" ")}
          fill="none"
          stroke="rgba(30,70,45,0.95)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="absolute inset-x-0 top-0 flex">
        {Array.from({ length: N }, (_, i) => (
          <span key={i} className="relative flex flex-1 justify-center">
            <span
              className="xs-bulb mt-[6px] block h-[9px] w-[6px] rounded-b-full rounded-t-[2px] sm:h-[11px] sm:w-[7px]"
              style={{ color: COLORS[i % COLORS.length], background: "currentColor", animationDelay: `${(i % 3) * 0.8}s` }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
