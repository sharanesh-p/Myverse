import {
  CategoryStatSummary,
  EntertainmentItem,
  FavoriteCollectionPreview,
  MediaCategory,
  MediaStatus,
  StatusStatSummary,
  UniverseStats,
} from "@/types/universe";

export const CATEGORY_LABELS: Record<MediaCategory, string> = {
  gaming: "Gaming",
  anime: "Anime",
  "manga-books": "Manga & Books",
  movies: "Movies",
  "dramas-series": "Dramas & Series",
  music: "Music",
};

export const STATUS_LABELS: Record<MediaStatus, string> = {
  playing: "Playing",
  watching: "Watching",
  reading: "Reading",
  listening: "On Repeat",
  completed: "Completed",
  "on-hold": "On Hold",
  planned: "Planned",
};

export function getCreatorLabel(item: EntertainmentItem): string {
  switch (item.metadata.kind) {
    case "gaming":
      return item.metadata.developer;
    case "anime":
      return item.metadata.studio;
    case "manga-books":
      return item.metadata.author;
    case "movies":
      return item.metadata.director;
    case "dramas-series":
      return item.metadata.origin;
    case "music":
      return item.metadata.artist;
  }
}

export function filterItemsByQuery(
  items: EntertainmentItem[],
  query: string
): EntertainmentItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return items.filter((item) => {
    const haystack = [
      item.title,
      item.subtitle ?? "",
      item.description,
      item.category,
      getCreatorLabel(item),
      ...item.genres,
      ...item.moodTags,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function computeUniverseStats(
  items: EntertainmentItem[],
  diaryCount: number,
  isSampleData: boolean
): UniverseStats {
  const rated = items.filter((item) => item.personalRating > 0);
  const averageRating =
    rated.length > 0
      ? Number(
          (
            rated.reduce((sum, item) => sum + item.personalRating, 0) /
            rated.length
          ).toFixed(1)
        )
      : 0;

  return {
    totalEntries: items.length,
    completedCount: items.filter((item) => item.status === "completed").length,
    currentlyActiveCount: items.filter((item) =>
      ["playing", "watching", "reading", "listening"].includes(item.status)
    ).length,
    plannedCount: items.filter((item) => item.status === "planned").length,
    favoritesCount: items.filter((item) => item.isFavorite).length,
    diaryEntriesCount: diaryCount,
    averageRating,
    isSampleData,
  };
}

export function computeCategoryBreakdown(
  items: EntertainmentItem[]
): CategoryStatSummary[] {
  const categories = Object.keys(CATEGORY_LABELS) as MediaCategory[];

  return categories.map((category) => {
    const catItems = items.filter((item) => item.category === category);
    const rated = catItems.filter((item) => item.personalRating > 0);
    const avg =
      rated.length > 0
        ? Number(
            (
              rated.reduce((sum, item) => sum + item.personalRating, 0) /
              rated.length
            ).toFixed(1)
          )
        : 0;

    return {
      category,
      label: CATEGORY_LABELS[category],
      total: catItems.length,
      completed: catItems.filter((i) => i.status === "completed").length,
      active: catItems.filter((i) =>
        ["playing", "watching", "reading", "listening"].includes(i.status)
      ).length,
      planned: catItems.filter((i) => i.status === "planned").length,
      favorites: catItems.filter((i) => i.isFavorite).length,
      averageRating: avg,
    };
  });
}

export function computeStatusBreakdown(
  items: EntertainmentItem[]
): StatusStatSummary[] {
  const statuses = Object.keys(STATUS_LABELS) as MediaStatus[];

  return statuses
    .map((status) => ({
      status,
      label: STATUS_LABELS[status],
      count: items.filter((item) => item.status === status).length,
    }))
    .filter((entry) => entry.count > 0);
}

export function deriveFavoriteCollections(
  items: EntertainmentItem[],
  isSampleData: boolean
): FavoriteCollectionPreview[] {
  const favorites = items
    .filter((item) => item.isFavorite)
    .sort((a, b) => b.personalRating - a.personalRating);

  const atmospheric = items.filter((item) =>
    item.moodTags.some((t) =>
      ["Moody", "Late-Night", "Dreamy", "Nostalgic"].includes(t)
    )
  );

  const loreWorks = items.filter(
    (item) =>
      item.category === "manga-books" ||
      item.genres.some((g) => ["Tactical RPG", "Sci-Fi", "Fantasy"].includes(g))
  );

  const collections: FavoriteCollectionPreview[] = [];

  if (favorites.length > 0) {
    collections.push({
      id: "col-hall-of-fame",
      title: "Starlight Hall of Fame",
      subtitle: isSampleData
        ? "Sample 9.0+ resonant worlds that shaped my taste"
        : "Top-rated favorite works across every medium",
      categoryLabel: "Cross-Media Favorites",
      href: "/favorites",
      itemCount: favorites.length,
      accentGradient: "from-[#8B5CF6]/30 via-[#522B91]/20 to-[#EC4899]/20",
      highlightTitles: favorites.slice(0, 3).map((i) => i.title),
      isSampleData,
    });
  }

  if (atmospheric.length > 0) {
    collections.push({
      id: "col-late-night",
      title: "2 AM Cosmic Atmospheres",
      subtitle: isSampleData
        ? "Sample moody sci-fi, rain-lit cinema & analog synths"
        : "Moody late-night cinema, series & soundtracks",
      categoryLabel: "Mood Curations",
      href: "/movies",
      itemCount: atmospheric.length,
      accentGradient: "from-[#EC4899]/25 via-[#25213B]/40 to-[#8B5CF6]/20",
      highlightTitles: atmospheric.slice(0, 3).map((i) => i.title),
      isSampleData,
    });
  }

  if (loreWorks.length > 0) {
    collections.push({
      id: "col-deep-lore",
      title: "Worldbuilding & Ink",
      subtitle: isSampleData
        ? "Sample intricate lore across RPGs and illustrated stories"
        : "Deep speculative worlds across games, anime & books",
      categoryLabel: "Storytelling",
      href: "/manga-books",
      itemCount: loreWorks.length,
      accentGradient: "from-[#C084FC]/25 via-[#17102C]/60 to-[#522B91]/30",
      highlightTitles: loreWorks.slice(0, 3).map((i) => i.title),
      isSampleData,
    });
  }

  return collections;
}
