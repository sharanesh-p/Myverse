import React from "react";
import { AlertTriangle, ArrowLeft, Inbox } from "lucide-react";
import { CosmicCard } from "./CosmicCard";
import { GlowButton } from "./GlowButton";
import { StatusBadge } from "./StatusBadge";

interface DataStateNoticeProps {
  variant: "empty" | "error";
  title?: string;
  description?: string;
  showHomeLink?: boolean;
}

export function DataStateNotice({
  variant,
  title,
  description,
  showHomeLink = false,
}: DataStateNoticeProps) {
  const isError = variant === "error";

  const resolvedTitle =
    title ??
    (isError
      ? "Unable to connect to MyVerse database"
      : "No items added to this collection yet");

  const resolvedDescription =
    description ??
    (isError
      ? "Your Supabase connection is configured, but the query could not be completed right now. Please verify your project URL, publishable key, and SQL schema."
      : "This collection is connected to your live database and currently contains no published entries.");

  return (
    <CosmicCard className="p-8 sm:p-12 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#522B91]/30 border border-[#C084FC]/25 text-[#C084FC]">
        {isError ? (
          <AlertTriangle className="h-6 w-6 text-[#EC4899]" aria-hidden />
        ) : (
          <Inbox className="h-6 w-6" aria-hidden />
        )}
      </div>

      <div className="flex justify-center">
        <StatusBadge
          label={isError ? "Database Connection Issue" : "Live Archive Empty"}
          tone={isError ? "supernova" : "nebula"}
        />
      </div>

      <div className="space-y-1.5 max-w-lg mx-auto">
        <h3 className="font-display text-lg font-semibold text-[#F5F3FF]">
          {resolvedTitle}
        </h3>
        <p className="text-sm text-[#B7AED4] leading-relaxed">
          {resolvedDescription}
        </p>
      </div>

      {showHomeLink && (
        <div className="pt-1">
          <GlowButton href="/" variant="secondary" size="md">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            <span>Return to Home</span>
          </GlowButton>
        </div>
      )}
    </CosmicCard>
  );
}
