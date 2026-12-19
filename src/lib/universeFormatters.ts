import {
  ActiveMediaCategory,
  CategoryStatSummary,
  EntertainmentItem,
  FavoriteCollectionPreview,
  LegacyMediaCategory,
  MediaCategory,
  MediaStatus,
  StatusStatSummary,
  UniverseStats,
} from "@/types/universe";

export const ACTIVE_CATEGORIES: ActiveMediaCategory[] = [
  "gaming",
  "anime",
  "manga",
  "web-series",
  "dramas",
  "music",
];

export const LEGACY_CATEGORIES: LegacyMediaCategory[] = [
  "movies",
  "manga-books",
  "dramas-series",
];

export const CATEGORY_LABELS: Record<ActiveMediaCategory, string> = {
  gaming: "Gaming",
  anime: "Anime",
  manga: "Manga",
  "web-series": "Web Series",
  dramas: "Dramas",
  music: "Music",
};

export const ALL_CATEGORY_LABELS: Record<MediaCategory, string> = {
  ...CATEGORY_LABELS,
  movies: "Preserved Legacy (Movies)",
  "manga-books": "Archived Books & Light Novels",
  "dramas-series": "Archived Legacy Series",
};

export function isActiveCategory(
  value: string
): value is ActiveMediaCategory {
  return (ACTIVE_CATEGORIES as string[]).includes(value);
}

export function isLegacyCategory(
  value: string
): value is LegacyMediaCategory {
  return (LEGACY_CATEGORIES as string[]).includes(value);
}

export function getCategoryLabel(category: MediaCategory): string {
  return ALL_CATEGORY_LABELS[category] ?? category;
}

export function getCategoryHref(category: MediaCategory): string {
  if (category === "manga-books") return "/manga";
  if (category === "dramas-series") return "/dramas";
  if (category === "movies") return "/";
  return `/${category}`;
}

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
  if (item.subtitle?.trim()) {
    return item.subtitle.trim();
  }
  switch (item.metadata.kind) {
    case "gaming":
      return item.metadata.developer ?? "";
    case "anime":
      return item.metadata.studio ?? "";
    case "manga":
      return item.metadata.author ?? "";
    case "web-series":
    case "dramas":
      return item.metadata.origin ?? "";
    case "music":
      return item.metadata.artist ?? "";
    default:
      return "";
  }
}

export function filterItemsByQuery(
  items: EntertainmentItem[],
  query: string
): EntertainmentItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return items.filter((item) => {
    const characterNames =
      item.category === "anime" && item.characters
        ? item.characters.map((c) => c.name)
        : [];
    const haystack = [
      item.title,
      item.subtitle ?? "",
      item.category === "anime" ? "" : (item.description ?? ""),
      getCategoryLabel(item.category),
      getCreatorLabel(item),
      ...item.genres,
      ...item.moodTags,
      ...characterNames,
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
    currentlyActiveCount: items.filter(
      (item) =>
        item.status !== undefined &&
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
  return ACTIVE_CATEGORIES.map((category) => {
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
      active: catItems.filter(
        (i) =>
          i.status !== undefined &&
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
  const favoriteAnime = items.filter(
    (item) => item.category === "anime" && item.isFavorite
  );

  const atmospheric = items.filter((item) =>
    item.moodTags.some((t) =>
      ["Moody", "Late-Night", "Dreamy", "Nostalgic"].includes(t)
    )
  );

  const loreWorks = items.filter(
    (item) =>
      item.category === "manga" ||
      item.genres.some((g) => ["Tactical RPG", "Sci-Fi", "Fantasy"].includes(g))
  );

  const collections: FavoriteCollectionPreview[] = [];

  if (favoriteAnime.length > 0) {
    collections.push({
      id: "col-anime-favorites",
      title: "Starlight Anime Favorites",
      subtitle: isSampleData
        ? "Sample starred anime constellations & memorable characters"
        : "Top favourite anime worlds in your collection",
      categoryLabel: "Anime Favorites",
      href: "/anime?favorites=1",
      itemCount: favoriteAnime.length,
      accentGradient: "from-[#8B5CF6]/30 via-[#522B91]/20 to-[#EC4899]/20",
      highlightTitles: favoriteAnime.slice(0, 3).map((i) => i.title),
      isSampleData,
    });
  }

  if (atmospheric.length > 0) {
    collections.push({
      id: "col-late-night",
      title: "2 AM Cosmic Soundscapes",
      subtitle: isSampleData
        ? "Sample dreamy atmospheres, synth tracks & nocturnal stories"
        : "Moody late-night series, dramas & soundtracks",
      categoryLabel: "Music & Atmosphere",
      href: "/music",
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
        ? "Sample intricate lore across RPGs and illustrated manga"
        : "Deep speculative worlds across games, anime & manga",
      categoryLabel: "Storytelling",
      href: "/manga",
      itemCount: loreWorks.length,
      accentGradient: "from-[#C084FC]/25 via-[#17102C]/60 to-[#522B91]/30",
      highlightTitles: loreWorks.slice(0, 3).map((i) => i.title),
      isSampleData,
    });
  }

  return collections;
}
