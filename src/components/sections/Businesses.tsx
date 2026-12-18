import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import NovelSpotlight from "@/components/sections/NovelSpotlight";
import NewGameSpotlight from "@/components/sections/NewGameSpotlight";
import BusinessCard, {
  type BusinessLatest,
  type BusinessStat,
  type BusinessStatus,
} from "@/components/sections/BusinessCard";
import type { BusinessIconName } from "@/components/BusinessIcon";
import { WRITING_ENTRIES } from "@/app/writing/entries";
import { JOURNAL_ENTRIES } from "@/app/journal/entries";
import { MUSIC_ENTRIES } from "@/app/music/entries";
import { APP_ENTRIES, TOOL_ENTRIES } from "@/app/apps/entries";
import { TRAVEL_ENTRIES } from "@/app/travel/entries";
import { PV_ENTRIES } from "@/app/pv/entries";
import { GAME_ENTRIES } from "@/app/games/entries";

export type Product = {
  label: string;
  url: string;
};

type Business = {
  title: string;
  description: string;
  icon: BusinessIconName;
  status: BusinessStatus;
  stat?: BusinessStat;
  stat2?: BusinessStat;
  latest?: BusinessLatest;
  products?: Product[];
};

// 制作日誌の最新は、日付で決める(配列の並び順に頼らない)
const LATEST_JOURNAL = [...JOURNAL_ENTRIES].sort((a, b) =>
  b.date.localeCompare(a.date),
)[0];

// 一番いま見せたいもの。横いっぱいで出す。
// 映画が完成したら、ここを別の事業に差し替えるだけでトップの顔が変わる
const FEATURED: Business = {
  title: "映像制作",
  description:
    "AI映像生成を使った映画を制作中。完成した作品だけでなく、作る過程も見せていきます。",
  icon: "film",
  status: "wip",
  stat: { value: JOURNAL_ENTRIES.length, unit: "本の制作日誌" },
  latest: LATEST_JOURNAL
    ? { title: LATEST_JOURNAL.title, date: LATEST_JOURNAL.date }
    : undefined,
  products: [{ label: "映画の制作日誌を読む", url: "/journal" }],
};

const BUSINESSES: Business[] = [
  {
    title: "執筆",
    description:
      "素直に思ったことを、そのまま残していく場所。映画を作りながら考えたことも、それ以外のことも。",
    icon: "pen",
    status: "live",
    stat: { value: WRITING_ENTRIES.length, unit: "本 公開中" },
    products: [{ label: "執筆を読む", url: "/writing" }],
  },
  {
    title: "音楽",
    description:
      "自分にしか出せない表現で、心を動かす音楽を届けます。できた曲は、ここにどんどん増えていきます。",
    icon: "music",
    status: "live",
    stat: { value: MUSIC_ENTRIES.length, unit: "曲 公開中" },
    products: [{ label: "音楽を聴く", url: "/music" }],
  },
  {
    // 2026-10-19 ノブさん: 旅の隣に「ハンターカブ PV」。数が少ないうちはカードは1枚のまま、ボタンで別々のページへ
    title: "旅 ／ ハンターカブ PV",
    // ⚠ 説明文はこちらで書いた仮のもの。ノブさんの言葉が来たら差し替える
    description:
      "旅先で撮った写真を、自分で作った曲にのせて、一本の映像に。行った場所が、ここに増えていきます。愛車のハンターカブで作った PV も。",
    icon: "travel",
    status: "live",
    // 2026-10-19 ノブさん: 「旅 3本 公開中 ／ PV 2本 公開中」と右に並べる。PV は本編とショートで2本と数える
    stat: { label: "旅", value: TRAVEL_ENTRIES.length, unit: "本 公開中" },
    stat2: {
      label: "PV",
      value: PV_ENTRIES.reduce((n, e) => n + 1 + (e.shortsId ? 1 : 0), 0),
      unit: "本 公開中",
    },
    products: [
      { label: "旅の映像を見る", url: "/travel" },
      { label: "ハンターカブ PV を見る", url: "/pv" },
    ],
  },
  {
    title: "アプリ開発",
    description:
      "誰でも自由に、簡単に使えるアプリを。社会に本当に役立つプロダクトをつくります。",
    icon: "app",
    status: "live",
    // 「やめる・減らす」の4本 + 便利な道具
    stat: { value: APP_ENTRIES.length + TOOL_ENTRIES.length, unit: "本 公開中" },
    // アプリは名前が似ていて説明が要るので、ボタンを並べずに一覧ページへ送る
    products: [{ label: "アプリを使ってみる", url: "/apps" }],
  },
  {
    title: "ゲーム",
    // ⚠ 説明文はこちらで書いた仮のもの。ノブさんの言葉が来たら差し替える
    description:
      "ブラウザで開けば、すぐ遊べるゲーム。森で毒キノコ退治、山道のバイクレース、工場でイジワルおばさんをこらしめるハリセンのパトロール、勇者の一行で魔王に挑む昔のRPGふうのシューティング。",
    icon: "game",
    status: "live",
    stat: { value: GAME_ENTRIES.length, unit: "本 公開中" },
    products: [{ label: "ゲームで遊ぶ", url: "/games" }],
  },
  {
    // 2026-12-18 ノブさん: トップにあったオブラ・エテルナのカードと思想は /obra-eterna にまとめた。ここが入口
    title: "オブラ・エテルナ",
    description:
      "完成しない建物を、建てはじめました。中に何が生まれるのかは、まだ秘密。建っていく様子を、少しずつお見せします。",
    icon: "cycle",
    status: "wip",
    products: [{ label: "オブラ・エテルナを見る", url: "/obra-eterna" }],
  },
  {
    title: "アパレル",
    description: "Tシャツなど、想いを乗せたプロダクトを形にして届けます。",
    icon: "shirt",
    status: "soon",
  },
];

// 締めの1枚。他の事業を包む考え方なので、横いっぱいで静かに置く
const CLOSING: Business = {
  title: "エコシステム",
  description:
    "生まれた利益を、また誰かのために使う。「ありがとう」がめぐる仕組みをつくります。",
  icon: "cycle",
  status: "soon",
};

export default function Businesses() {
  return (
    <section id="businesses" className="mx-auto max-w-5xl px-6 py-32 sm:py-40">
      {/* 2026-11-19 ノブさん: 見出しの英語を BUSINESSES → PROJECTS に */}
      <SectionHeading eyebrow="PROJECTS" title="やっていくこと">
        <p className="mx-auto mt-6 max-w-xl text-center text-sm leading-loose text-muted sm:text-base">
          {/* 2026-11-19 ノブさん: 「商売」→「夢」の文に(A案) */}
          ひとりが、ひとつの夢しか追えない時代は終わりました。
          {"ひとりで、いくつもの「ありがとう」を生み出していきます。"}
        </p>
      </SectionHeading>

      <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* 2026-11-08 ノブさん: 初めての小説を いちばん上に、ひときわ目立つ形で */}
        <Reveal className="sm:col-span-2 mb-6">
          <NovelSpotlight />
        </Reveal>

        {/* 2026-11-13〜11-27 ここにニューシングル「心上等」の大きなカード(NewSingleSpotlight)があった。
            2026-11-27 ノブさん: カードから外して、音楽ページの MV の並びにふつうに入れる(もう入っている) */}

        {/* 2026-11-14 ノブさん: ニューシングルの1つ下に、ニューゲーム(新入荷)。2026-11-17 いまは爽快ゾンビ無双の「大型アップデート」のカード */}
        <Reveal className="sm:col-span-2 mb-6">
          <NewGameSpotlight />
        </Reveal>

        {/* 2026-11-15〜12-03 ここに執筆の新しいのを知らせる小さな札(NewWritingNote)があった。
            2026-12-03 ノブさん: ホームページのいちばん上(page.tsx の new-writing)へ引っ越し */}

        <Reveal className="h-full sm:col-span-2">
          <BusinessCard {...FEATURED} featured />
        </Reveal>

        {BUSINESSES.map((item, index) => (
          <Reveal
            key={item.title}
            // 数が奇数のときに最後の1枚が半分だけ残らないようにする
            className={`h-full ${
              BUSINESSES.length % 2 === 1 && index === BUSINESSES.length - 1
                ? "sm:col-span-2"
                : ""
            }`}
          >
            <BusinessCard {...item} />
          </Reveal>
        ))}

        <Reveal className="h-full sm:col-span-2">
          <BusinessCard {...CLOSING} />
        </Reveal>
      </div>
    </section>
  );
}
