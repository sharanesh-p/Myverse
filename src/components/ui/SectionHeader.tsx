import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusBadge } from "./StatusBadge";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  isSample?: boolean;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  linkLabel = "Explore",
  isSample = false,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-1">
          {eyebrow && (
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C084FC]">
              {eyebrow}
            </span>
          )}
          {isSample && <StatusBadge label="Sample Preview" tone="sample" />}
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F3FF]">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-[#B7AED4] max-w-2xl">{description}</p>
        )}
      </div>

      {href && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C084FC] hover:text-[#F5F3FF] transition-colors self-start sm:self-auto"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
