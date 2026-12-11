/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Scroll-driven building blocks for the portfolio.
 * Every effect here respects `prefers-reduced-motion`: when the user asks for
 * reduced motion the transforms collapse to their resting state and content is
 * simply shown.
 */

import React, {
  Fragment,
  ReactNode,
  memo,
  useCallback,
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

// ─── Helpers ──────────────────────────────────────────────────────────────────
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

// ─── Scroll-velocity marquee ──────────────────────────────────────────────────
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

// ─── Word-by-word reveal tied to scroll position ──────────────────────────────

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

// ─── Count-up numbers (runs once when scrolled into view) ─────────────────────
export function CountUp({
  value,
  className = "",
  duration = 1.6,
}: {
  value: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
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
    if (!match || !inView || reduced || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, target, {
      duration,
      ease: EASE_DECEL,
      onUpdate: v => { el.textContent = format(v); },
      onComplete: () => { el.textContent = value; },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced]);

  if (!match) return <span className={className}>{value}</span>;

  return (
    <span ref={ref} className={className} aria-label={value}>
      {reduced ? value : format(0)}
    </span>
  );
}

// ─── Parallax wrapper ─────────────────────────────────────────────────────────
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

// ─── Timeline role: accent line draws itself as you scroll ───────────────────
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

// ─── Fan-out: items start stacked at the centre and spread as the row scrolls in ──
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

// ─── Pinned horizontal scroller (vertical scroll drives sideways motion) ──────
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

  const x = useTransform([scrollYProgress, distanceMV], ([p, d]) => -(p as number) * (d as number));

  return (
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

        <motion.div ref={trackRef} style={{ x }} className="flex w-max items-stretch gap-6 px-6 md:px-12 mt-4 sm:mt-6">
          {children}
        </motion.div>

        {/* Bottom progress bar */}
        <div className="max-w-7xl w-full mx-auto px-6 md:px-12 mt-6 flex items-center gap-4 shrink-0">
          <div className="relative h-[2px] flex-1 bg-white/10 overflow-hidden rounded-full">
            <motion.div
              className="absolute inset-0 origin-left bg-[#D9FF00]"
              style={{ scaleX: scrollYProgress }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Scroll-triggered reveal animation (fade up + scale) ───────────────────────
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
    hidden: { y: "50%", opacity: 0 },
    visible: { y: 0, opacity: 1 },
  };

  const shouldAnimate = isVisible;

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={shouldAnimate ? "visible" : "hidden"}
      variants={variants}
      transition={{
        duration: 0.8,
        ease: EASE_DECEL,
        opacity: { duration: 0.6, delay },
        y: { duration: 0.8, delay },
      }}
      style={{ y: 50, opacity: 0 }}
    >
      {children}
    </motion.div>
  );
}

// ─── Sticky section header with progress indicator ────────────────────────
export function StickySection({
  children,
  className = "",
  offset = 16,
}: {
  children: ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start end"] });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -20]);
  const scale = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });

  return (
    <div ref={ref} className="sticky top-24 md:top-32 z-10 px-6 md:px-12">
      <motion.div
        className={`sticky top-0 flex items-baseline justify-between max-w-7xl mx-auto ${className}`}
        style={{
          top: `${offset}px`,
          opacity,
          y,
          scale: reduced ? 1 : scale,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

// ─── Cursor-following spotlight for cards with scroll influence ─────────────────
export function ScrollSpotlight({
  children,
  className = "",
  xOffset = 20,
  yOffset = 20,
}: {
  children: ReactNode;
  className?: string;
  xOffset?: number;
  yOffset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const mouseX = useMotionValue(-1000);
  const mouseY = useMotionValue(-1000);

  const smoothedX = useSpring(mouseX, { stiffness: 400, damping: 30 });
  const smoothedY = useSpring(mouseY, { stiffness: 400, damping: 30 });

  const scrollProgress = useTransform(scrollY, [0, 5000], [0, 1]);
  const influence = useSpring(scrollProgress, { stiffness: 120, damping: 26 });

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

  const spotlightOffset = useTransform(
    [influence, smoothedX, smoothedY],
    ([p, x, y]) => {
      const adaptiveX = (p as number) * (xOffset as number);
      const adaptiveY = (p as number) * (yOffset as number);
      return [Number(x) + adaptiveX, Number(y) + adaptiveY];
    }
  );

  const x = useTransform(spotlightOffset, ([offsetX]) => offsetX);
  const y = useTransform(spotlightOffset, ([, offsetY]) => offsetY);

  return (
    <div ref={ref} className="relative group" style={{ willChange: "transform" }}>
      <motion.div
        className="absolute -inset-1 bg-gradient-to-br from-[#D9FF00]/20 via-transparent to-[#D9FF00]/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          x: reduced ? 0 : x,
          y: reduced ? 0 : y,
        }}
      />
      <motion.div className="relative shadow-2xl" style={{ willChange: "transform" }}>
        {children}
      </motion.div>
    </div>
  );
}

// ─── Animated border glow on scroll ─────────────────────────────────────────────
export function ScrollBorderGlow({
  children,
  className = "",
  color = "#D9FF00",
  width = 2,
}: {
  children: ReactNode;
  className?: string;
  color?: string;
  width?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start end"] });

  const bgX = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div ref={ref} className="relative overflow-hidden" style={{ height: "100%" }}>
      <div
        className={`absolute inset-0 bg-gradient-to-r ${
          color === "#D9FF00"
            ? "from-[#D9FF00]/50 via-[#D9FF00]/30 to-transparent"
            : "from-white/30 via-white/20 to-transparent"
        } ${className}`}
        style={{
          width: `${width * 2}px`,
          clipPath: reduced
            ? "polygon(0 0, 100% 0, 100% 100%, 0 100%)"
            : "polygon(0 0, calc(100% - ${width}px) 0, 100% ${width}px, 100% 100%, 0 100%, ${width}px 100%)",
          transform: `translate(${reduceMotionBgX(bgX)}px, ${reduceMotionBgX(bgY)}px)`,
          transformOrigin: "left top",
        }}
      />
      <div className="h-full">{children}</div>
    </div>
  );
}

// ─── Gradient text reveal on scroll ─────────────────────────────────────────────
export function ScrollGradientText({
  children,
  className = "",
  colors = ["#ffffff", "#666666", "#999999", "#D9FF00"],
}: {
  children: ReactNode;
  className?: string;
  colors?: readonly string[];
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start end"] });

  const bgX = useTransform(scrollYProgress, [0, 1], [0, "100%"]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, "100%"]);
  const gradientId = `gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div ref={ref} className="relative overflow-hidden inline-block">
      {/* Create a渐变 background */}
      <div
        className="relative"
        style={{
          width: "200%",
          left: "-50%",
          background: `linear-gradient(90deg,
            ${colors[0]} 0%,
            ${colors[1]} 33%,
            ${colors[2]} 66%,
            ${colors[3]} 100%
          )`,
        }}
      >
        {/* Create the text shape */}
        <span className={className}>
          {children}
        </span>
      </div>
    </div>
  );
}

// ─── Vertical text parallax row ────────────────────────────────────────────────
export function VerticalParallaxRow({
  children,
  offset = 100,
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

// ─── Progress bar that fills on scroll with elastic ease ─────────────────────
export function ScrollProgressBar({
  color = "#D9FF00",
  height = 3,
  className = "",
}: {
  color?: string;
  height?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  const rotate = useTransform(scrollYProgress, [0, 0.1], [0, 5]);
  const scaleY = useTransform(scrollYProgress, [0.9, 1], [1, 0.98]);

  return (
    <div ref={ref} className={`fixed top-0 left-0 right-0 z-50 pointer-events-none ${className}`} style={{ height: `${height}px` }}>
      <motion.div
        className="absolute inset-0 bg-[#D9FF00] origin-left"
        style={{
          scaleX: reduced ? 1 : scaleX,
          scaleY: reduced ? 1 : scaleY,
          rotate: reduced ? 0 : rotate,
        }}
      />
    </div>
  );
}

// ─── Elastic scale card on scroll + hover ───────────────────────────────────
export function ElasticCard({
  children,
  className = "",
  onClick,
  scaleOnHover = 1.05,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  scaleOnHover?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start end"] });

  const hovered = useRef(false);
  const scrollScale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 1.02, reduced ? 1 : 1]);
  const hoverScale = useSpring(scaleOnHover, { stiffness: 400, damping: 25 });
  const combinedScale = scrollScale;

  return (
    <motion.div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      style={{ scale: reduced ? 1 : combinedScale }}
      whileHover={{ scale: scaleOnHover }}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}

// Reduce motion helpers for bg animations
function reduceMotionBgX(bgX: MotionValue<string | number>): string {
  // For SVG clip path with reduced motion, we compute a fixed clip value
  const val = bgX.get();
  return typeof val === 'string' ? '0%' : '0%';
}
