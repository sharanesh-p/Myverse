export const DEFAULT_CHARACTER_IMAGE_POSITION = "50% 18%";

export const CHARACTER_FOCAL_PRESETS: { label: string; value: string }[] = [
  { label: "Face Priority (Default)", value: "50% 18%" },
  { label: "Top Edge", value: "50% 4%" },
  { label: "Center", value: "50% 50%" },
  { label: "Left Upper", value: "28% 20%" },
  { label: "Right Upper", value: "72% 20%" },
];

const POSITION_REGEX = /^\d{1,3}%\s+\d{1,3}%$/;

export function resolveCharacterImagePosition(position?: string | null): string {
  if (!position) return DEFAULT_CHARACTER_IMAGE_POSITION;
  const trimmed = position.trim();
  if (!POSITION_REGEX.test(trimmed)) {
    return DEFAULT_CHARACTER_IMAGE_POSITION;
  }
  return trimmed;
}

export function parseFocalCoordinates(position?: string | null): {
  x: number;
  y: number;
} {
  const resolved = resolveCharacterImagePosition(position);
  const parts = resolved.split(/\s+/);
  const x = Math.min(100, Math.max(0, Number.parseInt(parts[0], 10) || 50));
  const y = Math.min(100, Math.max(0, Number.parseInt(parts[1], 10) || 18));
  return { x, y };
}
