// src/hooks/usePreWarm.ts
import { useEffect, useState } from "react";

export interface PreWarmState {
  progress: number;
  phaseText: string;
  ready: boolean;
}

/**
 * Truly pre-loads & decodes every image asset, waits for web fonts,
 * flushes initial layout frames, and reports smooth live progress.
 * Includes a safety timeout so slow external resources never trap the UI.
 */
export function usePreWarm(
  imageUrls: readonly string[],
  minDurationMs = 950,
  safetyTimeoutMs = 3800
): PreWarmState {
  const [state, setState] = useState<PreWarmState>({
    progress: 0,
    phaseText: "GATHERING ARCHITECTURAL ASSETS",
    ready: false,
  });

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    const totalTasks = imageUrls.length + 2; // images + fonts + layout frame flush
    let doneTasks = 0;
    let realDone = false;
    let phaseLabel = "GATHERING ARCHITECTURAL ASSETS";

    const updateProgress = () => {
      const ratio = totalTasks > 0 ? doneTasks / totalTasks : 1;
      if (ratio < 0.35) phaseLabel = "GATHERING ARCHITECTURAL ASSETS";
      else if (ratio < 0.72) phaseLabel = "PRELOADING VISUAL & CREDENTIAL ASSETS";
      else if (ratio < 0.98) phaseLabel = "WARMING FONTS & LAYOUT PIPELINE";
      else phaseLabel = "KARTIK BHATT // SYSTEM READY";
    };

    const markDone = () => {
      doneTasks = Math.min(totalTasks, doneTasks + 1);
      updateProgress();
      if (doneTasks >= totalTasks) {
        realDone = true;
      }
    };

    // 1. Preload & decode every image into GPU texture memory
    const imgPromises = imageUrls.map((src) => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = src;

        const finish = () => {
          markDone();
          resolve();
        };

        if (img.complete) {
          img.decode?.().catch(() => undefined).finally(finish);
        } else {
          img.onload = () => {
            img.decode?.().catch(() => undefined).finally(finish);
          };
          img.onerror = finish;
        }
      });
    });

    // 2. Wait for fonts to finish loading so typography never shifts during scroll
    const fontsPromise = (
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve()
    ).then(markDone);

    // 3. Double rAF layout flush so pre-mounted charts, SVGs, and scroll metrics are measured
    const flushPromise = new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          markDone();
          resolve();
        });
      });
    });

    Promise.all([...imgPromises, fontsPromise, flushPromise]).then(() => {
      realDone = true;
    });

    // Safety cap: never block entry if a network asset stalls
    const safetyTimer = window.setTimeout(() => {
      realDone = true;
      doneTasks = totalTasks;
      phaseLabel = "KARTIK BHATT // SYSTEM READY";
    }, safetyTimeoutMs);

    const startTime = performance.now();
    let displayPct = 0;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const timeCap = Math.min(1, elapsed / minDurationMs);
      const actualRatio = totalTasks > 0 ? doneTasks / totalTasks : 1;

      // Smoothly chase the lower of actual completion and minimum cinematic cadence;
      // once realDone is true and minDurationMs elapsed, glide cleanly to 100.
      const targetPct = realDone && timeCap >= 1 ? 100 : Math.min(96, Math.max(timeCap * 88, actualRatio * 96));
      displayPct += (targetPct - displayPct) * 0.16;

      if (realDone && timeCap >= 1 && displayPct > 98.5) {
        setState({
          progress: 100,
          phaseText: "KARTIK BHATT // SYSTEM READY",
          ready: true,
        });
        window.clearTimeout(safetyTimer);
        return;
      }

      setState({
        progress: Math.min(99, Math.round(displayPct)),
        phaseText: phaseLabel,
        ready: false,
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
    };
  }, [imageUrls, minDurationMs, safetyTimeoutMs]);

  return state;
}
