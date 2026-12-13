import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";
import { ContinueWatching } from "@/features/home/continue-watching";
import { HomeHero } from "@/features/home/hero";
import { SeriesCard } from "@/components/series-card";
import { SeriesRow } from "@/components/series-row";
import { getSearchIndex, getSeriesList } from "@/lib/series";
import { genresOf } from "@/lib/series-utils";

export default async function Page() {
  const [series, index] = await Promise.all([getSeriesList(), getSearchIndex()]);

  if (series.length === 0) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white">Каталог пуст</h1>
          <p className="mt-2 text-sm text-white/50">
            Добавьте сериалы в базу, чтобы они появились здесь.
          </p>
        </div>
      </main>
    );
  }

  const byRating = [...series].sort(
    (a, b) => Number.parseFloat(b.rating ?? "0") - Number.parseFloat(a.rating ?? "0"),
  );
  const featured = byRating[0] ?? series[0];
  const byYear = [...series].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  const spotlight = byYear[1] ?? series[1] ?? series[0];

  const genreMap = new Map<
    string,
    { name: string; slug: string; items: typeof series }
  >();

  for (const item of series) {
    for (const genre of genresOf(item)) {
      const entry = genreMap.get(genre.slug) ?? {
        name: genre.name,
        slug: genre.slug,
        items: [],
      };
      if (!entry.items.some((existing) => existing.id === item.id)) {
        entry.items.push(item);
      }
      genreMap.set(genre.slug, entry);
    }
  }

  const genres = [...genreMap.values()].sort(
    (a, b) => b.items.length - a.items.length,
  );

  return (
    <main className="pb-4">
      <HomeHero series={featured} />

      <div className="relative z-10 -mt-8 space-y-9 sm:space-y-11">
        <div className="mx-auto w-full max-w-[1800px]">
          <ContinueWatching series={index} />
        </div>

        <SeriesRow
          id="popular"
          title="Популярное сейчас"
          subtitle="Самые высокие оценки зрителей RED"
          href="#series"
          hrefLabel="Весь каталог"
        >
          {byRating.map((item, i) => (
            <SeriesCard key={item.id} series={item} rank={i + 1} />
          ))}
        </SeriesRow>

        <SeriesRow
          id="new"
          title="Новинки"
          subtitle="Свежие сезоны и премьеры"
          href="#series"
        >
          {byYear.map((item) => (
            <SeriesCard key={item.id} series={item} />
          ))}
        </SeriesRow>

        <section id="series" className="mx-auto w-full max-w-[1800px] scroll-mt-24">
          <div className="mb-3 flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
            <div>
              <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-white sm:text-[19px]">
                <span className="inline-block h-4 w-[3px] rounded-full bg-[#e50914]" />
                Все сериалы RED
              </h2>
              <p className="mt-1 pl-[11px] text-[12px] text-white/40">
                {series.length} проекта в каталоге
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 px-4 sm:grid-cols-3 sm:px-6 md:grid-cols-4 lg:grid-cols-5 lg:px-10 xl:grid-cols-6">
            {series.map((item) => (
              <SeriesCard key={item.id} series={item} className="w-full max-w-none" />
            ))}
          </div>
        </section>

        {genres.length > 0 && (
          <section id="genres" className="mx-auto w-full max-w-[1800px] scroll-mt-24">
            <div className="px-4 sm:px-6 lg:px-10">
              <h2 className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-white sm:text-[19px]">
                <span className="inline-block h-4 w-[3px] rounded-full bg-[#e50914]" />
                Жанры
              </h2>
              <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
                {genres.map((genre) => (
                  <a
                    key={genre.slug}
                    href={`#genre-${genre.slug}`}
                    className="shrink-0 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-[12.5px] font-medium text-white/70 transition hover:border-[#e50914]/60 hover:bg-[#e50914]/10 hover:text-white"
                  >
                    {genre.name}
                    <span className="ml-1.5 text-white/30">{genre.items.length}</span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        {genres.map((genre) => (
          <SeriesRow
            key={genre.slug}
            id={`genre-${genre.slug}`}
            title={genre.name}
            subtitle={`Сериалы в жанре «${genre.name}»`}
          >
            {genre.items.map((item) => (
              <SeriesCard key={item.id} series={item} />
            ))}
          </SeriesRow>
        ))}

        <section className="mx-auto w-full max-w-[1800px] px-4 pt-2 pb-6 sm:px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08]">
            <Image
              src={spotlight.posterUrl}
              alt=""
              fill
              aria-hidden
              sizes="100vw"
              className="scale-105 object-cover object-[center_30%] opacity-30 blur-[2px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d0d] via-[#0d0d0d]/85 to-[#0d0d0d]/30" />
            <div className="relative flex flex-col gap-5 px-6 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-12">
              <div className="max-w-lg">
                <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#e50914] uppercase">
                  <Sparkles className="size-3.5" />
                  Скоро на RED
                </p>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  Новые сезоны любимых сериалов
                </h2>
                <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-white/50">
                  Подборка премьер и продолжений. Смотрите первыми в 4K HDR и
                  Dolby Atmos.
                </p>
              </div>
              <Link
                href={`/series/${spotlight.slug}`}
                className="group inline-flex w-fit items-center gap-2 rounded-md bg-[#e50914] px-6 py-3 text-[14px] font-semibold text-white shadow-[0_12px_40px_rgba(229,9,20,0.35)] transition hover:bg-[#f6121d]"
              >
                Смотреть
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
