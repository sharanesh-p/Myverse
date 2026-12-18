import React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "supernova";

interface BaseProps {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  className?: string;
  children: React.ReactNode;
}

type ButtonProps = BaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type LinkButtonProps = BaseProps & {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-[#522B91] via-[#8B5CF6] to-[#EC4899] text-[#F5F3FF] shadow-[0_10px_30px_-10px_rgba(139,92,246,0.65)] hover:shadow-[0_14px_34px_-8px_rgba(236,72,153,0.55)] border border-[#C084FC]/30",
  secondary:
    "bg-[#25213B]/80 text-[#F5F3FF] border border-[#C084FC]/25 hover:border-[#C084FC]/50 hover:bg-[#522B91]/35",
  ghost:
    "bg-transparent text-[#B7AED4] border border-transparent hover:text-[#F5F3FF] hover:bg-[#25213B]/60 hover:border-[#C084FC]/20",
  supernova:
    "bg-[#EC4899]/18 text-[#F5F3FF] border border-[#EC4899]/45 hover:bg-[#EC4899]/28 shadow-[0_0_24px_-8px_rgba(236,72,153,0.55)]",
};

const sizeClasses = {
  sm: "px-3.5 py-1.5 text-xs gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-7 py-3.5 text-base gap-2.5",
};

export function GlowButton(props: ButtonProps | LinkButtonProps) {
  const { variant = "primary", size = "md", className, children } = props;
  const classes = cn(
    "inline-flex items-center justify-center rounded-xl font-medium tracking-wide transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none",
    variantClasses[variant],
    sizeClasses[size],
    className
  );

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} onClick={props.onClick} className={classes}>
        {children}
      </Link>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, ...rest } =
    props as ButtonProps;
  void _v;
  void _s;
  void _c;
  void _ch;

  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
