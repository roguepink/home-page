import type { NextConfig } from "next";

// 守りの設定(2026-11-30 セキュリティの総点検で足した)。全部のページ・絵・public のファイルに付く。
//   ・nosniff … ファイルの種類を ブラウザが勝手に読みかえない
//   ・X-Frame-Options / frame-ancestors … よそのサイトの枠の中に このサイトを入れさせない(だまし押しの防止)
//   ・Referrer-Policy … 外へ出るリンクで、見ていたページの細かいアドレスを渡さない
//   ・Permissions-Policy … カメラ・マイク・位置情報などは このサイトでは使わないので 切っておく
//   ・object-src / base-uri / form-action … 古い仕掛けや、送り先のすりかえを ふさぐ
// ★ 「読みこんでよい場所」を細かく決める設定(script-src など)は まだ入れていない。
//   public/games の写し(1枚で動くゲーム)が動かなくなるおそれがあるので、入れるなら1つずつ確かめてから。
const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), midi=(), browsing-topics=()",
  },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
  },
];

const nextConfig: NextConfig = {
  // 「Next.js で作っています」の名札を出さない
  poweredByHeader: false,
  headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
};

export default nextConfig;
