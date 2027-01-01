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
  /** 表紙(public/hyoushi/)。立体の絵に、題と、今のゲームの画面をのせたもの(2027-01-01 に全部作り直し) */
  cover: string;
  coverAlt: string;
  /** 一覧に出すアイコン(public/icons/)。2027-01-01 ノブさんの指示で、1本ずつ違う立体の絵に全部作り直した */
  icon: string;
  /** 作り込み中で 中に入れないとき、「あそぶ」の代わりに出す言葉 */
  junbi?: string;
  /** ホームページに載せた日(YYYY-MM-DD)。一覧はこの日付の新しい順に自動で並ぶ(src/lib/newest.ts) */
  published: string;
  /** 並べるときだけ使う日付(大きく作り直したものを上に出すとき)。ふだんは書かない */
  narabi?: string;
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
//   キモかわエイリアン 飼育日記 … roguepink/kimokawa-alien(2027-01-01 追加)。写しは置かず
//     https://roguepink.github.io/kimokawa-alien/ を直接開く。ここにあるのはカードの絵とアイコンだけ
//   お正月 ゲーム大会 … roguepink/oshogatsu(2027-01-01 追加)。写しは置かず
//     https://roguepink.github.io/oshogatsu/ を直接開く。ここにあるのはカードの絵とアイコンだけ(トップのカードは OshogatsuTaikaiCard)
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
    icon: "/icons/kinoko.webp",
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
    cover: "/hyoushi/kinoko.jpg",
    coverAlt:
      "どくキノコ大作戦の表紙。うさぎとりすを連れた子どもが、水でっぽうで王冠をかぶった むらさきの大きなキノコを撃っている",
  },
  {
    slug: "acorn",
    published: "2026-10-03",
    narabi: "2026-12-29", // 2027-01-01 リアルな3Dに作り直した。ノブさん「最近作ったやつの次ぐらいに」
    icon: "/icons/acorn.webp",
    eyebrow: "オフロードの バイクレース",
    name: "GRIT TRAIL",
    subName: "グリット・トレイル",
    description:
      "オフロードバイクで山道をかけぬける、3Dのレースゲームです。走る列車をとびこえ、なだれから逃げ、竜巻に飛びこむ。壁をぶちやぶり、大ループを回って、6台で競います。2位以内に入ると次のステージへ。全10ステージ、見せ場は全部ちがいます。",
    features: [
      "押している間だけ加速、離すと減速。障害物をよけて走るほど速い",
      "わらや氷の壁をぶちやぶる。大ループで1回転、コンテナの上も走れる",
      "青いニトロ缶を集めると大加速。空中で宙返りを決めてもブースト",
      "3つのお題つき。できなくても先へ進める",
    ],
    devices: "パソコン・スマホ(横向き)",
    url: "/games/acorn/index.html",
    cover: "/hyoushi/acorn.jpg",
    coverAlt:
      "GRIT TRAILの表紙。赤い谷で、赤いオフロードバイクが火の輪をくぐってジャンプしている。左下の小さな写真では、走る列車をとびこえている",
  },
  {
    slug: "harisen",
    published: "2026-10-04",
    icon: "/icons/harisen.webp",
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
    cover: "/hyoushi/harisen.jpg",
    coverAlt:
      "ハリセン工場パトロールの表紙。白い帽子とマスクの工場の人が大きなハリセンをかまえ、まわりをキャベツが飛んでいる",
  },
  {
    slug: "tetorisu",
    published: "2026-10-06",
    icon: "/icons/tetorisu.webp",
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
    cover: "/hyoushi/tetorisu.jpg",
    coverAlt:
      "TETORISUの表紙。わたあめのような雲の空で、ブロックでできた飛行機が、ぷよのような敵に弾を撃っている",
  },
  {
    slug: "yuusha",
    published: "2026-12-30",
    icon: "/icons/yuusha.webp",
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
    cover: "/hyoushi/yuusha.jpg",
    coverAlt:
      "ゆうしゃの たいれつの表紙。夕焼けの雲の上を、勇者・戦士・魔法使い・僧侶が、魔王の城へ向かって飛んでいく",
  },
  {
    slug: "janken",
    published: "2026-10-13",
    icon: "/icons/janken.webp",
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
    cover: "/hyoushi/janken.jpg",
    coverAlt:
      "たたいて かぶって ジャンケンポン!の表紙。リングの上で、ヘルメットの男の子が大きなピコピコハンマーをふり上げ、覆面のレスラーが頭を下げている",
  },
  {
    slug: "nanpure",
    published: "2026-10-20",
    icon: "/icons/nanpure.webp",
    eyebrow: "ねこと いっしょの 数字パズル",
    name: "やさしいナンプレ",
    description:
      "たて・よこ・太い線の四角に、1〜9の数字を1つずつ入れていく、定番のナンプレ(数独)です。スマホに慣れていない方でも、説明なしですぐ遊べるように作りました。大きなボタンを押すだけで始まり、ステージ1はとても簡単。少しずつ難しくなっていきます。",
    features: [
      "まちがえても赤く出てすぐ消えるだけ。こまったら、ヒントが理由つきで1マス教えてくれる",
      "1面とくごとに日本一周の旅が進む。そのあとは、世界遺産をめぐる旅へ",
      "「星座めぐり」では、1回クリアで星が3つ。88の星座が、お話つきで夜空にそろっていく",
    ],
    devices: "スマホ・タブレット・パソコン",
    url: "/games/nanpure/index.html",
    cover: "/hyoushi/nanpure.jpg",
    coverAlt:
      "やさしいナンプレの表紙。星座がかがやく夜空で、茶トラの子ねこが1・2・3と書かれた大きなサイコロを抱えている。左下に盤面と星座めぐりの画面",
  },
  {
    slug: "sokai",
    published: "2026-10-22",
    icon: "/icons/sokai.webp",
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
    cover: "/hyoushi/sokai.jpg",
    coverAlt:
      "爽快ゾンビ無双の表紙。夜の町で、赤いマフラーの主人公が光る剣をふり、白い巨大ロボといっしょにゾンビの群れを吹き飛ばしている",
  },
  {
    slug: "domino",
    published: "2026-10-27",
    icon: "/icons/domino.webp",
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
    cover: "/hyoushi/domino.jpg",
    coverAlt:
      "ドミノ ラッシュの表紙。うしろから倒れてくるピンクのドミノの波から、白いドミノがあわてて逃げている",
  },
  {
    slug: "obaa",
    published: "2026-10-28",
    icon: "/icons/obaa.webp",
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
    cover: "/hyoushi/obaa.jpg",
    coverAlt:
      "最強おばあの表紙。雪の温泉街で、金色の髪をおだんごにしたおばあが杖をふり、みかんが飛んで、宇宙人とサングラスの男がにげていく",
  },
  {
    slug: "musou",
    published: "2026-11-10",
    icon: "/icons/musou.webp",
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
    cover: "/hyoushi/musou.jpg",
    coverAlt:
      "侍無双の表紙。夕焼けの戦場で、赤い鬼の顔の大将が刀をふり上げ、うしろに侍の軍勢がひかえている",
  },
  {
    slug: "daruma",
    published: "2026-11-14",
    icon: "/icons/daruma.webp",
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
    cover: "/hyoushi/daruma.jpg",
    coverAlt:
      "だるま落としの表紙。積み木の上で赤いだるまが横目でにらみ、木づちが積み木を打ちぬいている。うしろに金色のだるま",
  },
  {
    slug: "heppoko",
    published: "2026-11-15",
    icon: "/icons/heppoko.webp",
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
    cover: "/hyoushi/heppoko.jpg",
    coverAlt:
      "勇者へっぽこの小さな冒険の表紙。王冠をかぶり太陽光パネルを背負ったへっぽこが金貨の山で喜び、お城から大魔王がのぞいている",
  },
  {
    slug: "nagurare",
    published: "2026-11-18",
    icon: "/icons/nagurare.webp",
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
    cover: "/hyoushi/nagurare.jpg",
    coverAlt:
      "殴られ屋の表紙。たんこぶだらけの強欲な会長の顔に赤いグローブが当たり、お札が舞っている",
  },
  {
    // ぜんぶ壊せ!(roguepink/hakai)2026-12-22 作り直し版を掲載。three.js 同梱でファイルが多いので、写しは置かず github.io を直接開く
    slug: "hakai",
    published: "2026-12-22",
    icon: "/icons/hakai.webp",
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
    cover: "/hyoushi/hakai.jpg",
    coverAlt:
      "ぜんぶ壊せ!の表紙。金の宮殿で、シャンデリアと壁と赤い車がばらばらに壊れて飛び散っている",
  },
  {
    // 新春 はねつき大勝負(roguepink/hanetsuki)2026-12-30 掲載。写しは置かず github.io を直接開く
    slug: "hanetsuki",
    published: "2026-12-30",
    icon: "/icons/hanetsuki.webp",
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
    cover: "/hyoushi/hanetsuki.jpg",
    coverAlt:
      "はねつき大勝負の表紙。富士山の前で、顔に墨の落書きをされた着物の女の子と獅子舞が羽根を打ち合っている",
  },
  {
    // お正月 ゲーム大会(roguepink/oshogatsu)2027-01-01 掲載。写しは置かず github.io を直接開く
    slug: "oshogatsu",
    published: "2027-01-01",
    icon: "/icons/oshogatsu.webp",
    eyebrow: "みんなで 点数しょうぶ",
    name: "お正月 ゲーム大会",
    description:
      "除夜の鐘・初夢だこ・鏡もちタワー・かるた早取り。絵と声で分かる、かんたんな4つのゲームで、家族や友だちと点数を競えます。小さなお子さんも、光ったらタッチするだけ。名前を入れて、スマホ1台を順番に回すだけ。順位と「お年玉ポイント」は自動で計算して、さいごは表彰式です。",
    features: [
      "2人から8人まで。ゲームごとに1人ずつ順番に遊ぶ",
      "さいごのゲームはポイント2倍で、逆転のチャンス",
      "結果は画像で送れる。ひとりで れんしゅうもできる",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/oshogatsu/",
    cover: "/hyoushi/oshogatsu.jpg",
    coverAlt:
      "お正月 ゲーム大会の表紙。初日の出と富士山の前に、にっこり顔の鏡もち・お寺の鐘・たこが並んでいる",
  },
  {
    // キモかわエイリアン 飼育日記(roguepink/kimokawa-alien)2027-01-01 掲載。写しは置かず github.io を直接開く
    slug: "kimokawa-alien",
    published: "2027-01-01",
    icon: "/icons/kimokawa-alien.webp",
    eyebrow: "キモかわ宇宙人の 育成ゲーム",
    // 「飼育日記」の字の間の \u2060 は 見えないつなぎ。スマホの一覧で「飼育日/記」と1字だけ次の行に落ちないようにする(gou.ts と同じやり方)
    name: "キモかわエイリアン 飼\u2060育\u2060日\u2060記",
    description:
      "庭に落ちた隕石のたまごから、ちょっと気持ちわるくて かわいい宇宙人を育てるゲームです。エサをあげて、なでて、ぬめりをふいて、お世話をします。くつしたを食べたり、宇宙語でしゃべったり。宇宙人は120種。黒い服の人に見つからないように、こっそり育てて集めます。",
    features: [
      "レベル1から100まで、育てるたびに姿が少しずつ変わる。レベル100で究極体に",
      "2ひきを合体させると、合体でしか会えない宇宙人が生まれる",
      "隕石ガチャもミニゲームも、ぜんぶ無料。お金はかからない",
    ],
    devices: "スマホ(縦向き)・パソコン",
    url: "https://roguepink.github.io/kimokawa-alien/",
    cover: "/hyoushi/kimokawa-alien.jpg",
    coverAlt:
      "キモかわエイリアン 飼育日記の表紙。夜の子ども部屋で、目が3つあるピンクの宇宙人がくつしたを食べていて、まわりにクラゲや星の形の宇宙人がいる。窓の外にはUFO",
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
