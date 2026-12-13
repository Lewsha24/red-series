"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  Check,
  ChevronLeft,
  Gauge,
  ListVideo,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDuration, formatEpisodeNumber, formatTime } from "@/lib/format";
import { getProgress, removeProgress, saveProgress } from "@/lib/progress";

export type PlayableEpisode = {
  id: string;
  title: string;
  description: string | null;
  seasonNumber: number;
  episodeNumber: number;
  durationSec: number;
  videoUrl: string;
  thumbnailUrl: string;
};

export type PlayableSeries = {
  slug: string;
  title: string;
  posterUrl: string;
};

type Props = {
  onClose: () => void;
  series: PlayableSeries;
  episodes: PlayableEpisode[];
  initialEpisodeId?: string | null;
};

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function VideoModal({
  onClose,
  series,
  episodes,
  initialEpisodeId,
}: Props) {
  const [currentId, setCurrentId] = useState<string | null>(
    initialEpisodeId ?? episodes[0]?.id ?? null,
  );

  const currentIndex = episodes.findIndex((episode) => episode.id === currentId);
  const episode = currentIndex >= 0 ? episodes[currentIndex] : episodes[0] ?? null;
  const nextEpisode =
    currentIndex >= 0 ? episodes[currentIndex + 1] ?? null : null;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  if (!episode || typeof document === "undefined") return null;

  return createPortal(
    <PlayerShell
      key={episode.id}
      episode={episode}
      nextEpisode={nextEpisode}
      series={series}
      episodes={episodes}
      onSelectEpisode={setCurrentId}
      onClose={onClose}
    />,
    document.body,
  );
}

type ShellProps = {
  episode: PlayableEpisode;
  nextEpisode: PlayableEpisode | null;
  series: PlayableSeries;
  episodes: PlayableEpisode[];
  onSelectEpisode: (id: string) => void;
  onClose: () => void;
};

function PlayerShell({
  episode,
  nextEpisode,
  series,
  episodes,
  onSelectEpisode,
  onClose,
}: ShellProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSaved = useRef(0);

  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(
    episode.durationSec > 0 ? episode.durationSec : 0,
  );
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [episodesOpen, setEpisodesOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [error, setError] = useState(false);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const chromeVisible = controlsVisible || !playing || episodesOpen || ended;

  const flashControls = useCallback(() => {
    setControlsVisible(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      setControlsVisible(false);
      setSettingsOpen(false);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, []);

  // Resume where the viewer left off.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const saved = getProgress().find((item) => item.episodeId === episode.id);
    const resumeAt =
      saved && saved.position > 12 && saved.position < saved.duration - 15
        ? saved.position
        : 0;

    const onLoaded = () => {
      setDuration(video.duration || episode.durationSec);
      setWaiting(false);
      if (resumeAt > 0) {
        video.currentTime = resumeAt;
        flashControls();
      }
      void video.play().catch(() => setPlaying(false));
    };

    video.addEventListener("loadedmetadata", onLoaded, { once: true });
    return () => video.removeEventListener("loadedmetadata", onLoaded);
  }, [episode.id, episode.durationSec, flashControls]);

  const persist = useCallback(
    (force = false) => {
      const video = videoRef.current;
      if (!video) return;
      if (!video.duration || Number.isNaN(video.duration)) return;

      const now = Date.now();
      if (!force && now - lastSaved.current < 4000) return;
      lastSaved.current = now;

      saveProgress({
        seriesSlug: series.slug,
        seriesTitle: series.title,
        posterUrl: series.posterUrl,
        episodeId: episode.id,
        episodeTitle: episode.title,
        seasonNumber: episode.seasonNumber,
        episodeNumber: episode.episodeNumber,
        position: video.currentTime,
        duration: video.duration,
      });
    },
    [episode, series],
  );

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
    flashControls();
  }, [flashControls]);

  const seekBy = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      video.currentTime = Math.min(
        Math.max(0, video.currentTime + delta),
        video.duration || Number.MAX_SAFE_INTEGER,
      );
      flashControls();
    },
    [flashControls],
  );

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    const video = videoRef.current;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (container?.requestFullscreen) {
        await container.requestFullscreen();
      } else {
        (video as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)
          ?.webkitEnterFullscreen?.();
      }
    } catch {
      // Fullscreen can be blocked; the player still works inline.
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    flashControls();
  }, [flashControls]);

  const togglePip = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch {
      // Ignore unsupported PiP.
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () =>
      setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;

      switch (event.key) {
        case " ":
        case "k":
          event.preventDefault();
          togglePlay();
          break;
        case "ArrowRight":
          event.preventDefault();
          seekBy(10);
          break;
        case "ArrowLeft":
          event.preventDefault();
          seekBy(-10);
          break;
        case "f":
          void toggleFullscreen();
          break;
        case "m":
          toggleMute();
          break;
        case "Escape":
          if (episodesOpen) {
            setEpisodesOpen(false);
          } else if (settingsOpen) {
            setSettingsOpen(false);
          } else if (!document.fullscreenElement) {
            persist(true);
            onClose();
          }
          break;
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    togglePlay,
    seekBy,
    toggleFullscreen,
    toggleMute,
    persist,
    onClose,
    episodesOpen,
    settingsOpen,
  ]);

  // Countdown to the next episode after the current one ends.
  useEffect(() => {
    if (countdown === null || !nextEpisode) return;
    const timer = setTimeout(() => {
      if (countdown <= 1) {
        onSelectEpisode(nextEpisode.id);
      } else {
        setCountdown(countdown - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, nextEpisode, onSelectEpisode]);

  const onEnded = () => {
    setEnded(true);
    setPlaying(false);
    setControlsVisible(true);
    removeProgress(episode.id);
    if (nextEpisode) setCountdown(6);
  };

  const onChangeVolume = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = value;
    video.muted = value === 0;
    setVolume(value);
    setMuted(value === 0);
  };

  const onChangeSpeed = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = value;
    setSpeed(value);
    setSettingsOpen(false);
  };

  const onChangeTime = (value: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = value;
    setCurrentTime(value);
    setEnded(false);
    setCountdown(null);
  };

  const progressLabel = useMemo(
    () => formatEpisodeNumber(episode.seasonNumber, episode.episodeNumber),
    [episode.seasonNumber, episode.episodeNumber],
  );

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${series.title}: ${episode.title}`}
      onMouseMove={flashControls}
      onPointerDown={flashControls}
      onClick={() => {
        if (controlsVisible) flashControls();
      }}
      className="fixed inset-0 z-[100] flex flex-col bg-black select-none"
      style={{ touchAction: "manipulation" }}
    >
      <video
        ref={videoRef}
        src={episode.videoUrl}
        poster={episode.thumbnailUrl}
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full bg-black object-contain"
        onClick={togglePlay}
        onPlay={() => {
          setPlaying(true);
          setEnded(false);
          flashControls();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsVisible(true);
          persist();
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onCanPlay={() => setWaiting(false)}
        onTimeUpdate={(event) => {
          setCurrentTime(event.currentTarget.currentTime);
          persist();
        }}
        onLoadedMetadata={(event) =>
          setDuration(event.currentTarget.duration || episode.durationSec)
        }
        onEnded={onEnded}
        onError={() => setError(true)}
        onVolumeChange={(event) => {
          setMuted(event.currentTarget.muted);
          setVolume(event.currentTarget.volume);
        }}
      />

      {/* click-catcher that doesn't steal control clicks */}
      <div className="absolute inset-0" onClick={togglePlay} aria-hidden />

      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-10 transition-opacity duration-300",
          chromeVisible ? "opacity-100" : "opacity-0",
        )}
      >
        {/* top gradient */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/85 via-black/40 to-transparent" />

        {/* top bar */}
        <div
          className={cn(
            "absolute inset-x-0 top-0 flex items-start justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5",
            chromeVisible ? "pointer-events-auto" : "pointer-events-none",
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => {
                persist(true);
                onClose();
              }}
              aria-label="Закрыть плеер"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-black/40 text-white/90 backdrop-blur transition hover:bg-white/15 hover:text-white"
            >
              <ChevronLeft className="size-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-white sm:text-sm">
                {series.title}
              </p>
              <p className="truncate text-[11px] text-white/55 sm:text-xs">
                {progressLabel} · {episode.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEpisodesOpen((openState) => !openState)}
            className="flex shrink-0 items-center gap-2 rounded-full bg-black/40 px-3.5 py-2 text-[12px] font-medium text-white/85 backdrop-blur transition hover:bg-white/15 hover:text-white"
          >
            <ListVideo className="size-4" />
            <span className="hidden sm:inline">Серии</span>
          </button>
        </div>

        {/* center */}
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          {waiting && !error && (
            <Loader2 className="size-12 animate-spin text-white/85" />
          )}
          {!waiting && !playing && !ended && !error && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Смотреть"
              className="pointer-events-auto grid size-[68px] place-items-center rounded-full bg-white/15 text-white backdrop-blur-md ring-1 ring-white/25 transition hover:scale-105 hover:bg-white/25 sm:size-[84px]"
            >
              <Play className="ml-1 size-8 fill-white sm:size-10" />
            </button>
          )}
          {error && (
            <div className="pointer-events-auto mx-4 max-w-sm rounded-2xl border border-white/10 bg-[#181818]/95 p-6 text-center backdrop-blur">
              <p className="text-sm font-semibold text-white">
                Не удалось загрузить видео
              </p>
              <p className="mt-1 text-xs text-white/50">
                Проверьте соединение и попробуйте снова.
              </p>
              <button
                type="button"
                onClick={() => {
                  setError(false);
                  setWaiting(true);
                  videoRef.current?.load();
                  void videoRef.current?.play().catch(() => {});
                }}
                className="mt-4 rounded-full bg-[#e50914] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#f6121d]"
              >
                Повторить
              </button>
            </div>
          )}
        </div>

        {/* bottom gradient + controls */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent pt-24 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div
            className={cn(
              "px-4 sm:px-6",
              chromeVisible ? "pointer-events-auto" : "pointer-events-none",
            )}
          >
            <Timeline
              value={currentTime}
              max={duration || episode.durationSec || 0}
              percent={progressPercent}
              onChange={onChangeTime}
            />

            <div className="mt-2 flex items-center gap-1.5 text-white sm:gap-2">
              <IconButton label={playing ? "Пауза" : "Смотреть"} onClick={togglePlay}>
                {playing ? (
                  <Pause className="size-5 fill-white sm:size-[22px]" />
                ) : (
                  <Play className="size-5 fill-white sm:size-[22px]" />
                )}
              </IconButton>

              <IconButton
                label="Назад на 10 секунд"
                onClick={() => seekBy(-10)}
                className="hidden sm:grid"
              >
                <RotateCcw className="size-[19px]" />
              </IconButton>
              <IconButton
                label="Вперёд на 10 секунд"
                onClick={() => seekBy(10)}
                className="hidden sm:grid"
              >
                <RotateCw className="size-[19px]" />
              </IconButton>

              <div className="group/vol flex items-center">
                <IconButton label={muted ? "Включить звук" : "Без звука"} onClick={toggleMute}>
                  {muted || volume === 0 ? (
                    <VolumeX className="size-5" />
                  ) : (
                    <Volume2 className="size-5" />
                  )}
                </IconButton>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  aria-label="Громкость"
                  onChange={(event) => onChangeVolume(Number(event.target.value))}
                  className="brand-range hidden w-0 opacity-0 transition-all duration-300 group-hover/vol:w-20 group-hover/vol:opacity-100 focus-visible:w-20 focus-visible:opacity-100 sm:block"
                />
              </div>

              <span className="ml-1 text-[11.5px] font-medium tabular-nums text-white/80 sm:text-xs">
                {formatTime(currentTime)}
                <span className="mx-1 text-white/35">/</span>
                {formatTime(duration || episode.durationSec)}
              </span>

              <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
                {nextEpisode && (
                  <IconButton
                    label="Следующая серия"
                    onClick={() => onSelectEpisode(nextEpisode.id)}
                  >
                    <SkipForward className="size-5" />
                  </IconButton>
                )}

                <div className="relative">
                  <IconButton
                    label="Скорость"
                    onClick={() => {
                      setSettingsOpen((value) => !value);
                      setEpisodesOpen(false);
                    }}
                    active={settingsOpen}
                  >
                    <Gauge className="size-5" />
                  </IconButton>
                  {settingsOpen && (
                    <div className="animate-scale-in absolute right-0 bottom-12 w-40 origin-bottom-right overflow-hidden rounded-xl border border-white/10 bg-[#181818]/98 p-1.5 shadow-2xl backdrop-blur">
                      <p className="px-2.5 pt-1 pb-1.5 text-[10px] font-semibold tracking-[0.12em] text-white/35 uppercase">
                        Скорость
                      </p>
                      {SPEEDS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => onChangeSpeed(value)}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-white/80 transition hover:bg-white/10 hover:text-white"
                        >
                          {value === 1 ? "Обычная" : `${value}×`}
                          {speed === value && (
                            <Check className="size-3.5 text-[#e50914]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <IconButton
                  label="Картинка в картинке"
                  onClick={togglePip}
                  className="hidden sm:grid"
                >
                  <PictureInPicture2 className="size-5" />
                </IconButton>
                <IconButton
                  label={fullscreen ? "Выйти из полноэкранного режима" : "На весь экран"}
                  onClick={toggleFullscreen}
                >
                  {fullscreen ? (
                    <Minimize className="size-5" />
                  ) : (
                    <Maximize className="size-5" />
                  )}
                </IconButton>
              </div>
            </div>
          </div>
        </div>

        {/* up next overlay */}
        {ended && (
          <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/90 to-transparent px-4 pt-16 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-10">
            <div className="pointer-events-auto mx-auto flex max-w-4xl flex-col gap-4 sm:flex-row sm:items-center">
              {nextEpisode ? (
                <>
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg sm:w-52">
                    <Image
                      src={nextEpisode.thumbnailUrl}
                      alt={nextEpisode.title}
                      fill
                      sizes="208px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 grid place-items-center bg-black/25">
                      <span className="grid size-10 place-items-center rounded-full bg-white/20 backdrop-blur">
                        <Play className="ml-0.5 size-5 fill-white text-white" />
                      </span>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[#e50914] uppercase">
                      Следующая серия{countdown ? ` · ${countdown}` : ""}
                    </p>
                    <p className="mt-1 truncate text-lg font-bold text-white sm:text-xl">
                      {formatEpisodeNumber(nextEpisode.seasonNumber, nextEpisode.episodeNumber)}.{" "}
                      {nextEpisode.title}
                    </p>
                    {nextEpisode.description && (
                      <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-white/50">
                        {nextEpisode.description}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectEpisode(nextEpisode.id)}
                        className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-black transition hover:bg-white/85"
                      >
                        <Play className="size-3.5 fill-black" />
                        Смотреть сейчас
                      </button>
                      <button
                        type="button"
                        onClick={() => setCountdown(null)}
                        className="rounded-full border border-white/20 px-4 py-2 text-[13px] font-medium text-white/80 transition hover:border-white/40 hover:text-white"
                      >
                        Отменить автопереход
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex w-full flex-col items-start gap-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[#e50914] uppercase">
                      Серия завершена
                    </p>
                    <p className="mt-1 text-lg font-bold text-white">
                      {series.title} · {progressLabel}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const video = videoRef.current;
                        if (video) {
                          video.currentTime = 0;
                          setEnded(false);
                          setCountdown(null);
                          void video.play().catch(() => {});
                        }
                      }}
                      className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-black transition hover:bg-white/85"
                    >
                      <RotateCcw className="size-3.5" />
                      Смотреть снова
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        persist(true);
                        onClose();
                      }}
                      className="rounded-full border border-white/20 px-4 py-2 text-[13px] font-medium text-white/80 transition hover:border-white/40 hover:text-white"
                    >
                      Закрыть
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* episodes panel */}
        {episodesOpen && (
          <div className="pointer-events-auto absolute inset-y-0 right-0 z-30 flex w-full max-w-md flex-col border-l border-white/[0.08] bg-[#141414]/98 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-4">
              <div>
                <p className="text-sm font-semibold text-white">Серии</p>
                <p className="text-[11px] text-white/40">{series.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setEpisodesOpen(false)}
                aria-label="Закрыть список серий"
                className="grid size-9 place-items-center rounded-full bg-white/[0.06] text-white/75 transition hover:bg-white/15 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {episodes.map((item) => {
                const active = item.id === episode.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectEpisode(item.id);
                      setEpisodesOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg p-2 text-left transition",
                      active ? "bg-white/[0.08]" : "hover:bg-white/[0.05]",
                    )}
                  >
                    <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded">
                      <Image
                        src={item.thumbnailUrl}
                        alt=""
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 grid place-items-center bg-black/30">
                        {active ? (
                          <span className="flex items-center gap-0.5">
                            <span className="h-3 w-0.5 animate-pulse bg-[#e50914]" />
                            <span className="h-4 w-0.5 animate-pulse bg-[#e50914] [animation-delay:150ms]" />
                            <span className="h-2.5 w-0.5 animate-pulse bg-[#e50914] [animation-delay:300ms]" />
                          </span>
                        ) : (
                          <Play className="ml-0.5 size-4 fill-white text-white" />
                        )}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-[13px] font-medium text-white">
                          {formatEpisodeNumber(item.seasonNumber, item.episodeNumber)}.{" "}
                          {item.title}
                        </p>
                      </div>
                      <p className="mt-0.5 text-[11px] text-white/40">
                        {formatDuration(item.durationSec)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {!ended && currentTime < 15 && !episodesOpen && (
        <button
          type="button"
          onClick={() => onChangeTime(Math.min(15, duration || 15))}
          className="animate-fade-in absolute right-4 bottom-28 z-20 flex items-center gap-2 rounded-md border border-white/25 bg-black/55 px-4 py-2.5 text-[12.5px] font-semibold text-white backdrop-blur transition hover:border-white/50 hover:bg-white/15 sm:right-6 sm:bottom-32"
        >
          Пропустить заставку
          <SkipForward className="size-3.5" />
        </button>
      )}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
  className,
  active,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  className?: string;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 place-items-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white sm:size-10",
        active && "bg-white/10 text-white",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Timeline({
  value,
  max,
  percent,
  onChange,
}: {
  value: number;
  max: number;
  percent: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="group/range relative flex h-5 w-full items-center">
      <div className="absolute inset-x-0 h-[3px] overflow-hidden rounded-full bg-white/25 transition-all duration-200 group-hover/range:h-[5px]">
        <div
          className="h-full rounded-full bg-[#e50914]"
          style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
        />
      </div>
      <div
        className="pointer-events-none absolute size-3.5 -translate-x-1/2 rounded-full bg-[#e50914] opacity-0 shadow-[0_0_0_4px_rgba(229,9,20,0.25)] transition-opacity group-hover/range:opacity-100"
        style={{ left: `${Math.min(100, Math.max(0, percent))}%` }}
      />
      <input
        type="range"
        min={0}
        max={max || 100}
        step={0.1}
        value={value}
        aria-label="Позиция видео"
        onChange={(event) => onChange(Number(event.target.value))}
        className="brand-range absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}
