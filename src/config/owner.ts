import { OwnerProfile } from "@/types/universe";

/**
 * Configurable owner identity for MyVerse.
 *
 * Replace these defaults via environment variables (NEXT_PUBLIC_OWNER_*)
 * or update this file directly. In Phase 3/4, this will be hydrated from
 * the Supabase owner profile table and editable from the private Admin Dashboard.
 */
export const OWNER_CONFIG: OwnerProfile = {
  name: process.env.NEXT_PUBLIC_OWNER_NAME || "[Your Name]",
  handle: process.env.NEXT_PUBLIC_OWNER_HANDLE || "@owner-placeholder",
  headline:
    process.env.NEXT_PUBLIC_OWNER_HEADLINE ||
    "Curator of Worlds, Stories & Late-Night Soundtracks",
  bio:
    process.env.NEXT_PUBLIC_OWNER_BIO ||
    "Configurable owner introduction placeholder. Replace with your real story, creative outlook, and what draws you to unforgettable games, anime, cinema, books, and music.",
  avatarUrl:
    process.env.NEXT_PUBLIC_OWNER_AVATAR_URL || "/images/owner-placeholder.jpg",
  locationLabel:
    process.env.NEXT_PUBLIC_OWNER_LOCATION || "Sector 01 · Personal Cosmos",
  favoriteQuote:
    process.env.NEXT_PUBLIC_OWNER_QUOTE ||
    "Every story we stay up for becomes a star in our personal sky.",
  isPlaceholder: !process.env.NEXT_PUBLIC_OWNER_NAME,
  interests: [
    {
      id: "int-gaming",
      label: "Narrative & Tactical RPGs",
      category: "gaming",
      note: "Rich lore, atmospheric worlds & memorable combat",
    },
    {
      id: "int-anime",
      label: "Atmospheric Anime",
      category: "anime",
      note: "Starlit cinematography, emotional arcs & original series",
    },
    {
      id: "int-manga",
      label: "Manga & Speculative Fiction",
      category: "manga-books",
      note: "Expressive ink panels & deep worldbuilding",
    },
    {
      id: "int-movies",
      label: "Sci-Fi & Midnight Cinema",
      category: "movies",
      note: "Visual storytelling that lingers long after credits",
    },
    {
      id: "int-dramas",
      label: "Character-Driven Series",
      category: "dramas-series",
      note: "Slow-burn mysteries & poignant slice-of-life",
    },
    {
      id: "int-music",
      label: "OSTs, Synthwave & Lo-Fi",
      category: "music",
      note: "Soundtracks that anchor specific memories in time",
    },
  ],
};
