"use client";

import React from "react";
import { MessageSquareQuote, Plus, Trash2, UserPlus } from "lucide-react";
import { ImageUploadField } from "./ImageUploadField";

export interface CharacterQuoteDraft {
  localKey: string;
  id?: string;
  quoteText: string;
}

export interface AnimeCharacterDraft {
  localKey: string;
  id?: string;
  name: string;
  imageUrl: string;
  quotes: CharacterQuoteDraft[];
}

function makeLocalKey(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

interface AnimeCharactersFieldProps {
  characters: AnimeCharacterDraft[];
  onChange: (next: AnimeCharacterDraft[]) => void;
}

export function AnimeCharactersField({
  characters,
  onChange,
}: AnimeCharactersFieldProps) {
  const addCharacter = () => {
    onChange([
      ...characters,
      {
        localKey: makeLocalKey("char"),
        name: "",
        imageUrl: "",
        quotes: [],
      },
    ]);
  };

  const removeCharacter = (localKey: string) => {
    onChange(characters.filter((c) => c.localKey !== localKey));
  };

  const updateCharacter = (
    localKey: string,
    patch: Partial<AnimeCharacterDraft>
  ) => {
    onChange(
      characters.map((c) => (c.localKey === localKey ? { ...c, ...patch } : c))
    );
  };

  const addQuote = (charKey: string) => {
    onChange(
      characters.map((c) =>
        c.localKey === charKey
          ? {
              ...c,
              quotes: [
                ...c.quotes,
                { localKey: makeLocalKey("quote"), quoteText: "" },
              ],
            }
          : c
      )
    );
  };

  const updateQuote = (charKey: string, quoteKey: string, text: string) => {
    onChange(
      characters.map((c) =>
        c.localKey === charKey
          ? {
              ...c,
              quotes: c.quotes.map((q) =>
                q.localKey === quoteKey ? { ...q, quoteText: text } : q
              ),
            }
          : c
      )
    );
  };

  const removeQuote = (charKey: string, quoteKey: string) => {
    onChange(
      characters.map((c) =>
        c.localKey === charKey
          ? {
              ...c,
              quotes: c.quotes.filter((q) => q.localKey !== quoteKey),
            }
          : c
      )
    );
  };

  return (
    <div className="space-y-4 rounded-xl border border-[#C084FC]/20 bg-[#090714]/60 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C084FC]">
            Favourite Characters &amp; Quotes
          </p>
          <p className="text-[11px] text-[#8278A8]">
            Add multiple favourite characters for this anime. Each character can hold their own portrait and multiple optional quotes.
          </p>
        </div>

        <button
          type="button"
          onClick={addCharacter}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C084FC]/35 bg-[#522B91]/45 px-3.5 py-2 text-xs font-medium text-[#F5F3FF] hover:bg-[#522B91]/70 transition-colors cursor-pointer shrink-0"
        >
          <UserPlus className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
          <span>Add Character</span>
        </button>
      </div>

      {characters.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#C084FC]/20 bg-[#17102C]/45 px-4 py-5 text-center text-xs text-[#8278A8]">
          No favourite characters added yet. Click &ldquo;Add Character&rdquo; to curate character cards and quotes.
        </p>
      ) : (
        <div className="space-y-4">
          {characters.map((character, idx) => (
            <div
              key={character.localKey}
              className="rounded-xl border border-[#C084FC]/20 bg-[#17102C]/70 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[#C084FC]/12 pb-2.5">
                <span className="font-mono-tabular text-xs font-semibold text-[#C084FC]">
                  Character #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeCharacter(character.localKey)}
                  aria-label={`Remove character ${character.name || idx + 1}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#EC4899]/25 bg-[#EC4899]/10 px-2.5 py-1 text-[11px] text-[#F9A8D4] hover:bg-[#EC4899]/20 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" aria-hidden />
                  <span>Remove Character</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`char-name-${character.localKey}`}
                  className="block text-xs font-medium text-[#C084FC]"
                >
                  Character Name *
                </label>
                <input
                  id={`char-name-${character.localKey}`}
                  type="text"
                  required
                  value={character.name}
                  onChange={(e) =>
                    updateCharacter(character.localKey, { name: e.target.value })
                  }
                  placeholder="e.g. Violet Evergarden"
                  className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-xs sm:text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
                />
              </div>

              <ImageUploadField
                id={`char-img-${character.localKey}`}
                label="Character Image (optional)"
                value={character.imageUrl}
                onChange={(url) =>
                  updateCharacter(character.localKey, { imageUrl: url })
                }
                bucket="media-covers"
                placeholder="/images/artworks/poster-anime.jpg"
              />

              {/* Quotes belonging strictly to this character */}
              <div className="space-y-2.5 pt-2 border-t border-[#C084FC]/12">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F9A8D4]">
                    <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden />
                    <span>Character Quotes ({character.quotes.length})</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => addQuote(character.localKey)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#C084FC]/25 bg-[#090714]/80 px-2.5 py-1 text-[11px] text-[#C084FC] hover:text-[#F5F3FF] hover:border-[#C084FC]/50 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" aria-hidden />
                    <span>Add Quote</span>
                  </button>
                </div>

                {character.quotes.map((quote, qIdx) => (
                  <div
                    key={quote.localKey}
                    className="flex items-start gap-2"
                  >
                    <textarea
                      rows={2}
                      value={quote.quoteText}
                      onChange={(e) =>
                        updateQuote(
                          character.localKey,
                          quote.localKey,
                          e.target.value
                        )
                      }
                      aria-label={`Quote ${qIdx + 1} for ${character.name || `Character ${idx + 1}`}`}
                      placeholder={`Quote #${qIdx + 1} spoken by ${character.name || "this character"}...`}
                      className="flex-1 rounded-xl border border-[#C084FC]/18 bg-[#090714]/80 px-3 py-2 text-xs text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        removeQuote(character.localKey, quote.localKey)
                      }
                      aria-label={`Remove quote ${qIdx + 1}`}
                      className="mt-1 p-1.5 rounded-lg border border-[#EC4899]/25 bg-[#EC4899]/10 text-[#F9A8D4] hover:bg-[#EC4899]/20 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
