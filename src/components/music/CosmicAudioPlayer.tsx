"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import {
  Disc3,
  Music2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/cn";

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

interface CosmicAudioPlayerProps {
  title: string;
  audioUrl?: string;
  artworkUrl?: string;
  compact?: boolean;
  isPrivatePreview?: boolean;
  className?: string;
}

export function CosmicAudioPlayer({
  title,
  audioUrl,
  artworkUrl,
  compact = false,
  isPrivatePreview = false,
  className,
}: CosmicAudioPlayerProps) {
  if (!audioUrl) {
    return (
      <div
        className={cn(
          "rounded-2xl border border-[#C084FC]/16 bg-[#090714]/70 px-4 py-3 flex items-center gap-3 text-xs text-[#8278A8]",
          className
        )}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#17102C] border border-[#C084FC]/18 text-[#C084FC]">
          <Music2 className="h-4 w-4" aria-hidden />
        </span>
        <span>No audio track attached to this song entry yet.</span>
      </div>
    );
  }

  return (
    <CosmicAudioPlayerInner
      key={audioUrl}
      title={title}
      audioUrl={audioUrl}
      artworkUrl={artworkUrl}
      compact={compact}
      isPrivatePreview={isPrivatePreview}
      className={className}
    />
  );
}

function CosmicAudioPlayerInner({
  title,
  audioUrl,
  artworkUrl,
  compact = false,
  isPrivatePreview = false,
  className,
}: CosmicAudioPlayerProps & { audioUrl: string }) {
  const playerId = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);

  useEffect(() => {
    const handleOtherPlay = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail !== playerId && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };
    window.addEventListener("myverse:audio-play", handleOtherPlay);
    return () => {
      window.removeEventListener("myverse:audio-play", handleOtherPlay);
    };
  }, [playerId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setPlaybackError(null);

    if (audio.paused) {
      window.dispatchEvent(
        new CustomEvent<string>("myverse:audio-play", { detail: playerId })
      );
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
        setPlaybackError(
          "Playback could not start. Click play again or check audio format support."
        );
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current) {
      audioRef.current.currentTime = nextTime;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVolume = Number(e.target.value);
    setVolume(nextVolume);
    if (nextVolume > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const progressPct =
    duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#C084FC]/25 bg-gradient-to-br from-[#17102C]/95 via-[#090714]/95 to-[#25213B]/80 p-4 sm:p-5 space-y-3 shadow-[0_14px_40px_-18px_rgba(139,92,246,0.45)]",
        className
      )}
      role="region"
      aria-label={`Audio player for ${title}`}
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onError={() => {
          setIsPlaying(false);
          setPlaybackError("Unable to load audio stream.");
        }}
      />

      <div className="flex items-center gap-3.5">
        {artworkUrl && !compact && (
          <div className="relative h-14 w-14 shrink-0 rounded-xl overflow-hidden border border-[#C084FC]/30 bg-[#090714]">
            <Image
              src={artworkUrl}
              alt={`${title} artwork`}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
        )}

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full border transition-all cursor-pointer",
            compact ? "h-10 w-10" : "h-12 w-12",
            isPlaying
              ? "border-[#EC4899]/60 bg-gradient-to-br from-[#EC4899] to-[#8B5CF6] text-[#F5F3FF] shadow-[0_0_24px_-4px_rgba(236,72,153,0.75)]"
              : "border-[#C084FC]/40 bg-[#522B91]/55 text-[#F5F3FF] hover:bg-[#522B91]/80"
          )}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-current" aria-hidden />
          ) : (
            <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2">
              <Disc3
                className={cn(
                  "h-3.5 w-3.5 shrink-0 text-[#EC4899]",
                  isPlaying && "animate-spin"
                )}
                style={{ animationDuration: "5s" }}
                aria-hidden
              />
              <span className="truncate text-xs sm:text-sm font-medium text-[#F5F3FF]">
                {title}
              </span>
              {isPrivatePreview && (
                <span className="shrink-0 rounded-full border border-[#C084FC]/30 bg-[#522B91]/40 px-2 py-0.5 text-[10px] text-[#C084FC]">
                  Private Preview
                </span>
              )}
            </div>
            <span className="font-mono-tabular text-[11px] text-[#C084FC] shrink-0">
              {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
            </span>
          </div>

          <div className="relative flex items-center">
            <div className="pointer-events-none absolute inset-x-0 h-1.5 rounded-full bg-[#25213B] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#EC4899]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 0}
              step={0.1}
              value={currentTime}
              onChange={handleSeek}
              aria-label={`Seek position in ${title}`}
              className="relative z-10 w-full h-3 appearance-none bg-transparent cursor-pointer accent-[#EC4899]"
            />
          </div>
        </div>
      </div>

      {!compact && (
        <div className="flex items-center justify-end gap-2.5 pt-1 border-t border-[#C084FC]/12">
          <button
            type="button"
            onClick={() => setIsMuted((prev) => !prev)}
            aria-label={isMuted ? "Unmute audio" : "Mute audio"}
            className="p-1.5 rounded-lg text-[#B7AED4] hover:text-[#F5F3FF] hover:bg-[#25213B]/70 transition-colors cursor-pointer"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-4 w-4 text-[#EC4899]" aria-hidden />
            ) : (
              <Volume2 className="h-4 w-4 text-[#C084FC]" aria-hidden />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            aria-label={`Volume for ${title}`}
            className="w-24 sm:w-28 h-1.5 accent-[#C084FC] cursor-pointer"
          />
        </div>
      )}

      {playbackError && (
        <p className="text-xs text-[#F9A8D4]" role="status">
          {playbackError}
        </p>
      )}
    </div>
  );
}
