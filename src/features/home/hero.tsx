"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Info, Play, Plus, Star } from "lucide-react";
import {
  type SeriesWithRelations,
} from "@/lib/series";
import { firstEpisode, genresOf, seasonCount } from "@/lib/series-utils";
import { matchScore, pluralize } from "@/lib/format";
import {
  toggleWatchlist,
} from "@/lib/progress";
import { useWatchlist } from "@/lib/use-progress";
import { VideoModal, type PlayableEpisode } from "@/features/series/VideoModal";

type Props = {
  series: SeriesWithRelations;
};

export function HomeHero({ series }: Props) {
  const episode = firstEpisode(series);
  const [playerOpen, setPlayerOpen] = useState(false);
  const watchlist = useWatchlist();
  const inList = watchlist.includes(series.slug);

  const playable = useMemo<PlayableEpisode[]>(
    () =>
      series.episodes.map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        seasonNumber: item.seasonNumber,
        episodeNumber: item.episodeNumber,
        durationSec: item.durationSec,
        videoUrl: item.videoUrl,
        thumbnailUrl: item.thumbnailUrl,
      })),
    [series.episodes],
  );

  const seasons = seasonCount(series);
  const genres = genresOf(series).map((genre) => genre.name);
  const match = matchScore(series.rating);

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Image
          src={series.posterUrl}
          alt=""
          fill
          priority
          aria-hidden
          className="scale-105 object-cover object-[center_25%] opacity-60"
        />
        <div className="absolute inset-0 bg-[#141414]/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/85 to-[#141414]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-[#141414]/70" />
        <div className="absolute -top-24 right-[8%] size-[520px] rounded-full bg-[#e50914]/20 blur-[140px]" />
      </div>

      <div className="mx-auto grid w-full max-w-[1800px] items-center gap-10 px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-10 lg:pt-36 lg:pb-24">
        <div className="max-w-2xl">
          <div className="animate-fade-up flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#e50914] px-2 py-1 text-[10px] font-bold tracking-[0.16em] text-white uppercase">
              <span className="size-1.5 rounded-full bg-white animate-live" />
              Сериал RED
            </span>
            <span className="rounded-sm border border-white/20 bg-black/25 px-2 py-1 text-[10px] font-semibold tracking-[0.14em] text-white/75 uppercase backdrop-blur">
              Сейчас в тренде
            </span>
          </div>

          <h1 className="animate-fade-up delay-1 mt-5 text-[clamp(2.6rem,7vw,5.6rem)] leading-[0.92] font-black tracking-[-0.035em] text-white text-shadow-hero">
            {series.title}
          </h1>

          <div className="animate-fade-up delay-2 mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] font-medium text-white/80 sm:text-[13.5px]">
            {match !== null && (
              <span className="font-semibold text-[#46d369]">{match}% совпадение</span>
            )}
            {series.year && <span>{series.year}</span>}
            {series.ratingAge && (
              <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10.5px] text-white/85">
                {series.ratingAge}+
              </span>
            )}
            <span>{seasons} {pluralize(seasons, "сезон", "сезона", "сезонов")}</span>
            <span className="rounded-[3px] border border-white/35 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider text-white/85">
              4K
            </span>
            {series.rating && (
              <span className="flex items-center gap-1 text-white/85">
                <Star className="size-3.5 fill-[#e50914] text-[#e50914]" />
                {series.rating}
              </span>
            )}
          </div>

          <p className="animate-fade-up delay-3 mt-5 max-w-xl text-[14.5px] leading-relaxed text-white/70 sm:text-[15.5px]">
            {series.description}
          </p>

          <p className="animate-fade-up delay-3 mt-3 text-[12px] text-white/35">
            {genres.join(" · ")}
          </p>

          <div className="animate-fade-up delay-4 mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!episode}
              onClick={() => setPlayerOpen(true)}
              className="group flex flex-1 min-w-0 items-center justify-center gap-2.5 rounded-md bg-white px-4 py-3 text-[13.5px] font-bold text-black shadow-[0_10px_40px_rgba(255,255,255,0.12)] transition hover:bg-white/85 disabled:opacity-50 sm:flex-none sm:px-6 sm:text-[14.5px]"
            >
              <Play className="size-5 shrink-0 fill-black transition-transform group-hover:scale-110" />
              Смотреть
            </button>
            <Link
              href={`/series/${series.slug}`}
              className="flex flex-1 min-w-0 items-center justify-center gap-2.5 rounded-md border border-white/15 bg-white/[0.08] px-4 py-3 text-[13.5px] font-semibold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/[0.14] sm:flex-none sm:px-6 sm:text-[14.5px]"
            >
              <Info className="size-5 shrink-0" />
              Подробнее
            </Link>
            <button
              type="button"
              onClick={() => toggleWatchlist(series.slug)}
              aria-label={inList ? "Убрать из списка" : "Добавить в список"}
              title={inList ? "Убрать из списка" : "Добавить в список"}
              className="grid size-11 place-items-center rounded-full border border-white/25 bg-black/20 text-white/90 backdrop-blur transition hover:border-white/50 hover:bg-white/10"
            >
              {inList ? (
                <Check className="size-5" />
              ) : (
                <Plus className="size-5" />
              )}
            </button>
          </div>

          <div className="animate-fade-up delay-4 mt-7 flex items-center gap-3 text-[12px] text-white/40">
            <span className="flex -space-x-2">
              {["#e50914", "#7a0509", "#3a0204"].map((color) => (
                <span
                  key={color}
                  className="size-6 rounded-full border-2 border-[#141414]"
                  style={{ background: color }}
                />
              ))}
            </span>
            Сейчас смотрят 12 480 человек
          </div>
        </div>

        <div className="relative hidden justify-center lg:flex">
          <div className="animate-fade-up delay-2 relative">
            <div className="absolute -inset-6 rounded-[28px] bg-[#e50914]/25 blur-3xl" />
            <div className="relative w-[300px] xl:w-[340px] rotate-[1.8deg] overflow-hidden rounded-xl shadow-[0_40px_100px_rgba(0,0,0,0.75)] ring-1 ring-white/15 transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]">
              <Image
                src={series.posterUrl}
                alt={series.title}
                width={340}
                height={510}
                priority
                className="h-auto w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-semibold tracking-[0.2em] text-white/55 uppercase">
                      Премьера
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-white">
                      {series.rating ? `★ ${series.rating}` : "RED Original"}
                    </p>
                  </div>
                  {series.ratingAge && (
                    <span className="rounded border border-white/30 bg-black/40 px-2 py-1 text-[11px] font-semibold backdrop-blur">
                      {series.ratingAge}+
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#141414] to-transparent" />

      {playerOpen && (
        <VideoModal
          onClose={() => setPlayerOpen(false)}
          series={{
            slug: series.slug,
            title: series.title,
            posterUrl: series.posterUrl,
          }}
          episodes={playable}
          initialEpisodeId={episode?.id}
        />
      )}
    </section>
  );
}
