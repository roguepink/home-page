// 押したときだけ鳴る、小さな鈴の音(ファイルは使わず、その場で作る)
// 勝手には鳴らない。音量は小さめ
import { onStopAll } from "@/lib/mediaBus";
let ctx: AudioContext | null = null;
// ★ ホームページが画面から消えたら、鈴の音も止める(SoundGuard)。次に押したときに resume する
if (typeof window !== "undefined") onStopAll(() => { if (ctx && ctx.state === "running") void ctx.suspend(); });

export function jingle(kind: "bell" | "open" = "bell") {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    // 鈴: 高い音を少しずつずらして重ねる。開けたとき: ドミソド の かけ上がり
    const notes = kind === "bell" ? [1568, 2093, 1760, 2349] : [1047, 1319, 1568, 2093];
    notes.forEach((f, i) => {
      const t = now + i * (kind === "bell" ? 0.06 : 0.09);
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g).connect(ctx!.destination);
      o.start(t);
      o.stop(t + 1);
    });
  } catch {
    // 音が出せない端末では、何もしない
  }
}
