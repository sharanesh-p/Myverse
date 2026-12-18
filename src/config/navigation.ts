export interface NavItem {
  id: string;
  label: string;
  href: string;
  iconName:
    | "home"
    | "gamepad"
    | "sparkles"
    | "book"
    | "film"
    | "tv"
    | "music"
    | "heart"
    | "message"
    | "notebook"
    | "clock"
    | "bookmark"
    | "chart";
  group: "core" | "collections" | "archive";
  phaseBadge?: "Phase 1" | "Phase 2";
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    iconName: "home",
    group: "core",
    phaseBadge: "Phase 1",
    description: "Main cosmic observatory, active shelves, and universe highlights.",
  },
  {
    id: "gaming",
    label: "Gaming",
    href: "/gaming",
    iconName: "gamepad",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Interactive worlds, completion logs, platforms, and hours invested.",
  },
  {
    id: "anime",
    label: "Anime",
    href: "/anime",
    iconName: "sparkles",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Episodic journeys, studios, seasonal favorites, and visual impressions.",
  },
  {
    id: "manga-books",
    label: "Manga & Books",
    href: "/manga-books",
    iconName: "book",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Illustrated chapters, light novels, and literary worlds.",
  },
  {
    id: "movies",
    label: "Movies",
    href: "/movies",
    iconName: "film",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Feature films, directors, runtime archives, and midnight screenings.",
  },
  {
    id: "dramas-series",
    label: "Dramas & Series",
    href: "/dramas-series",
    iconName: "tv",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Multi-season stories, K-dramas, and serialized television.",
  },
  {
    id: "music",
    label: "Music",
    href: "/music",
    iconName: "music",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Soundtracks, albums, repeat tracks, and sonic atmospheres.",
  },
  {
    id: "favorites",
    label: "Favorites",
    href: "/favorites",
    iconName: "heart",
    group: "archive",
    phaseBadge: "Phase 2",
    description: "Hall of Fame selections and all-time resonant masterpieces.",
  },
  {
    id: "reviews",
    label: "Reviews",
    href: "/reviews",
    iconName: "message",
    group: "archive",
    phaseBadge: "Phase 2",
    description: "Long-form personal reflections, critiques, and ratings.",
  },
  {
    id: "diary",
    label: "Diary",
    href: "/diary",
    iconName: "notebook",
    group: "archive",
    phaseBadge: "Phase 2",
    description: "Dated emotional snapshots and late-night entertainment logs.",
  },
  {
    id: "timeline",
    label: "Timeline",
    href: "/timeline",
    iconName: "clock",
    group: "archive",
    phaseBadge: "Phase 2",
    description: "Chronological constellation of every memory across the years.",
  },
  {
    id: "wishlist",
    label: "Wishlist",
    href: "/wishlist",
    iconName: "bookmark",
    group: "archive",
    phaseBadge: "Phase 2",
    description: "Upcoming releases and undiscovered worlds waiting in orbit.",
  },
  {
    id: "statistics",
    label: "Statistics",
    href: "/statistics",
    iconName: "chart",
    group: "archive",
    phaseBadge: "Phase 2",
    description: "Distribution, completion velocity, genre balance, and rating telemetry.",
  },
];
