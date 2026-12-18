import React from "react";
import { cn } from "@/lib/cn";
import { MediaStatus } from "@/types/universe";

interface StatusBadgeProps {
  label: string;
  tone?: "nebula" | "supernova" | "starlight" | "neutral" | "sample";
  className?: string;
}

const toneStyles: Record<NonNullable<StatusBadgeProps["tone"]>, string> = {
  nebula: "bg-[#8B5CF6]/18 text-[#C084FC] border-[#8B5CF6]/35",
  supernova: "bg-[#EC4899]/16 text-[#F9A8D4] border-[#EC4899]/40",
  starlight: "bg-[#C084FC]/14 text-[#F5F3FF] border-[#C084FC]/30",
  neutral: "bg-[#25213B]/80 text-[#B7AED4] border-[#C084FC]/18",
  sample: "bg-[#522B91]/30 text-[#C084FC] border-dashed border-[#C084FC]/35",
};

export function StatusBadge({
  label,
  tone = "neutral",
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        toneStyles[tone],
        className
      )}
    >
      {tone === "supernova" && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#EC4899]" aria-hidden />
      )}
      {tone === "sample" && (
        <span className="h-1.5 w-1.5 rounded-full bg-[#C084FC]" aria-hidden />
      )}
      {label}
    </span>
  );
}

const STATUS_LABELS: Record<
  MediaStatus,
  { label: string; tone: StatusBadgeProps["tone"] }
> = {
  playing: { label: "Playing", tone: "supernova" },
  watching: { label: "Watching", tone: "supernova" },
  reading: { label: "Reading", tone: "nebula" },
  listening: { label: "On Repeat", tone: "nebula" },
  completed: { label: "Completed", tone: "starlight" },
  "on-hold": { label: "On Hold", tone: "neutral" },
  planned: { label: "Planned", tone: "neutral" },
};

export function MediaStatusBadge({ status }: { status: MediaStatus }) {
  const config = STATUS_LABELS[status];
  return <StatusBadge label={config.label} tone={config.tone} />;
}
