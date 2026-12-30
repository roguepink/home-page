import { JUNBI } from "@/components/yuusha/susumi";

export type GameEntry = {
  slug: string;
  /** カードの上に小さく出る、どんな遊びかの一言 */
  eyebrow: string;
  name: string;
  /** 名前の下に小さく出す、日本語の読み(英語の名前のときだけ) */
  subName?: string;
  description: string;
  /** 3つまで。多いと読まれない */
  features: string[];
  /** どの端末で遊べるか */
  devices: string;
  /** ゲーム本体のアドレス。public/games/<slug>/ に置いてある */
  url: string;
  /** カードの絵(ゲームのタイトル画面を撮ったもの) */
  cover: string;
  coverAlt: string;
  /** 一覧に出すアイコン。ゲームに付いているものを使う。
   *  ⚠ キノコ・ゆうしゃ・ジャンケンには無かったので、こちらで描いた仮のもの(icon.svg) */
  icon: string;
  /** 作り込み中で 中に入れないとき、「あそぶ」の代わりに出す言葉 */
  junbi?: string;
  /** ホームページに載せた日(YYYY-MM-DD)。一覧はこの日付の新しい順に自動で並ぶ(src/lib/newest.ts) */
  published: string;
};

// ★ ゲーム本体は、別のリポジトリで作っている(2026-10-03 ノブさんの依頼で載せた)
//   どくキノコ大作戦 … roguepink/kinokogame の index.html(main 53f38d6 の時点、2026-10-13 ccr-8a172091-2s3l7k 840d12e の「画面を離れたら音を止める」版に更新)
//   ACORN DIRT GP    … roguepink/game の一式(main ef344e0 の時点)
//     ※ 2026-10-13、写しの index.html に直接「画面を離れたら音を止める」を足した。向こうは「GRIT TRAIL」に名前が変わった新しい版で、入れ替えはノブさんに確認してから
//   ハリセン工場パトロール … roguepink/ijiwarugame の一式(8d3fab9 の時点・2026-10-04 追加、10-06 「おばさんたたき」入りに更新、10-13 86ef968 の「画面を離れたら音を止める」版に更新)
//     ※ このリポジトリには main が無く、作業ブランチ ccr-c2fbf1da-40k3tk だけ
//   TETORISU     … roguepink/TETORISU の一式(main e19fe01 の時点・2026-10-06 追加、その後 iPhone の案内・敵の弾の調整・テトロミノの機体とぷよらしい敵に更新、10-13 81828a0 の「画面を離れたら音を止める」版に更新)
//   ゆうしゃの たいれつ … roguepink/dorakue の index.html(main d39b574 の時点・2026-10-13 追加、同日 章クリアで生き返る・蘇生呪文・裏の調整、タイトルで表と裏を選べる、裏の「いなずまぎり」、MP上限とボスHPの調整、ボスの裏側に回り込めない仕組み、画面を離れたら音を止めるに更新)
//     ※ 2026-12-30 から 3D 版(three.js 同梱・ファイルが多い)。むかしの版は classic/ に残してある。写しは自動の係が置きなおす。向こうは https://roguepink.github.io/dorakue/ でも遊べる
//     ※ sora.webp・s1〜s3.webp・poster.webp は トップのカード(YuushaCard)だけで使う絵
//   たたいて かぶって ジャンケンポン! … roguepink/janken の index.html(claude/rock-paper-scissors-battle-game-198dic 205f8d0 の時点・2026-10-13 追加)
//     ※ 1ファイルで完結。src/ から scripts/build.js で作った index.html だけでよい
//   爽快ゾンビ無双 … roguepink/sokai(2026-10-22 追加)。ファイルが多く(three.js 同梱・60本近い js)よく更新するので、
//     写しは置かず https://roguepink.github.io/sokai/ を直接開く。ここにあるのはカードの絵とアイコンだけ
//   ドミノ ラッシュ … roguepink/domino(2026-10-27 追加)。ファイルが多い(three.js 同梱)ので、sokai と同じく
//     写しは置かず https://roguepink.github.io/domino/ を直接開く。ここにあるのはカードの絵とアイコンだけ
//   最強おばあ … roguepink/obaa(2026-10-28 追加)。よく更新するので sokai と同じく
//     写しは置かず https://roguepink.github.io/obaa/ を直接開く。ここにあるのはカードの絵とアイコンだけ
//   侍無双 … roguepink/musou(2026-11-10 追加)。よく更新するので sokai と同じく
//     写しは置かず https://roguepink.github.io/musou/ を直接開く。ここにあるのはカードの絵とアイコンだけ
//   こっち見ないで!だるま落とし … roguepink/daruma(2026-11-14 追加)。よく更新するので sokai と同じく
//     写しは置かず https://roguepink.github.io/daruma/ を直接開く。ここにあるのはカードの絵・アイコン・トップの告知の絵だけ
//   勇者へっぽこの小さな冒険 … roguepink/heppoko(2026-11-15 追加)。よく更新するので daruma と同じく
//     写しは置かず https://roguepink.github.io/heppoko/ を直接開く。ここにあるのはカードの絵・アイコン・トップの告知の絵だけ
//   殴られ屋 … roguepink/nagurare(2026-11-18 追加)。よく更新するので daruma と同じく
//     写しは置かず https://roguepink.github.io/nagurare/ を直接開く。ここにあるのはカードの絵・アイコン・トップの告知の絵(poster・nobu)だけ
//   新春 はねつき大勝負 … roguepink/hanetsuki(2026-12-30 追加)。写しは置かず
//     https://roguepink.github.io/hanetsuki/ を直接開く。ここにあるのはカードの絵とアイコンだけ
//   やさしいナンプレ … roguepink/nanpure の一式(main 5b7092d の時点・2026-10-20 追加、12-09 ごほうび(日本一周の絵はがき・季節のイベント・なかまの庭)入りに更新)
//     ※ 更新は scripts/sync-game-copy.sh nanpure nanpure で一式を置きなおす(遊んだ記録を残すため、リンクには切りかえない)。manifest.webmanifest sw.js アイコン4つも一緒に。向こうは https://roguepink.github.io/nanpure/ でも遊べる
//
//   ここにあるのは「写し」。★ 2026-12-09 から、Mac の自動の係(~/.claude/scripts/homepage-games-sync.sh・30分ごと)が
//   本物の今の版で public/games/<slug>/ を置きなおす(一覧は scripts/games-sync.json。手で今すぐは python3 scripts/sync-games.py)。
//   写しで新しく載せたら games-sync.json に1行足す。基本は写しにせず、本物の github.io へのリンクで載せる。
//   (キノコは src/ から作った index.html だけでよい。バイクは icons/ vendor/
//    manifest.webmanifest sw.js も一緒に。ハリセンと TETORISU は icons/ manifest.webmanifest sw.js も一緒に)
//
// ⚠ 説明文はこちらで書いた仮のもの。ノブさんの言葉が来たら差し替える
//
// 新しいゲームは配列のどこに足してもよい。published(載せた日)を必ず書く。画面では新しい順に自動で並ぶ
export const GAME_ENTRIES: GameEntry[] = [
  {
    slug: "kinoko",
    published: "2026-10-03",
    icon: "/games/kinoko/icon.svg",
    eyebrow: "森の おそうじアクション",
    name: "どくキノコ大作戦",
    description:
      "森にはえた毒キノコを、インクの水鉄砲でうちまくって、きれいにしていくゲームです。制限時間は3分。森の形は、毎日かわります。",
    features: [
      "うさぎやリスにさわると、仲間になって一緒に戦ってくれる",
      "時間がたつと夕方から夜へ。夜は毒キノコが光って見える",
      "ステージ1でランクB以上を取ると、ステージ2「まち」が遊べる",
    ],
    devices: "パソコン・スマホ",
    url: "/games/kinoko/index.html",
    cover: "/games/kinoko/cover.jpg",
    coverAlt:
      "どくキノコ大作戦のタイトル画面。森の中に、赤やむらさきのキノコがはえている",
  },
  {
    slug: "acorn",
    published: "2026-10-03",
    icon: "/games/acorn/icons/icon-192.png",
    eyebrow: "オフロードの バイクレース",
    name: "GRIT TRAIL",
    subName: "グリット・トレイル",
    description:
      "岩・倒木・川・泥だらけの山道を、オフロードバイクでゴールまで走る3Dのレースゲームです。谷にかかるつり橋、トンネル、大ジャンプ台がある立体のコースを6台で走り、2位以内に入ると次のステージへ。全10ステージで、進むほどライバルが速くなります。",
    features: [
      "押している間だけ加速、離すと減速。障害物をよけて走るほど速い",
      "つり橋・谷越えジャンプ・トンネル・火の輪。カーブでは道ごと傾く",
      "空中で宙返りを決めるとブースト。ライダーの目線にも切り替えられる",
      "開くと、まずコンピューターどうしのレースが流れる。何か押せば自分で走れる",
    ],
    devices: "パソコン・スマホ(横向き)",
    url: "/games/acorn/index.html",
    cover: "/games/acorn/cover.jpg",
    coverAlt:
      "GRIT TRAILのタイトル画面。赤土の谷で、赤いオフロードバイクが火の輪の横で宙返りしている",
  },
  {
    slug: "harisen",
    published: "2026-10-04",
    icon: "/games/harisen/icons/icon-192.png",
    eyebrow: "工場の パトロールアクション",
    name: "ハリセン工場パトロール",
    description:
      "白菜とキャベツの工場で、サボる人・悪口を言う人・じゃまする人を見つけて、ハリセンでたたいて改心させるゲームです。みんなマスクと白い服で、見えるのは目元だけ。最後には、イジワルおばさんがやってきます。",
    features: [
      "目つきと動きで、まじめな人と悪い人を見分ける。まじめな人をたたくとマイナス",
      "ジャンボハリセン、ビリビリハリセンが床に落ちている",
      "ステージは3つ。進むほど工場が広く、おばさんも強くなる",
    ],
    devices: "パソコン・スマホ(横向き)",
    url: "/games/harisen/index.html",
    cover: "/games/harisen/cover.jpg",
    coverAlt:
      "ハリセン工場パトロールのタイトル画面。マスク姿の、まじめな人・わるい人・おばさんの顔が並んでいる",
  },
  {
    slug: "tetorisu",
    published: "2026-10-06",
    icon: "/games/tetorisu/icons/icon-192.png",
    eyebrow: "横スクロールの シューティング",
    name: "TETORISU",
    subName: "テトリス",
    description:
      "かわいい飛行機に乗って、テトリスのブロックの形をした弾で、ぷよぷよのような敵を打ちぬくシューティングです。同じ色の敵がとなりにいると、まとめてはじけて「れんさ」になります。",
    features: [
      "武器はブロックの形で10種類。まっすぐ飛ぶ武器ほど強く、広がる武器や追いかける武器は弱め",
      "機体のまわりに、小さなお供が4つまでついて、ハートのミサイルで手伝ってくれる",
      "ステージは8つ。空、お菓子の海、神社、夜の街、火山、洞窟、オーロラ、ブロックの世界",
    ],
    devices: "パソコン・スマホ(横向き)",
    url: "/games/tetorisu/index.html",
    cover: "/games/tetorisu/cover.jpg",
    coverAlt:
      "TETORISUのタイトル画面。カラフルなブロックの文字のまわりに、赤や青や緑のぷよのような敵が浮かんでいる",
  },
  {
    slug: "yuusha",
    published: "2026-12-30",
    icon: "/games/yuusha/icon-192.png",
    eyebrow: JUNBI ? "ただいま 作り込み中です" : "走って、飛ぶ 3D シューティング",
    junbi: JUNBI ? "作り込み中(まだ 遊べません)" : undefined,
    name: "ゆうしゃの たいれつ",
    description:
      "ドット絵だった勇者たちが、3Dになって帰ってきました。勇者・戦士・魔法使い・僧侶の4人で地面を走って強くなり、そのまま空へ飛び立って、魔王の城をめざします。攻撃は自動。指でなぞって動かすだけです。全部で10のステージ。クリアすると、裏ステージが開きます。",
    features: [
      "走っている間に門をくぐって力を集め、その力のまま空で戦う",
      "巨大なボスは、おもてと うらで40体。こわいのに、どこか かわいい魔物も待っている",
      "集めたお金で武器をきたえ、仲間を入れかえられる。むかしの2D版も、中から遊べる",
    ],
    devices: "パソコン・スマホ(縦向き)",
    url: "/games/yuusha/index.html",
    cover: "/games/yuusha/cover.jpg",
    coverAlt:
      "ゆうしゃの たいれつの絵。夕焼けの雲の上を、勇者・戦士・魔法使い・僧侶が、魔王の城へ向かって飛んでいく",
  },
  {
    slug: "janken",
    published: "2026-10-13",
    icon: "/games/janken/icon.svg",
    eyebrow: "リングの上の じゃんけん対決",
    name: "たたいて かぶって ジャンケンポン!",
    description:
      "じゃんけんに勝ったら右のボタンでピコピコハンマーやハリセンで相手の頭をたたき、負けたら左のボタンでヘルメットをかぶって守ります。先にHPがなくなったほうの負け。ステージが進むほど相手は悪者になり、会場のお客さんも増えていきます。",
    features: [
      "武器と防具は5種類ずつ。重い武器ほど強いけれど遅く、ガードの上からもダメージが通る",
      "相手は10人。いたずらっ子から始まり、ヤンキー、覆面レスラー、最後は大魔王",
      "むずかしさは3段階。男性か女性を選ぶと、相手も同じになる",
    ],
    devices: "パソコン・スマホ(縦向き)",
    url: "/games/janken/index.html",
    cover: "/games/janken/cover.jpg",
    coverAlt:
      "たたいて かぶって ジャンケンポン!の画面。まん中にタイトル画面、左に満員の会場とリング、右にフライパンで大魔王をたたいた場面",
  },
  {
    slug: "nanpure",
    published: "2026-10-20",
    icon: "/games/nanpure/icon-192.png",
    eyebrow: "ねこと いっしょの 数字パズル",
    name: "やさしいナンプレ",
    description:
      "たて・よこ・太い線の四角に、1〜9の数字を1つずつ入れていく、定番のナンプレ(数独)です。スマホに慣れていない方でも、説明なしですぐ遊べるように作りました。大きなボタンを押すだけで始まり、ステージ1はとても簡単。少しずつ難しくなっていきます。",
    features: [
      "まちがえても赤く出てすぐ消えるだけ。こまったら、ヒントが理由つきで1マス教えてくれる",
      "ステージに終わりはなく、同じ問題は二度と出ない。数字の並びは、左右や点対称のきれいな形",
      "ねこが応援してくれて、3面クリアするごとに動物の「なかま」がふえる",
    ],
    devices: "スマホ・タブレット・パソコン",
    url: "/games/nanpure/index.html",
    cover: "/games/nanpure/cover.jpg",
    coverAlt:
      "やさしいナンプレの画面。まん中にねこのいるタイトル画面、左にヒントで数字が入った盤面、右に星2つのクリア画面",
  },
  {
    slug: "sokai",
    published: "2026-10-22",
    icon: "/games/sokai/icon-192.png",
    eyebrow: "3Dの ゾンビ無双アクション",
    name: "爽快ゾンビ無双",
    description:
      "最初から最強で、絶対に死なない主人公になって、押しよせるゾンビの大群をなぎ倒し続ける3Dアクションです。近くの敵は自動で剣が斬り、撃つボタンを押している間は、どの武器も撃ちっぱなし。終わりはなく、飽きるまで遊べます。",
    features: [
      "マシンガン・ロケット・チェーンソー・空爆・隕石など、31種類の武器が最初から全部使える",
      "町・森・港・遊園地・空港まで広がるマップ。建物の中でも戦え、昼と夜・天気も移り変わる",
      "見下ろし・肩越し・一人称の3つの視点。倒すほどたまる「無双モード」とボス戦",
    ],
    devices: "スマホ(横向き)・パソコン",
    url: "https://roguepink.github.io/sokai/",
    cover: "/games/sokai/cover.jpg",
    coverAlt:
      "爽快ゾンビ無双のタイトル画面。夕暮れの町で、爆発の光の中にゾンビの群れと倒れたゾンビが見える",
  },
  {
    slug: "domino",
    published: "2026-10-27",
    icon: "/games/domino/icon-192.png",
    eyebrow: "ドミノの にげきりアクション",
    name: "ドミノ ラッシュ",
    description:
      "走ると、うしろにドミノが1枚ずつ並んでいきます。少しすると、そのドミノがパタパタと倒れはじめ、うしろから追いかけてきます。つかまらないように逃げきって、ゴールの大きなドミノを倒すゲームです。全部で100ステージ。",
    features: [
      "操作は2つだけ。画面の左をなぞって左右に動き、右のボタンでジャンプ",
      "10のワールドごとに新しい仕掛け。数がふえる門、スイッチで開く門、穴をこえる橋ドミノ、ばくだん",
      "波がすぐうしろに迫っても、にげきれば「セーフ!」。クリアすると、空から列が全部倒れていくのを見られる",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/domino/",
    cover: "/games/domino/cover.jpg",
    coverAlt:
      "ドミノ ラッシュの画面。まん中にカラフルなドミノの文字のタイトル画面、左にうしろからドミノの波が迫る場面、右に虹色のドミノの列を空から見たリプレイ",
  },
  {
    slug: "obaa",
    published: "2026-10-28",
    icon: "/games/obaa/icon-192.png",
    eyebrow: "おばあの こらしめアクション",
    name: "最強おばあ 〜杖でこらしめ道中〜",
    description:
      "最強のおばあが、まっすぐ続く道を進みながら、歩きスマホや詐欺、あおり運転、そして宇宙人まで、杖でこらしめていくゲームです。悪者にはびくともしないのに、小石や空き缶につまずくと、そこでおしまい。全部で100ステージ。",
    features: [
      "杖ボタンを押しっぱなしで、みかんや入れ歯を投げてボスに当てる。投げる物は10種類",
      "ゲージがたまると必殺技。隕石・お説教ビーム・孫たち大集合など10種類から、何が出るかはお楽しみ",
      "かんたん・ふつう・むずかしいの3つのモード。行ったステージから続きを遊べる",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/obaa/",
    cover: "/games/obaa/cover.jpg",
    coverAlt:
      "最強おばあの画面3枚。雪の温泉街でボスにみかんを投げる場面、竜宮城で必殺技のお説教ビームを出す場面、宇宙で100面のボス「悪の大黒幕」と戦う場面",
  },
  {
    slug: "musou",
    published: "2026-11-10",
    icon: "/games/musou/icon-192.png",
    eyebrow: "合戦の 大軍なぎ倒しアクション",
    name: "侍無双",
    description:
      "奥から押し寄せる敵の大軍を、門をくぐって仲間を増やしながら、なぎ倒していく合戦ゲームです。指で左右に動かすだけ。青い門で仲間が増え、赤い門で減ります。最後には巨大な大将が、じりじりと迫ってきます。",
    features: [
      "3つ並んだ門から1つを選ぶ。門を撃つと数字が上がる。金色の門は武器で、爆竹・花火・雷・妖刀など13種類",
      "騎馬隊の突撃や矢の雨は、赤く光る場所からよける。倒した敵は降参して仲間になる",
      "大将は赤鬼・がしゃどくろ・八岐大蛇など6体。陣は終わりなく続き、記録は上位10回まで残る",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/musou/",
    cover: "/games/musou/cover.jpg",
    coverAlt:
      "侍無双の画面3枚。夕暮れの桜街道に敵の大軍が押し寄せる場面、大将の鬼武者が突進してくる場面、霧の竹林で武器の門が並ぶ場面",
  },
  {
    slug: "daruma",
    published: "2026-11-14",
    icon: "/games/daruma/icon-192.png",
    eyebrow: "スリル満点の だるま落とし",
    name: "こっち見ないで!だるま落とし",
    description:
      "だるまさんが向こうを向いている間に、木づちで段を何段落とせるかのゲームです。「だるまさんが ころんだ」の赤い字が出たら、手を止めて。こっちを向いている間に叩いたら、そこでおしまい。",
    features: [
      "段は11種類。1回で落ちる段、連打の段、輪が重なったら叩く段など。色で点数がちがう",
      "くすぐる・ダジャレ・つんつんで、だるまさんの気分が変わる。表情は100こ。かお図鑑に集まる",
      "たまに出るゴールデンだるまは、連打で顔がパンパンにふくらみ、くす玉のように弾ける",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/daruma/",
    cover: "/games/daruma/cover.jpg",
    coverAlt:
      "だるま落としの画面3枚。赤い「ころんだ」の字が出てだるまさんがこっちを向いた場面、つんつんされて怒った顔で振り向いた場面、ゴールデンだるまの顔がパンパンにふくらんだ場面",
  },
  {
    slug: "heppoko",
    published: "2026-11-15",
    icon: "/games/heppoko/icon-192.png",
    eyebrow: "お金の力で 大魔王に挑む 小さなRPG",
    name: "勇者へっぽこの小さな冒険",
    description:
      "お金持ちの子・へっぽこが、お金の力で大魔王を倒そうとするRPGです。町でお金にものを言わせて装備をそろえ、仲間を集めて、大魔王と一度きりの決戦へ。ところが仲間は、お金では仲間になってくれません。",
    features: [
      "装備は100種類以上。着がえると見た目がまるごと変わり、武器もちゃんと手に持つ",
      "仲間は30組。お金を見せると断られるので、話しかけて頼みを聞いて仲間にする",
      "大魔王は、最初はガウン姿のおじさん。体力が減るたびに、本物のモンスターへ変身していく",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/heppoko/",
    cover: "/games/heppoko/cover.jpg",
    coverAlt:
      "勇者へっぽこの小さな冒険の画面3枚。王冠と伝説の剣を装備したへっぽこ、ガウン姿の大魔王との戦い、竜のような本物のモンスターに変身した大魔王との戦い",
  },
  {
    slug: "nagurare",
    published: "2026-11-18",
    icon: "/games/nagurare/icon-192.png",
    eyebrow: "1分間 殴りまくる ストレス解消ゲーム",
    name: "殴られ屋",
    description:
      "よけるのがうまい「殴られ屋」を、1分間で何発殴れるかのストレス解消ゲームです。相手は嫌なやつばかりの10人。タップするとグローブが飛び出して、殴るほど顔がはれ、たんこぶが積み上がっていきます。相手はよけるだけで、やり返してはきません。",
    features: [
      "ぼったくり店長・いじわる部長・工場の女帝など10人。動き方も、倒れ方も、全員ちがう",
      "顔に当てると特別に気持ちいい。たまに光る「スキあり」をつくと、必殺の連打",
      "ボス・作った張本人・ほかの1人をダウンさせると「ひみつの箱」がひらく",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/nagurare/",
    cover: "/games/nagurare/cover.jpg",
    coverAlt:
      "殴られ屋の画面3枚。ラーメン屋の店長にグローブが当たった場面、工場のおばさんに連打している場面、画面いっぱいのおばさんの顔がたんこぶだらけになった場面",
  },
  {
    // ぜんぶ壊せ!(roguepink/hakai)2026-12-22 作り直し版を掲載。three.js 同梱でファイルが多いので、写しは置かず github.io を直接開く
    slug: "hakai",
    published: "2026-12-22",
    icon: "/games/hakai/icon-192.png",
    eyebrow: "部屋ごと こわす 3D破壊ゲーム",
    name: "ぜんぶ壊せ!",
    description:
      "目の前の部屋を、タップで撃って こわしていく3Dのゲームです。オフィス・バー・美術館・宮殿など10の場所に、それぞれ5つの部屋。こわすと壁がはじけて、次の部屋へ進みます。最後の部屋では、ぜんぶが崩れ落ちます。",
    features: [
      "モニター・ガラス・シャンデリア・高級車まで、こまかく くずれる",
      "★3つを取ると、時間がきびしい「おにモード」がひらく",
      "はやく こわすと「⚡はやい!」ボーナス",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/hakai/",
    cover: "/games/hakai/cover.jpg",
    coverAlt:
      "ぜんぶ壊せ!の画面3枚。宮殿の金の像がくずれて「パーフェクト!」と出た場面、金の延べ棒が積まれた宝物庫、ライブハウスの楽屋",
  },
  {
    // 新春 はねつき大勝負(roguepink/hanetsuki)2026-12-30 掲載。写しは置かず github.io を直接開く
    slug: "hanetsuki",
    published: "2026-12-30",
    icon: "/games/hanetsuki/icon-192.png",
    eyebrow: "お正月の 対戦はねつき",
    name: "新春 はねつき大勝負",
    description:
      "タップひとつで羽根を打ち合う、お正月のはねつきゲームです。打ちそこなうと、顔に墨をぬられます。獅子舞や忍者など15人の相手に、ひとりで勝ち抜き。1台のスマホをはさんで、ふたりで対戦もできます。",
    features: [
      "15人の相手は、強打・魔球・分身など、くせがぜんぶ違う",
      "1台のスマホで向かい合って、ふたりで対戦できる",
      "毎日かわる「今日の一番勝負」で、点数を競える",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/hanetsuki/",
    cover: "/games/hanetsuki/cover.jpg",
    coverAlt:
      "はねつき大勝負の画面3枚。獅子舞と羽根を打ち合う場面、獅子舞の顔に墨の落書きが入った場面、ふたりで対戦している場面",
  },
];

// どのゲームにも共通すること。カードごとに書くとうるさいので、ページの下に1回だけ出す
export const GAME_NOTES: string[] = [
  "無料です。広告も入りません。登録も、ダウンロードも要りません。開けばすぐ遊べます。",
  "ハイスコアや記録は、その端末の中だけに残ります。外には送られません。",
  "スマホでは、画面に操作用のボタンやスティックが出ます。",
];

// 急に音が出て びっくりしないように、ふつうの説明とは分けて「注意」として目立たせる(2026-10-21 ノブさんの指示)
// パソコンの消し方(M キー)は書かない。パソコンの前なら音が出ても困らず、消し方も分かる人が多いから
export const GAME_CAUTION = "音が出ます。消し方は、ゲームごとに画面に出ます。";
