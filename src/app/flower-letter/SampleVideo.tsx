"use client";

// 2026-12-13 見本の動画。表紙(最後の「ありがとう・おめでとう」の場面)のまん中に、ブラウザの再生ボタンが重なって
// ひとことが読めなかった → 押す前はブラウザのボタンを出さず、右下に小さな再生ボタン。押したら いつもの操作ボタンで再生。
import { useRef, useState } from "react";

export default function SampleVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    setStarted(true);
    const v = ref.current;
    if (v) v.play().catch(() => {});
  };
  return (
    <div className="relative">
      <video
        ref={ref}
        src={src}
        poster={poster}
        controls={started}
        playsInline
        preload="none"
        className="block aspect-[9/16] w-full bg-[#efe3d6] object-cover"
      />
      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label={`${label}の見本を再生する(音が出ます)`}
          className="absolute inset-0 flex items-end justify-end p-2.5"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.5)] ring-1 ring-[#c4506b]/40">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-[#c4506b]" aria-hidden>
              <path d="M7 4.5v15l12.5-7.5z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
