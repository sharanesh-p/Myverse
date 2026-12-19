"use client";

import React, { useRef, useState } from "react";
import { Loader2, Music2, Trash2, Upload } from "lucide-react";
import {
  createMusicAudioUploadUrlAction,
  getOwnerAudioPreviewUrlAction,
} from "@/app/admin/actions";
import {
  AUDIO_ACCEPT_ATTR,
  MUSIC_AUDIO_BUCKET,
  validateAudioDescriptor,
} from "@/lib/audio/audioConfig";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { CosmicAudioPlayer } from "@/components/music/CosmicAudioPlayer";

interface AudioUploadFieldProps {
  title: string;
  audioPath: string;
  previewUrl?: string;
  onChange: (nextPath: string, nextPreviewUrl?: string) => void;
}

export function AudioUploadField({
  title,
  audioPath,
  previewUrl,
  onChange,
}: AudioUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const clientCheck = validateAudioDescriptor(
      file.name,
      file.type,
      file.size
    );
    if (!clientCheck.ok) {
      setError(clientCheck.error);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const signed = await createMusicAudioUploadUrlAction({
        fileName: file.name,
        mimeType: clientCheck.data.mimeType,
        fileSize: file.size,
      });

      if (!signed.ok || !signed.path || !signed.token) {
        setError(signed.message ?? "Unable to prepare audio upload.");
        return;
      }

      const supabase = createBrowserSupabaseClient();
      const { error: uploadErr } = await supabase.storage
        .from(MUSIC_AUDIO_BUCKET)
        .uploadToSignedUrl(signed.path, signed.token, file, {
          contentType: signed.mimeType ?? clientCheck.data.mimeType,
        });

      if (uploadErr) {
        setError(uploadErr.message);
        return;
      }

      const previewRes = await getOwnerAudioPreviewUrlAction(signed.path);
      onChange(
        signed.path,
        previewRes.ok ? previewRes.signedUrl : undefined
      );
    } catch {
      setError("Failed to upload audio file to Supabase Storage.");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const fileLabel = audioPath ? audioPath.split("/").pop() ?? audioPath : "";

  return (
    <div className="space-y-3 rounded-xl border border-[#C084FC]/20 bg-[#090714]/60 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#C084FC]">
            Song Audio File (Private Storage · Signed Playback)
          </p>
          <p className="text-[11px] text-[#8278A8]">
            Supported: MP3, M4A, WAV, OGG, FLAC, AAC, WebM · Max 25 MB
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={AUDIO_ACCEPT_ATTR}
            onChange={handleFileSelected}
            className="hidden"
            aria-label="Upload audio track"
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C084FC]/30 bg-[#522B91]/45 px-3.5 py-2 text-xs font-medium text-[#F5F3FF] hover:bg-[#522B91]/70 transition-colors cursor-pointer disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Upload className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
            )}
            <span>
              {uploading
                ? "Uploading Audio..."
                : audioPath
                  ? "Replace Audio"
                  : "Upload Audio"}
            </span>
          </button>

          {audioPath && (
            <button
              type="button"
              onClick={() => onChange("", undefined)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#EC4899]/30 bg-[#EC4899]/10 px-3 py-2 text-xs text-[#F9A8D4] hover:bg-[#EC4899]/20 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {audioPath ? (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-[#C084FC]/14 bg-[#17102C]/70 px-3 py-2 text-xs text-[#B7AED4]">
            <Music2 className="h-3.5 w-3.5 text-[#EC4899] shrink-0" aria-hidden />
            <span className="truncate font-mono-tabular">{fileLabel}</span>
          </div>

          {previewUrl && (
            <CosmicAudioPlayer
              title={title || fileLabel}
              audioUrl={previewUrl}
              compact
              isPrivatePreview
            />
          )}
        </div>
      ) : (
        <p className="text-xs text-[#8278A8]">
          No audio uploaded yet. Visitors will see the player once an audio track is uploaded and published.
        </p>
      )}

      {error && (
        <p className="text-xs text-[#F9A8D4]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
