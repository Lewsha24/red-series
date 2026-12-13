import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  href?: string;
};

export function RedLogo({ className, href = "/" }: Props) {
  return (
    <Link
      href={href}
      aria-label="RED — на главную"
      className={cn(
        "group inline-flex items-baseline gap-1.5 select-none",
        className,
      )}
    >
      <span
        className="relative leading-none font-black tracking-[-0.07em] text-[#e50914] drop-shadow-[0_2px_14px_rgba(229,9,20,0.45)] transition-[filter] duration-300 group-hover:drop-shadow-[0_0_24px_rgba(229,9,20,0.8)]"
        style={{ transform: "scaleY(1.12)", fontSize: "1.9em" }}
      >
        RED
      </span>
      <span className="hidden text-[0.58em] font-semibold tracking-[0.34em] text-white/55 uppercase sm:inline">
        series
      </span>
    </Link>
  );
}
