"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Check, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatDuration,
  formatSeason,
  pluralize,
} from "@/lib/format";
import type { PlayableEpisode } from "@/features/series/VideoModal";

type Props = {
  episodes: PlayableEpisode[];
  progress: Record<string, number>;
  onPlay: (episode: PlayableEpisode) => void;
  title?: string;
};

export function EpisodesCarousel({
  episodes,
  progress,
  onPlay,
  title = "Эпизоды",
}: Props) {
  const seasons = useMemo(() => {
    const map = new Map<number, PlayableEpisode[]>();
    for (const episode of episodes) {
      const list = map.get(episode.seasonNumber) ?? [];
      list.push(episode);
      map.set(episode.seasonNumber, list);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a - b)
      .map(([number, items]) => ({ number, items }));
  }, [episodes]);

  const [seasonNumber, setSeasonNumber] = useState(
    seasons[0]?.number ?? 1,
  );

  const activeSeason =
    seasons.find((season) => season.number === seasonNumber) ?? seasons[0];

  if (!activeSeason) return null;

  return (
    <section id="episodes" className="scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div>
          <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-white sm:text-[19px]">
            <span className="inline-block h-4 w-[3px] rounded-full bg-[#e50914]" />
            {title}
          </h2>
          <p className="mt-1 pl-[11px] text-[12px] text-white/40">
            {formatSeason(activeSeason.number)} · {activeSeason.items.length}{" "}
            {pluralize(activeSeason.items.length, "серия", "серии", "серий")}
          </p>
        </div>

        {seasons.length > 1 && (
          <div className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto rounded-full border border-white/10 bg-white/[0.03] p-1">
            {seasons.map((season) => (
              <button
                key={season.number}
                type="button"
                onClick={() => setSeasonNumber(season.number)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition",
                  season.number === activeSeason.number
                    ? "bg-white text-black"
                    : "text-white/60 hover:bg-white/10 hover:text-white",
                )}
              >
                Сезон {season.number}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10">
        <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.015]">
          {activeSeason.items.map((episode, index) => {
            const percent = progress[episode.id] ?? 0;
            const watched = percent >= 95;

            return (
              <button
                key={episode.id}
                type="button"
                onClick={() => onPlay(episode)}
                className={cn(
                  "group flex w-full items-start gap-3 px-3 py-3 text-left transition hover:bg-white/[0.05] sm:gap-4 sm:px-4 sm:py-4",
                  index !== 0 && "border-t border-white/[0.05]",
                )}
              >
                <span className="mt-1 hidden w-5 shrink-0 text-center text-[15px] font-bold tabular-nums text-white/30 sm:block">
                  {episode.episodeNumber}
                </span>

                <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-md bg-black ring-1 ring-white/[0.08] sm:w-44">
                  <Image
                    src={episode.thumbnailUrl}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 128px, 176px"
                    className="object-cover opacity-85 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-black/20 transition group-hover:bg-black/35" />
                  <div className="absolute inset-0 grid place-items-center">
                    <span className="grid size-9 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/40 backdrop-blur-md transition group-hover:scale-110 group-hover:bg-white group-hover:text-black sm:size-10">
                      <Play className="ml-0.5 size-4 fill-current" />
                    </span>
                  </div>
                  {percent > 0 && (
                    <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
                      <div
                        className="h-full bg-[#e50914]"
                        style={{ width: `${Math.min(100, percent)}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-white sm:text-[14.5px]">
                        <span className="mr-1.5 text-white/35">
                          {episode.episodeNumber}.
                        </span>
                        {episode.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-white/35">
                        {formatDuration(episode.durationSec)}
                        {watched && (
                          <span className="ml-2 inline-flex items-center gap-1 text-[#46d369]">
                            <Check className="size-3" /> Просмотрено
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="hidden shrink-0 rounded-full bg-[#e50914]/10 px-3 py-1 text-[11px] font-semibold text-[#ff5a63] opacity-0 transition group-hover:opacity-100 sm:inline">
                      Смотреть
                    </span>
                  </div>
                  {episode.description && (
                    <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-white/45 sm:text-[12.5px]">
                      {episode.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
