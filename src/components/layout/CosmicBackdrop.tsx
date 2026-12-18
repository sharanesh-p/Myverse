"use client";

import React, { useEffect, useRef } from "react";
import { useVisitorPreferences } from "@/context/VisitorContext";

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  twinklePhase: number;
  tint: string;
}

const STAR_TINTS = ["#F5F3FF", "#C084FC", "#8B5CF6", "#EC4899"];

export function CosmicBackdrop({
  intensity = "subtle",
}: {
  intensity?: "subtle" | "cinematic";
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { reducedMotion } = useVisitorPreferences();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const starCount =
      intensity === "cinematic"
        ? Math.min(130, Math.floor((width * height) / 11000))
        : Math.min(70, Math.floor((width * height) / 22000));

    const stars: Star[] = Array.from({ length: Math.max(35, starCount) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.4,
      alpha: Math.random() * 0.65 + 0.25,
      speed: Math.random() * 0.14 + 0.03,
      twinklePhase: Math.random() * Math.PI * 2,
      tint: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    resize();
    window.addEventListener("resize", resize);

    if (reducedMotion) {
      drawStatic();
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    let time = 0;
    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        s.y -= s.speed;
        if (s.y < -4) {
          s.y = height + 4;
          s.x = Math.random() * width;
        }
        const twinkle =
          0.68 + 0.32 * Math.sin(time * 1.4 + s.twinklePhase);
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [intensity, reducedMotion]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Restrained purple/pink galaxy atmospheric washes */}
      <div
        className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full opacity-35 blur-[130px]"
        style={{
          background:
            "radial-gradient(circle, rgba(82,43,145,0.65) 0%, rgba(9,7,20,0) 72%)",
        }}
      />
      <div
        className="absolute top-1/4 -right-40 h-[480px] w-[480px] rounded-full opacity-25 blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, rgba(236,72,153,0.42) 0%, rgba(139,92,246,0.2) 45%, rgba(9,7,20,0) 75%)",
        }}
      />
      <div
        className="absolute -bottom-48 left-1/3 h-[440px] w-[580px] rounded-full opacity-25 blur-[140px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139,92,246,0.4) 0%, rgba(9,7,20,0) 74%)",
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
