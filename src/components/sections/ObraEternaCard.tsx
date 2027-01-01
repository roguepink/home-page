// 2026-11-25 ノブさん:「オブラ・エテルナ 始まります みたいな形で、何が始まるんだろうというカードを。壮大なスケールで」
//   「真ん中の塔はそのまま少しだけ細く。まわりに芸術的でありえない形の建物を4〜5個(らせん階段・中二階のいびつな建物・
//    大きな木の枝にお店がつく建物など)、前後左右にバランスよく」「一番下の大きな窓はカラフルにせず、ゴージャスにまとめる。
//    上の小窓のいろんな色はそのまま」「居酒屋のカードの下に」
// → 絵は public/obra-eterna/castle.svg(scripts/obra-eterna/make_castle_svg.py で作る。手で直さない)。
//   文のうち「永遠の作品、永遠の工事。」「完成しない建物を…」「Siempre en obras」は こちらで足した文(ノブさんに伝えて OK をもらった)。
// 2026-11-25 ノブさん「年内 着工予定に変えて。真ん中の欄もそれに合わせて」→ 左「年内/着工予定」、真ん中「設計中/いまの段階」。
//   着工したら 真ん中を「工事の日数」に戻す(前の版の ObraDayCount を git の歴史から出す)。
// ここは何も動かさない(読んでいる間は何も動かない、のサイトの決まり)。
// 2026-11-25 ノブさん「テーマソングという名前にしたくない。もう少しかっこいい形で」→「オーベルトゥーラ(序曲)で」
//   「居酒屋のカードと同じように、カードの中に入れこむ」→ いちばん下に OBERTURA(序曲・第一楽章)の縦長 MV。
//   押すまで写真1枚だけ(YouTubeEmbed)。曲が増えたら「第二楽章」として足していく。

// 2026-11-30 ノブさん「着工。工事の日数を今日から進める形で。リアルタイムの秒数まで」「開始は今現在(2026-11-30 18:17:40)」
//   「カードには 工事のようすの動画を。テーマソング(序曲)の方は MV の方に回して」→ 序曲は /music にあるので、カードからは外した。
//   着工のマス(西暦・月日・英語の曜日・秒まで)と 完成予定 ∞ の2マス。その下に 着工からの時間(秒ごとに進む。動くのは ここだけ)。

import YouTubeEmbed from "@/components/YouTubeEmbed";
import { ObraElapsed } from "@/components/sections/ObraKoujiTimer";

// 工事のようす(YouTube の番号)。新しい回ができたら ここを足していく
const KOUJI = [{ id: "3j77-8xppxI", no: "第1回", date: "2026.11", poster: "/obra-eterna/kouji-01.jpg" }];   // poster = 縦長の表紙(YouTube のサムネイルは横長のため)

// 歩ける島(公開の置き場 roguepink/obra-shima)
const SHIMA_URL = "https://roguepink.github.io/obra-shima/";

const MINCHO = "'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif";
const DIDOT = "Didot,'Bodoni 72','Bodoni MT','Playfair Display','Times New Roman',serif";
const GOLD = "#e3c27a";
const SOFT = "#bfae86";

export default function ObraEternaCard() {
  return (
    <div
      className="relative overflow-hidden rounded-3xl p-[3px]"
      style={{
        background: "linear-gradient(135deg,#6a4a1e,#e9c77a 35%,#8a6a2e 60%,#f3dca0 85%,#6a4a1e)",
        boxShadow: "0 20px 60px rgba(227,194,122,.22)",
      }}
    >
      <div className="overflow-hidden rounded-[21px]" style={{ background: "#05060d", color: "#f4ecd8" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/obra-eterna/castle.svg"
          alt="雲を突き抜けて空の外まで建ちつづける塔と、そのまわりの不思議な形の建物たち。てっぺんはまだ工事中"
          width={600}
          height={600}
          className="block h-auto w-full"
          loading="lazy"
          decoding="async"
        />
        <div
          className="px-5 pb-8 pt-2 text-center sm:px-10"
          style={{ background: "linear-gradient(180deg,#030308,#070814 60%,#0b0b1a)" }}
        >
          <p className="text-[11px] tracking-[0.38em]" style={{ fontFamily: DIDOT, color: GOLD, opacity: 0.8 }}>
            — CONSTRUCCIÓN ETERNA —
          </p>
          <h3
            className="mt-3.5"
            style={{
              fontFamily: DIDOT,
              fontWeight: 400,
              fontSize: "clamp(38px,10vw,72px)",
              letterSpacing: "0.16em",
              paddingLeft: "0.16em",
              lineHeight: 1,
              background: "linear-gradient(180deg,#fff3d0 0%,#e9c77a 45%,#a77d38 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            OBRA ETERNA
          </h3>
          <p className="mt-3 text-[15px] tracking-[0.5em] max-[359px]:tracking-[0.3em]" style={{ fontFamily: MINCHO, paddingLeft: "0.5em" }}>
            オブラ・エテルナ
          </p>
          <p className="mt-1.5 text-xs tracking-[0.2em]" style={{ fontFamily: MINCHO, color: SOFT }}>
            永遠の作品、永遠の工事。
          </p>

          <div className="mx-auto mt-6 flex max-w-xs items-center justify-center gap-3" style={{ color: GOLD }} aria-hidden="true">
            <i className="h-px flex-1" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />✦
            <i className="h-px flex-1" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />
          </div>

          <p
            className="mt-4 font-extrabold text-white"
            style={{
              fontFamily: MINCHO,
              fontSize: "clamp(30px,8vw,46px)",
              letterSpacing: "0.3em",
              paddingLeft: "0.3em",
              textShadow: "0 0 24px rgba(255,214,144,.35)",
            }}
          >
            始まりました。
          </p>
          <p className="mt-4 text-[15px] leading-loose" style={{ fontFamily: MINCHO, color: "#e6dbc2" }}>
            <span className="inline-block">完成しない建物を、</span>
            <span className="inline-block">建てはじめました。</span>
            <br />
            <span className="inline-block">中に何が生まれるのかは、</span>
            <span className="inline-block">まだ秘密。</span>
            <br />
            <span className="inline-block">建っていく様子を、</span>
            <span className="inline-block">ここで少しずつお見せします。</span>
          </p>

          {/* 2026-12-13 ノブさん「島専用の公開の置き場を作って、島に入るボタンを出して」→ 歩ける島(roguepink/obra-shima の GitHub Pages)へ */}
          <a
            href={SHIMA_URL}
            target="_blank"
            rel="noopener"
            className="mx-auto mt-7 flex max-w-[300px] items-center justify-center gap-2 rounded-full px-6 py-4 font-bold transition-transform active:scale-95"
            style={{
              fontFamily: MINCHO,
              fontSize: "clamp(17px,4.8vw,20px)",
              letterSpacing: "0.2em",
              paddingLeft: "calc(1.5rem + 0.2em)",
              color: "#1a1408",
              background: "linear-gradient(180deg,#fff3d0 0%,#e9c77a 50%,#b88a42 100%)",
              boxShadow: "0 0 28px rgba(233,199,122,.35), inset 0 1px 0 rgba(255,255,255,.6)",
            }}
          >
            <span aria-hidden="true">🏝</span>島に入る
          </a>
          <p className="mt-2.5 text-[11px] leading-relaxed tracking-[0.1em]" style={{ color: SOFT }}>
            <span className="inline-block">工事中の島を、自由に歩けます。</span>
            <span className="inline-block">少し重いので Wi-Fi がおすすめ。</span>
          </p>

          {/* 2026-11-30 ノブさん「着工と工事の日数を同じマスに。着工だけでいい。完成は無限のまま。
              着工日として細かく。西暦から何月何日・英語で曜日・秒数まで。全部かっこよく」 */}
          <dl
            className="mx-auto mt-6 grid max-w-[520px] overflow-hidden rounded-2xl"
            style={{ border: "1px solid rgba(227,194,122,.35)", gridTemplateColumns: "2.2fr 1fr" }}
          >
            <div className="flex flex-col-reverse px-2 py-4">
              <dt className="mt-2 text-[11px] tracking-[0.3em]" style={{ color: SOFT, paddingLeft: "0.3em" }}>
                着工
              </dt>
              <dd style={{ color: "#fff3d0" }}>
                <span className="block text-[11px] tracking-[0.5em]" style={{ fontFamily: DIDOT, color: GOLD, paddingLeft: "0.5em" }}>
                  2026
                </span>
                <span
                  className="mt-1 block"
                  style={{
                    fontFamily: DIDOT,
                    fontSize: "clamp(30px,9vw,42px)",
                    lineHeight: 1,
                    letterSpacing: "0.06em",
                    background: "linear-gradient(180deg,#fff3d0 0%,#e9c77a 55%,#a77d38 100%)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  11.30
                </span>
                <span className="mt-2 flex items-center justify-center gap-2" style={{ color: GOLD }}>
                  <i className="h-px w-5" style={{ background: `linear-gradient(90deg,transparent,${GOLD})` }} aria-hidden="true" />
                  <span className="text-[11px] tracking-[0.45em]" style={{ fontFamily: DIDOT, paddingLeft: "0.45em" }}>
                    MONDAY
                  </span>
                  <i className="h-px w-5" style={{ background: `linear-gradient(90deg,${GOLD},transparent)` }} aria-hidden="true" />
                </span>
                <span
                  className="mt-2 block"
                  style={{ fontFamily: DIDOT, fontSize: "clamp(17px,5vw,22px)", letterSpacing: "0.18em", paddingLeft: "0.18em", fontVariantNumeric: "tabular-nums" }}
                >
                  18:17<span style={{ fontSize: "0.7em", color: GOLD }}>:40</span>
                </span>
              </dd>
            </div>
            <div className="flex flex-col-reverse justify-center px-1 py-4" style={{ borderLeft: "1px solid rgba(227,194,122,.25)" }}>
              <dt className="mt-2 text-[11px] tracking-[0.15em]" style={{ color: SOFT }}>
                完成予定
              </dt>
              <dd style={{ fontFamily: `Didot,'Bodoni 72','Times New Roman',${MINCHO}`, fontSize: "clamp(26px,8vw,36px)", color: "#fff3d0", lineHeight: 1 }}>
                ∞
              </dd>
            </div>
          </dl>

          <p className="mt-3 text-[11px] tracking-[0.15em]" style={{ color: SOFT }}>
            着工から
          </p>
          <p className="mt-1" style={{ fontFamily: MINCHO, fontSize: "clamp(17px,5vw,22px)", letterSpacing: "0.04em" }}>
            <ObraElapsed numFont={`Didot,'Bodoni 72','Times New Roman',${MINCHO}`} color="#fff3d0" unitColor={SOFT} />
          </p>

          <p className="mt-5 text-sm italic tracking-[0.12em]" style={{ fontFamily: DIDOT, color: GOLD }}>
            Siempre en obras{" "}
            <span className="inline-block text-xs not-italic tracking-[0.15em]" style={{ fontFamily: MINCHO, color: SOFT }}>
              ── いつまでも工事中
            </span>
          </p>

          <div id="kouji" className="mx-auto mt-9 max-w-[320px] scroll-mt-28" style={{ ["--muted" as string]: "#cdbf9f" }}>
            <div className="mx-auto flex max-w-[240px] items-center justify-center gap-3" style={{ color: GOLD }} aria-hidden="true">
              <i className="h-px flex-1" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />✦
              <i className="h-px flex-1" style={{ background: `linear-gradient(90deg,transparent,${GOLD},transparent)` }} />
            </div>
            <p className="mt-5" style={{ fontFamily: DIDOT, fontStyle: "italic", fontSize: "clamp(26px,7vw,34px)", letterSpacing: "0.08em", color: GOLD, lineHeight: 1.1 }}>
              En obras
            </p>
            <p className="mt-2 text-xs tracking-[0.35em]" style={{ fontFamily: MINCHO, color: SOFT, paddingLeft: "0.35em" }}>
              工事のようす ・ {KOUJI[0].no}
            </p>
            <p className="mb-4 mt-3 text-sm tracking-[0.15em]" style={{ fontFamily: MINCHO, color: "#e6dbc2", paddingLeft: "0.15em" }}>
              島のいまを、空と地上から。
            </p>
            <YouTubeEmbed id={KOUJI[0].id} vertical poster={KOUJI[0].poster} label={`工事のようす ${KOUJI[0].no}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
