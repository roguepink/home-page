"use client";
// 「今夜 開店」のカードが出ているあいだは、下の「準備中」のカードを出さない(言っていることが 反対になるため)
import type { ReactNode } from "react";
import { useAida } from "@/lib/toki";
import { KONYA } from "@/lib/izakaya-konya";

export default function KonyaMade({ children }: { children: ReactNode }) {
  return useAida(KONYA.END, Infinity) ? <>{children}</> : null;
}
