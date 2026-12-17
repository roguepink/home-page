"use client";
// 季節の限定版の見本(2026-12-14 ノブさん「クリスマス限定 はじまりました、で限定を選べる形に」)
// 開催中のときだけ、見本の上に出る。中身は src/lib/flower-letter-gentei.json(digital-bouquet の tools/gentei.py publish が書く)。
import { Zen_Maru_Gothic, Great_Vibes } from "next/font/google";
import { useGentei, untilText } from "@/lib/flower-letter-gentei";
import SampleVideo from "./SampleVideo";

const maru = Zen_Maru_Gothic({ weight: ["500", "700"], subsets: ["latin"], display: "swap", preload: false });
const script = Great_Vibes({ weight: "400", subsets: ["latin"], display: "swap", preload: false });

export default function GenteiSection() {
  const g = useGentei();
  if (!g) return null;
  const main = g.colors.main ?? "#a3283a";
  const gold = g.colors.gold ?? "#c9a24c";
  const paper = g.colors.paper ?? "#fffaf0";
  const groups = [...new Set(g.songs.map((s) => s.group))];
  return (
    <section id="gentei" className="mt-12 scroll-mt-24">
      <div className="overflow-hidden rounded-3xl p-[3px]" style={{ background: `linear-gradient(135deg, ${gold}, #f3e2b0 45%, ${gold})` }}>
        <div className="rounded-[21px] px-5 pb-6 pt-6 sm:px-8" style={{ background: paper }}>
          {g.en && <p className={`${script.className} text-center text-[30px] leading-none`} style={{ color: gold }}>{g.en}</p>}
          <h2 className={`${maru.className} mt-1 text-center text-2xl font-bold [text-wrap:balance]`} style={{ color: main }}>
            {g.headline.split(" ").map((w, i) => (
              <span key={i} className="inline-block">{w}{" "}</span>
            ))}
          </h2>
          <p className="mt-2 text-center text-[15px] leading-relaxed text-[#4a3832]">
            <span className="[word-break:auto-phrase]">{g.lead}。</span>
            <span className="inline-block font-bold" style={{ color: main }}>{untilText(g)}</span>
          </p>

          <div className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-4">
            {g.samples.map((s) => (
              <figure key={s.id} className="overflow-hidden rounded-2xl bg-white" style={{ boxShadow: `0 0 0 1px ${gold}66` }}>
                <SampleVideo src={s.video} poster={s.poster} label={s.label} />
                <figcaption className="px-3 pb-3 pt-2 text-sm leading-snug text-[#3a2a26]">
                  <b className="block [text-wrap:balance]" style={{ color: main }}>{s.label}</b>
                  <span className="block text-xs leading-relaxed text-[#7a6660]">
                    {s.note.split("・").map((w, i, arr) => (
                      <span key={i} className="inline-block">{w}{i < arr.length - 1 ? "・" : ""}</span>
                    ))}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          <dl className="mt-6 grid gap-2 text-sm text-[#4a3832]">
            <div className="rounded-xl px-4 py-3" style={{ background: `${gold}1f` }}>
              <dt className="font-bold" style={{ color: main }}>限定の手紙の形</dt>
              <dd>{g.card.name}({g.card.note})</dd>
            </div>
            {g.flowers.length > 0 && (
              <div className="rounded-xl px-4 py-3" style={{ background: `${gold}1f` }}>
                <dt className="font-bold" style={{ color: main }}>限定のお花</dt>
                <dd>{g.flowers.map((f) => f.name).join("・")}</dd>
              </div>
            )}
            {g.songs.length > 0 && (
              <div className="rounded-xl px-4 py-3" style={{ background: `${gold}1f` }}>
                <dt className="font-bold" style={{ color: main }}>限定の曲 {g.songs.length}曲</dt>
                <dd>{groups.join("・")}</dd>
              </div>
            )}
          </dl>
          <p className="mt-5 text-center">
            <a href="#chumon" className="inline-flex items-center gap-2 rounded-full px-7 py-3 font-bold text-white shadow-md" style={{ background: main }}>
              {g.name}で注文する
            </a>
          </p>
          <p className="mt-2 text-center text-xs text-[#7a6660]">注文フォームで「限定」の印がついたものを えらべます</p>
        </div>
      </div>
    </section>
  );
}
