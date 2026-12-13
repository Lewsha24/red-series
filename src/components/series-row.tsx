"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  title: string;
  subtitle?: string;
  href?: string;
  hrefLabel?: string;
  children: ReactNode;
  className?: string;
};

export function SeriesRow({
  id,
  title,
  subtitle,
  href,
  hrefLabel = "Смотреть все",
  children,
  className,
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const sync = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setCanLeft(track.scrollLeft > 8);
    setCanRight(max > 8 && track.scrollLeft < max - 8);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    sync();
    track.addEventListener("scroll", sync, { passive: true });
    const observer = new ResizeObserver(sync);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", sync);
      observer.disconnect();
    };
  }, [sync]);

  const scrollBy = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const amount = Math.round(track.clientWidth * 0.8);
    track.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  return (
    <section
      id={id}
      className={cn("relative mx-auto w-full max-w-[1800px] scroll-mt-24", className)}
    >
      <div className="mb-3 flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div>
          <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-white sm:text-[19px]">
            <span className="inline-block h-4 w-[3px] rounded-full bg-[#e50914]" />
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 pl-[11px] text-[12px] text-white/40">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {href && (
            <Link
              href={href}
              className="hidden text-[12px] font-medium text-white/45 transition hover:text-white sm:inline"
            >
              {hrefLabel}
            </Link>
          )}
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              disabled={!canLeft}
              aria-label="Прокрутить влево"
              className="grid size-8 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-white/80 transition enabled:hover:border-white/25 enabled:hover:bg-white/10 disabled:opacity-25"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              disabled={!canRight}
              aria-label="Прокрутить вправо"
              className="grid size-8 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-white/80 transition enabled:hover:border-white/25 enabled:hover:bg-white/10 disabled:opacity-25"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:gap-4 sm:px-6 lg:px-10"
      >
        {children}
      </div>
    </section>
  );
}
