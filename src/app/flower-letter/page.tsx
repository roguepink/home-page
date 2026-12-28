// 2026-12-05 ノブさん:「フラワーレター」のくわしいページ。トップのカード(FlowerLetterCard)の「見本を見る」から来る。
// 決まったこと(ノブさん 2026-12-05): 無料(12-06 ノブさん「ただいま」は外す・広く知られてから考える・入口として口コミで)。オーダーメイドも相談で受ける(値段は一切書かない)/
//   受付は LINE 公式アカウント「フラワーレター」@453qecwf(12-13 開設)/ふだんは1〜2日でお届け。
// 見本の動画は digital-bouquet(非公開)の tools/letter で作ったものを 1080x1920 のまま(ノブさん「画質が悪い」で 540 から戻した) public/flower-letter/ に置いた。
// 見本の写真は AI で作ったアニメ風の絵(本物の人の写真ではない)。
import type { Metadata } from "next";
import Link from "next/link";
import { mincho, script } from "@/lib/fonts";
import { Kakomi, PAPER_GRID, RinRingLink } from "@/components/flower-letter/Kazari";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { FLOWER_LETTER_LINE_URL } from "@/lib/flower-letter";
import OrderForm from "./OrderForm";
import SampleVideo from "./SampleVideo";
import GenteiSection from "./GenteiSection";


const TITLE = "フラワーレター | ROGUE PINK";
const DESCRIPTION = "つぼみが咲いて、手紙がひらく。LINE でとどく、動く花束のお手紙です。無料でお作りしています。オーダーメイドのご相談も承ります。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: "ROGUE PINK", locale: "ja_JP", type: "website", url: "/flower-letter" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const V = "/flower-letter/";

// 上に大きく出す4本(2026-12-05 ノブさん: クリスマスを一番上に・最初は「妻へ ふだんのありがとう」。子どもへの誕生日はやめる)
// 2026-12-26 ノブさん「クリスマスの飾りを全部外して」→ クリスマスは上の4本から外し、ほかの見本の いちばん下へ
const MAIN = [
  { file: "01_tsuma_himawari", label: "妻へ いつもありがとう", note: "ひまわりの花束・札から出る透けるカード" },
  { file: "03_kekkon_shiro", label: "ご結婚", note: "白とグリーンの花束・札から出るリボンのカード" },
  { file: "05_okaasan_carnation", label: "お母さんへ", note: "カーネーションの花束・札から出る透けるカード" },
  { file: "07_kinenbi_akabara", label: "結婚記念日", note: "赤いバラの花束・札から出る透けるカード" },
];
// ほかの見本
const MORE = [
  { file: "02_tanjoubi_niji", label: "お誕生日", note: "虹色の花・リボンのカード" },
  { file: "04_kekkon_jouhin", label: "ご結婚", note: "上品な花・リボンのカード" },
  { file: "06_okaasan_heart", label: "お母さんへ", note: "ハートの花・リボンのカード" },
  { file: "08_itsumo_wafuu", label: "おばあちゃんへ", note: "和の花束・札から出るリボンのカード" },
  { file: "09_itsumo_akiiro", label: "先輩へ", note: "秋色の花束・札から出るリボンのカード" },
  { file: "10_itsumo_lavender", label: "お友だちへ", note: "ラベンダー・透けるカード" },
  { file: "11_itsumo_jounetsu", label: "お父さんへ", note: "赤い花・リボンのカード" },
  { file: "00_xmas", label: "クリスマス", note: "つぼみと飾りが、豪華に変わる花束・リボンのカード" },
];

function Sample({ file, label, note }: { file: string; label: string; note: string }) {
  return (
    <figure className="overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgba(176,141,74,0.3)]">
      {/* 2026-12-13 ノブさん「カードが前に出すぎて何のお花か分からない」→ 表紙は最後の「ありがとう・おめでとう」の場面(お花が主役)。
          ?v=2 は古い絵が残らないように。再生ボタンは右下(まん中だと ひとことに重なる) */}
      <SampleVideo src={`${V}${file}.mp4`} poster={`${V}${file}.jpg?v=2`} label={label} />
      <figcaption className="px-3 pb-3 pt-2 text-sm leading-snug text-[#3a2a26]">
        <b className="block text-[#8e2c48] [text-wrap:balance]">{label}</b>
        <span className="block text-xs text-[#7a6660] [word-break:auto-phrase] [text-wrap:pretty]">{note}</span>
      </figcaption>
    </figure>
  );
}

function Box({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-24">
      <h2 className={`${mincho.className} flex items-center gap-3 text-2xl font-bold tracking-[0.04em] text-[#5e1a2e] [text-wrap:balance]`}>
        <span aria-hidden className="h-[7px] w-[7px] shrink-0 rotate-45 bg-[#b08d4a]" />
        {title}
      </h2>
      <div className="mt-4 text-[15px] leading-relaxed text-[#4a3832]">{children}</div>
    </section>
  );
}

export default function FlowerLetterPage() {
  const line = FLOWER_LETTER_LINE_URL;
  return (
    <>
      <Header />
      <main className="overflow-x-clip bg-[#fbf6ee] pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-3xl px-6">
          {/* はじめに(2026-12-28 夜 ノブさん「見せ方をおしゃれに統一して、かっこよく」→ トップのカードと同じ「贈り物の紙」にした) */}
          <section className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(165deg,#fffdf8_0%,#fbf4e8_55%,#f4e9d6_100%)] px-6 pb-10 pt-12 text-center shadow-[0_30px_70px_-34px_rgba(60,30,20,0.6),0_0_0_1px_rgba(176,141,74,0.35)] sm:px-12">
            <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40" style={{ backgroundImage: PAPER_GRID }} />
            <Kakomi inset={12} />
            <p className={`${script.className} relative text-[34px] leading-none text-[#b08d4a] sm:text-[44px]`}>Flower Letter</p>
            <h1 className={`${mincho.className} relative mt-2 whitespace-nowrap text-[min(8.6vw,2.6rem)] font-bold leading-tight tracking-[0.04em] text-[#5e1a2e] sm:text-6xl`}>
              フラワーレター
            </h1>
            <p className={`${mincho.className} relative mt-3 whitespace-nowrap text-[min(4.7vw,1.125rem)] font-semibold text-[#6b5a4e] sm:text-xl`}>
              つぼみが咲いて、手紙がひらく。
            </p>
            <p className="relative mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[#4a3832]">
              花束のつぼみが、ゆっくり咲いていきます。満開になると、リボンの札から手紙が出てきて、
              あなたの言葉と写真がひらきます。できあがったら、そのまま LINE で送れます。
            </p>

            <div className="relative mx-auto mt-7 max-w-md border-y border-[#b08d4a]/35 py-4">
              <p className={`${mincho.className} whitespace-nowrap text-[min(5vw,1.25rem)] font-bold text-[#8e2c48]`}>無料でお作りしています</p>
              <p className="mt-2 text-sm leading-relaxed text-[#4a3832]">
                <span className="inline-block">オーダーメイドも承っております。</span>
                <br />
                <span className="inline-block">お花・色・曲・演出など、</span>
                <span className="inline-block">ご希望をうかがってお作りします。</span>
                <br />
                <span className="inline-block">どうぞお気軽にご相談ください。</span>
              </p>
            </div>

            {/* 2026-12-28 ノブさん「全部この中で完結して LINE で貼れる形に」「オーダーメイドは残したい」 */}
            <div className="relative mt-7 flex flex-col items-center gap-3">
              <Link href="/hana" className="inline-flex items-center gap-2 rounded-full bg-[#8e2c48] px-9 py-4 text-lg font-bold text-white shadow-[0_12px_28px_-10px_rgba(94,26,46,0.9)] ring-2 ring-[#e2c690]/70 transition-transform hover:scale-[1.03] motion-reduce:transition-none">
                この場でつくる(無料)
              </Link>
              <a href="#chumon" className="text-sm font-bold text-[#8e2c48] underline decoration-[#b08d4a]/60 underline-offset-4">
                オーダーメイドで頼む
              </a>
            </div>
          </section>

          {/* 送りかたは3つ(2026-12-28 夜)。まん中の一輪は、10本が立体の輪で回る(押すと そのお花で つくれる) */}
          <section className="mt-14">
            <p className={`${script.className} text-center text-[30px] leading-none text-[#b08d4a]`}>Three Ways</p>
            <h2 className={`${mincho.className} mt-1 text-center text-2xl font-bold tracking-[0.06em] text-[#5e1a2e] [text-wrap:balance]`}>えらべる 3つの送りかた</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="relative flex flex-col rounded-[18px] bg-[#fffdf8] p-5 text-center shadow-[0_18px_40px_-30px_rgba(60,30,20,0.6),0_0_0_1px_rgba(176,141,74,0.3)]">
                <p className={`${script.className} text-[22px] leading-none text-[#b08d4a]`}>Bouquet</p>
                <p className={`${mincho.className} mt-1 text-lg font-bold text-[#5e1a2e]`}>花束のお手紙</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${V}01_tsuma_himawari.jpg?v=2`} alt="" width={540} height={960} loading="lazy" className="mx-auto mt-3 aspect-[3/4] w-[62%] rounded-[6px] bg-white object-cover p-1 shadow-[0_12px_24px_-14px_rgba(60,30,20,0.6)] ring-1 ring-[#b08d4a]/45" />
                <p className="mt-3 flex-1 text-[13px] leading-relaxed text-[#5a4640]">お花をえらんで手紙を書くと、すぐに LINE で送れます。家族みんなの手紙を、5通まで。</p>
                <Link href="/hana" className="mt-4 block rounded-full bg-[#8e2c48] py-2.5 text-[14px] font-bold text-white">この場でつくる</Link>
              </div>
              <div className="relative flex flex-col overflow-hidden rounded-[18px] bg-[linear-gradient(165deg,#fffdf8,#f4e9d6)] p-5 text-center shadow-[0_18px_40px_-30px_rgba(60,30,20,0.6),0_0_0_1px_rgba(176,141,74,0.4)]">
                <p className={`${script.className} text-[22px] leading-none text-[#b08d4a]`}>One Flower</p>
                <p className={`${mincho.className} mt-1 text-lg font-bold text-[#5e1a2e]`}>一輪のお返し</p>
                <div className="mt-1">
                  <RinRingLink />
                </div>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-[#5a4640]">お手紙を書くほどでもないときや、お礼のお返しに。お花は10種類、曲は5つから選べます。</p>
                <Link href="/hana#rin" className="mt-4 block rounded-full bg-[#8e2c48] py-2.5 text-[14px] font-bold text-white">一輪をえらぶ</Link>
              </div>
              <div className="relative flex flex-col overflow-hidden rounded-[18px] bg-[radial-gradient(120%_90%_at_50%_0%,#8e2c48,#4a1424)] p-5 text-center text-[#fbf1e4] shadow-[0_18px_40px_-26px_rgba(40,10,20,0.9)]">
                <div aria-hidden className="pointer-events-none absolute inset-[9px] rounded-[10px] border border-[#e2c690]/45" />
                <p className={`${script.className} relative text-[22px] leading-none text-[#e2c690]`}>Order Made</p>
                <p className={`${mincho.className} relative mt-1 text-lg font-bold`}>オーダーメイド</p>
                <p className="relative mt-3 flex-1 text-[13px] leading-relaxed text-[#f3e3d6]">こちらでお作りして、動画のファイルで LINE にお届けします。お花・色・曲・演出など、ご希望をうかがってお作りします。</p>
                <a href="#chumon" className="relative mt-4 block rounded-full bg-[#fffdf8] py-2.5 text-[14px] font-bold text-[#8e2c48]">オーダーメイドで頼む</a>
              </div>
            </div>
          </section>

          {/* 季節の限定版(開催中のときだけ出る) */}
          <GenteiSection />

          {/* 見本 */}
          <Box id="mihon" title="見本">
            <p>音つきで流れます(押すと再生)。名前・写真は見本用です。</p>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {MAIN.map((s) => (
                <Sample key={s.file} {...s} />
              ))}
            </div>
            <p className="mt-8 font-bold text-[#5e1a2e]">ほかの見本</p>
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {MORE.map((s) => (
                <Sample key={s.file} {...s} />
              ))}
            </div>
          </Box>

          {/* たのみかた */}
          <Box title="オーダーメイドの たのみかた">
            <ol className="grid gap-3 sm:grid-cols-3">
              {[
                ["1", "フォームで えらぶ", "下の注文フォームで、お花・手紙の形・曲を1つずつ えらび、手紙を書きます。写真も入れられます。"],
                ["2", "LINE に送る", "「LINE に送る」を押すと、書いた内容が入った LINE がひらきます。あとは送信を押すだけです。"],
                ["3", "LINE でとどく", "ふだんは 1〜2日でお届けします。そのまま相手に送れます。"],
              ].map(([n, t, d]) => (
                <li key={n} className="rounded-2xl bg-white p-4 shadow-[0_0_0_1px_rgba(176,141,74,0.3)]">
                  <span className={`${mincho.className} flex h-9 w-9 items-center justify-center rounded-full bg-[#8e2c48] text-lg font-bold text-white`}>
                    {n}
                  </span>
                  <b className="mt-2 block text-[#3a2a26]">{t}</b>
                  <span className="mt-1 block text-sm text-[#5a4640]">{d}</span>
                </li>
              ))}
            </ol>
          </Box>

          {/* えらべるもの(2026-12-13 ノブさん「統一したい・ごちゃごちゃはダメ」→ 選ぶのは少しだけ。全部の手紙が同じデザインでそろう) */}
          <Box title="えらべるもの">
            <p>注文フォームで、上から順に えらぶだけです。えらんだデザインで、全部の手紙が そろいます。</p>
            <dl className="mt-4 grid gap-3 text-sm">
              {[
                ["お花", "11種類(花束・画面いっぱいの花)+ 季節の限定のお花"],
                ["手紙の形", "リボンのカード・透けるカード・便せんの手紙 + 季節の限定カード"],
                ["色 6種類", "カード・リボン・字の色が そろいます(さくら・きなり×金・みどり・そら・ふじ・くれない)"],
                ["書体 5種類", "やさしい丸文字・かわいい丸文字・手書き風・上品な明朝・えんぴつ手書き"],
                ["曲 13曲", "やさしい曲・明るい曲 + 季節の限定の曲"],
              ].map(([t, d]) => (
                <div key={t} className="rounded-xl bg-white/70 px-4 py-3">
                  <dt className="font-bold text-[#5e1a2e]">{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-[#5a4640]">色と書体は、はじめから お花に合う組が えらんであります。飾り(キラキラなど)と、最後の写真の形は、こちらで お花に合わせて そろえます。</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${V}shotai_iro.jpg`}
              alt="書体5種類と色6種類の見本"
              loading="lazy"
              width={1080}
              height={1780}
              className="mt-5 h-auto w-full rounded-2xl shadow-[0_0_0_1px_rgba(176,141,74,0.3)]"
            />
          </Box>

          {/* 送るもの */}
          <Box title="送っていただくもの">
            <ul className="list-disc space-y-1 pl-5">
              <li>贈る相手のお名前と、送り主のお名前</li>
              <li>言葉(長くても大丈夫です。手紙1枚に 60字くらいまでだと、いちばん読みやすくなります)</li>
              <li>写真(手紙1枚に1枚まで。なくても大丈夫です)</li>
              <li>最後に出る写真(5枚まで。なくても大丈夫です)</li>
              <li>手紙は5枚まで。1枚に 何人かの名前を並べて送ることもできます(例:パパと ママより)。もっと大勢のときは、オーダーメイドでご相談ください</li>
            </ul>
          </Box>

          {/* おねがい */}
          <Box title="おねがい">
            <ul className="list-disc space-y-1 pl-5">
              <li>送っていただいた写真は、お届けしたあとに消します。フォームで入れた写真も、7日で自動で消えます。</li>
              <li>できあがった動画を見本として使わせていただくときは、必ず先にお聞きします。</li>
              <li>ほかの人が撮った写真・アニメのキャラクター・有名人の写真は、お受けできません。</li>
              <li>申し込みが多いときは、受付をお休みすることがあります。お届けが少し遅れることもあります。</li>
            </ul>
          </Box>

          {/* 注文フォーム(2026-12-13)。ノブさん「見本と入力の境目が分からない。どこからが入力か、区切りをちゃんと」
              → 画面の端から端まで色を変えた帯にして、はじめに「ここからご注文」 */}
          <section id="chumon" className="mx-[calc(50%-50vw)] mt-16 scroll-mt-16 bg-[linear-gradient(180deg,#f3e6da,#efdccd)] pb-12 pt-10">
            <div className="mx-auto max-w-3xl px-4 sm:px-6">
              <div className="mb-6 text-center">
                <p className="text-xs font-bold tracking-[0.25em] text-[#5e1a2e]">ORDER MADE</p>
                <h2 className={`${mincho.className} mt-1 text-[min(8vw,2rem)] font-bold text-[#5e1a2e] [text-wrap:balance]`}>オーダーメイドの ご注文</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#4a3832]">
                  <span className="inline-block">こちらでお作りして、</span>
                  <span className="inline-block">動画のファイルで LINE にお届けします。</span>
                  <br />
                  すぐに送りたいときは <Link href="/hana" className="font-bold text-[#5e1a2e] underline underline-offset-4">この場でつくる</Link> が便利です。
                </p>
                <p className="mt-2 text-[15px] leading-relaxed text-[#4a3832]">
                  6つの手順で、えらんで 書くだけです。
                  <br />
                  最後に「LINE に送る」を押すと、注文が届きます。
                </p>
              </div>
              <OrderForm />
            </div>
          </section>

          {/* 受付 */}
          <section className="mt-10 rounded-3xl bg-white px-6 py-8 text-center shadow-[0_0_0_1px_rgba(176,141,74,0.4)]">
            <p className={`${mincho.className} text-2xl font-bold text-[#8e2c48]`}>LINE で相談する</p>
            <p className="mt-2 text-sm text-[#5a4640]">オーダーメイドのご相談・ご質問は、こちらから。</p>
            {line ? (
              <a
                href={line}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#06c755] px-8 py-4 font-bold text-white"
              >
                LINE をひらく
              </a>
            ) : (
              <p className="mt-4 text-[15px] text-[#5a4640]">LINE の受付は、ただいま準備中です。もうしばらくお待ちください。</p>
            )}
            <p className="mt-4 text-xs text-[#8b7570]">ふだんは 1〜2日でお届けします</p>
          </section>

          <p className="mt-10 text-center text-xs leading-relaxed text-[#8b7570]">
            見本の写真は AI で作った絵です。花の動画も AI で作っています。
          </p>
          <p className="mt-6 text-center text-sm">
            <Link href="/" className="text-[#8b7570] underline underline-offset-4 hover:text-[#8e2c48]">
              ROGUE PINK のトップへ
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
