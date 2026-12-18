"use client";

import React, { useState, useTransition } from "react";
import { CheckCircle2, Save, UserCog, X } from "lucide-react";
import { updateOwnerProfileAction } from "@/app/admin/actions";
import { OwnerProfile } from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ImageUploadField } from "./ImageUploadField";

export function OwnerProfileForm({
  initialProfile,
}: {
  initialProfile: OwnerProfile;
}) {
  const [name, setName] = useState(initialProfile.name);
  const [handle, setHandle] = useState(initialProfile.handle);
  const [headline, setHeadline] = useState(initialProfile.headline);
  const [bio, setBio] = useState(initialProfile.bio);
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatarUrl);
  const [locationLabel, setLocationLabel] = useState(
    initialProfile.locationLabel
  );
  const [favoriteQuote, setFavoriteQuote] = useState(
    initialProfile.favoriteQuote
  );
  const [isPlaceholder, setIsPlaceholder] = useState(
    initialProfile.isPlaceholder
  );
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateOwnerProfileAction({
        name,
        handle,
        headline,
        bio,
        avatarUrl,
        locationLabel,
        favoriteQuote,
        isPlaceholder,
        interests: initialProfile.interests,
      });
      setFeedback(res);
    });
  };

  return (
    <div className="space-y-6 pb-10">
      <CosmicCard elevated className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#522B91]/45 border border-[#C084FC]/30 text-[#C084FC]">
              <UserCog className="h-4 w-4" aria-hidden />
            </span>
            <StatusBadge label="Curator Identity" tone="nebula" />
            {isPlaceholder && (
              <StatusBadge label="Placeholder Active" tone="sample" />
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3FF]">
            Owner Profile
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#B7AED4]">
            Customize your Stage 2 Personal Introduction and Homepage profile
            card, including uploading your portrait to{" "}
            <code className="text-[#C084FC]">owner-assets</code>.
          </p>
        </div>
      </CosmicCard>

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

      <CosmicCard className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="owner-name" className="text-xs font-medium text-[#C084FC]">
                Display Name *
              </label>
              <input
                id="owner-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="owner-handle" className="text-xs font-medium text-[#C084FC]">
                Handle
              </label>
              <input
                id="owner-handle"
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="owner-headline" className="text-xs font-medium text-[#C084FC]">
                Tagline / Headline *
              </label>
              <input
                id="owner-headline"
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="owner-location" className="text-xs font-medium text-[#C084FC]">
                Location / Sector Label
              </label>
              <input
                id="owner-location"
                type="text"
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF]"
              />
            </div>
          </div>

          <ImageUploadField
            id="owner-avatar"
            label="Profile Picture *"
            value={avatarUrl}
            onChange={setAvatarUrl}
            bucket="owner-assets"
            placeholder="/images/owner-placeholder.jpg"
            required
          />

          <div className="space-y-1.5">
            <label htmlFor="owner-bio" className="text-xs font-medium text-[#C084FC]">
              Personal Introduction / Bio *
            </label>
            <textarea
              id="owner-bio"
              rows={4}
              required
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="owner-quote" className="text-xs font-medium text-[#C084FC]">
              Favorite Quote
            </label>
            <input
              id="owner-quote"
              type="text"
              value={favoriteQuote}
              onChange={(e) => setFavoriteQuote(e.target.value)}
              className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF]"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-[#F5F3FF] cursor-pointer">
            <input
              type="checkbox"
              checked={isPlaceholder}
              onChange={(e) => setIsPlaceholder(e.target.checked)}
              className="accent-[#8B5CF6]"
            />
            <span>Mark profile as configurable placeholder</span>
          </label>

          <div className="flex justify-end pt-3 border-t border-[#C084FC]/14">
            <GlowButton
              type="submit"
              variant="primary"
              size="md"
              disabled={isPending}
            >
              <Save className="h-4 w-4" aria-hidden />
              <span>{isPending ? "Saving Profile..." : "Save Owner Profile"}</span>
            </GlowButton>
          </div>
        </form>
      </CosmicCard>
    </div>
  );
}
