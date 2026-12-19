export const MUSIC_AUDIO_BUCKET = "music-audio";
export const MAX_AUDIO_FILE_BYTES = 25 * 1024 * 1024; // 25 MB (matches Supabase music-audio bucket limit)

export const SUPPORTED_AUDIO_MIME_TO_EXT: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/flac": "flac",
  "audio/x-flac": "flac",
  "audio/aac": "aac",
  "audio/webm": "webm",
};

export const SUPPORTED_AUDIO_EXT_TO_MIME: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
  ogg: "audio/ogg",
  flac: "audio/flac",
  aac: "audio/aac",
  webm: "audio/webm",
};

export const AUDIO_ACCEPT_ATTR =
  ".mp3,.m4a,.wav,.ogg,.flac,.aac,.webm,audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg,audio/flac,audio/aac,audio/webm";

export interface ValidatedAudioDescriptor {
  mimeType: string;
  extension: string;
  safeBaseName: string;
}

export function validateAudioDescriptor(
  fileName: string,
  mimeType: string,
  fileSize: number
): { ok: true; data: ValidatedAudioDescriptor } | { ok: false; error: string } {
  if (!fileName || !fileName.trim()) {
    return { ok: false, error: "An audio file name is required." };
  }

  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    return { ok: false, error: "The selected audio file appears to be empty." };
  }

  if (fileSize > MAX_AUDIO_FILE_BYTES) {
    return {
      ok: false,
      error: "Audio file must be 25 MB or smaller.",
    };
  }

  const normalizedMime = mimeType.trim().toLowerCase();
  const extMatch = fileName.trim().toLowerCase().match(/\.([a-z0-9]+)$/);
  const fileExt = extMatch ? extMatch[1] : "";

  let resolvedMime = "";
  let resolvedExt = "";

  if (normalizedMime && SUPPORTED_AUDIO_MIME_TO_EXT[normalizedMime]) {
    resolvedMime = normalizedMime;
    resolvedExt = SUPPORTED_AUDIO_MIME_TO_EXT[normalizedMime];
  } else if (fileExt && SUPPORTED_AUDIO_EXT_TO_MIME[fileExt]) {
    resolvedMime = SUPPORTED_AUDIO_EXT_TO_MIME[fileExt];
    resolvedExt = fileExt;
  }

  if (!resolvedMime || !resolvedExt) {
    return {
      ok: false,
      error:
        "Unsupported audio format. Allowed formats: MP3, M4A, WAV, OGG, FLAC, AAC, and WebM.",
    };
  }

  const safeBaseName = fileName
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return {
    ok: true,
    data: {
      mimeType: resolvedMime,
      extension: resolvedExt,
      safeBaseName: safeBaseName || "track",
    },
  };
}
