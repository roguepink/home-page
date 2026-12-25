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
import ChristmasSpotlight from "@/components/sections/ChristmasSpotlight";
import { IS_SEASON, IS_XMAS } from "@/lib/season";
import XmasDivider from "@/components/season/XmasDivider";
import Snowfall from "@/components/season/Snowfall";
import InstallGate from "@/components/InstallGate";
import XmasCorner from "@/components/season/XmasCorner";
import LightUp from "@/components/season/LightUp";
import FlowerLetterCard from "@/components/sections/FlowerLetterCard";
import Anime30enCard from "@/components/sections/Anime30enCard";
import ObraTopCard from "@/components/sections/ObraTopCard";
import MotionCalm from "@/components/MotionCalm";
import WeeklyGou from "@/components/sections/WeeklyGou";
import HakaiCard from "@/components/sections/HakaiCard";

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
        {/* 開いた瞬間の入り方は C「一本の糸」(2026-10-22 ノブさんが選んだ) */}
        <HeroIntro scene="thread" />
        {/* 2026-12-07 ノブさん: アニメ「30円の先生」を ホームページの一番上に。連載アニメ はじまります・超短編アニメ・主題歌つきの表紙のカード
            2026-12-25 ノブさん: 第4話を公開。「今回はカードを一番上に持って行って」→ 週刊の表紙より上・開いてすぐ下に */}
        <section id="anime-30en" className="mx-auto max-w-xl px-6 pt-16 sm:pt-24">
          <Reveal>
            <Anime30enCard />
          </Reveal>
        </section>
        {/* 2026-12-19 ノブさん「週刊誌のように毎週ホームページを変えていきたい」→ 週刊 ROGUE PINK の いちばん新しい号(中身は src/lib/gou.ts) */}
        <section id="weekly" className="mx-auto max-w-2xl px-6 pt-16 sm:pt-24">
          <Reveal>
            <WeeklyGou />
          </Reveal>
        </section>
        {/* 2026-12-22 ノブさん:「ぜんぶ壊せ!」を 一番上の部分に、新しく入荷しました的なカードで(ちょっとシュールに)。週刊の表紙のすぐ下・カードの いちばん上 */}
        <section id="hakai" className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
          <Reveal>
            <HakaiCard />
          </Reveal>
        </section>
        {/* 2026-12-05 ノブさん:「フラワーレター」を ホームページの一番上に。動く小さめのカード、くわしくは /flower-letter
            2026-12-13 ノブさん: また一番上へ。「新しいサービスをはじめました・すべて無料」の見出しつき */}
        <section id="flower-letter" className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
          <Reveal>
            <FlowerLetterCard />
          </Reveal>
        </section>
        {/* 2026-11-27 ノブさん: 季節もの。クリスマスのカード(MV「ベルがなったら」)。
            2026-12-09 ノブさん: 一番上へ(12-13 ナンプレと入れかえて また一番上に)。開いたときから音なしで流れている(押すと最初から音あり)。
            クリスマスが終わったら、この section を消すだけで下ろせる */}
        <section id="christmas" className="mx-auto max-w-3xl px-6 pt-16 sm:pt-24">
          {IS_XMAS && <XmasDivider kind="candy" />}
          <Reveal>
            <ChristmasSpotlight />
          </Reveal>
        </section>
        {/* 2026-11-19 ノブさん: 上のほうに「居酒屋ノブ」のカード。いまは「ただいま準備中・近日公開予定」。
            開店するときは IzakayaCard(news.json を読んで 次の開店日・マスターの回を出す)に差しかえる */}
        <section id="izakaya" className="mx-auto max-w-3xl px-6 pt-12 sm:pt-16">
          {IS_XMAS && <XmasDivider kind="stocking" />}
          <Reveal>
            <IzakayaComingSoon />
          </Reveal>
        </section>
        {/* 2026-12-18 ノブさん: トップを整理。ナンプレ・ゾンビ無双のお知らせは /games、新しい執筆の札は /writing、
            オブラ・エテルナ(工事のようす・思想)は /obra-eterna にまとめた。トップには まとまった1枚(ObraTopCard)を置き、そこから飛ぶ */}
        <section id="obra-eterna" className="mx-auto max-w-3xl px-6 pt-12 sm:pt-16">
          {IS_XMAS && <XmasDivider kind="snowman" />}
          <Reveal>
            <ObraTopCard />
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
