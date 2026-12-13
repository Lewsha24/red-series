import { cacheLife } from "next/cache";
import { db } from "@prisma/db";

/**
 * Every query is cached with the `use cache` directive so the app can be
 * rendered statically and revalidated on a short interval.
 */

function withRelations() {
  return db.orm.public.Series
    .include("genres", (genre) => genre.include("genre"))
    .include("episodes", (episode) =>
      episode
        .orderBy((e) => e.seasonNumber.asc())
        .orderBy((e) => e.episodeNumber.asc()),
    );
}

export async function getSeriesList() {
  "use cache";
  cacheLife("minutes");

  return withRelations().all();
}

export async function getSeriesBySlug(slug: string) {
  "use cache";
  cacheLife("minutes");

  return withRelations().where((series) => series.slug.eq(slug)).first();
}

export async function getSearchIndex() {
  "use cache";
  cacheLife("minutes");

  return db.orm.public.Series
    .select("slug", "title", "posterUrl", "year", "rating")
    .orderBy((series) => series.title.asc())
    .all();
}

export async function getTrendingSeries() {
  "use cache";
  cacheLife("minutes");

  return withRelations()
    .orderBy((series) => series.rating.desc({ nulls: "last" }))
    .all();
}

export type SeriesWithRelations = Awaited<
  ReturnType<typeof getSeriesList>
>[number];

export type EpisodeWithRelations =
  SeriesWithRelations["episodes"][number];

export type SearchEntry = Awaited<ReturnType<typeof getSearchIndex>>[number];
