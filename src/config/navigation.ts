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
    | "clapperboard"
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
    description: "Interactive worlds, favourite adventures, and visual keepsakes.",
  },
  {
    id: "anime",
    label: "Anime",
    href: "/anime",
    iconName: "sparkles",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Starlit anime worlds, favourite characters, and memorable quotes.",
  },
  {
    id: "manga",
    label: "Manga",
    href: "/manga",
    iconName: "book",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Illustrated chapters, monochrome panels, and anime adaptations.",
  },
  {
    id: "movies",
    label: "Movies",
    href: "/movies",
    iconName: "film",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Feature films, cosmic cinema, and midnight screenings.",
  },
  {
    id: "web-series",
    label: "Web Series",
    href: "/web-series",
    iconName: "tv",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Serialized streaming stories and multi-episode arcs.",
  },
  {
    id: "dramas",
    label: "Dramas",
    href: "/dramas",
    iconName: "clapperboard",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Emotional television dramas and unforgettable character journeys.",
  },
  {
    id: "music",
    label: "Music",
    href: "/music",
    iconName: "music",
    group: "collections",
    phaseBadge: "Phase 2",
    description: "Songs, soundtracks, artwork, and integrated cosmic playback.",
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
    description: "Personal reflections, critiques, and ratings where logged.",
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
    description: "Chronological constellation of memories across time.",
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
    description: "Distribution, completion ratios, and category telemetry.",
  },
];
