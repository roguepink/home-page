"use client";

// クリスマスの BGM ボタン(2026-12-09 ノブさん)。画面の右下に いつも置いておく(クリスマスの期間だけ)。
// ★ 決まり: 押さないかぎり、ぜったいに音は鳴らない。開いただけで鳴ることはない。
//   曲のファイルも、押すまで読みこまない。
// ★ ほかの何か(YouTube・読み上げ・音楽のページの曲・音ありの動画)が鳴りはじめたら、BGM は止まる。
//   BGM を鳴らしはじめたら、ほかの音は止める。
// ページを移っても(サイトの中なら)止まらずに流れつづける(layout に置いているため)
// ★ ホームページが画面から消えたら(よそへ行く・戻るボタン・ホーム画面)止まる。戻っても勝手に鳴らない(SoundGuard)

import { useCallback, useEffect, useRef, useState } from "react";
import { announcePlay, onOtherPlay } from "@/lib/mediaBus";
import { ACTIVE } from "@/lib/season";

// 曲・ボタンの字は 季節のファイル(src/seasons/)から
const BGM = ACTIVE!.bgm;
const SRC = BGM.src ?? "";
const HINT_KEY = "rp-xmas-bgm-hint";

export default function BgmButton() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hint, setHint] = useState(false);

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  // はじめて来た日だけ、小さな ふきだしで「押すと曲が流れます」を出す(数秒で消える)
  useEffect(() => {
    let shown = false;
    try {
      const d = new Date();
      const today = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      shown = window.localStorage.getItem(HINT_KEY) === today;
      if (!shown) window.localStorage.setItem(HINT_KEY, today);
    } catch {
      // 保存できない端末では、毎回出るだけ
    }
    if (shown) return;
    const a = setTimeout(() => setHint(true), 2500);
    const b = setTimeout(() => setHint(false), 9500);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  useEffect(() => {
    // サイトの中の ほかの音が「鳴りはじめた」と知らせてきたら止める
    const off = onOtherPlay("bgm", pause);
    // ページの中の 音ありの動画・曲が再生されたり、音を出したりしたら止める(音なしの動画は気にしない)
    const onMedia = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLMediaElement) || el === audioRef.current) return;
      if (!el.muted && !el.paused && el.volume > 0) pause();
    };
    document.addEventListener("play", onMedia, true);
    document.addEventListener("volumechange", onMedia, true);
    return () => {
      off();
      document.removeEventListener("play", onMedia, true);
      document.removeEventListener("volumechange", onMedia, true);
    };
  }, [pause]);

  useEffect(() => () => audioRef.current?.pause(), []);

  const toggle = () => {
    setHint(false);
    let a = audioRef.current;
    if (a && !a.paused) {
      a.pause();
      return;
    }
    if (!a) {
      a = new Audio(SRC);
      a.loop = true;
      a.dataset.keep = "site"; // サイトの中でページを移っても止めない印(よそへ行ったら止まる)
      a.volume = 0.7;
      a.addEventListener("play", () => setPlaying(true));
      a.addEventListener("pause", () => setPlaying(false));
      audioRef.current = a;
    }
    // ほかの音を止めてから鳴らす
    announcePlay("bgm");
    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => {
      if (m !== a && !m.muted && !m.paused) m.pause();
    });
    a.play().catch(() => setPlaying(false));
  };

  return (
    <div data-season-bgm className="fixed bottom-7 right-3 z-[60] flex items-end gap-2 transition-opacity sm:bottom-6 sm:right-6">
      {(hint || playing) && (
        <span
          className="xs-pop mb-3 whitespace-nowrap rounded-full border border-[#ffd66e]/70 bg-[#7a0d16]/95 px-3 py-1.5 text-[11px] font-bold text-[#fff3d0] shadow-[0_6px_20px_-6px_rgba(0,0,0,0.6)] sm:text-xs"
          aria-hidden
        >
          {playing ? `♪ ${BGM.title}` : BGM.hint}
        </span>
      )}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? `季節の曲(${BGM.title})を止める` : `季節の曲(${BGM.title})を流す`}
        className="group relative h-[68px] w-[60px] shrink-0 cursor-pointer touch-manipulation sm:h-[78px] sm:w-[68px]"
      >
        {/* つり下げのひもと金の口金(オーナメントの玉の形) */}
        <span aria-hidden className={`absolute inset-0 ${playing ? "xs-swing" : ""}`}>
          <span className="absolute left-1/2 top-0 h-2 w-px -translate-x-1/2 bg-[#ffd66e]" />
          <span className="absolute left-1/2 top-2 h-3 w-4 -translate-x-1/2 rounded-sm bg-gradient-to-b from-[#fff1b0] via-[#ffcf4a] to-[#a8700f] shadow" />
          <span className="absolute bottom-0 left-1/2 flex h-[54px] w-[54px] -translate-x-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#ff8a8f_0%,#e3283a_38%,#8a0f14_100%)] shadow-[0_0_0_2px_#ffd66e,0_8px_24px_-6px_rgba(0,0,0,0.7),0_0_24px_rgba(255,80,80,0.45)] transition-transform group-active:scale-90 sm:h-[62px] sm:w-[62px]">
            {playing ? (
              // 鳴っているとき: 音の棒が動く(押すと止まる)
              <span className="relative flex h-5 items-end gap-[3px]">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="xs-eq block w-[3px] rounded-full bg-white" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </span>
            ) : (
              // 止まっているとき: 鈴の絵
              <svg viewBox="0 0 24 24" className="relative h-7 w-7 fill-[#fff3d0] drop-shadow" aria-hidden>
                <path d="M12 2a1.6 1.6 0 0 1 1.6 1.6v.5A6.5 6.5 0 0 1 18.5 10.5v3.8l1.8 2.6a.9.9 0 0 1-.74 1.4H4.44a.9.9 0 0 1-.74-1.4l1.8-2.6v-3.8A6.5 6.5 0 0 1 10.4 4.1v-.5A1.6 1.6 0 0 1 12 2Zm-2.6 17.2h5.2a2.6 2.6 0 0 1-5.2 0Z" />
              </svg>
            )}
            {/* つやの光 */}
            <span className="absolute left-[22%] top-[16%] h-2.5 w-2.5 rounded-full bg-white/50" />
          </span>
        </span>
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 translate-y-full whitespace-nowrap text-[9px] font-black tracking-[0.2em] text-[#ffd66e] drop-shadow">
          BGM
        </span>
      </button>
    </div>
  );
}
