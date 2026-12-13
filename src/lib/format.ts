export function formatDuration(totalSeconds: number) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;

  if (hours > 0) {
    return `${hours} ч ${minutes} мин`;
  }

  if (minutes > 0) {
    return rest > 0 && minutes < 10
      ? `${minutes} мин ${rest} сек`
      : `${minutes} мин`;
  }

  return `${rest} сек`;
}

export function formatTime(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;

  const pad = (value: number) => value.toString().padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(rest)}`;
  }

  return `${minutes}:${pad(rest)}`;
}

export function formatSeason(seasonNumber: number) {
  return `Сезон ${seasonNumber}`;
}

export function formatEpisodeNumber(seasonNumber: number, episodeNumber: number) {
  return `S${seasonNumber} · E${episodeNumber}`;
}

export function matchScore(rating: string | null | undefined) {
  const value = Number.parseFloat(rating ?? "");
  if (Number.isNaN(value)) return null;
  return Math.min(99, Math.round(75 + value * 2.4));
}

export function pluralize(count: number, one: string, few: string, many: string) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
