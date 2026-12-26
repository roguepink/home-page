// ホームページの「はじめの画面」(インストール / このまま見る)の設定と判定(2026-12-09 ノブさん
// 「ほぼアプリみたいなものだから、ほかのアプリと同じ仕組みでホームページもインストールできるように」)。
// 中身は ほかのアプリと同じ部品 public/install.js(元は ~/.claude/skills/line-play-game/templates/install.js。直したら写し直す)
//
// 出すとき: はじめて来た人(名刺の QR から来た人も)。トップページだけ
// 出さないとき: ホーム画面から開いたとき / 今日もう選んだ / 「次から出さない」を押した / アドレスに #noinstall
export const GATE_ID = "home";
const HIDE_KEY = `ig-${GATE_ID}-hide`; // install.js が「次から出さない」で使う名前
const SEEN_KEY = "rp-gate-seen"; // 「このまま見る」を押した日(その日は もう出さない)
export const GATE_CLOSED_EVENT = "rp-gate-closed";

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function gateWillShow(): boolean {
  if (typeof window === "undefined") return false;
  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.matchMedia?.("(display-mode: fullscreen)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  if (standalone || /play|auto|noinstall/.test(location.hash)) return false;
  try {
    if (localStorage.getItem(HIDE_KEY) === "1") return false;
    if (localStorage.getItem(SEEN_KEY) === today()) return false;
  } catch {
    // 保存できない端末では、毎回出る
  }
  return true;
}

// 「はじめの画面が出ていて、まだ閉じられていない」か(ページを開いたときに1回だけ決める)
let pending: boolean | null = null;
export function gatePending(): boolean {
  if (pending === null) pending = gateWillShow();
  return pending;
}
export function subscribeGate(cb: () => void) {
  const f = () => {
    pending = false;
    cb();
  };
  window.addEventListener(GATE_CLOSED_EVENT, f);
  return () => window.removeEventListener(GATE_CLOSED_EVENT, f);
}

export function markGateSeen() {
  try {
    localStorage.setItem(SEEN_KEY, today());
  } catch {
    // 何もしない
  }
}

export function clearGateHidden() {
  try {
    localStorage.removeItem(HIDE_KEY);
    localStorage.removeItem(SEEN_KEY);
  } catch {
    // 何もしない
  }
}

// はじめの画面に出す中身(説明の文と箇条書きは、こちらで書いたもの)
export const GATE_CONFIG = {
  id: GATE_ID,
  name: "ROGUE PINK",
  ruby: "ローグピンク", // 名前のすぐ下の読み仮名(2026-12-19 ノブさん「初めて来た人が読み方で迷わないように」)
  dev: "NOBU", // 名前の下の「作った人」(2026-12-09 ノブさん「ROGUE PINK が2回はくどいので NOBU に」)
  icon: "/icon-192.png",
  color: "#ff2e88",
  tagline: "ひとりから始まる、なんでもありのブランド",
  badges: ["無料", "広告なし", "登録なし"],
  // 紹介の写真(public/shots/)は 2026-12-26 にいつもの版で撮り直した。季節の着せかえを入れたら、その版で撮り直す
  shots: ["/shots/1.jpg", "/shots/2.jpg", "/shots/3.jpg", "/shots/4.jpg"],
  desc: "ありがとうと言ってもらいたい。そして、ありがとうと言いたい。アニメ・MV・音楽・小説・ゲーム・アプリ。思ったことを全部やってみる、ROGUE PINK の場所です。",
  points: ["アニメ・MV・音楽・小説を、ここで見て・聴いて・読める", "ブラウザですぐ遊べるゲームと、便利なアプリ", "新しい作品が、どんどん増えていきます"],
  playLabel: "▶ このまま見る",
  note: "インストールすると、ホーム画面から アプリのように すぐ開けます(無料)",
};
