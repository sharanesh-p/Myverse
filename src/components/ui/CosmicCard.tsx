import React from "react";
import { cn } from "@/lib/cn";

interface CosmicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  interactive?: boolean;
  children: React.ReactNode;
}

export function CosmicCard({
  elevated = false,
  interactive = false,
  className,
  children,
  ...props
}: CosmicCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl",
        elevated ? "cosmic-glass-elevated" : "cosmic-glass",
        interactive && "cosmic-border-glow hover:-translate-y-0.5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
