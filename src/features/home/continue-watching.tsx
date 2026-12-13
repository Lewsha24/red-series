"use client";

import Image from "next/image";
import Link from "next/link";
import { Play, X } from "lucide-react";
import { SeriesRow } from "@/components/series-row";
import { removeProgress } from "@/lib/progress";
import { useWatchProgress } from "@/lib/use-progress";
import type { SearchEntry } from "@/lib/series";
import { formatEpisodeNumber } from "@/lib/format";

type Props = {
  series: SearchEntry[];
};

export function ContinueWatching({ series }: Props) {
  const items = useWatchProgress();

  if (items.length === 0) return null;

  const known = new Set(series.map((entry) => entry.slug));
  const visible = items.filter((item) => known.has(item.seriesSlug));

  if (visible.length === 0) return null;

  return (
    <SeriesRow
      title="Продолжить просмотр"
      subtitle="Вернитесь к тому, на чём остановились"
      className="pt-2"
    >
      {visible.map((item) => {
        const percent =
          item.duration > 0
            ? Math.min(100, (item.position / item.duration) * 100)
            : 0;

        return (
          <Link
            key={item.episodeId}
            href={`/series/${item.seriesSlug}`}
            className="group/continue relative w-[72vw] max-w-[420px] shrink-0 snap-start sm:w-[42vw] md:w-[32vw] lg:w-[25vw] xl:w-[20vw]"
          >
            <div className="relative aspect-video overflow-hidden rounded-md bg-[#1c1c1c] ring-1 ring-white/[0.07] transition duration-300 group-hover/continue:ring-white/20">
              <Image
                src={item.posterUrl}
                alt={item.seriesTitle}
                fill
                sizes="(max-width: 640px) 72vw, 420px"
                className="object-cover object-[center_28%] opacity-80 transition duration-500 group-hover/continue:scale-105 group-hover/continue:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/20" />

              <div className="absolute inset-0 grid place-items-center">
                <span className="grid size-12 place-items-center rounded-full bg-white/15 text-white opacity-0 ring-1 ring-white/40 backdrop-blur-md transition duration-300 group-hover/continue:scale-105 group-hover/continue:opacity-100">
                  <Play className="ml-0.5 size-5 fill-white" />
                </span>
              </div>

              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  removeProgress(item.episodeId);
                }}
                aria-label="Убрать из «Продолжить просмотр»"
                className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-black/60 text-white/70 opacity-0 backdrop-blur transition group-hover/continue:opacity-100 hover:bg-black/80 hover:text-white"
              >
                <X className="size-3.5" />
              </button>

              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="truncate text-[13px] font-semibold text-white">
                  {item.seriesTitle}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-white/55">
                  {formatEpisodeNumber(item.seasonNumber, item.episodeNumber)} ·{" "}
                  {item.episodeTitle}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
                    <div
                      className="h-full rounded-full bg-[#e50914]"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="text-[10px] tabular-nums text-white/50">
                    {Math.round(percent)}%
                  </span>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </SeriesRow>
  );
}
