export interface NavItem {
  id: string;
  label: string;
  href: string;
  iconName:
    | "home"
    | "gamepad"
    | "sparkles"
    | "book"
    | "tv"
    | "clapperboard"
    | "music"
    | "users"
    | "bookmark"
    | "notebook"
    | "clock"
    | "chart";
  group: "core" | "collections" | "archive";
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  // OBSERVATORY
  {
    id: "home",
    label: "Home",
    href: "/",
    iconName: "home",
    group: "core",
    description: "Main cosmic observatory, active shelves, and universe highlights.",
  },
  // COLLECTIONS
  {
    id: "gaming",
    label: "Gaming",
    href: "/gaming",
    iconName: "gamepad",
    group: "collections",
    description: "Interactive worlds, favourite adventures, and visual keepsakes.",
  },
  {
    id: "anime",
    label: "Anime",
    href: "/anime",
    iconName: "sparkles",
    group: "collections",
    description: "Starlit anime worlds, favourite characters, and memorable quotes.",
  },
  {
    id: "manga",
    label: "Manga",
    href: "/manga",
    iconName: "book",
    group: "collections",
    description: "Illustrated chapters, monochrome panels, and anime adaptations.",
  },
  {
    id: "web-series",
    label: "Web Series",
    href: "/web-series",
    iconName: "tv",
    group: "collections",
    description: "Serialized streaming stories and multi-episode arcs.",
  },
  {
    id: "dramas",
    label: "Dramas",
    href: "/dramas",
    iconName: "clapperboard",
    group: "collections",
    description: "Emotional television dramas and unforgettable character journeys.",
  },
  {
    id: "music",
    label: "Music",
    href: "/music",
    iconName: "music",
    group: "collections",
    description: "Songs, soundtracks, artwork, and integrated cosmic playback.",
  },
  // CHRONICLES & DATA (exact finalized order)
  {
    id: "characters",
    label: "Character Universe",
    href: "/characters",
    iconName: "users",
    group: "archive",
    description: "Global collection of favourite anime characters and their quotes.",
  },
  {
    id: "wishlist",
    label: "Wishlist",
    href: "/wishlist",
    iconName: "bookmark",
    group: "archive",
    description: "Upcoming releases and undiscovered worlds waiting in orbit.",
  },
  {
    id: "diary",
    label: "Diary",
    href: "/diary",
    iconName: "notebook",
    group: "archive",
    description: "Dated emotional snapshots and late-night entertainment logs.",
  },
  {
    id: "timeline",
    label: "Timeline",
    href: "/timeline",
    iconName: "clock",
    group: "archive",
    description: "Chronological constellation of memories across time.",
  },
  {
    id: "statistics",
    label: "Statistics",
    href: "/statistics",
    iconName: "chart",
    group: "archive",
    description: "Distribution, completion ratios, and category telemetry.",
  },
];
