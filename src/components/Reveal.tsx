"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** 下からの距離。0 にすると縦には動かない */
  y?: number;
  /** 横からの距離。マイナスは左から、プラスは右から */
  x?: number;
  /** 横から幕が開くように現れる(左から右へ) */
  wipe?: boolean;
};

// 見えた瞬間に一度だけ出てくる。出たら止まる
export default function Reveal({
  children,
  delay = 0,
  className,
  y = 16,
  x = 0,
  wipe = false,
}: RevealProps) {
  if (wipe) {
    // ⚠ 見えたかどうかは外枠で判定する。幕が閉じている中身で判定すると、
    //   全部隠れているので「画面に無い」扱いになり、いつまでも開かない
    return (
      <motion.div
        className={className}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.div
          className="h-full"
          variants={{
            hidden: { clipPath: "inset(0px 100% 0px 0px round 16px)" },
            show: { clipPath: "inset(0px 0% 0px 0px round 16px)" },
          }}
          transition={{ duration: 0.9, delay, ease: [0.65, 0, 0.25, 1] }}
        >
          {children}
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      // ⚠「中身の○%が見えたら」で決めない。とても長いカード(30円の先生)は、小さいスマホ(高さ568)では
      //   15%に届かず、透明のまま ずっと出てこなかった(2026-12-27 に見つけて直した)。画面の下から12%入ったら出す
      viewport={{ once: true, amount: "some", margin: "0px 0px -12% 0px" }}
      // 下から少しだけ浮き上がる。向きはサイト全体でそろえる(左右からは入れない)。
      // 0.7秒: すっと出て、すぐ読める速さ。遅いと、速く下へ動かしたときに空っぽの画面が見える
      // (2026-10-08 ノブさんと相談。前は1.5秒で、左右交互から入っていた)
      transition={{ duration: 0.7, delay, ease: [0.25, 1, 0.5, 1] }}
    >
      {children}
    </motion.div>
  );
}
