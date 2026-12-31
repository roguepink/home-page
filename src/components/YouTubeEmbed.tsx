"use client";

import { useEffect, useRef, useState } from "react";
import { announcePlay, onOtherPlay, onStopAll } from "@/lib/mediaBus";
import FullscreenFrame from "./FullscreenFrame";

type YouTubeEmbedProps = {
  /** YouTube の動画ID（共有アドレスの、うしろの11桁） */
  id: string;
  /** 再生ボタンの下に出る小さな見出し */
  label?: string;
  /** ショートなど、縦長の動画のときは true */
  vertical?: boolean;
  /** 押す前に出す絵(書かなければ YouTube のサムネイル)。縦長の動画に 横長のサムネイルしかないときに使う */
  poster?: string;
  /** このあと続けて流す動画(YouTube の中で 止まらずに次々と流れる)。2026-12-09 アニメの「続けて見る」 */
  playlist?: string[];
  /** 続けて流している中で、いま何本目か(0 = id の動画)が変わったら呼ぶ */
  onIndex?: (i: number) => void;
  /** 動画が変わったとき、押さなくても すぐ再生を始める(「次を見る」を押したあと) */
  autoPlay?: boolean;
  /** この数が変わると、同じ動画を はじめから流しなおす(「もう一度見る」) */
  restartKey?: number;
  /** 音の合図の名前(書かなければ 動画の ID)。同じ動画を2か所のカードで流せるとき、片方を流したら もう片方が止まるように、別の名前にする */
  busKey?: string;
};

/**
 * 押されるまで YouTube を読み込まない。
 * 最初は写真1枚だけなので、ページが重くならない。
 */
export default function YouTubeEmbed({
  id,
  label,
  vertical = false,
  poster,
  playlist,
  onIndex,
  autoPlay = false,
  restartKey = 0,
  busKey,
}: YouTubeEmbedProps) {
  const oto = busKey ?? `yt-${id}`;
  const [playing, setPlaying] = useState(autoPlay);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const indexRef = useRef(onIndex);
  useEffect(() => {
    indexRef.current = onIndex;
  }, [onIndex]);
  const watch = Boolean(onIndex);
  // YouTube は playlist= に最初の動画も入れないと、最初の動画を飛ばしてしまう(2026-12 に確かめた)ので、下で id も先頭に入れる
  const list = playlist && playlist.length ? playlist.join(",") : "";
  // 動画が入れかわったら、最初の状態(押す前 か、すぐ再生)にもどす
  const [shownId, setShownId] = useState(id);
  const [shownKey, setShownKey] = useState(restartKey);
  if (shownId !== id || shownKey !== restartKey) {
    setShownId(id);
    setShownKey(restartKey);
    setPlaying(autoPlay);
  }
  // 続けて流しているとき: YouTube に「様子を知らせて」と頼み、何本目かが変わったら onIndex を呼ぶ(見出しを今の話に合わせる)
  useEffect(() => {
    if (!watch || !playing) return;
    const fr = frameRef.current;
    if (!fr) return;
    let last = -1;
    const ids = [id, ...(list ? list.split(",") : [])];
    const hello = () => {
      try {
        fr.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: "rp", channel: "widget" }), "*");
      } catch {
        /* 送れなくても、動画は続けて流れる(見出しが変わらないだけ) */
      }
    };
    const onMsg = (e: MessageEvent) => {
      if (e.source !== fr.contentWindow || typeof e.data !== "string") return;
      if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
      let d: { event?: string; info?: unknown } | null = null;
      try {
        d = JSON.parse(e.data);
      } catch {
        return;
      }
      if ((d?.event !== "infoDelivery" && d?.event !== "initialDelivery") || !d.info || typeof d.info !== "object") return;
      // 何本目か: いま流れている動画の ID から出す(見られない動画は飛ばされるので、番号より ID が確か)。知らせは「変わった所だけ」届く
      const info = d.info as { playlistIndex?: number; videoData?: { video_id?: string } };
      const vid = info.videoData?.video_id;
      const i = vid ? ids.indexOf(vid) : typeof info.playlistIndex === "number" ? info.playlistIndex : -1;
      if (i >= 0 && i !== last) {
        last = i;
        indexRef.current?.(i);
      }
    };
    window.addEventListener("message", onMsg);
    fr.addEventListener("load", hello);
    const t = window.setInterval(hello, 1500); // 読みこみが遅い端末のために、何回か頼む
    const stopHello = window.setTimeout(() => window.clearInterval(t), 12000);
    return () => {
      window.removeEventListener("message", onMsg);
      fr.removeEventListener("load", hello);
      window.clearInterval(t);
      window.clearTimeout(stopHello);
    };
  }, [watch, playing, id, restartKey, list]);
  // ほかの音(BGM など)が鳴りはじめたら、こちらは閉じて止める
  useEffect(() => onOtherPlay(oto, () => setPlaying(false)), [oto]);
  // ★ ホームページが画面から消えたら(戻る・画面を消す・よそのアプリ)、YouTube の枠ごと閉じて音を止める(SoundGuard・2026-12-13)
  useEffect(() => onStopAll(() => setPlaying(false)), []);
  const start = () => {
    announcePlay(oto);
    setPlaying(true);
  };

  return (
    <div className={vertical ? "mx-auto w-full max-w-[380px]" : "w-full"}>
      <FullscreenFrame
        vertical={vertical}
        className="rounded-xl border border-border"
        onEnter={start}
        label={label}
      >
        {playing ? (
          <iframe
            key={`${id}-${restartKey}`}
            ref={frameRef}
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&cc_load_policy=0&iv_load_policy=3&modestbranding=1${list ? `&playlist=${id},${list}` : ""}${watch ? `&enablejsapi=1&origin=${encodeURIComponent(typeof window === "undefined" ? "" : window.location.origin)}` : ""}`}
            title={label ?? "YouTube"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={start}
            aria-label={label ? `${label}を再生する` : "動画を再生する"}
            className="group absolute inset-0 h-full w-full cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={poster ?? `https://i.ytimg.com/vi/${id}/${vertical ? "hqdefault" : "maxresdefault"}.jpg`}
              onError={(e) => {
                // 大きい画像が無い動画は、いつもの画像にもどす
                const img = e.currentTarget;
                if (!img.src.includes("hqdefault")) {
                  img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
                }
              }}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity duration-300 group-hover:opacity-100"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-pink/90 shadow-lg transition-transform duration-300 group-hover:scale-110">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="ml-1 h-7 w-7 fill-white"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          </button>
        )}
      </FullscreenFrame>
      {label && (
        <p className="mt-2 text-center text-xs tracking-[0.2em] text-muted">
          {label}
        </p>
      )}
    </div>
  );
}
