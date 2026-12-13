import Image from "next/image";
import Link from "next/link";
import { Play, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { type SeriesWithRelations } from "@/lib/series";
import { genresOf, seasonCount } from "@/lib/series-utils";
import { pluralize } from "@/lib/format";

type Props = {
  series: SeriesWithRelations;
  rank?: number;
  className?: string;
  priority?: boolean;
};

export function SeriesCard({ series, rank, className, priority }: Props) {
  const seasons = seasonCount(series);
  const genres = genresOf(series)
    .slice(0, 2)
    .map((genre) => genre.name);

  return (
    <Link
      href={`/series/${series.slug}`}
      aria-label={series.title}
      className={cn(
        "group/card relative block shrink-0 select-none",
        rank
          ? "w-[58vw] max-w-[320px] sm:w-[38vw] md:w-[29vw] lg:w-[23vw] xl:w-[19vw]"
          : "w-[46vw] max-w-[260px] sm:w-[30vw] md:w-[24vw] lg:w-[19.5vw] xl:w-[15.8vw]",
        className,
      )}
    >
      <div className="relative flex items-end">
        {rank !== undefined && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-1 left-0 z-0 font-black text-transparent select-none"
            style={{
              fontSize: "clamp(5.5rem, 12vw, 9.5rem)",
              lineHeight: 0.95,
              WebkitTextStroke: "3px rgba(255,255,255,0.3)",
            }}
          >
            {rank}
          </span>
        )}

        <div
          className={cn(
            "relative z-10 aspect-[2/3] w-full overflow-hidden rounded-md bg-[#1c1c1c] ring-1 ring-white/[0.07] transition-[transform,box-shadow] duration-300 ease-out group-hover/card:-translate-y-1 group-hover/card:shadow-[0_18px_50px_rgba(0,0,0,0.65)] group-focus-visible/card:-translate-y-1",
            rank && "ml-auto w-[82%] ring-white/10",
          )}
        >
          <Image
            src={series.posterUrl}
            alt={series.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 24vw, 260px"
            className="object-cover transition duration-500 group-hover/card:scale-[1.06]"
          />

          {/* top badges */}
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
            {series.ratingAge ? (
              <span className="rounded border border-white/25 bg-black/45 px-1.5 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                {series.ratingAge}+
              </span>
            ) : (
              <span />
            )}
            {series.rating && (
              <span className="flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                <Star className="size-2.5 fill-[#e50914] text-[#e50914]" />
                {series.rating}
              </span>
            )}
          </div>

          {/* gradient + hover actions */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-70 transition-opacity duration-300 group-hover/card:opacity-100" />
          <div className="absolute inset-x-0 bottom-0 translate-y-2 p-3 opacity-0 transition-all duration-300 group-hover/card:translate-y-0 group-hover/card:opacity-100">
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-full bg-white text-black shadow-lg">
                <Play className="ml-0.5 size-4 fill-black" />
              </span>
              <span className="text-[12px] font-semibold text-white">
                Смотреть
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className={cn("mt-2.5", rank && "pl-[18%]")}>
        <h3 className="truncate text-[13.5px] font-semibold text-white/90 transition-colors group-hover/card:text-white">
          {series.title}
        </h3>
        <p className="mt-0.5 truncate text-[11px] text-white/40">
          {[series.year, genres.join(" · ")].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-0.5 text-[11px] text-white/30">
          {seasons} {pluralize(seasons, "сезон", "сезона", "сезонов")}
        </p>
      </div>
    </Link>
  );
}
