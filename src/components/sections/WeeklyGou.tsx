// 2026-12-19 ノブさん「週刊誌のように毎週ホームページを変えていきたい」→ 週刊 ROGUE PINK の号。
// 同日 ノブさん「お知らせみたいに見える。もっとデザインを」→ 雑誌の「表紙」+「目次」の形に作り直した。
//   表紙: 目玉の写真1枚の上に、題字(週刊 ROGUE PINK)・号の丸いしるし・大きな見出し・下の帯(発行日・定価0円・バーコード)。
//   目次: 中身を全部、押せる一覧で。
// トップには いちばん新しい号、/weekly には これまでの号を全部。中身は src/lib/gou.ts。
// 動きなし・ぼかしなし(iPhone で黒くなるため)。写真は号ごとに1枚(約80KB)・画面に近づいてから読む。
import Link from "next/link";
import { LATEST, gouDate, type Gou } from "@/lib/gou";

function Item({ it, i }: { it: Gou["items"][number]; i: number }) {
  const outside = it.href.startsWith("http");
  const inner = (
    <>
      <span aria-hidden className="w-7 shrink-0 pt-0.5 font-mono text-xs text-pink-light/80">{String(i + 1).padStart(2, "0")}</span>
      <span className="min-w-0 flex-1">
        <span className="mr-2 inline-block rounded-sm border border-pink/60 px-1.5 py-px align-[2px] text-[10px] font-bold tracking-wider text-pink-light">
          {it.tag}
        </span>
        <span className="font-bold text-foreground [word-break:auto-phrase] group-hover:text-pink-light">{it.title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted [word-break:auto-phrase]">{it.note}</span>
      </span>
      <span aria-hidden className="shrink-0 pt-0.5 text-sm text-muted group-hover:text-pink-light">→</span>
    </>
  );
  const cls = "group flex gap-2 py-3.5";
  return (
    <li className="border-t border-border first:border-t-0">
      {outside ? (
        <a href={it.href} target="_blank" rel="noopener" className={cls}>{inner}</a>
      ) : (
        <Link href={it.href} className={cls}>{inner}</Link>
      )}
    </li>
  );
}

// 雑誌の裏表紙にある バーコード(飾り。線の太さは決まった並び)
const BARS = [2, 1, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3, 1, 1, 2, 1, 2, 1, 3, 1, 1, 2, 1];
function Barcode() {
  return (
    <span aria-hidden className="flex h-7 items-stretch gap-[1.5px] bg-white px-1 py-1">
      {BARS.map((w, i) => (
        <span key={i} className="bg-black" style={{ width: w * 1.2 }} />
      ))}
    </span>
  );
}

function Cover({ g }: { g: Gou }) {
  const lines = g.items.slice(0, 3);
  const [lead, ...rest] = lines;
  const d = g.date.split("-").map(Number);
  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-black text-white sm:aspect-[5/4]">
      {/* 目玉の写真 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={g.cover}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: g.coverPos ?? "50% 30%" }}
      />
      {/* 字が読めるように、上と下だけ暗く(ぼかしは使わない) */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-black/85 via-black/45 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/95 via-black/60 to-transparent" />

      {/* 題字 */}
      <div className="absolute inset-x-0 top-0 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.35em] text-white/85 sm:text-xs">
          <span>WEEKLY MAGAZINE</span>
          <span className="h-px flex-1 bg-white/40" />
          <span className="tracking-[0.15em]">{d[0]}.{String(d[1]).padStart(2, "0")}.{String(d[2]).padStart(2, "0")}</span>
        </div>
        <p className="mt-1.5 flex items-end gap-2 whitespace-nowrap leading-none">
          <span className="bg-pink px-1.5 pb-1 pt-1.5 text-[min(6.4vw,2.2rem)] font-black leading-none">週刊</span>
          <span className="text-[min(10.2vw,4.4rem)] font-black italic leading-[0.82] tracking-tight [text-shadow:0_3px_0_rgba(0,0,0,0.45)]">
            ROGUE PINK
          </span>
        </p>
      </div>

      {/* 号の丸いしるし */}
      <div className="absolute right-3 top-[28%] flex h-[4.6rem] w-[4.6rem] rotate-[-10deg] flex-col items-center justify-center rounded-full border-2 border-white bg-pink text-center shadow-[0_6px_18px_rgba(0,0,0,0.5)] sm:right-6 sm:h-24 sm:w-24">
        {g.label && <span className="text-[11px] font-black leading-tight sm:text-sm">{g.label}</span>}
        <span className="text-[10px] font-bold leading-none opacity-90 sm:text-xs">No.</span>
        <span className="text-2xl font-black leading-none sm:text-3xl">{g.no}</span>
      </div>

      {/* 見出し */}
      <div className="absolute inset-x-0 bottom-11 px-4 sm:bottom-12 sm:px-6">
        {lead && (
          <div>
            <span className="inline-block bg-pink px-2 py-0.5 text-[11px] font-black tracking-widest">巻頭 ・ {lead.tag}</span>
            <p className="mt-1.5 whitespace-pre-line text-[min(8.4vw,2.6rem)] font-black leading-[1.12] [text-shadow:0_2px_10px_rgba(0,0,0,0.8)]">
              {lead.kao ?? lead.title}
            </p>
          </div>
        )}
        {rest.length > 0 && (
          <ul className="mt-3 space-y-1">
            {rest.map((it, i) => (
              <li key={i} className="flex items-baseline gap-2 text-[min(4.2vw,1.05rem)] font-bold leading-snug [text-shadow:0_1px_6px_rgba(0,0,0,0.9)]">
                <span className="shrink-0 text-[0.75em] text-pink-light">◆ {it.tag}</span>
                <span className="[word-break:auto-phrase]">{it.kao ?? it.title}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 下の帯: 発行日・定価・バーコード */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-white/25 bg-black/70 px-4 py-1.5 sm:px-6">
        <p className="min-w-0 text-[10px] leading-tight text-white/85 sm:text-xs">
          <span className="inline-block">{gouDate(g.date)} 発行</span>{" "}
          <span className="inline-block">毎週金曜日 発売</span>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-[10px] font-bold leading-tight sm:text-xs">定価 0円</span>
          <Barcode />
        </div>
      </div>
    </div>
  );
}

export function GouIssue({ g, top = false }: { g: Gou; top?: boolean }) {
  return (
    <article className="relative overflow-hidden rounded-2xl border border-border bg-background-elevated/80 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)]">
      <Cover g={g} />

      <div className="px-5 pb-4 pt-2 sm:px-7">
        <p className="flex items-center gap-3 pt-3 text-[11px] font-bold tracking-[0.3em] text-pink-light">
          <span>{top ? "今週号の もくじ" : "この号の もくじ"}</span>
          <span className="h-px flex-1 bg-border" />
        </p>
        <ol className="mt-1">
          {g.items.map((it, i) => (
            <Item key={i} it={it} i={i} />
          ))}
        </ol>
        {top && (
          <p className="border-t border-border pt-3 text-center text-xs">
            <Link href="/weekly" className="text-muted underline underline-offset-4 hover:text-pink-light">
              これまでの号(バックナンバー)を見る
            </Link>
          </p>
        )}
      </div>
    </article>
  );
}

export default function WeeklyGou() {
  return <GouIssue g={LATEST} top />;
}
