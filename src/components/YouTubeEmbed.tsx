"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { announcePlay, onOtherPlay } from "@/lib/mediaBus";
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
  /** 見終わったときに呼ぶ(これを渡したときだけ、YouTube から「終わった」の知らせを受け取る) */
  onEnded?: () => void;
  /** 動画が変わったとき、押さなくても すぐ再生を始める(「次を見る」を押したあと) */
  autoPlay?: boolean;
  /** 動画の上にかぶせるもの(見終わったあとの「次を見る」など)。全画面のときも出る */
  overlay?: ReactNode;
  /** この数が変わると、同じ動画を はじめから流しなおす(「もう一度見る」) */
  restartKey?: number;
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
  onEnded,
  autoPlay = false,
  overlay,
  restartKey = 0,
}: YouTubeEmbedProps) {
  const [playing, setPlaying] = useState(autoPlay);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const endedRef = useRef(onEnded);
  useEffect(() => {
    endedRef.current = onEnded;
  }, [onEnded]);
  const watch = Boolean(onEnded);
  // 動画が入れかわったら、最初の状態(押す前 か、すぐ再生)にもどす
  const [shownId, setShownId] = useState(id);
  const [shownKey, setShownKey] = useState(restartKey);
  if (shownId !== id || shownKey !== restartKey) {
    setShownId(id);
    setShownKey(restartKey);
    setPlaying(autoPlay);
  }
  // 2026-12-09 「次を見る」のため: YouTube に「様子を知らせて」と頼み、終わった(0)ら onEnded を呼ぶ
  useEffect(() => {
    if (!watch || !playing) return;
    const fr = frameRef.current;
    if (!fr) return;
    let done = false;
    const hello = () => {
      try {
        fr.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: "rp", channel: "widget" }), "*");
      } catch {
        /* 送れなくても、下の「次を見る」ボタンで進める */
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
      const st =
        d?.event === "onStateChange"
          ? d.info
          : d?.event === "infoDelivery" && d.info && typeof d.info === "object"
            ? (d.info as { playerState?: number }).playerState
            : undefined;
      if (st === 0 && !done) {
        done = true;
        endedRef.current?.();
      } else if (st === 1) {
        done = false; // もう一度再生したら、また知らせる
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
  }, [watch, playing, id, restartKey]);
  // ほかの音(BGM など)が鳴りはじめたら、こちらは閉じて止める
  useEffect(() => onOtherPlay(`yt-${id}`, () => setPlaying(false)), [id]);
  const start = () => {
    announcePlay(`yt-${id}`);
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
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&cc_load_policy=0&iv_load_policy=3&modestbranding=1${watch ? `&enablejsapi=1&origin=${encodeURIComponent(typeof window === "undefined" ? "" : window.location.origin)}` : ""}`}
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
        {overlay}
      </FullscreenFrame>
      {label && (
        <p className="mt-2 text-center text-xs tracking-[0.2em] text-muted">
          {label}
        </p>
      )}
    </div>
  );
}
