"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Upload } from "lucide-react";

interface ImageUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  bucket: "media-covers" | "owner-assets";
  placeholder?: string;
  required?: boolean;
}

export function ImageUploadField({
  id,
  label,
  value,
  onChange,
  bucket,
  placeholder = "/images/artworks/poster-game.jpg",
  required = false,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !payload.url) {
        setUploadError(payload.error ?? "Upload failed.");
        return;
      }

      onChange(payload.url);
    } catch {
      setUploadError("Unable to upload image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const previewSrc =
    value.startsWith("/images/") || value.startsWith("https://")
      ? value
      : null;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xs font-medium text-[#C084FC]">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {previewSrc && (
          <div className="relative h-16 w-12 shrink-0 rounded-lg overflow-hidden border border-[#C084FC]/25 bg-[#090714]">
            <Image
              src={previewSrc}
              alt={`${label} preview`}
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
        )}

        <div className="flex-1 w-full flex flex-col sm:flex-row gap-2">
          <input
            id={id}
            name={id}
            type="text"
            value={value}
            required={required}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="flex-1 rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2 text-xs sm:text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
            aria-label={`Upload file for ${label}`}
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C084FC]/30 bg-[#522B91]/40 px-3.5 py-2 text-xs font-medium text-[#F5F3FF] hover:bg-[#522B91]/65 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Upload className="h-3.5 w-3.5 text-[#EC4899]" aria-hidden />
            )}
            <span>{uploading ? "Uploading..." : "Upload Image"}</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="text-xs text-[#F9A8D4]" role="alert">
          {uploadError}
        </p>
      )}
    </div>
  );
}
