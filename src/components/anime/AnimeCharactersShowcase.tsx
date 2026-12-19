"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ChevronDown, MessageSquareQuote, Sparkles, User } from "lucide-react";
import { AnimeCharacter } from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

function CharacterCard({ character }: { character: AnimeCharacter }) {
  const [expanded, setExpanded] = useState(false);
  const quoteCount = character.quotes.length;

  return (
    <CosmicCard className="overflow-hidden flex flex-col justify-between">
      <div>
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#090714]">
          {character.imageUrl ? (
            <Image
              src={character.imageUrl}
              alt={`${character.name} character portrait`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#17102C] via-[#090714] to-[#522B91]/40 text-[#C084FC]">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C084FC]/25 bg-[#090714]/75">
                <User className="h-7 w-7" aria-hidden />
              </span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#8278A8]">
                Character Portrait
              </span>
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090714] via-[#090714]/20 to-transparent"
            aria-hidden
          />
          {quoteCount > 0 && (
            <div className="absolute top-3 right-3">
              <StatusBadge
                label={`${quoteCount} ${quoteCount === 1 ? "Quote" : "Quotes"}`}
                tone="nebula"
              />
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-3">
          <h3 className="font-display text-lg font-semibold text-[#F5F3FF]">
            {character.name}
          </h3>

          {quoteCount > 0 ? (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="w-full flex items-center justify-between gap-2 rounded-xl border border-[#C084FC]/22 bg-[#090714]/75 px-3.5 py-2 text-xs font-medium text-[#C084FC] hover:text-[#F5F3FF] hover:border-[#C084FC]/45 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquareQuote
                    className="h-3.5 w-3.5 text-[#EC4899]"
                    aria-hidden
                  />
                  <span>
                    {expanded
                      ? "Hide Quotes"
                      : `View ${quoteCount} ${quoteCount === 1 ? "Quote" : "Quotes"}`}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    expanded ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </button>

              {expanded && (
                <div className="space-y-2 pt-1">
                  {character.quotes.map((quote) => (
                    <blockquote
                      key={quote.id}
                      className="rounded-xl border border-[#C084FC]/16 bg-[#090714]/70 px-3.5 py-2.5 text-xs sm:text-sm italic text-[#F5F3FF]/90 leading-relaxed"
                    >
                      &ldquo;{quote.quoteText}&rdquo;
                    </blockquote>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-[#8278A8]">
              Featured character card
            </p>
          )}
        </div>
      </div>
    </CosmicCard>
  );
}

export function AnimeCharactersShowcase({
  animeTitle,
  characters,
}: {
  animeTitle: string;
  characters: AnimeCharacter[];
}) {
  return (
    <section
      aria-label={`Favourite characters from ${animeTitle}`}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#EC4899]" aria-hidden />
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F3FF]">
            Favourite Characters
          </h2>
        </div>
        <span className="font-mono-tabular text-xs text-[#8278A8]">
          {characters.length}{" "}
          {characters.length === 1 ? "character" : "characters"}
        </span>
      </div>

      {characters.length === 0 ? (
        <CosmicCard className="p-6 text-center text-sm text-[#8278A8]">
          No favourite characters have been added to {animeTitle} yet.
        </CosmicCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {characters.map((character) => (
            <CharacterCard key={character.id} character={character} />
          ))}
        </div>
      )}
    </section>
  );
}
