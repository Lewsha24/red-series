import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeriesDetail } from "@/features/series/SeriesDetail";
import {
  getSeriesBySlug,
  getSeriesList,
} from "@/lib/series";
import { genresOf } from "@/lib/series-utils";

export async function generateMetadata(
  props: PageProps<"/series/[lslug]">,
): Promise<Metadata> {
  const { lslug } = await props.params;
  const series = await getSeriesBySlug(lslug);

  if (!series) {
    return { title: "Сериал не найден" };
  }

  return {
    title: series.title,
    description: series.description,
    openGraph: {
      title: `${series.title} · RED`,
      description: series.description,
      images: [series.posterUrl],
      type: "video.tv_show",
    },
  };
}

export default async function SeriesPage(props: PageProps<"/series/[lslug]">) {
  const { lslug } = await props.params;
  const series = await getSeriesBySlug(lslug);

  if (!series) {
    notFound();
  }

  const all = await getSeriesList();
  const genreIds = new Set(genresOf(series).map((genre) => genre.id));

  const related = all
    .filter(
      (item) =>
        item.id !== series.id &&
        genresOf(item).some((genre) => genreIds.has(genre.id)),
    )
    .slice(0, 8);

  const fallback = all
    .filter((item) => item.id !== series.id && !related.includes(item))
    .slice(0, Math.max(0, 4 - related.length));

  return <SeriesDetail series={series} related={[...related, ...fallback]} />;
}
