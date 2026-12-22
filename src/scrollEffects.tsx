/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Scroll-driven building blocks for the portfolio.
 * Includes weighted inertia scrolling and a gentle CountUp scroll gate
 * so visitors don't fly past rolling KPI numbers before they finish counting.
 * Every effect here respects `prefers-reduced-motion`.
 */

import React, {
  Fragment,
  ReactNode,
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  MotionValue,
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

const EASE_DECEL = [0.16, 1, 0.3, 1] as const;

// ─── Global Number Rollover Scroll Gate Registry ──────────────────────────────
const activeCounters = new Set<string>();
let gateStartedAt = 0;
let gateBypassed = false;
let gateAnchorScrollY: number | null = null;
const MAX_GATE_HOLD_MS = 1050;

function registerActiveCounter(id: string) {
  if (activeCounters.size === 0) {
    gateStartedAt = performance.now();
    gateBypassed = false;
    gateAnchorScrollY = typeof window !== "undefined" ? window.scrollY : null;
  }
  activeCounters.add(id);
}

function unregisterActiveCounter(id: string) {
  activeCounters.delete(id);
  if (activeCounters.size === 0) {
    gateAnchorScrollY = null;
    gateBypassed = false;
  }
}

export function releaseScrollGate() {
  gateBypassed = true;
  gateAnchorScrollY = null;
}

function isScrollGateActive(): boolean {
  if (gateBypassed || activeCounters.size === 0) return false;
  if (performance.now() - gateStartedAt > MAX_GATE_HOLD_MS) {
    gateBypassed = true;
    gateAnchorScrollY = null;
    return false;
  }
  return true;
}

// Global programmatic smooth-scroll hook (so nav links override inertia cleanly)
let externalScrollTargetSetter: ((y: number) => void) | null = null;

export function smoothScrollTo(y: number) {
  releaseScrollGate();
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clamped = Math.max(0, Math.min(maxScroll, y));
  if (externalScrollTargetSetter) {
    externalScrollTargetSetter(clamped);
  } else {
    window.scrollTo({ top: clamped, behavior: "smooth" });
  }
}

export function scrollToElementId(id: string, offset = 76) {
  const cleanId = id.replace(/^#/, "");
  if (!cleanId) {
    smoothScrollTo(0);
    return;
  }
  const el = document.getElementById(cleanId);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  smoothScrollTo(top);
}

/**
 * Checks whether an element or its ancestors can scroll internally on the Y axis
 * (e.g., project detail modal body, message textarea, mobile drawer).
 */
function canScrollInside(target: EventTarget | null, deltaY: number): boolean {
  let el = target as HTMLElement | null;
  while (el && el !== document.body && el !== document.documentElement) {
    const tag = el.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") {
      if (el.scrollHeight > el.clientHeight + 2) return true;
    }
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight + 2
    ) {
      const atTop = el.scrollTop <= 0 && deltaY < 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && deltaY > 0;
      if (!atTop && !atBottom) return true;
      // Even at boundary inside a modal dialog, don't scroll background page
      if (el.closest("[role='dialog']")) return true;
    }
    el = el.parentElement;
  }
  return false;
}

const DETENT_SECTION_IDS = [
  "about",
  "experience",
  "education",
  "toolkit",
  "work",
  "certifications",
  "honors",
  "contact",
] as const;

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Desktop weighted inertia scroll engine + Section Arrival Detent.
 * - Caps wheel lookahead so fast spins never catapult past multiple sections.
 * - Gently holds each major section for 2 downward scroll ticks once it is
 *   completely framed under the header (never snapping backward).
 * - Uses a calm timed ease curve for navbar anchor jumps (bypassing detents).
 * - Leaves touch devices and reduced-motion users completely native.
 */
export function WeightedSmoothScroll() {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined" || reduced) return;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (isCoarsePointer) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    let animating = false;
    let navAnimating = false;
    let navStartY = 0;
    let navEndY = 0;
    let navStartTime = 0;
    let navDuration = 700;
    let lastWheelTime = 0;

    // Section arrival lock state (1-2 scroll-tick pause when section is fully framed)
    const pausedSections = new Set<string>();
    let activeDetentId: string | null = null;
    let detentTicksRemaining = 0;
    let detentEnteredAt = 0;
    let prevScrollY = window.scrollY;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const clearDetent = () => {
      activeDetentId = null;
      detentTicksRemaining = 0;
      detentEnteredAt = 0;
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      animating = false;
      navAnimating = false;
    };

    const getSectionFrameTop = (el: HTMLElement, id: string): number => {
      const offset = id === "contact" ? 56 : 72;
      return Math.max(0, Math.min(getMaxScroll(), Math.round(el.getBoundingClientRect().top + window.scrollY - offset)));
    };

    const maybeArmDetent = (beforeY: number, afterY: number): number | null => {
      if (navAnimating || afterY <= beforeY) return null;
      for (const id of DETENT_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const frameY = getSectionFrameTop(el, id);

        // Reset pause eligibility if user scrolled clearly back above this section
        if (afterY < frameY - 240) {
          pausedSections.delete(id);
          continue;
        }

        if (pausedSections.has(id)) continue;

        // Trigger only as we cross into the exact framed position (never snap far backward)
        if (beforeY < frameY - 4 && afterY >= frameY - 6 && afterY <= frameY + 90) {
          pausedSections.add(id);
          activeDetentId = id;
          detentTicksRemaining = 2;
          detentEnteredAt = performance.now();
          return frameY;
        }
      }
      return null;
    };

    const tick = (now: number) => {
      // Programmatic navbar jump: calm eased glide that ignores detents and never catapults
      if (navAnimating) {
        const t = Math.min(1, (now - navStartTime) / navDuration);
        const eased = easeInOutCubic(t);
        currentY = navStartY + (navEndY - navStartY) * eased;
        targetY = currentY;
        prevScrollY = currentY;
        window.scrollTo({ top: currentY, behavior: "instant" as ScrollBehavior });
        if (t >= 1) {
          stopLoop();
          return;
        }
        rafId = requestAnimationFrame(tick);
        return;
      }

      // If something external jumped the page far away, sync cleanly instead of fighting/snapping
      if (Math.abs(window.scrollY - currentY) > 140) {
        currentY = window.scrollY;
        targetY = window.scrollY;
        prevScrollY = currentY;
        clearDetent();
        stopLoop();
        return;
      }

      const maxScroll = getMaxScroll();
      targetY = Math.max(0, Math.min(maxScroll, targetY));

      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.45) {
        currentY = targetY;
        prevScrollY = currentY;
        window.scrollTo({ top: currentY, behavior: "instant" as ScrollBehavior });
        stopLoop();
        return;
      }

      const beforeY = currentY;
      currentY += diff * 0.14;

      // Catch section frame cleanly mid-glide if not already locked
      if (!activeDetentId) {
        const snapY = maybeArmDetent(beforeY, currentY);
        if (snapY !== null) {
          targetY = snapY;
          if (Math.abs(currentY - snapY) < 1) currentY = snapY;
        }
      }

      prevScrollY = currentY;
      window.scrollTo({ top: currentY, behavior: "instant" as ScrollBehavior });
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!animating) {
        animating = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    externalScrollTargetSetter = (y: number) => {
      clearDetent();
      const maxScroll = getMaxScroll();
      const dest = Math.max(0, Math.min(maxScroll, y));
      const dist = Math.abs(dest - window.scrollY);
      if (dist < 4) return;

      // Pre-mark passed sections so landing on a navbar link won't immediately lock
      for (const id of DETENT_SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const frameY = getSectionFrameTop(el, id);
        if (frameY <= dest + 20) pausedSections.add(id);
        else pausedSections.delete(id);
      }

      navStartY = window.scrollY;
      navEndY = dest;
      navStartTime = performance.now();
      navDuration = Math.min(950, Math.max(480, 320 + dist * 0.14));
      navAnimating = true;
      currentY = navStartY;
      targetY = navEndY;
      startLoop();
    };

    const onWheel = (e: WheelEvent) => {
      // Allow pinch-zoom, horizontal trackpad scroll, or inner scrollables (modals/textareas)
      if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (canScrollInside(e.target, e.deltaY)) return;

      e.preventDefault();

      // Any manual wheel scroll cancels programmatic nav glide gracefully
      if (navAnimating) {
        navAnimating = false;
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      // Normalize delta across mouse wheel / trackpad line modes
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= window.innerHeight * 0.8;

      const now = performance.now();
      const timeSinceLast = now - lastWheelTime;
      lastWheelTime = now;

      // Keep internal pointer synced cleanly whenever idle
      if (!animating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
        prevScrollY = currentY;
      }

      // Scrolling upward releases any active section lock or CountUp damping immediately
      if (delta < 0) {
        if (activeDetentId) clearDetent();
        if (isScrollGateActive()) releaseScrollGate();
      }

      // Auto-clear section hold if the user stopped scrolling and read for >1.4s
      if (activeDetentId && now - detentEnteredAt > 1400) {
        clearDetent();
      }

      // Active 2-scroll-tick hold on a freshly framed section
      if (activeDetentId && delta > 0) {
        // Group ultra-rapid trackpad micro-events into deliberate ticks
        if (timeSinceLast > 90) {
          detentTicksRemaining -= 1;
        }
        if (detentTicksRemaining <= 0) {
          clearDetent();
        } else {
          // Stay gently framed on the section while absorbing this tick
          return;
        }
      }

      // Reset pause flags for sections well below the viewport when scrolling upward
      if (delta < 0) {
        for (const id of DETENT_SECTION_IDS) {
          const el = document.getElementById(id);
          if (!el) continue;
          const frameY = getSectionFrameTop(el, id);
          if (currentY < frameY - 220) {
            pausedSections.delete(id);
          }
        }
      }

      // Gentle damping while a KPI CountUp rolls in view
      const isCounting = isScrollGateActive() && delta > 0;
      const maxTick = isCounting ? 44 : 92;
      const multiplier = isCounting ? 0.36 : 0.56;
      const weightedDelta = Math.max(-maxTick, Math.min(maxTick, delta * multiplier));

      // Cap lookahead distance so frantic wheel spins never catapult past multiple sections
      const proposed = targetY + weightedDelta;
      const maxLookahead = 190;
      const clampedTarget = Math.max(
        currentY - maxLookahead,
        Math.min(currentY + maxLookahead, Math.max(0, Math.min(getMaxScroll(), proposed)))
      );

      // Check if this step brings a section cleanly into its framed arrival spot
      const snapY = delta > 0 ? maybeArmDetent(Math.min(prevScrollY, currentY), clampedTarget) : null;
      targetY = snapY !== null ? snapY : clampedTarget;
      startLoop();
    };

    const onNativeScroll = () => {
      if (!animating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
        prevScrollY = currentY;
      }
    };

    const onPointerDown = () => {
      clearDetent();
      if (isScrollGateActive()) releaseScrollGate();
      stopLoop();
      currentY = window.scrollY;
      targetY = window.scrollY;
      prevScrollY = currentY;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        clearDetent();
        releaseScrollGate();
        return;
      }
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        clearDetent();
        releaseScrollGate();
        stopLoop();
        currentY = window.scrollY;
        targetY = window.scrollY;
        prevScrollY = currentY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      externalScrollTargetSetter = null;
      stopLoop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [reduced]);

  return null;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

export const VelocityMarquee = memo(function VelocityMarquee({
  items,
}: {
  items: readonly string[];
}) {
  const reduced = useReducedMotion();
  const baseX = useMotionValue(0);
  useEffect(() => {
    (window as any).__marqueeBaseX = baseX;
    return () => delete (window as any).__marqueeBaseX;
  }, [baseX]);

  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { damping: 50, stiffness: 400 });
  const direction = useRef(-1);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const v = smoothVelocity.get();
    if (v < -20) direction.current = 1;
    else if (v > 20) direction.current = -1;

    const boost = 1 + Math.min(Math.abs(v) / 250, 6);
    const base = 1.56;
    baseX.set(wrap(-50, 0, baseX.get() + direction.current * base * boost * (delta / 1000)));
  });

  const x = useTransform(baseX, v => `${v}%`);

  return (
    <div className="w-full py-5 border-y border-white/5 bg-white/[0.015] overflow-hidden relative select-none">
      <motion.div className="flex w-max" style={{ x }}>
        {[...items, ...items].map((skill, idx) => (
          <div key={idx} className="flex items-center gap-4 shrink-0 pr-8">
            <span className="text-xs font-mono font-bold tracking-widest text-white/70 hover:text-[#D9FF00] transition-colors uppercase">
              {skill}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
          </div>
        ))}
      </motion.div>
    </div>
  );
});

export function warmMarquee() {
  const mv = (window as any).__marqueeBaseX;
  if (mv) {
    mv.set(mv.get() ?? 0);
  }
}

type Segment = { text: string; className?: string };

const ScrollWord = memo(function ScrollWord({
  progress,
  range,
  reduced,
  className,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  reduced: boolean;
  className?: string;
  children: ReactNode;
}) {
  const opacity = useTransform(progress, range, [reduced ? 1 : 0.28, 1]);
  return (
    <motion.span style={{ opacity }} className={className}>
      {children}
    </motion.span>
  );
});

export function ScrollWords({
  segments,
  className = "",
}: {
  segments: Segment[];
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.96", "start 0.60"] });

  let prevEndsWithSpace = false;
  const words = segments.flatMap(seg => {
    const parts = seg.text.split(/\s+/).filter(Boolean);
    const gluesToPrev = !(/^\s/.test(seg.text) || prevEndsWithSpace);
    prevEndsWithSpace = /\s$/.test(seg.text);
    return parts.map((w, idx) => ({
      w,
      cls: seg.className,
      spaceBefore: idx > 0 || !gluesToPrev,
    }));
  });
  const n = words.length;

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => {
        const start = Math.max(0, (i / Math.max(n - 1, 1)) * 0.72);
        const end = Math.min(1, start + 0.16);
        return (
          <Fragment key={i}>
            {i > 0 && word.spaceBefore ? " " : null}
            <ScrollWord
              progress={scrollYProgress}
              range={[start, end]}
              reduced={reduced}
              className={word.cls}
            >
              {word.w}
            </ScrollWord>
          </Fragment>
        );
      })}
    </p>
  );
}

let countUpSeq = 0;

export function CountUp({
  value,
  className = "",
  duration = 0.95,
  lockScroll = true,
}: {
  value: string;
  className?: string;
  duration?: number;
  lockScroll?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const idRef = useRef<string>("");
  if (!idRef.current) idRef.current = `cu-${++countUpSeq}`;

  // Wait until the element climbs into the upper ~44% of the viewport so the section
  // heading and reveal animations are fully loaded & framed before rolling/pausing.
  const inUpperView = useInView(ref, {
    once: true,
    amount: "some",
    margin: "0px 0px -56% 0px",
  });
  const reduced = useReducedMotion();

  const match = value.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
  const prefix = match?.[1] ?? "";
  const raw = match?.[2] ?? "";
  const suffix = match?.[3] ?? "";
  const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
  const hasComma = raw.includes(",");
  const target = match ? parseFloat(raw.replace(/,/g, "")) : 0;

  const format = (n: number) =>
    prefix +
    (hasComma
      ? n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : n.toFixed(decimals)) +
    suffix;

  useEffect(() => {
    if (!match || !inUpperView || reduced || !ref.current) return;
    const el = ref.current;
    const id = idRef.current;

    // Only engage the gentle scroll hold when the counter is genuinely framed in the
    // upper viewport zone (not already scrolled off above, not peeking in at the bottom).
    const rect = el.getBoundingClientRect();
    const shouldHold =
      lockScroll && rect.top >= 40 && rect.top <= window.innerHeight * 0.46;

    if (shouldHold) {
      registerActiveCounter(id);
    }

    const controls = animate(0, target, {
      duration,
      ease: EASE_DECEL,
      onUpdate: v => { el.textContent = format(v); },
      onComplete: () => {
        el.textContent = value;
        if (shouldHold) unregisterActiveCounter(id);
      },
    });

    const safety = window.setTimeout(() => {
      if (shouldHold) unregisterActiveCounter(id);
    }, duration * 1000 + 180);

    return () => {
      controls.stop();
      window.clearTimeout(safety);
      if (shouldHold) unregisterActiveCounter(id);
    };
  }, [inUpperView, reduced, target, duration, value, lockScroll]);

  if (!match) return <span className={className}>{value}</span>;

  return (
    <span ref={ref} className={className} aria-label={value}>
      {reduced ? value : format(0)}
    </span>
  );
}

export function Parallax({
  children,
  distance = 40,
  className = "",
}: {
  children?: ReactNode;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : distance, reduced ? 0 : -distance]);

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

export function TimelineRole({
  accent,
  children,
}: {
  accent: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });

  return (
    <div ref={ref} className="relative pl-6">
      <span aria-hidden="true" className="absolute -left-[2px] top-0 bottom-0 w-[2px] bg-white/15" />
      <motion.span
        aria-hidden="true"
        className="absolute -left-[2px] top-0 bottom-0 w-[2px] origin-top"
        style={{ background: accent, scaleY: reduced ? 1 : scaleY }}
      />
      {children}
    </div>
  );
}

export function useSpreadProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.45"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 24, restDelta: 0.001 });
  return { ref, progress };
}

export const SpreadItem = memo(function SpreadItem({
  index,
  total,
  progress,
  children,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const mid = (total - 1) / 2;
  const from = reduced ? 0 : (mid - index) * 64;
  const x = useTransform(progress, [0, 1], [from, 0]);
  const rotate = useTransform(progress, [0, 1], [reduced ? 0 : (index - mid) * 7, 0]);
  const scale = useTransform(progress, [0, 1], [reduced ? 1 : 0.7, 1]);
  const opacity = useTransform(progress, [0, 0.6], [reduced ? 1 : 0, 1]);

  return (
    <motion.div style={{ x, rotate, scale, opacity }}>
      {children}
    </motion.div>
  );
});

const ConveyorProgressContext = createContext<MotionValue<number> | null>(null);

export const ConveyorCard = memo(function ConveyorCard({
  index,
  total,
  children,
  className = "",
  testId,
}: {
  index: number;
  total: number;
  children: ReactNode;
  className?: string;
  testId?: string;
}) {
  const ctxProgress = useContext(ConveyorProgressContext);
  const reduced = useReducedMotion();
  const fallback = useMotionValue(1);
  const progress = ctxProgress ?? fallback;

  // Staggered conveyor-belt arrival: early cards pop up right on entry,
  // trailing cards rise cleanly out of the deck as you scroll sideways into them.
  const maxIdx = Math.max(1, total - 1);
  const isInitial = index <= 1;
  const start = isInitial ? 0 : Math.min(0.72, ((index - 1.2) / maxIdx) * 0.78);
  const end = isInitial ? 0.14 : Math.min(0.96, start + 0.24);

  const y = useTransform(progress, [start, end], reduced ? [0, 0] : [isInitial ? 36 : 74, 0]);
  const scale = useTransform(progress, [start, end], reduced ? [1, 1] : [isInitial ? 0.94 : 0.88, 1]);
  const rotate = useTransform(progress, [start, end], reduced ? [0, 0] : [isInitial ? 1.2 : 2.6, 0]);
  const opacity = useTransform(progress, [start, start + (end - start) * 0.75], reduced ? [1, 1] : [isInitial ? 0.55 : 0.2, 1]);

  return (
    <motion.div
      data-testid={testId}
      style={{ y, scale, rotate, opacity }}
      className={`will-change-transform origin-bottom ${className}`}
    >
      {children}
    </motion.div>
  );
});

export function HorizontalScroller({
  header,
  children,
}: {
  header?: ReactNode;
  children: ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const distanceMV = useMotionValue(0);
  const [distance, setDistance] = useState(1200);
  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const naturalTravel = track.scrollWidth - window.innerWidth + 96;
    const d = Math.max(750, naturalTravel);
    distanceMV.set(d);
    setDistance(d);
  }, [distanceMV]);

  useLayoutEffect(() => {
    measure();
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, children]);

  const x = useTransform([smoothProgress, distanceMV], ([p, d]) => -(p as number) * (d as number));

  return (
    <ConveyorProgressContext.Provider value={smoothProgress}>
      <div
        ref={wrapRef}
        data-testid="horizontal-scroller"
        style={{ height: `calc(100vh + ${distance}px)` }}
        className="relative"
      >
        <div className="sticky top-16 md:top-20 h-[calc(100vh-4.5rem)] flex flex-col justify-center overflow-hidden">
          {header && (
            <div className="max-w-7xl w-full mx-auto px-6 md:px-12 shrink-0">
              {header}
            </div>
          )}

          <motion.div ref={trackRef} style={{ x }} className="flex w-max items-stretch gap-6 px-6 md:px-12 mt-4 sm:mt-6 will-change-transform">
            {children}
          </motion.div>
        </div>
      </div>
    </ConveyorProgressContext.Provider>
  );
}

export function ScrollReveal({
  children,
  threshold = 0.1,
  delay = 0,
  direction = "up",
  className = "",
}: {
  children: ReactNode;
  threshold?: number;
  delay?: number;
  direction?: "up" | "left" | "right" | "in";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold, rootMargin: "0px 0px -50px 0px" }
    );

    const el = ref.current;
    if (el) observer.observe(el);

    return () => {
      if (el) observer.unobserve(el);
    };
  }, [threshold]);

  const variants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isVisible ? "visible" : "hidden"}
      variants={variants}
      transition={{
        duration: 0.7,
        ease: EASE_DECEL,
        opacity: { duration: 0.5, delay },
        y: { duration: 0.7, delay },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StickySection({
  children,
  className = "",
  offset = 16,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  return (
    <div className={`w-full ${className}`}>
      {children}
    </div>
  );
}

export function ScrollSpotlight({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  const smoothedX = useSpring(mouseX, { stiffness: 400, damping: 30 });
  const smoothedY = useSpring(mouseY, { stiffness: 400, damping: 30 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rect = ref.current?.getBoundingClientRect();
      if (rect) {
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
      }
    };

    const el = ref.current;
    if (el) {
      el.addEventListener("mousemove", handleMouseMove);
      return () => {
        el.removeEventListener("mousemove", handleMouseMove);
      };
    }
  }, [mouseX, mouseY]);

  return (
    <div ref={ref} className={`relative group overflow-hidden ${className}`}>
      <motion.div
        className="absolute -inset-px bg-gradient-to-r from-[#D9FF00]/30 via-transparent to-[#D9FF00]/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          x: reduced ? 0 : smoothedX,
          y: reduced ? 0 : smoothedY,
        }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

export function ScrollBorderGlow({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`relative ${className}`}>{children}</div>;
}

export function ScrollGradientText({
  children,
  className = "",
  colors = ["#ffffff", "#cccccc", "#999999", "#D9FF00"],
}: {
  children: ReactNode;
  className?: string;
  colors?: readonly string[];
}) {
  return (
    <span
      className={`bg-clip-text text-transparent bg-gradient-to-r ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, ${colors[0]} 20%, ${colors[1]} 50%, ${colors[3]} 100%)`,
      }}
    >
      {children}
    </span>
  );
}

export function VerticalParallaxRow({
  children,
  offset = 40,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : offset, reduced ? 0 : -offset]);

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

export function ScrollProgressBar({
  color = "#D9FF00",
  height = 3,
  className = "",
}: {
  color?: string;
  height?: number;
  className?: string;
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  return (
    <div className={`fixed top-0 left-0 right-0 z-[9999] pointer-events-none ${className}`} style={{ height: `${height}px` }}>
      <motion.div
        className="absolute inset-0 origin-left"
        style={{ backgroundColor: color, scaleX }}
      />
    </div>
  );
}

export function ElasticCard({
  children,
  className = "",
  onClick,
  scaleOnHover = 1.02,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  scaleOnHover?: number;
}) {
  return (
    <motion.div
      className={`relative overflow-hidden ${className}`}
      whileHover={{ scale: scaleOnHover }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
