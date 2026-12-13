/**
 * Pure helpers that are safe to import from client components.
 * Keep this module free of database / server-only imports.
 */

export type GenreLike = {
  id: string;
  name: string;
  slug: string;
};

type SeriesLike = {
  genres: Array<{ genre: GenreLike }>;
  episodes: Array<{ seasonNumber: number }>;
};

export function genresOf(series: SeriesLike): GenreLike[] {
  return series.genres
    .map((link) => link.genre)
    .filter((genre): genre is GenreLike => Boolean(genre));
}

export function seasonCount(series: SeriesLike): number {
  return new Set(series.episodes.map((episode) => episode.seasonNumber)).size;
}

export function episodeCount(series: { episodes: unknown[] }): number {
  return series.episodes.length;
}

export function firstEpisode<T>(series: { episodes: T[] }): T | null {
  return series.episodes[0] ?? null;
}
