"use client";

// はじめの画面を出す係(トップページだけ)。install.js は 出すときだけ読みこむ
import { useEffect } from "react";
import { GATE_CLOSED_EVENT, GATE_CONFIG, clearGateHidden, gatePending, markGateSeen } from "@/lib/installGate";

type GateWindow = Window & { INSTALL_GATE?: unknown; InstallGate?: { show: () => void; install: () => void } };

function loadGate() {
  const w = window as GateWindow;
  w.INSTALL_GATE = {
    ...GATE_CONFIG,
    onPlay: () => {
      markGateSeen();
      window.dispatchEvent(new Event(GATE_CLOSED_EVENT));
    },
  };
  if (w.InstallGate) {
    w.InstallGate.show();
    return;
  }
  const s = document.createElement("script");
  s.src = "/install.js";
  document.body.appendChild(s);
}

export default function InstallGate() {
  useEffect(() => {
    if (gatePending()) loadGate();
  }, []);
  return null;
}

// いちばん下の「📲 ホーム画面に入れる」(はじめの画面を閉じた人・出なかった人も、あとから入れられる)
export function InstallLink() {
  return (
    <button
      type="button"
      onClick={() => {
        clearGateHidden();
        loadGate();
      }}
      className="relative mt-4 inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-bold text-pink-light transition-colors hover:bg-pink/10"
    >
      📲 ホーム画面に入れる(アプリにする)
    </button>
  );
}
