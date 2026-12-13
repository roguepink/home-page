"use client";

// 音の見張り(2026-12-13 ノブさん「ホームページを開いている時だけ鳴るように。
// 戻るボタンなどで よそへ行ったあとも鳴りつづけるのはダメ。仕組みとして消して」)。
//
// ★ 決まり
//   1. ホームページが画面から消えたら(よそのアプリ・よそのサイト・ホーム画面・別のタブ・
//      戻るボタンで前のページへ・画面を消す)、サイトの音を全部止める。うしろで鳴らしつづけない。
//   2. 戻ってきても、勝手に鳴らしなおさない(もう一度 押したときだけ鳴る)。
//   3. サイトの中でページを移ったら、そのページの音(読み上げ・曲・動画)は止める。
//      季節の BGM だけは、サイトの中なら流れつづけてよい(data-keep="site" の印がついた音)。
//
// しくみ: 音を鳴らす部品を1つずつ直さなくてすむように、「再生」が呼ばれた音を ここで全部おぼえておく
// (ページに貼っていない new Audio() の音も、ここで つかまえる)。
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { stopAllSounds } from "@/lib/mediaBus";

const played = new Set<HTMLMediaElement>();
let patched = false;

function patchPlay() {
  if (patched || typeof window === "undefined") return;
  patched = true;
  const orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    played.add(this);
    // ページが見えていないときは鳴らさない(うしろで鳴りはじめるのを防ぐ)
    if (document.visibilityState === "hidden") {
      return Promise.reject(new DOMException("hidden", "NotAllowedError"));
    }
    return orig.call(this);
  };
}

function stopEverything(keepSiteBgm: boolean) {
  const all = new Set<HTMLMediaElement>(played);
  document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => all.add(m));
  all.forEach((m) => {
    if (keepSiteBgm && m.dataset.keep === "site") return;
    // 音なしで流れている飾りの動画は止めない(音が出ないので。止めると戻ったとき絵が固まる)
    if (m.muted || m.volume === 0) return;
    if (!m.paused) m.pause();
    if (!m.isConnected && m.paused) played.delete(m);
  });
  try {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } catch {
    // 読み上げのない端末
  }
  // 音の部品(鈴の音・ゲームの音など)にも「止めて」を知らせる
  stopAllSounds(keepSiteBgm ? "page" : "leave");
}

export default function SoundGuard() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    patchPlay();
    const onHide = () => {
      if (document.visibilityState === "hidden") stopEverything(false);
    };
    const onLeave = () => stopEverything(false);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onLeave);
    // 戻るボタンで このページに戻ってきたとき(前の状態のまま戻る場合)も、念のため止めておく
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) stopEverything(false);
    };
    window.addEventListener("pageshow", onShow);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onLeave);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);

  // サイトの中でページを移ったら、前のページの音を止める(BGM は残す)
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    stopEverything(true);
  }, [pathname]);

  return null;
}
