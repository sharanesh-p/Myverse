"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Lock, Sparkles } from "lucide-react";
import { signInOwnerAction } from "@/app/admin/actions";
import { CosmicBackdrop } from "@/components/layout/CosmicBackdrop";
import { CosmicCard } from "@/components/ui/CosmicCard";
import { GlowButton } from "@/components/ui/GlowButton";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function AdminLoginForm({
  unauthorizedNotice = false,
}: {
  unauthorizedNotice?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    signInOwnerAction,
    null
  );

  return (
    <div className="relative min-h-screen w-full bg-[#090714] flex flex-col justify-center px-4 py-12">
      <CosmicBackdrop intensity="subtle" />

      <div className="relative z-10 mx-auto w-full max-w-md space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B7AED4] hover:text-[#F5F3FF] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>Return to Public Universe</span>
        </Link>

        <CosmicCard elevated className="p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] shadow-[0_0_20px_-4px_rgba(236,72,153,0.65)]">
                  <Sparkles className="h-4 w-4 text-[#F5F3FF]" aria-hidden />
                </span>
                <div>
                  <span className="font-display block text-base font-bold tracking-[0.14em] text-[#F5F3FF]">
                    MYVERSE
                  </span>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#C084FC]">
                    Owner Sanctuary
                  </span>
                </div>
              </div>
              <StatusBadge label="Private Access" tone="supernova" />
            </div>

            <div className="pt-1">
              <h1 className="font-display text-2xl font-bold text-[#F5F3FF]">
                Owner Sign In
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#B7AED4]">
                Authenticate with your owner credentials to manage collections,
                diary notes, and profile settings.
              </p>
            </div>
          </div>

          {unauthorizedNotice && !state?.message && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#EC4899]/40 bg-[#EC4899]/14 px-3.5 py-3 text-xs text-[#F9A8D4]"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
              <span>
                Your current session is not authorized for MyVerse Owner
                Administration.
              </span>
            </div>
          )}

          {state?.message && !state.ok && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#EC4899]/40 bg-[#EC4899]/14 px-3.5 py-3 text-xs text-[#F9A8D4]"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
              <span>{state.message}</span>
            </div>
          )}

          <form action={formAction} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-[#C084FC]"
              >
                Owner Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="owner@example.com"
                className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-[#C084FC]"
              >
                Password
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                className="w-full rounded-xl border border-[#C084FC]/22 bg-[#090714]/80 px-3.5 py-2.5 text-sm text-[#F5F3FF] placeholder:text-[#8278A8] focus:border-[#C084FC]/60 focus:outline-none"
              />
            </div>

            <GlowButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={isPending}
              className="w-full"
            >
              <Lock className="h-4 w-4" aria-hidden />
              <span>{isPending ? "Verifying..." : "Enter Admin Dashboard"}</span>
            </GlowButton>
          </form>

          <p className="text-[11px] text-center text-[#8278A8]">
            Single-owner private access only. Public registration is disabled.
          </p>
        </CosmicCard>
      </div>
    </div>
  );
}
