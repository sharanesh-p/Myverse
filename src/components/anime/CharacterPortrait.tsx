import React from "react";
import Image from "next/image";
import { User } from "lucide-react";
import { resolveCharacterImagePosition } from "@/lib/anime/characterPortrait";
import { cn } from "@/lib/cn";

interface CharacterPortraitProps {
  name: string;
  imageUrl?: string | null;
  imagePosition?: string | null;
  sizes?: string;
  className?: string;
  imageClassName?: string;
  children?: React.ReactNode;
}

/**
 * Consistent 3:4 portrait frame used identically across Admin Character preview,
 * Admin Characters list cards, global Character Universe cards, and Anime detail pages.
 * Defaults object-position to upper-center (50% 18%) to prioritize faces without distorting images.
 */
export function CharacterPortrait({
  name,
  imageUrl,
  imagePosition,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  className,
  imageClassName,
  children,
}: CharacterPortraitProps) {
  const validSrc =
    typeof imageUrl === "string" &&
    (imageUrl.startsWith("/images/") || imageUrl.startsWith("https://"))
      ? imageUrl
      : null;

  const objectPosition = resolveCharacterImagePosition(imagePosition);

  return (
    <div
      className={cn(
        "relative aspect-[3/4] w-full overflow-hidden bg-[#090714]",
        className
      )}
    >
      {validSrc ? (
        <Image
          src={validSrc}
          alt={`${name || "Character"} portrait`}
          fill
          sizes={sizes}
          style={{ objectPosition }}
          className={cn("object-cover", imageClassName)}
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

      {children}
    </div>
  );
}
