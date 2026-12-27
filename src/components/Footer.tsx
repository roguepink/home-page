import { IS_XMAS } from "@/lib/season";
import { SgAshimoto } from "@/components/oshougatsu";
import XmasTree from "@/components/season/XmasTree";
import { InstallLink } from "@/components/InstallGate";

export default function Footer() {
  if (IS_XMAS) {
    // クリスマス版: 雪の丘に 小さなツリーが並ぶ
    return (
      <footer className="relative overflow-hidden border-t border-border/60 px-6 pb-8 pt-24 text-center text-xs text-muted">
        <svg aria-hidden viewBox="0 0 1200 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full">
          <path d="M0 60 C200 20 400 30 600 55 C800 80 1000 30 1200 45 V120 H0 Z" fill="#eef5fb" opacity="0.1" />
          <path d="M0 85 C240 60 480 70 720 85 C900 96 1060 74 1200 80 V120 H0 Z" fill="#eef5fb" opacity="0.16" />
        </svg>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-10 flex items-end justify-center gap-6 opacity-90 sm:gap-14">
          <XmasTree id="ft1" className="h-16 sm:h-20" />
          <XmasTree id="ft2" className="h-24 sm:h-28" />
          <XmasTree id="ft3" className="h-14 sm:h-16" />
          <span className="w-24 sm:w-56" />
          <XmasTree id="ft4" className="h-14 sm:h-16" />
          <XmasTree id="ft5" className="h-24 sm:h-28" />
          <XmasTree id="ft6" className="h-16 sm:h-20" />
        </div>
        <p className="relative font-bold tracking-[0.2em] text-pink-light">MERRY CHRISTMAS</p>
        <p className="relative mt-2">&copy; {new Date().getFullYear()} ROGUE PINK</p>
        <div className="rp-hide-standalone relative">
          <InstallLink />
        </div>
      </footer>
    );
  }
  return (
    <footer className="rp-footer relative border-t border-border/60 px-6 py-10 text-center text-xs text-muted">
      <SgAshimoto />
      <p className="relative">&copy; {new Date().getFullYear()} ROGUE PINK</p>
      <div className="rp-hide-standalone">
        <InstallLink />
      </div>
    </footer>
  );
}
