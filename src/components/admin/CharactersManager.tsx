"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  MessageSquareQuote,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  createCharacterAction,
  deleteCharacterAction,
  updateCharacterAction,
} from "@/app/admin/actions";
import {
  CHARACTER_FOCAL_PRESETS,
  DEFAULT_CHARACTER_IMAGE_POSITION,
  parseFocalCoordinates,
} from "@/lib/anime/characterPortrait";
import {
  CharacterUniverseEntry,
  RelatedAnimeSummary,
} from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CharacterPortrait } from "@/components/anime/CharacterPortrait";
import { ImageUploadField } from "./ImageUploadField";
import { cn } from "@/lib/cn";

interface QuoteDraft {
  localKey: string;
  id?: string;
  quoteText: string;
}

interface CharacterFormState {
  id?: string;
  name: string;
  animeId: string;
  imageUrl: string;
  imagePosition: string;
  quotes: QuoteDraft[];
}

function makeLocalKey(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyCharacterForm(
  defaultAnimeId = ""
): CharacterFormState {
  return {
    name: "",
    animeId: defaultAnimeId,
    imageUrl: "",
    imagePosition: DEFAULT_CHARACTER_IMAGE_POSITION,
    quotes: [],
  };
}

function entryToFormState(entry: CharacterUniverseEntry): CharacterFormState {
  return {
    id: entry.character.id,
    name: entry.character.name,
    animeId: entry.character.animeId,
    imageUrl: entry.character.imageUrl ?? "",
    imagePosition:
      entry.character.imagePosition ?? DEFAULT_CHARACTER_IMAGE_POSITION,
    quotes: entry.character.quotes.map((q) => ({
      localKey: `quote-${q.id}`,
      id: q.id,
      quoteText: q.quoteText,
    })),
  };
}

export function CharactersManager({
  initialCharacters,
  animeOptions,
}: {
  initialCharacters: CharacterUniverseEntry[];
  animeOptions: RelatedAnimeSummary[];
}) {
  const [query, setQuery] = useState("");
  const [animeFilter, setAnimeFilter] = useState<string>("all");
  const [formState, setFormState] = useState<CharacterFormState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const totalQuotes = useMemo(
    () =>
      initialCharacters.reduce(
        (sum, entry) => sum + entry.character.quotes.length,
        0
      ),
    [initialCharacters]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialCharacters.filter((entry) => {
      if (animeFilter !== "all" && entry.anime.id !== animeFilter) {
        return false;
      }
      if (q) {
        const hay = [
          entry.character.name,
          entry.anime.title,
          ...entry.character.quotes.map((qt) => qt.quoteText),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialCharacters, animeFilter, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState) return;

    const payload = {
      name: formState.name,
      animeId: formState.animeId,
      imageUrl: formState.imageUrl,
      imagePosition: formState.imagePosition,
      quotes: formState.quotes
        .filter((q) => q.quoteText.trim().length > 0)
        .map((q) => ({
          ...(q.id ? { id: q.id } : {}),
          quoteText: q.quoteText,
        })),
    };

    startTransition(async () => {
      const res = formState.id
        ? await updateCharacterAction(formState.id, payload)
        : await createCharacterAction(payload);
      setFeedback(res);
      if (res.ok) {
        setFormState(null);
      }
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteCharacterAction(id);
      setFeedback(res);
      setConfirmDeleteId(null);
    });
  };

  const addQuote = () => {
    setFormState((prev) =>
      prev
        ? {
            ...prev,
            quotes: [
              ...prev.quotes,
              { localKey: makeLocalKey("quote"), quoteText: "" },
            ],
          }
        : prev
    );
  };

  const updateQuote = (localKey: string, text: string) => {
    setFormState((prev) =>
      prev
        ? {
            ...prev,
            quotes: prev.quotes.map((q) =>
              q.localKey === localKey ? { ...q, quoteText: text } : q
            ),
          }
        : prev
    );
  };

  const removeQuote = (localKey: string) => {
    setFormState((prev) =>
      prev
        ? {
            ...prev,
            quotes: prev.quotes.filter((q) => q.localKey !== localKey),
          }
        : prev
    );
  };

  const focalCoords = parseFocalCoordinates(formState?.imagePosition);

  return (
    <div className="space-y-6 pb-10">
      <CosmicCard
        elevated
        className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <StatusBadge label="Character Registry" tone="supernova" />
            <span className="font-mono-tabular text-xs text-[#8278A8]">
              {initialCharacters.length}{" "}
              {initialCharacters.length === 1 ? "character" : "characters"} ·{" "}
              {totalQuotes} {totalQuotes === 1 ? "quote" : "quotes"}
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3FF]">
            Anime Characters
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#B7AED4]">
            Add, edit, frame portraits, reassign anime series, and curate
            memorable character quotes independently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/characters"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C084FC]/25 bg-[#17102C]/80 px-3.5 py-2.5 text-xs font-medium text-[#C084FC] hover:text-[#F5F3FF] hover:border-[#C084FC]/50 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            <span>Open Public Character Universe</span>
          </Link>

          <GlowButton
            variant="primary"
            size="md"
            disabled={animeOptions.length === 0}
            onClick={() =>
              setFormState(
                createEmptyCharacterForm(animeOptions[0]?.id ?? "")
              )
            }
          >
            <UserPlus className="h-4 w-4" aria-hidden />
            <span>Add Character</span>
          </GlowButton>
        </div>
      </CosmicCard>

      {animeOptions.length === 0 && (
        <CosmicCard className="p-5 border-[#EC4899]/30 bg-[#EC4899]/10 text-xs sm:text-sm text-[#F9A8D4] flex flex-wrap items-center justify-between gap-3">
          <span>
            Add at least one Anime entry in Media Library before creating
            characters.
          </span>
          <Link
            href="/admin/media"
            className="font-semibold underline underline-offset-4 text-[#F5F3FF]"
          >
            Go to Media Library
          </Link>
        </CosmicCard>
      )}

      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs sm:text-sm ${
            feedback.ok
              ? "border-[#8B5CF6]/40 bg-[#522B91]/25 text-[#F5F3FF]"
              : "border-[#EC4899]/40 bg-[#EC4899]/14 text-[#F9A8D4]"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss status message"
            className="p-1 text-[#B7AED4] hover:text-[#F5F3FF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Anime Filter */}
      <CosmicCard className="p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C084FC]"
            aria-hidden
          />
          <input
            id="admin-characters-search"
            name="admin-characters-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by character name, quote, or anime..."
            className="w-full rounded-xl border border-[#C084FC]/20 bg-[#090714]/75 py-2 pl-10 pr-3 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter characters by anime"
          value={animeFilter}
          onChange={(e) => setAnimeFilter(e.target.value)}
          className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] cursor-pointer"
        >
          <option value="all">Anime: All ({animeOptions.length})</option>
          {animeOptions.map((anime) => (
            <option key={anime.id} value={anime.id}>
              {anime.title}
            </option>
          ))}
        </select>
      </CosmicCard>

      {/* Characters Grid */}
      {filtered.length === 0 ? (
        <CosmicCard className="p-10 text-center space-y-3">
          <Users className="h-8 w-8 text-[#C084FC] mx-auto" aria-hidden />
          <h2 className="font-display text-lg font-semibold text-[#F5F3FF]">
            {initialCharacters.length === 0
              ? "No characters added yet"
              : "No characters match your filter"}
          </h2>
          <p className="text-xs sm:text-sm text-[#8278A8] max-w-md mx-auto">
            {initialCharacters.length === 0
              ? "Create your first character and assign it to an Anime entry. It will automatically appear on that Anime's page and in the global Character Universe."
              : "Try clearing the search query or selecting All Anime."}
          </p>
        </CosmicCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((entry) => {
            const { character, anime } = entry;
            const quoteCount = character.quotes.length;

            return (
              <CosmicCard
                key={character.id}
                className="overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <CharacterPortrait
                    name={character.name}
                    imageUrl={character.imageUrl}
                    imagePosition={character.imagePosition}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  >
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <StatusBadge label={anime.title} tone="nebula" />
                      {quoteCount > 0 && (
                        <StatusBadge
                          label={`${quoteCount} ${quoteCount === 1 ? "Quote" : "Quotes"}`}
                          tone="supernova"
                        />
                      )}
                    </div>
                  </CharacterPortrait>

                  <div className="p-4 space-y-1.5">
                    <h2 className="font-display text-base font-semibold text-[#F5F3FF] truncate">
                      {character.name}
                    </h2>
                    <p className="text-xs text-[#C084FC] truncate">
                      Anime:{" "}
                      <Link
                        href={`/item/${anime.slug}`}
                        className="hover:underline"
                      >
                        {anime.title}
                      </Link>
                    </p>
                    {quoteCount > 0 && (
                      <p className="text-xs italic text-[#8278A8] line-clamp-2">
                        &ldquo;{character.quotes[0].quoteText}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-[#C084FC]/12 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setFormState(entryToFormState(entry))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#C084FC]/25 bg-[#522B91]/35 px-3 py-1.5 text-xs font-medium text-[#F5F3FF] hover:bg-[#522B91]/60 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden />
                    <span>Edit</span>
                  </button>

                  {confirmDeleteId === character.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(character.id)}
                        className="rounded-lg bg-[#EC4899] px-2.5 py-1.5 text-xs font-semibold text-[#F5F3FF] cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-[#C084FC]/20 px-2 py-1.5 text-xs text-[#B7AED4] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(character.id)}
                      aria-label={`Delete ${character.name}`}
                      className="p-1.5 rounded-lg border border-[#EC4899]/25 bg-[#EC4899]/10 text-[#F9A8D4] hover:bg-[#EC4899]/25 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </CosmicCard>
            );
          })}
        </div>
      )}

      {/* Add / Edit Character Modal */}
      {formState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090714]/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? "Edit character" : "Add character"}
        >
          <CosmicCard
            elevated
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#C084FC]/14 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#F5F3FF]">
                  {formState.id ? "Edit Character" : "Add Character"}
                </h2>
                <p className="text-xs text-[#8278A8] mt-0.5">
                  Characters appear automatically on their associated Anime page
                  and inside Character Universe.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFormState(null)}
                aria-label="Close character form"
                className="p-1.5 rounded-lg text-[#8278A8] hover:text-[#F5F3FF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="character-name"
                    className="block text-xs font-medium text-[#C084FC]"
                  >
                    Character Name *
                  </label>
                  <input
                    id="character-name"
                    name="character-name"
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((prev) =>
                        prev ? { ...prev, name: e.target.value } : prev
                      )
                    }
                    placeholder="e.g. Sora Kisaragi"
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="character-anime"
                    className="block text-xs font-medium text-[#C084FC]"
                  >
                    Associated Anime *
                  </label>
                  <select
                    id="character-anime"
                    name="character-anime"
                    required
                    value={formState.animeId}
                    onChange={(e) =>
                      setFormState((prev) =>
                        prev ? { ...prev, animeId: e.target.value } : prev
                      )
                    }
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714] px-3.5 py-2.5 text-sm text-[#F5F3FF] focus:border-[#C084FC]/60 focus:outline-none"
                  >
                    <option value="" disabled>
                      Select an Anime entry...
                    </option>
                    {animeOptions.map((anime) => (
                      <option key={anime.id} value={anime.id}>
                        {anime.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Portrait Upload + Live Face Framing Preview */}
              <div className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/55 p-4 space-y-4">
                <ImageUploadField
                  id="character-portrait"
                  label="Character Portrait Image *"
                  value={formState.imageUrl}
                  onChange={(url) =>
                    setFormState((prev) =>
                      prev ? { ...prev, imageUrl: url } : prev
                    )
                  }
                  bucket="media-covers"
                  placeholder="/images/artworks/poster-anime.jpg"
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-5 items-start pt-2 border-t border-[#C084FC]/12">
                  <div className="space-y-1.5 mx-auto sm:mx-0 w-[170px]">
                    <p className="text-[11px] font-medium text-[#C084FC]">
                      Portrait Frame Preview (3:4)
                    </p>
                    <div className="rounded-2xl overflow-hidden border border-[#C084FC]/30 shadow-[0_10px_30px_-14px_rgba(139,92,246,0.55)]">
                      <CharacterPortrait
                        name={formState.name || "Character"}
                        imageUrl={formState.imageUrl}
                        imagePosition={formState.imagePosition}
                        sizes="170px"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-[#F5F3FF]">
                        Portrait Focal Framing
                      </p>
                      <p className="text-[11px] text-[#8278A8]">
                        Prioritize the character&apos;s face inside the 3:4 portrait frame without altering the original uploaded image file.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {CHARACTER_FOCAL_PRESETS.map((preset) => {
                        const active =
                          formState.imagePosition === preset.value;
                        return (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() =>
                              setFormState((prev) =>
                                prev
                                  ? { ...prev, imagePosition: preset.value }
                                  : prev
                              )
                            }
                            className={cn(
                              "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                              active
                                ? "border-[#EC4899]/60 bg-[#EC4899]/20 text-[#F5F3FF]"
                                : "border-[#C084FC]/20 bg-[#17102C]/70 text-[#B7AED4] hover:text-[#F5F3FF]"
                            )}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <label
                          htmlFor="focal-x"
                          className="flex items-center justify-between text-[11px] text-[#8278A8]"
                        >
                          <span>Horizontal Focus</span>
                          <span className="font-mono-tabular text-[#C084FC]">
                            {focalCoords.x}%
                          </span>
                        </label>
                        <input
                          id="focal-x"
                          type="range"
                          min={0}
                          max={100}
                          value={focalCoords.x}
                          onChange={(e) => {
                            const nextX = Number(e.target.value);
                            setFormState((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    imagePosition: `${nextX}% ${focalCoords.y}%`,
                                  }
                                : prev
                            );
                          }}
                          className="w-full accent-[#C084FC] cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="focal-y"
                          className="flex items-center justify-between text-[11px] text-[#8278A8]"
                        >
                          <span>Vertical Focus (Lower % = Higher / Face)</span>
                          <span className="font-mono-tabular text-[#C084FC]">
                            {focalCoords.y}%
                          </span>
                        </label>
                        <input
                          id="focal-y"
                          type="range"
                          min={0}
                          max={100}
                          value={focalCoords.y}
                          onChange={(e) => {
                            const nextY = Number(e.target.value);
                            setFormState((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    imagePosition: `${focalCoords.x}% ${nextY}%`,
                                  }
                                : prev
                            );
                          }}
                          className="w-full accent-[#EC4899] cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Optional Character Quotes */}
              <div className="rounded-xl border border-[#C084FC]/20 bg-[#090714]/55 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquareQuote
                      className="h-4 w-4 text-[#EC4899]"
                      aria-hidden
                    />
                    <div>
                      <p className="text-xs font-medium text-[#C084FC]">
                        Character Quotes (Optional · {formState.quotes.length})
                      </p>
                      <p className="text-[11px] text-[#8278A8]">
                        Saved quotes appear inside this character&apos;s card on
                        Character Universe and the Anime detail page.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={addQuote}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#C084FC]/30 bg-[#522B91]/40 px-3 py-1.5 text-xs font-medium text-[#F5F3FF] hover:bg-[#522B91]/65 cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden />
                    <span>Add Quote</span>
                  </button>
                </div>

                {formState.quotes.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#C084FC]/18 bg-[#17102C]/40 px-4 py-4 text-center text-xs text-[#8278A8]">
                    No quotes added yet. Quotes are completely optional.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {formState.quotes.map((quote, idx) => (
                      <div
                        key={quote.localKey}
                        className="flex items-start gap-2"
                      >
                        <textarea
                          rows={2}
                          value={quote.quoteText}
                          onChange={(e) =>
                            updateQuote(quote.localKey, e.target.value)
                          }
                          aria-label={`Quote ${idx + 1}`}
                          placeholder={`Quote #${idx + 1} spoken by ${formState.name || "this character"}...`}
                          className="flex-1 rounded-xl border border-[#C084FC]/20 bg-[#090714]/85 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeQuote(quote.localKey)}
                          aria-label={`Remove quote ${idx + 1}`}
                          className="mt-1 p-1.5 rounded-lg border border-[#EC4899]/25 bg-[#EC4899]/10 text-[#F9A8D4] hover:bg-[#EC4899]/20 cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#C084FC]/14">
                <GlowButton
                  type="button"
                  variant="ghost"
                  size="md"
                  onClick={() => setFormState(null)}
                >
                  Cancel
                </GlowButton>
                <GlowButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isPending}
                >
                  {isPending
                    ? "Saving..."
                    : formState.id
                      ? "Save Character"
                      : "Create Character"}
                </GlowButton>
              </div>
            </form>
          </CosmicCard>
        </div>
      )}
    </div>
  );
}
