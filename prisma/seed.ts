import { db } from "./db";

const VIDE_DEMO = "/demo.mp4";

type SeedEpisode = {
  slug: string;
  title: string;
  description: string;
  seasonNumber: number;
  episodeNumber: number;
  thumbnailUrl: string;
};

async function main() {
  // 1. Очистка таблиц (порядок важен из-за внешних ключей)
  await db.orm.public.SeriesGenre.where({}).deleteAll();
  await db.orm.public.Episode.where({}).deleteAll();
  await db.orm.public.Series.where({}).deleteAll();
  await db.orm.public.Genre.where({}).deleteAll();
  await db.orm.public.User.where({}).deleteAll();

  // 2. Создание жанров
  const sciFi = await db.orm.public.Genre.create({
    name: "Sci-Fi",
    slug: "sci-fi",
  });

  const fantasy = await db.orm.public.Genre.create({
    name: "Fantasy",
    slug: "fantasy",
  });

  const drama = await db.orm.public.Genre.create({
    name: "Drama",
    slug: "drama",
  });

  const thriller = await db.orm.public.Genre.create({
    name: "Thriller",
    slug: "thriller",
  });

  // ==========================================
  // СЕРИАЛ 1: Хроники Эхо (Sci-Fi, Fantasy)
  // ==========================================
  const series1 = await db.orm.public.Series.create({
    title: "Хроники Эхо",
    slug: "chronicles-of-echo",
    description:
      "В мире, где технологии переплелись с магией, молодой инженер обнаруживает древний артефакт, способный менять реальность. Теперь от его решений зависит равновесие между двумя мирами — и собственная судьба.",
    year: 2026,
    rating: "8.7",
    ratingAge: 16,
    imageUrl: "/media/chronicles-of-echo/poster.jpeg",
    posterUrl: "/media/chronicles-of-echo/poster.jpeg",
  });

  await db.orm.public.SeriesGenre.create({ seriesId: series1.id, genreId: sciFi.id });
  await db.orm.public.SeriesGenre.create({ seriesId: series1.id, genreId: fantasy.id });

  const series1Episodes: SeedEpisode[] = [
    {
      slug: "awakening",
      title: "Пробуждение",
      description: "Главный герой находит артефакт в заброшенной лаборатории.",
      seasonNumber: 1,
      episodeNumber: 1,
      thumbnailUrl: "/media/chronicles-of-echo/poster.jpeg",
    },
    {
      slug: "signal-from-the-deep",
      title: "Сигнал из глубины",
      description: "Артефакт начинает передавать сообщения из мира, которого не должно существовать.",
      seasonNumber: 1,
      episodeNumber: 2,
      thumbnailUrl: "/media/chronicles-of-echo/poster.jpeg",
    },
    {
      slug: "the-rift",
      title: "Разлом",
      description: "Граница между реальностями трещит по швам, а город погружается в хаос.",
      seasonNumber: 1,
      episodeNumber: 3,
      thumbnailUrl: "/media/chronicles-of-echo/poster.jpeg",
    },
    {
      slug: "the-return",
      title: "Возвращение",
      description: "Спустя год герой возвращается в лабораторию, но мир уже изменился.",
      seasonNumber: 2,
      episodeNumber: 1,
      thumbnailUrl: "/media/chronicles-of-echo/poster.jpeg",
    },
    {
      slug: "the-double",
      title: "Двойник",
      description: "Новый союзник оказывается точной копией героя — с другими воспоминаниями.",
      seasonNumber: 2,
      episodeNumber: 2,
      thumbnailUrl: "/media/chronicles-of-echo/poster.jpeg",
    },
    {
      slug: "the-last-code",
      title: "Последний код",
      description: "Финальный выбор: стереть магию из мира или отдать ей будущее.",
      seasonNumber: 2,
      episodeNumber: 3,
      thumbnailUrl: "/media/chronicles-of-echo/poster.jpeg",
    },
  ];

  // ==========================================
  // СЕРИАЛ 2: Полночь в Нео-Токио (Sci-Fi, Thriller)
  // ==========================================
  const series2 = await db.orm.public.Series.create({
    title: "Полночь в Нео-Токио",
    slug: "midnight-in-neo-tokyo",
    description:
      "Детектив с имплантами расследует серию убийств, которые приводят его к корпоративному заговору, угрожающему всему городу. Каждый новый след стирает часть его собственной памяти.",
    year: 2025,
    rating: "9.1",
    ratingAge: 18,
    imageUrl: "/media/midnight-in-neo-tokyo/poster.jpeg",
    posterUrl: "/media/midnight-in-neo-tokyo/poster.jpeg",
  });

  await db.orm.public.SeriesGenre.create({ seriesId: series2.id, genreId: sciFi.id });
  await db.orm.public.SeriesGenre.create({ seriesId: series2.id, genreId: thriller.id });

  const series2Episodes: SeedEpisode[] = [
    {
      slug: "neon-rain",
      title: "Неоновый дождь",
      description: "Первое дело детектива после возвращения на службу.",
      seasonNumber: 1,
      episodeNumber: 1,
      thumbnailUrl: "/media/midnight-in-neo-tokyo/poster.jpeg",
    },
    {
      slug: "synthetic-memory",
      title: "Синтетическая память",
      description: "Свидетельница помнит преступление, которого никогда не было.",
      seasonNumber: 1,
      episodeNumber: 2,
      thumbnailUrl: "/media/midnight-in-neo-tokyo/poster.jpeg",
    },
    {
      slug: "night-of-corporations",
      title: "Ночь корпораций",
      description: "Город отключает свет, а корпорации закрывают свои башни.",
      seasonNumber: 1,
      episodeNumber: 3,
      thumbnailUrl: "/media/midnight-in-neo-tokyo/poster.jpeg",
    },
    {
      slug: "red-quartz",
      title: "Красный кварц",
      description: "Ключ к заговору спрятан в украденном импланте.",
      seasonNumber: 1,
      episodeNumber: 4,
      thumbnailUrl: "/media/midnight-in-neo-tokyo/poster.jpeg",
    },
    {
      slug: "final-signal",
      title: "Последний сигнал",
      description: "Детектив выходит на того, кто управляет городом из тени.",
      seasonNumber: 1,
      episodeNumber: 5,
      thumbnailUrl: "/media/midnight-in-neo-tokyo/poster.jpeg",
    },
  ];

  // ==========================================
  // СЕРИАЛ 3: Последний Алхимик (Fantasy, Drama)
  // ==========================================
  const series3 = await db.orm.public.Series.create({
    title: "Последний Алхимик",
    slug: "the-last-alchemist",
    description:
      "После падения великой империи последний мастер алхимии пытается найти способ спасти свою умирающую дочь. Древние трактаты хранят ответ — и цену, которую придётся заплатить.",
    year: 2024,
    rating: "8.2",
    ratingAge: 12,
    imageUrl: "/media/the-last-alchemist/poster.jpeg",
    posterUrl: "/media/the-last-alchemist/poster.jpeg",
  });

  await db.orm.public.SeriesGenre.create({ seriesId: series3.id, genreId: fantasy.id });
  await db.orm.public.SeriesGenre.create({ seriesId: series3.id, genreId: drama.id });

  const series3Episodes: SeedEpisode[] = [
    {
      slug: "ashes-of-empire",
      title: "Пепел империи",
      description: "Алхимик находит старый трактат, который может стать ключом к спасению.",
      seasonNumber: 1,
      episodeNumber: 1,
      thumbnailUrl: "/media/the-last-alchemist/poster.jpeg",
    },
    {
      slug: "blood-and-silver",
      title: "Кровь и серебро",
      description: "За ингредиентом для лекарства приходится отправиться в запретный лес.",
      seasonNumber: 1,
      episodeNumber: 2,
      thumbnailUrl: "/media/the-last-alchemist/poster.jpeg",
    },
    {
      slug: "forbidden-treatise",
      title: "Запретный трактат",
      description: "Каждая страница книги требует воспоминание в качестве платы.",
      seasonNumber: 1,
      episodeNumber: 3,
      thumbnailUrl: "/media/the-last-alchemist/poster.jpeg",
    },
    {
      slug: "legacy",
      title: "Наследие",
      description: "Отец и дочь оказываются по разные стороны одного ритуала.",
      seasonNumber: 1,
      episodeNumber: 4,
      thumbnailUrl: "/media/the-last-alchemist/poster.jpeg",
    },
  ];

  const all: Array<{ seriesId: string; episodes: SeedEpisode[] }> = [
    { seriesId: series1.id, episodes: series1Episodes },
    { seriesId: series2.id, episodes: series2Episodes },
    { seriesId: series3.id, episodes: series3Episodes },
  ];

  for (const group of all) {
    for (const episode of group.episodes) {
      await db.orm.public.Episode.create({
        seriesId: group.seriesId,
        slug: episode.slug,
        title: episode.title,
        description: episode.description,
        seasonNumber: episode.seasonNumber,
        episodeNumber: episode.episodeNumber,
        durationSec: 98,
        videoUrl: VIDE_DEMO,
        thumbnailUrl: episode.thumbnailUrl,
      });
    }
  }

  console.log(
    `✅ Seed completed: 3 series, ${series1Episodes.length + series2Episodes.length + series3Episodes.length} episodes, genres linked.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.close();
  });
