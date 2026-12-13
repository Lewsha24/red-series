"use client";

import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { SeriesMain } from "@/features/series/SeriesMain";
import { EpisodesCarousel } from "@/features/series/EpisodesCarousel";
import { SeriesRow } from "@/components/series-row";
import { SeriesCard } from "@/components/series-card";
import {
  VideoModal,
  type PlayableEpisode,
} from "@/features/series/VideoModal";
import { toggleWatchlist } from "@/lib/progress";
import { useWatchProgress, useWatchlist } from "@/lib/use-progress";
import { formatEpisodeNumber } from "@/lib/format";
import type { SeriesWithRelations } from "@/lib/series";

type Props = {
  series: SeriesWithRelations;
  related: SeriesWithRelations[];
};

export function SeriesDetail({ series, related }: Props) {
  const [playerOpen, setPlayerOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const watchlist = useWatchlist();
  const progressEntries = useWatchProgress();
  const inList = watchlist.includes(series.slug);

  const { progress, resumeId } = useMemo(() => {
    const entries = progressEntries.filter(
      (item) => item.seriesSlug === series.slug,
    );
    const map: Record<string, number> = {};
    for (const item of entries) {
      map[item.episodeId] =
        item.duration > 0
          ? Math.min(100, (item.position / item.duration) * 100)
          : 0;
    }
    const resumable = entries.find(
      (item) => item.duration <= 0 || item.position / item.duration < 0.95,
    );
    return { progress: map, resumeId: resumable?.episodeId ?? null };
  }, [progressEntries, series.slug]);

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

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const openEpisode = (episode: PlayableEpisode) => {
    setSelectedId(episode.id);
    setPlayerOpen(true);
  };

  const playMain = () => {
    const target =
      playable.find((episode) => episode.id === resumeId) ?? playable[0];
    if (!target) return;
    openEpisode(target);
  };

  const resumeLabel = useMemo(() => {
    const target = playable.find((episode) => episode.id === resumeId);
    if (!target) return null;
    return `Продолжить ${formatEpisodeNumber(target.seasonNumber, target.episodeNumber)}`;
  }, [playable, resumeId]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: series.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setToast("Ссылка скопирована");
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") {
        setToast("Не удалось поделиться");
      }
    }
  };

  return (
    <main className="pb-4">
      <SeriesMain
        series={series}
        resumeLabel={resumeLabel}
        inList={inList}
        onPlay={playMain}
        onToggleList={() => toggleWatchlist(series.slug)}
        onShare={share}
      />

      <div className="relative z-10 -mt-4 space-y-10 sm:space-y-12">
        <EpisodesCarousel
          episodes={playable}
          progress={progress}
          onPlay={openEpisode}
        />

        {related.length > 0 && (
          <SeriesRow
            title="Похожие сериалы"
            subtitle="Вам может понравиться"
            href={`/#genre-${related[0].genres[0]?.genre.slug ?? ""}`}
            hrefLabel="Смотреть жанр"
          >
            {related.map((item) => (
              <SeriesCard key={item.id} series={item} />
            ))}
          </SeriesRow>
        )}

        <section className="mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-7">
            <h2 className="text-[15px] font-bold text-white">О сериале</h2>
            <div className="mt-4 grid gap-x-10 gap-y-3 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
              <Detail label="Год выпуска" value={series.year?.toString() ?? "—"} />
              <Detail
                label="Жанры"
                value={
                  series.genres
                    .map((link) => link.genre?.name)
                    .filter(Boolean)
                    .join(", ") || "—"
                }
              />
              <Detail
                label="Сезоны"
                value={`${new Set(series.episodes.map((episode) => episode.seasonNumber)).size}`}
              />
              <Detail
                label="Оценка"
                value={series.rating ? `${series.rating} / 10` : "—"}
              />
            </div>
          </div>
        </section>
      </div>

      {playerOpen && (
        <VideoModal
          onClose={() => setPlayerOpen(false)}
          series={{
            slug: series.slug,
            title: series.title,
            posterUrl: series.posterUrl,
          }}
          episodes={playable}
          initialEpisodeId={selectedId}
        />
      )}

      {toast && (
        <div className="animate-fade-in fixed bottom-6 left-1/2 z-[110] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#1f1f1f]/95 px-4 py-2.5 text-[13px] font-medium text-white shadow-2xl backdrop-blur">
          <Check className="size-4 text-[#46d369]" />
          {toast}
        </div>
      )}
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] tracking-[0.1em] text-white/35 uppercase">
        {label}
      </p>
      <p className="mt-1 font-medium text-white/80">{value}</p>
    </div>
  );
}
