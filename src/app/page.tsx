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
import ObraEternaCard from "@/components/sections/ObraEternaCard";
import ObraShisou from "@/components/sections/ObraShisou";
import ChristmasSpotlight from "@/components/sections/ChristmasSpotlight";
import { IS_SEASON, IS_XMAS } from "@/lib/season";
import XmasDivider from "@/components/season/XmasDivider";
import Snowfall from "@/components/season/Snowfall";
import InstallGate from "@/components/InstallGate";
import XmasCorner from "@/components/season/XmasCorner";
import LightUp from "@/components/season/LightUp";
import SokaiMechaUpdate from "@/components/sections/SokaiMechaUpdate";
import NewWritingNote from "@/components/sections/NewWritingNote";
import FlowerLetterCard from "@/components/sections/FlowerLetterCard";
import Anime30enCard from "@/components/sections/Anime30enCard";
import NanpureBigUpdate from "@/components/sections/NanpureBigUpdate";
import MotionCalm from "@/components/MotionCalm";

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
        {/* 2026-12-10 ノブさん: ナンプレの大型アップデート。キラキラ。12-13 ノブさん: ベルがなったら と入れかえて 2番目に */}
        <section id="nanpure-update" className="mx-auto max-w-2xl px-6 pt-16 sm:pt-24">
          {IS_XMAS && <XmasDivider kind="bauble" />}
          <Reveal>
            <NanpureBigUpdate />
          </Reveal>
        </section>
        {/* 2026-12-07 ノブさん: アニメ「30円の先生」を ホームページの一番上に。連載アニメ はじまります・超短編アニメ・主題歌つきの表紙のカード */}
        <section id="anime-30en" className="mx-auto max-w-xl px-6 pt-16 sm:pt-24">
          {IS_XMAS && <XmasDivider kind="bells" />}
          <Reveal>
            <Anime30enCard />
          </Reveal>
        </section>
        {/* 2026-12-03 ノブさん: 新しい執筆2本を、ホームページのいちばん上に(小さく・可愛らしい札)。
            いちばん新しい日付の執筆を自動で出すので、次に書いたらそれに入れ替わる。30日たつと自動で消える */}
        <section id="new-writing" className="mx-auto max-w-3xl px-6 pt-10 sm:pt-14">
          {IS_XMAS && <XmasDivider kind="star" words="Merry Christmas" />}
          <Reveal>
            <NewWritingNote />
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
        {/* 2026-11-25 ノブさん:「オブラ・エテルナ 始まります」のカードを 居酒屋のカードの下に */}
        <section id="obra-eterna" className="mx-auto max-w-3xl px-6 pt-12 sm:pt-16">
          {IS_XMAS && <XmasDivider kind="snowman" />}
          <Reveal>
            <ObraEternaCard />
          </Reveal>
          {/* 2026-11-25 ノブさん: カードの下に「いまの段階の思想」。執筆の読み上げと同じ形(文章で読める・ノブの声で聞ける・速さ3段) */}
          <Reveal>
            <ObraShisou />
          </Reveal>
        </section>
        {/* 2026-12-02 ノブさん: ゾンビ無双のカードを オブラ・エテルナの下に。「またまたアップデート」(召喚ロボ)の 青と赤のカード */}
        <section id="sokai-update" className="mx-auto max-w-3xl px-6 pt-12 sm:pt-16">
          {IS_XMAS && <XmasDivider kind="bauble" />}
          <Reveal>
            <SokaiMechaUpdate />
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
