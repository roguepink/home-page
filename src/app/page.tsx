import BackgroundFX from "@/components/BackgroundFX";
import SparkleTrail from "@/components/SparkleTrail";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroIntro from "@/components/sections/HeroIntro";
import Concept from "@/components/sections/Concept";
import Businesses from "@/components/sections/Businesses";
import Vision from "@/components/sections/Vision";
import Contact from "@/components/sections/Contact";
import FlowingName from "@/components/FlowingName";
import Reveal from "@/components/Reveal";
import IzakayaComingSoon from "@/components/sections/IzakayaComingSoon";
import KonyaIzakayaCard from "@/components/sections/KonyaIzakayaCard";
import KonyaMade from "@/components/sections/KonyaMade";
import { IS_SEASON, IS_XMAS } from "@/lib/season";
import XmasDivider from "@/components/season/XmasDivider";
import Snowfall from "@/components/season/Snowfall";
import InstallGate from "@/components/InstallGate";
import XmasCorner from "@/components/season/XmasCorner";
import LightUp from "@/components/season/LightUp";
import FlowerLetterCard from "@/components/sections/FlowerLetterCard";
import Ep06Card from "@/components/sections/Ep06Card";
import NenmatsuCard from "@/components/sections/NenmatsuCard";
import OshougatsuCard from "@/components/sections/OshougatsuCard";
import ThemeSongCard from "@/components/sections/ThemeSongCard";
import Anime30enCard from "@/components/sections/Anime30enCard";
import HanabiCard from "@/components/sections/HanabiCard";
import ObraTopCard from "@/components/sections/ObraTopCard";
import { SgCorner, SgGoaisatsu, SgKugiri, SgWaku } from "@/components/oshougatsu";
import MotionCalm from "@/components/MotionCalm";
import WeeklyGou from "@/components/sections/WeeklyGou";
import HakaiCard from "@/components/sections/HakaiCard";
import NengaCard from "@/components/sections/NengaCard";
import HanetsukiCard from "@/components/sections/HanetsukiCard";
import OshogatsuTaikaiCard from "@/components/sections/OshogatsuTaikaiCard";
import NanpurePopCard from "@/components/sections/NanpurePopCard";
import NenmatsuShippitsuCard from "@/components/sections/NenmatsuShippitsuCard";
import YuushaCard from "@/components/sections/YuushaCard";
import YuushaKouji from "@/components/sections/YuushaKouji";
import { JUNBI } from "@/components/yuusha/susumi";

export default function Home() {
  return (
    <>
      <BackgroundFX scrollTint />
      <SparkleTrail />
      {/* 季節の着せかえ(src/lib/season.ts)。クリスマス版はページ全体に雪 */}
      {IS_XMAS && <Snowfall />}
      {/* ツリーにさわると ホームページ全体がライトアップ */}
      {IS_SEASON && <LightUp />}
      {/* はじめて来た人に「インストール / このまま見る」(ほかのアプリと同じ画面) */}
      <InstallGate />
      <Header />
      <main>
        {/* 最初の画面: 立体のロゴ(2026-12-26 作りなおし。中身は intro/stage3d.js) */}
        <HeroIntro />
        {/* 2026-12-31 ノブさん「今日の夜10時からオープン。今夜 始めます、の形で一番上に」→ 居酒屋ノブの開店のお知らせ。0時に自分で消える(src/lib/izakaya-konya.ts) */}
        <KonyaIzakayaCard />
        {/* お正月版: キャラクターが 1画面まるごとで ごあいさつ(2026-12-27 ノブさん「今回はメインで挨拶までさせたい」) */}
        <SgGoaisatsu />
        {/* 2027-01-01 ノブさん「ご挨拶の下・すごろくの上に、本年最初の MV・このホームページのテーマソングのカードを。ここだけは お正月モードと違う がっちりした形で。
            お正月モードが終わってからも しばらく置いておく」→ テーマソング「なんでもあり!」。期限は無い(中身は src/lib/theme-song.ts) */}
        <ThemeSongCard />
        {/* 2027-01-01 ノブさん「お正月のすごろくのカードを ホームページの一番上に」→ 30円の先生 お正月すごろく(特別編)。ごあいさつのすぐ下・カードの一番上。
            1月いっぱいで自分で消える(src/lib/anime30en-oshougatsu.ts) */}
        <OshougatsuCard />
        {/* 2026-12-27 ノブさん「ホームページの一番上に 年賀状を作る の入り口を」→ 動く年賀状(/nenga)のカード。1月15日がすぎると自分で消える。
            2027-01-01 ノブさん「すごろくの次に 年賀状のカードを」→ すごろくのすぐ下へ */}
        <NengaCard />
        {/* 2026-12-31 ノブさん「第6話を ホームページにも。今までとちょっと違う感じで、年末なので イメージを変えて」→ 30円の先生 第6話だけの大きな1枚(立体のボールが とびだす)。1月10日が終わると 自分で消える */}
        <Ep06Card />
        {/* 2026-12-30 ノブさん「カードの一番上に。お正月に遊べるアプリ 作ってみました、の形で、3D を駆使して」→ はねつき大勝負。1月15日がすぎると自分で消える */}
        {/* 2026-12-31 ノブさん「年末ということもあって、いつもの執筆の出し方と違って 3D で大きめに。デザインも一新」→ 執筆「くだらない話が、宝物だ」の大きな1枚。1月15日がすぎると自分で消える */}
        <NenmatsuShippitsuCard />
        {/* 2027-01-01 ノブさん「お正月用の3つのゲームを ひとまとめにしたアプリを、1つのカードで。ちょっと可愛らしく」→ お正月 ゲーム大会。
            はねつきの すぐ上(お正月のゲームを 並べる)。1月15日がすぎると自分で消える。ゲーム一覧(/games)には残る */}
        <OshogatsuTaikaiCard />
        <HanetsukiCard />
        {/* 2026-12-31 ノブさん「羽子板のカードの下に。なんと ナンプレのアプリが ものすごいアップデートをしました、の形で。新しい仕組みを 3D で」→ やさしいナンプレの大型アップデート */}
        <NanpurePopCard />
        {/* 2026-12-30 ノブさん「羽子板アプリの1個下に。伝説の あのアプリが 3D になって帰ってきた、みたいな ちょっと大げさな形で。3D のイメージのカードで」→ ゆうしゃの たいれつ */}
        {/* 作り込みの間は 中に入れない(切りかえは yuusha/susumi.ts の JUNBI) */}
        {JUNBI ? <YuushaKouji /> : <YuushaCard />}
        {/* 2026-12-26 ノブさん「カードは B で」: 年末だけの特別な1枚を 一番上に(主題歌 大みそか版の MV)。並びは 年末の MV → 花火 → 30円の先生。
            中身と おわる日は src/lib/anime30en-nenmatsu.ts(大みそかが終わると 自分で消える) */}
        <NenmatsuCard />
        {/* お正月版(1月1日0時〜10日)のコーナー: 獅子舞・おみくじ */}
        <SgCorner />
        {/* 2026-12-26 ノブさん: 年末は「一番上に 30円の先生の年末 MV → その次に オブラ・エテルナの花火」の順にしたい。
            年末 MV は 30円の先生の会話が 上の anime-30en に入れる。花火のカードは ここ(#hanabi)。ノブさん「動画を YouTube に貼って見せる形」「1月10日まで」→ 中身は src/lib/hanabi.ts
            (YouTube の番号が入るまで・1月10日をすぎたら カードは自分で消える。section の すき間も出ないよう カードの中に入れた) */}
        <HanabiSection />
        {/* 2026-12-07 ノブさん: アニメ「30円の先生」を ホームページの一番上に。連載アニメ はじまります・超短編アニメ・主題歌つきの表紙のカード
            2026-12-25 ノブさん: 第4話を公開。「今回はカードを一番上に持って行って」→ 週刊の表紙より上・開いてすぐ下に */}
        <section id="anime-30en" className="mx-auto max-w-xl px-6 pt-16 sm:pt-24">
          <Reveal>
            <SgWaku mon="seigaiha" kanji="笑">
              <Anime30enCard />
            </SgWaku>
          </Reveal>
        </section>
        {/* 2026-12-19 ノブさん「週刊誌のように毎週ホームページを変えていきたい」→ 週刊 ROGUE PINK の いちばん新しい号(中身は src/lib/gou.ts) */}
        <section id="weekly" className="mx-auto max-w-2xl px-6 pt-16 sm:pt-24">
          <SgKugiri e="hitsuji" />
          <Reveal>
            <SgWaku mon="asanoha" kanji="福">
              <WeeklyGou />
            </SgWaku>
          </Reveal>
        </section>
        {/* 2026-12-22 ノブさん:「ぜんぶ壊せ!」を 一番上の部分に、新しく入荷しました的なカードで(ちょっとシュールに)。週刊の表紙のすぐ下・カードの いちばん上 */}
        <section id="hakai" className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
          <Reveal>
            <SgWaku mon="ichimatsu" kanji="祓">
              <HakaiCard />
            </SgWaku>
          </Reveal>
        </section>
        {/* 2026-12-05 ノブさん:「フラワーレター」を ホームページの一番上に。動く小さめのカード、くわしくは /flower-letter
            2026-12-13 ノブさん: また一番上へ。「新しいサービスをはじめました・すべて無料」の見出しつき */}
        <section id="flower-letter" className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
          <SgKugiri e="ume" />
          <Reveal>
            <SgWaku mon="shippo" kanji="縁">
              <FlowerLetterCard />
            </SgWaku>
          </Reveal>
        </section>
        {/* 2026-12-26 ノブさん: クリスマスが終わったので「ベルがなったら」のカード(ChristmasSpotlight)はトップから外した。MV は /music に載っている。
            来年また出すときは ChristmasSpotlight の section を ここに もどす */}
        {/* 2026-11-19 ノブさん: 上のほうに「居酒屋ノブ」のカード。いまは「ただいま準備中・近日公開予定」。
            開店するときは IzakayaCard(news.json を読んで 次の開店日・マスターの回を出す)に差しかえる */}
        <KonyaMade>
        <section id="izakaya" className="mx-auto max-w-3xl px-6 pt-12 sm:pt-16">
          {IS_XMAS && <XmasDivider kind="stocking" />}
          <Reveal>
            <SgWaku mon="yagasuri" kanji="宴">
              <IzakayaComingSoon />
            </SgWaku>
          </Reveal>
        </section>
        </KonyaMade>
        {/* 2026-12-18 ノブさん: トップを整理。ナンプレ・ゾンビ無双のお知らせは /games、新しい執筆の札は /writing、
            オブラ・エテルナ(工事のようす・思想)は /obra-eterna にまとめた。トップには まとまった1枚(ObraTopCard)を置き、そこから飛ぶ */}
        <section id="obra-eterna" className="mx-auto max-w-3xl px-6 pt-12 sm:pt-16">
          <SgKugiri e="tsuru" />
          {IS_XMAS && <XmasDivider kind="snowman" />}
          <Reveal>
            <SgWaku mon="kikko" kanji="夢">
              <ObraTopCard />
            </SgWaku>
          </Reveal>
        </section>
        {/* クリスマス版: ツリー・プレゼント・カウントダウン・絵本の絵 */}
        {IS_SEASON && <XmasCorner />}
        <Concept />
        <Businesses />
        <Vision />
        <Contact />
        <FlowingName />
      </main>
      <Footer />
      {/* ずっと動きつづける物を止める係(2026-12-10 軽くする) */}
      <MotionCalm />
    </>
  );
}

// 花火のカード(#hanabi)。上のすき間はカードの中で作る(カードが出ないときは すき間も出ない。古い iPhone で動かない :has は使わない)
function HanabiSection() {
  return (
    <div id="hanabi" className="mx-auto max-w-xl px-6">
      <HanabiCard />
    </div>
  );
}
