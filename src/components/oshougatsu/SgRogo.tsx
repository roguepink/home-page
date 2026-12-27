"use client";
// 上の帯の小さなロゴ(お正月版の間だけ、紅と松の緑・金のふち)
import { svgPath } from "@/components/intro/stage3d";
import { useShogatsu } from "@/lib/toki";
import { RMon } from "./e";
export default function SgRogo() {
  return useShogatsu() ? <RMon className="h-8 w-8" outer={svgPath("outer")} inner={svgPath("inner")} /> : null;
}
