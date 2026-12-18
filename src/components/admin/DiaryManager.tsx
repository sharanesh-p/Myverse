"use client";

import React, { useState, useTransition } from "react";
import {
  Calendar,
  CheckCircle2,
  Edit3,
  NotebookPen,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  createDiaryEntryAction,
  deleteDiaryEntryAction,
  updateDiaryEntryAction,
} from "@/app/admin/actions";
import { DiaryEntry, EntertainmentItem } from "@/types/universe";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ImageUploadField } from "./ImageUploadField";

interface DiaryFormState {
  id?: string;
  title: string;
  date: string;
  mood: string;
  excerpt: string;
  reflection: string;
  imageUrl: string;
  relatedItemId: string;
}

function emptyDiaryForm(): DiaryFormState {
  return {
    title: "",
    date: new Date().toISOString().slice(0, 10),
    mood: "Reflective",
    excerpt: "",
    reflection: "",
    imageUrl: "",
    relatedItemId: "",
  };
}

export function DiaryManager({
  initialEntries,
  mediaItems,
}: {
  initialEntries: DiaryEntry[];
  mediaItems: EntertainmentItem[];
}) {
  const [formState, setFormState] = useState<DiaryFormState | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState) return;

    const payload = {
      title: formState.title,
      date: formState.date,
      mood: formState.mood,
      excerpt: formState.excerpt,
      reflection: formState.reflection,
      imageUrl: formState.imageUrl,
      relatedItemId: formState.relatedItemId,
    };

    startTransition(async () => {
      const res = formState.id
        ? await updateDiaryEntryAction(formState.id, payload)
        : await createDiaryEntryAction(payload);
      setFeedback(res);
      if (res.ok) setFormState(null);
    });
  };

  const handleDelete = (id: string) => {
    startTransition(async () => {
      const res = await deleteDiaryEntryAction(id);
      setFeedback(res);
      setConfirmDeleteId(null);
    });
  };

  return (
    <div className="space-y-6 pb-10">
      <CosmicCard elevated className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <StatusBadge label="Diary Management" tone="nebula" />
            <span className="font-mono-tabular text-xs text-[#8278A8]">
              {initialEntries.length} notes
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5F3FF]">
            Diary Entries
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#B7AED4]">
            Capture dated personal memories and link them to items across your
            universe.
          </p>
        </div>

        <GlowButton
          variant="primary"
          size="md"
          onClick={() => setFormState(emptyDiaryForm())}
        >
          <Plus className="h-4 w-4" aria-hidden />
          <span>New Diary Note</span>
        </GlowButton>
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

      <div className="space-y-4">
        {initialEntries.map((entry) => (
          <CosmicCard key={entry.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#C084FC]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden />
                  {entry.date}
                </span>
                <StatusBadge label={entry.mood} tone="nebula" />
                {entry.isSampleData && <StatusBadge label="Sample" tone="sample" />}
              </div>
              <h2 className="font-display text-lg font-semibold text-[#F5F3FF]">
                {entry.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#B7AED4] leading-relaxed">
                {entry.excerpt}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setFormState({
                    id: entry.id,
                    title: entry.title,
                    date: entry.date,
                    mood: entry.mood,
                    excerpt: entry.excerpt,
                    reflection: entry.reflection ?? "",
                    imageUrl: entry.imageUrl ?? "",
                    relatedItemId: entry.relatedItemId ?? "",
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#C084FC]/25 bg-[#522B91]/30 px-2.5 py-1.5 text-xs font-medium text-[#F5F3FF] hover:bg-[#522B91]/55 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden />
                <span>Edit</span>
              </button>

              {confirmDeleteId === entry.id ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(entry.id)}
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
                  onClick={() => setConfirmDeleteId(entry.id)}
                  aria-label={`Delete ${entry.title}`}
                  className="p-1.5 rounded-lg border border-[#EC4899]/25 bg-[#EC4899]/10 text-[#F9A8D4] hover:bg-[#EC4899]/25 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </CosmicCard>
        ))}
      </div>

      {formState && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090714]/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={formState.id ? "Edit diary entry" : "New diary entry"}
        >
          <CosmicCard
            elevated
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#C084FC]/14 pb-4">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-4 w-4 text-[#EC4899]" aria-hidden />
                <h2 className="font-display text-xl font-bold text-[#F5F3FF]">
                  {formState.id ? "Edit Diary Note" : "Create Diary Note"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFormState(null)}
                aria-label="Close diary form"
                className="p-1.5 rounded-lg text-[#8278A8] hover:text-[#F5F3FF] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="diary-title" className="text-xs font-medium text-[#C084FC]">
                  Title *
                </label>
                <input
                  id="diary-title"
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) =>
                    setFormState((p) => (p ? { ...p, title: e.target.value } : p))
                  }
                  className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="diary-date" className="text-xs font-medium text-[#C084FC]">
                    Entry Date *
                  </label>
                  <input
                    id="diary-date"
                    type="date"
                    required
                    value={formState.date}
                    onChange={(e) =>
                      setFormState((p) => (p ? { ...p, date: e.target.value } : p))
                    }
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="diary-mood" className="text-xs font-medium text-[#C084FC]">
                    Mood *
                  </label>
                  <input
                    id="diary-mood"
                    type="text"
                    required
                    value={formState.mood}
                    onChange={(e) =>
                      setFormState((p) => (p ? { ...p, mood: e.target.value } : p))
                    }
                    placeholder="Dreamy, Immersed, Reflective..."
                    className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="diary-related" className="text-xs font-medium text-[#C084FC]">
                  Linked Media Item (optional)
                </label>
                <select
                  id="diary-related"
                  value={formState.relatedItemId}
                  onChange={(e) =>
                    setFormState((p) =>
                      p ? { ...p, relatedItemId: e.target.value } : p
                    )
                  }
                  className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                >
                  <option value="">None</option>
                  {mediaItems.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="diary-excerpt" className="text-xs font-medium text-[#C084FC]">
                  Summary / Note *
                </label>
                <textarea
                  id="diary-excerpt"
                  rows={3}
                  required
                  value={formState.excerpt}
                  onChange={(e) =>
                    setFormState((p) => (p ? { ...p, excerpt: e.target.value } : p))
                  }
                  className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="diary-reflection" className="text-xs font-medium text-[#C084FC]">
                  Extended Reflection (optional)
                </label>
                <textarea
                  id="diary-reflection"
                  rows={3}
                  value={formState.reflection}
                  onChange={(e) =>
                    setFormState((p) => (p ? { ...p, reflection: e.target.value } : p))
                  }
                  className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3 py-2 text-sm text-[#F5F3FF]"
                />
              </div>

              <ImageUploadField
                id="diary-image"
                label="Memory Image (optional)"
                value={formState.imageUrl}
                onChange={(url) =>
                  setFormState((p) => (p ? { ...p, imageUrl: url } : p))
                }
                bucket="media-covers"
                placeholder="Optional image URL or upload"
              />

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
                      ? "Save Changes"
                      : "Create Note"}
                </GlowButton>
              </div>
            </form>
          </CosmicCard>
        </div>
      )}
    </div>
  );
}
