"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export type VisitorStage = "cinematic" | "personal" | "main";

interface VisitorPreferencesState {
  stage: VisitorStage;
  hasSeenIntro: boolean;
  reducedMotion: boolean;
  audioEnabled: boolean;
  sidebarCollapsed: boolean;
  isHydrated: boolean;
}

interface VisitorContextValue extends VisitorPreferencesState {
  enterPersonalStage: () => void;
  enterMainUniverse: () => void;
  skipIntro: () => void;
  replayIntro: () => void;
  toggleReducedMotion: () => void;
  toggleAudio: () => void;
  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

const STORAGE_KEYS = {
  introSeen: "myverse.introSeen",
  reducedMotion: "myverse.reducedMotion",
  sidebarCollapsed: "myverse.sidebarCollapsed",
} as const;

const VisitorContext = createContext<VisitorContextValue | null>(null);

const emptySubscribe = () => () => {};

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("myverse-prefs-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("myverse-prefs-change", callback);
  };
}

function notifyPrefsChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("myverse-prefs-change"));
  }
}

export function VisitorPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const hasSeenIntro = useSyncExternalStore(
    subscribeStorage,
    () => window.localStorage.getItem(STORAGE_KEYS.introSeen) === "true",
    () => false
  );

  const reducedMotion = useSyncExternalStore(
    subscribeStorage,
    () => {
      const saved = window.localStorage.getItem(STORAGE_KEYS.reducedMotion);
      if (saved !== null) return saved === "true";
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    },
    () => false
  );

  const sidebarCollapsed = useSyncExternalStore(
    subscribeStorage,
    () =>
      window.localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === "true",
    () => false
  );

  // Explicit stage override when user is actively stepping through or replaying intro
  const [stageOverride, setStageOverride] = useState<VisitorStage | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false); // Strictly OFF by default

  const stage: VisitorStage =
    stageOverride ?? (hasSeenIntro ? "main" : "cinematic");

  // Subtle Web Audio API ambient pad generator (no external audio file dependency)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);

  const stopAmbientAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    const gain = masterGainRef.current;
    if (ctx && gain) {
      try {
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
      } catch {
        // Ignore Web Audio cleanup errors
      }
    }
    window.setTimeout(() => {
      oscillatorsRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Already stopped
        }
      });
      oscillatorsRef.current = [];
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => undefined);
      }
      audioCtxRef.current = null;
      masterGainRef.current = null;
    }, 350);
  }, []);

  const startAmbientAudio = useCallback(() => {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = "lowpass";
      filter.frequency.value = 540;
      filter.Q.value = 0.7;

      masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.038, ctx.currentTime, 0.9);

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      // Gentle D-minor / cosmic fifths ambient chord
      const freqs = [146.83, 220.0, 293.66, 440.0];
      const oscs = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        osc.detune.value = (idx - 1.5) * 4;
        oscGain.gain.value = idx === 0 ? 0.45 : 0.22;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return osc;
      });

      audioCtxRef.current = ctx;
      masterGainRef.current = masterGain;
      oscillatorsRef.current = oscs;
    } catch {
      // Browser blocked or Web Audio unsupported
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAmbientAudio();
    };
  }, [stopAmbientAudio]);

  // Sync reduced-motion attribute to <html> so CSS respects user override immediately
  useEffect(() => {
    if (!isHydrated) return;
    document.documentElement.dataset.reducedMotion = reducedMotion
      ? "true"
      : "false";
  }, [reducedMotion, isHydrated]);

  const enterPersonalStage = useCallback(() => {
    setStageOverride("personal");
  }, []);

  const enterMainUniverse = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEYS.introSeen, "true");
    notifyPrefsChange();
    setStageOverride("main");
  }, []);

  const skipIntro = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEYS.introSeen, "true");
    notifyPrefsChange();
    setStageOverride("main");
  }, []);

  const replayIntro = useCallback(() => {
    setStageOverride("cinematic");
  }, []);

  const toggleReducedMotion = useCallback(() => {
    const next = !reducedMotion;
    window.localStorage.setItem(STORAGE_KEYS.reducedMotion, String(next));
    notifyPrefsChange();
  }, [reducedMotion]);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      if (next) {
        startAmbientAudio();
      } else {
        stopAmbientAudio();
      }
      return next;
    });
  }, [startAmbientAudio, stopAmbientAudio]);

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    window.localStorage.setItem(
      STORAGE_KEYS.sidebarCollapsed,
      String(collapsed)
    );
    notifyPrefsChange();
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    const next = !sidebarCollapsed;
    window.localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, String(next));
    notifyPrefsChange();
  }, [sidebarCollapsed]);

  return (
    <VisitorContext.Provider
      value={{
        stage,
        hasSeenIntro,
        reducedMotion,
        audioEnabled,
        sidebarCollapsed,
        isHydrated,
        enterPersonalStage,
        enterMainUniverse,
        skipIntro,
        replayIntro,
        toggleReducedMotion,
        toggleAudio,
        toggleSidebarCollapsed,
        setSidebarCollapsed,
      }}
    >
      {children}
    </VisitorContext.Provider>
  );
}

export function useVisitorPreferences() {
  const ctx = useContext(VisitorContext);
  if (!ctx) {
    throw new Error(
      "useVisitorPreferences must be used within VisitorPreferencesProvider"
    );
  }
  return ctx;
}
