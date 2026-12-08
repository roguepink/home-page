"use client";

import { useEffect, useState } from "react";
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
}: YouTubeEmbedProps) {
  const [playing, setPlaying] = useState(false);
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
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&cc_load_policy=0&iv_load_policy=3&modestbranding=1`}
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
