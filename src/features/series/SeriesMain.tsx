"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  Play,
  Plus,
  Share2,
  Star,
} from "lucide-react";
import {
  type SeriesWithRelations,
} from "@/lib/series";
import { genresOf, seasonCount } from "@/lib/series-utils";
import { matchScore, pluralize } from "@/lib/format";

type Props = {
  series: SeriesWithRelations;
  resumeLabel: string | null;
  inList: boolean;
  onPlay: () => void;
  onToggleList: () => void;
  onShare: () => void;
};

export function SeriesMain({
  series,
  resumeLabel,
  inList,
  onPlay,
  onToggleList,
  onShare,
}: Props) {
  const genres = genresOf(series);
  const seasons = seasonCount(series);
  const episodes = series.episodes.length;
  const match = matchScore(series.rating);

  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Image
          src={series.imageUrl}
          alt=""
          fill
          priority
          aria-hidden
          className="scale-105 object-cover object-[center_22%] opacity-55"
        />
        <div className="absolute inset-0 bg-[#141414]/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/85 to-[#141414]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-[#141414]/80" />
        <div className="absolute top-10 left-[10%] size-[420px] rounded-full bg-[#e50914]/15 blur-[130px]" />
      </div>

      <div className="mx-auto w-full max-w-[1800px] px-4 pt-24 pb-10 sm:px-6 sm:pt-28 lg:px-10 lg:pt-32 lg:pb-14">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/25 px-3 py-1.5 text-[12px] font-medium text-white/65 backdrop-blur transition hover:border-white/25 hover:text-white"
        >
          <ChevronLeft className="size-3.5" />
          Все сериалы
        </Link>

        <div className="mt-7 grid items-center gap-10 lg:grid-cols-[1.18fr_0.82fr] lg:gap-16">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-[#e50914] px-2 py-1 text-[10px] font-bold tracking-[0.16em] text-white uppercase">
                <span className="size-1.5 rounded-full bg-white animate-live" />
                RED Original
              </span>
              {series.rating && (
                <span className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 bg-black/25 px-2 py-1 text-[10.5px] font-semibold text-white/80 backdrop-blur">
                  <Star className="size-3 fill-[#e50914] text-[#e50914]" />
                  {series.rating} IMDb
                </span>
              )}
            </div>

            <h1 className="mt-4 text-[clamp(2.3rem,6vw,4.9rem)] leading-[0.95] font-black tracking-[-0.035em] text-white text-shadow-hero">
              {series.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] font-medium text-white/75 sm:text-[13.5px]">
              {match !== null && (
                <span className="font-semibold text-[#46d369]">
                  {match}% совпадение
                </span>
              )}
              {series.year && <span>{series.year}</span>}
              {series.ratingAge && (
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10.5px]">
                  {series.ratingAge}+
                </span>
              )}
              <span>
                {seasons} {pluralize(seasons, "сезон", "сезона", "сезонов")}
              </span>
              <span>
                {episodes} {pluralize(episodes, "серия", "серии", "серий")}
              </span>
              <span className="rounded-[3px] border border-white/35 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider">
                4K
              </span>
              <span className="rounded-[3px] border border-white/20 px-1.5 py-0.5 text-[9.5px] font-semibold tracking-wider text-white/60">
                HDR
              </span>
            </div>

            <p className="mt-5 max-w-2xl text-[14px] leading-relaxed text-white/70 sm:text-[15.5px]">
              {series.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {genres.map((genre) => (
                <Link
                  key={genre.id}
                  href={`/#genre-${genre.slug}`}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-[11.5px] font-medium text-white/60 transition hover:border-white/30 hover:text-white"
                >
                  {genre.name}
                </Link>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onPlay}
                disabled={series.episodes.length === 0}
                className="group flex items-center gap-2.5 rounded-md bg-white px-6 py-3 text-[14.5px] font-bold text-black shadow-[0_10px_40px_rgba(255,255,255,0.12)] transition hover:bg-white/85 disabled:opacity-50"
              >
                <Play className="size-5 fill-black transition-transform group-hover:scale-110" />
                {resumeLabel ?? "Смотреть"}
              </button>
              <button
                type="button"
                onClick={onToggleList}
                className="flex items-center gap-2 rounded-md border border-white/15 bg-white/[0.08] px-5 py-3 text-[14px] font-semibold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/[0.14]"
              >
                {inList ? (
                  <Check className="size-[18px]" />
                ) : (
                  <Plus className="size-[18px]" />
                )}
                {inList ? "В списке" : "В список"}
              </button>
              <button
                type="button"
                onClick={onShare}
                aria-label="Поделиться сериалом"
                title="Поделиться"
                className="grid size-11 place-items-center rounded-full border border-white/15 bg-black/20 text-white/80 backdrop-blur transition hover:border-white/35 hover:text-white"
              >
                <Share2 className="size-[18px]" />
              </button>
            </div>
          </div>

          <div className="hidden justify-center lg:flex">
            <div className="relative">
              <div className="absolute -inset-5 rounded-[26px] bg-[#e50914]/20 blur-3xl" />
              <div className="relative w-[300px] xl:w-[340px] -rotate-[1.5deg] overflow-hidden rounded-xl shadow-[0_40px_100px_rgba(0,0,0,0.75)] ring-1 ring-white/15 transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]">
                <Image
                  src={series.posterUrl}
                  alt={series.title}
                  width={340}
                  height={510}
                  priority
                  className="h-auto w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent" />
                {series.rating && (
                  <div className="absolute top-3 right-3 flex items-center gap-1 rounded bg-black/60 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur">
                    <Star className="size-3 fill-[#e50914] text-[#e50914]" />
                    {series.rating}
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-white/55 uppercase">
                    {seasons} {pluralize(seasons, "сезон", "сезона", "сезонов")} ·{" "}
                    {episodes} {pluralize(episodes, "серия", "серии", "серий")}
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">
                    {genres.map((genre) => genre.name).join(" · ")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#141414] to-transparent" />
    </section>
  );
}
