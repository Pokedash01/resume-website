/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo, useMemo, ReactNode, useEffect, useState, useCallback, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
  useReducedMotion,
  useScroll,
  useInView,
} from "motion/react";
import {
  VelocityMarquee,
  ScrollWords,
  CountUp,
  Parallax,
  TimelineRole,
  HorizontalScroller,
  ConveyorCard,
  useMediaQuery,
  ScrollProgressBar,
  WeightedSmoothScroll,
  scrollToElementId,
} from "./scrollEffects";
import { usePreWarm } from "./hooks/usePreWarm";
import { StatNodeNetwork } from "./components/StatNodeNetwork";
import { ACTIVE_STAT_NETWORKS } from "./data/statNetworks";
import {
  PowerAppsIcon,
  PowerAutomateIcon,
  PowerBiIcon,
  CopilotStudioIcon,
  SharePointIcon,
  ExcelIcon,
  TeamsIcon,
  GoogleGIcon,
} from "./components/BrandIcons";
import {
  Mail,
  Linkedin,
  X,
  Menu,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronRight,
  Sparkles,
  Layers,
  Cpu,
  Terminal,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  RotateCw,
  Copy,
  Check,
  Workflow,
  MessageSquareCode,
  Repeat2,
  FileCheck2,
  Globe,
  Database,
  Award,
  TrendingUp,
  Trophy,
  Users,
  HeartHandshake,
  GraduationCap,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";

// ─── Refined Editorial Easing (Understated, Cinematic, Smooth) ─────────────────
const EASE_DECEL = [0.16, 1, 0.3, 1] as const;
const EASE_EXIT  = [0.4, 0, 1, 1] as const;
const SPRING_SNAPPY = { type: "spring", stiffness: 350, damping: 28 } as const;
const SPRING_BOUNCY = { type: "spring", stiffness: 260, damping: 22 } as const;

// ─── Canonical Navigation Links (Identical across Desktop & Mobile) ───────────
const navLinks = [
  { label: "About",          href: "#about" },
  { label: "Experience",     href: "#experience" },
  { label: "Education",      href: "#education" },
  { label: "Toolkit",        href: "#toolkit" },
  { label: "Projects",       href: "#work" },
  { label: "Certifications", href: "#certifications" },
  { label: "Honors",         href: "#honors" },
  { label: "Contact",        href: "#contact" },
] as const;

// ─── Continuous Marquee Skills Array ──────────────────────────────────────────
const marqueeSkills = [
  "POWER APPS",
  "POWER AUTOMATE",
  "COPILOT STUDIO",
  "POWER BI",
  "SHAREPOINT ONLINE",
  "LEAN SIX SIGMA",
  "AI AGENTS",
  "ADVANCED EXCEL & VBA",
  "PROCESS AUTOMATION",
  "DATA MODELING",
  "ENTERPRISE GOVERNANCE",
] as const;

// ─── Real-time tenure calculation ─────────────────────────────────────────────
function calcTenure(start: Date, end: Date = new Date()): string {
  let y = end.getFullYear() - start.getFullYear();
  let m = end.getMonth()    - start.getMonth();
  if (m < 0) { y--; m += 12; }
  const parts: string[] = [];
  if (y > 0) parts.push(y + (y === 1 ? " YR"  : " YRS"));
  if (m > 0) parts.push(m + (m === 1 ? " MO" : " MOS"));
  return parts.join(" ") || "< 1 MO";
}

// ─── Complete Asset Manifest (Preloaded & Decoded Behind Loading Veil) ───────
const PRELOAD_IMAGES = [
  "/profile.jpg",
  "/kpmg.svg",
  "/globallogic.svg",
  "/ai-901.webp",
  "/oracle.png",
  "/ai-transformation-leader.svg",
  "/ai-business-professional.webp",
  "/lss-yellow-belt.webp",
  "/nasba.webp",
  "/anthropic.jpeg",
  "/cisco.png",
  "/assets/aistudio/blob_6ead14c8.png",
] as const;

// ─── Cinematic Editorial Preloader (Real Asset & Font Pre-warming) ────────────
const LoadingScreen = memo(function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const { progress, phaseText, ready } = usePreWarm(PRELOAD_IMAGES, 950, 3800);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    let t2: number | undefined;
    const t1 = window.setTimeout(() => {
      if (!cancelled) {
        setExiting(true);
        t2 = window.setTimeout(() => {
          if (!cancelled) onComplete();
        }, 420);
      }
    }, 140);
    return () => {
      cancelled = true;
      window.clearTimeout(t1);
      if (t2 !== undefined) window.clearTimeout(t2);
    };
  }, [ready, onComplete]);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[9999] flex flex-col justify-between p-8 sm:p-12 md:p-16 bg-[#040404] text-white overflow-hidden select-none"
          exit={{ opacity: 0, y: -24, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: EASE_DECEL }}
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
        >
          {/* Soft lime-tinted ambient glow (zero blur filter) */}
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[72vw] h-[72vw] max-w-[920px] max-h-[920px] rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at center, rgba(217,255,0,0.085) 0%, rgba(52,211,153,0.03) 38%, transparent 70%)",
            }}
          />

          {/* Subtle corner hairline brackets */}
          <div aria-hidden="true" className="absolute top-6 left-6 w-5 h-5 border-t border-l border-[#D9FF00]/35 pointer-events-none" />
          <div aria-hidden="true" className="absolute top-6 right-6 w-5 h-5 border-t border-r border-[#D9FF00]/35 pointer-events-none" />
          <div aria-hidden="true" className="absolute bottom-6 left-6 w-5 h-5 border-b border-l border-[#D9FF00]/35 pointer-events-none" />
          <div aria-hidden="true" className="absolute bottom-6 right-6 w-5 h-5 border-b border-r border-[#D9FF00]/35 pointer-events-none" />

          {/* Top status bar */}
          <div className="relative z-10 flex items-center justify-between text-[11px] font-mono tracking-[0.25em] text-white/45 uppercase">
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D9FF00] shadow-[0_0_10px_rgba(217,255,0,0.8)] animate-pulse" />
              <span>KB // <span className="text-[#D9FF00]/80">SYSTEM RUNTIME</span></span>
            </div>
            <div className="hidden sm:block text-white/35">
              DELHI NCR · ENTERPRISE PRACTICE
            </div>
          </div>

          {/* Centerpiece: Cinematic typography + smooth counter */}
          <div className="relative z-10 my-auto text-center max-w-2xl mx-auto w-full">
            <div className="text-6xl sm:text-8xl md:text-9xl font-black font-mono tracking-tighter text-white tabular-nums mb-3">
              {String(progress).padStart(2, "0")}
              <span className="text-[#D9FF00] text-3xl sm:text-5xl ml-1">%</span>
            </div>

            <div className="h-4 flex items-center justify-center">
              <p className="text-[11px] sm:text-xs font-mono font-medium tracking-[0.22em] text-white/65 uppercase transition-all duration-300">
                {phaseText}
              </p>
            </div>

            {/* Lime progress bar with traveling highlight shimmer */}
            <div className="mt-8 w-52 sm:w-72 h-[2px] bg-white/10 rounded-full mx-auto overflow-hidden relative">
              <div
                className="h-full bg-[#D9FF00] shadow-[0_0_14px_rgba(217,255,0,0.65)] transition-all duration-75 ease-out relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/75 to-transparent"
                  animate={{ x: ["-120%", "480%"] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
            </div>
          </div>

          {/* Bottom line */}
          <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-white/40 tracking-widest uppercase">
            <div className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-[#D9FF00]/70" />
              <span>POWER PLATFORM · COPILOT STUDIO</span>
            </div>
            <div>© 2026–27 KARTIK BHATT</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

// ─── Custom Magnetic Cursor ───────────────────────────────────────────────────
const CustomCursor = memo(function CustomCursor() {
  const dotX  = useMotionValue(-200);
  const dotY  = useMotionValue(-200);
  const ringX = useSpring(useMotionValue(-200), { stiffness: 180, damping: 24, mass: 0.4 });
  const ringY = useSpring(useMotionValue(-200), { stiffness: 180, damping: 24, mass: 0.4 });
  const [hovered,  setHovered]  = useState(false);
  const [clicking, setClicking] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => {
      dotX.set(e.clientX); dotY.set(e.clientY);
      ringX.set(e.clientX); ringY.set(e.clientY);
    };
    const over  = (e: MouseEvent) =>
      setHovered(!!(e.target as HTMLElement).closest("a,button,[data-hover]"));
    const down  = () => setClicking(true);
    const up    = () => setClicking(false);
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup",   up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
      window.removeEventListener("mousedown", down);
      window.removeEventListener("mouseup",   up);
    };
  }, [dotX, dotY, ringX, ringY]);

  return (
    <>
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[99999] rounded-full w-2 h-2 will-change-transform"
        style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%", background: "#D9FF00" }}
        animate={{ scale: clicking ? 0.5 : hovered ? 1 : 0.5 }}
        transition={{ duration: 0.12 }}
      />
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[99998] rounded-full border w-9 h-9 will-change-transform"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          borderColor: hovered ? "rgba(217,255,0,0.9)" : "rgba(217,255,0,0.28)",
          transition: "border-color 0.18s",
        }}
        animate={{ scale: clicking ? 0.45 : hovered ? 1.05 : 0.65 }}
        transition={{ duration: 0.16 }}
      />
    </>
  );
});

// ─── Subtle Magnetic Pull Wrapper for Key CTAs ────────────────────────────────
const MagneticPull = memo(function MagneticPull({
  children,
  strength = 0.22,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 20, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 20, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = Math.max(-7, Math.min(7, (e.clientX - (rect.left + rect.width / 2)) * strength));
    const dy = Math.max(-6, Math.min(6, (e.clientY - (rect.top + rect.height / 2)) * strength));
    x.set(dx);
    y.set(dy);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x, y }}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
});

// ─── Subtle Editorial Motion (Smooth reveals without visual clutter) ──────────
const ScrollReveal = memo(function ScrollReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left" | "right" | "fade";
}) {
  const shouldReduceMotion = useReducedMotion();

  const getInitial = () => {
    switch (direction) {
      case "left":
        return { opacity: 0, x: -24 };
      case "right":
        return { opacity: 0, x: 24 };
      case "fade":
        return { opacity: 0 };
      case "up":
      default:
        return { opacity: 0, y: 22 };
    }
  };

  const getVisible = () => ({
    opacity: 1,
    y: 0,
    x: 0,
    transition: {
      duration: 0.5,
      ease: EASE_DECEL,
      delay,
    },
  });

  return (
    <motion.div
      initial={shouldReduceMotion ? undefined : getInitial()}
      whileInView={shouldReduceMotion ? undefined : getVisible()}
      viewport={{ once: true, amount: 0.06 }}
      className={className}
    >
      {children}
    </motion.div>
  );
});

// ─── Subtle Dispersed Scroll Elements (Calm Geometric Accents Across Canvas) ─
type AmbientGlyph = {
  id: string;
  kind: "diamond" | "plus" | "ring" | "triangle" | "hex" | "square" | "bracket";
  top: string;
  left: string;
  size: number;
  accent: "lime" | "white" | "emerald";
  driftY: number;
  driftX: number;
  spin: number;
  opacity: number;
};

const AMBIENT_GLYPHS: AmbientGlyph[] = [
  // Spread evenly across left, mid-left, center, mid-right, and right bands
  { id: "g1",  kind: "diamond",  top: "10%", left: "11%", size: 12, accent: "lime",    driftY: -85,  driftX: 16,  spin: 70,  opacity: 0.14 },
  { id: "g2",  kind: "triangle", top: "14%", left: "34%", size: 14, accent: "white",   driftY: 75,   driftX: -14, spin: -65, opacity: 0.11 },
  { id: "g3",  kind: "bracket",  top: "12%", left: "58%", size: 15, accent: "white",   driftY: -70,  driftX: 18,  spin: 22,  opacity: 0.1  },
  { id: "g4",  kind: "plus",     top: "18%", left: "84%", size: 12, accent: "emerald", driftY: 95,   driftX: -20, spin: 90,  opacity: 0.13 },
  { id: "g5",  kind: "ring",     top: "31%", left: "23%", size: 18, accent: "white",   driftY: -105, driftX: 18,  spin: 45,  opacity: 0.09 },
  { id: "g6",  kind: "hex",      top: "34%", left: "47%", size: 17, accent: "lime",    driftY: 90,   driftX: -12, spin: 60,  opacity: 0.11 },
  { id: "g7",  kind: "square",   top: "37%", left: "73%", size: 12, accent: "white",   driftY: -88,  driftX: -16, spin: -75, opacity: 0.1  },
  { id: "g8",  kind: "plus",     top: "51%", left: "9%",  size: 11, accent: "white",   driftY: 85,   driftX: 14,  spin: -85, opacity: 0.11 },
  { id: "g9",  kind: "diamond",  top: "53%", left: "38%", size: 11, accent: "emerald", driftY: -95,  driftX: 20,  spin: 80,  opacity: 0.12 },
  { id: "g10", kind: "triangle", top: "49%", left: "63%", size: 13, accent: "white",   driftY: 110,  driftX: -18, spin: 55,  opacity: 0.09 },
  { id: "g11", kind: "ring",     top: "58%", left: "89%", size: 16, accent: "lime",    driftY: -100, driftX: -14, spin: -40, opacity: 0.12 },
  { id: "g12", kind: "hex",      top: "74%", left: "21%", size: 15, accent: "white",   driftY: -92,  driftX: 16,  spin: -55, opacity: 0.1  },
  { id: "g13", kind: "square",   top: "71%", left: "51%", size: 13, accent: "lime",    driftY: 88,   driftX: -20, spin: 65,  opacity: 0.11 },
  { id: "g14", kind: "plus",     top: "82%", left: "78%", size: 12, accent: "emerald", driftY: -80,  driftX: 14,  spin: 90,  opacity: 0.12 },
  { id: "g15", kind: "diamond",  top: "86%", left: "41%", size: 10, accent: "white",   driftY: -72,  driftX: -16, spin: -70, opacity: 0.09 },
];

const AmbientGlyphItem = memo(function AmbientGlyphItem({
  glyph,
  progress,
  reduced,
}: {
  glyph: AmbientGlyph;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  reduced: boolean;
}) {
  const y = useTransform(progress, [0, 1], [0, reduced ? 0 : glyph.driftY]);
  const x = useTransform(progress, [0, 1], [0, reduced ? 0 : glyph.driftX]);
  const rotate = useTransform(progress, [0, 1], [0, reduced ? 0 : glyph.spin]);

  const stroke =
    glyph.accent === "lime"
      ? "#D9FF00"
      : glyph.accent === "emerald"
      ? "#34D399"
      : "rgba(255,255,255,0.75)";

  return (
    <motion.div
      style={{ top: glyph.top, left: glyph.left, x, y, rotate, opacity: glyph.opacity }}
      className="absolute will-change-transform"
    >
      {glyph.kind === "diamond" && (
        <svg width={glyph.size} height={glyph.size} viewBox="0 0 16 16" fill="none">
          <rect
            x="4"
            y="4"
            width="8"
            height="8"
            rx="1.2"
            transform="rotate(45 8 8)"
            stroke={stroke}
            strokeWidth="1.1"
          />
        </svg>
      )}
      {glyph.kind === "square" && (
        <svg width={glyph.size} height={glyph.size} viewBox="0 0 16 16" fill="none">
          <rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke={stroke} strokeWidth="1.1" />
        </svg>
      )}
      {glyph.kind === "triangle" && (
        <svg width={glyph.size} height={glyph.size} viewBox="0 0 16 16" fill="none">
          <path d="M8 2.2L14 13H2L8 2.2Z" stroke={stroke} strokeWidth="1.1" strokeLinejoin="round" />
        </svg>
      )}
      {glyph.kind === "hex" && (
        <svg width={glyph.size} height={glyph.size} viewBox="0 0 18 18" fill="none">
          <path
            d="M9 1.6L15.4 5.3V12.7L9 16.4L2.6 12.7V5.3L9 1.6Z"
            stroke={stroke}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {glyph.kind === "plus" && (
        <svg width={glyph.size} height={glyph.size} viewBox="0 0 14 14" fill="none">
          <path d="M7 1.5V12.5M1.5 7H12.5" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      )}
      {glyph.kind === "ring" && (
        <svg width={glyph.size} height={glyph.size} viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="7.5" stroke={stroke} strokeWidth="1.05" strokeDasharray="3.2 3.2" />
        </svg>
      )}
      {glyph.kind === "bracket" && (
        <svg width={glyph.size} height={glyph.size} viewBox="0 0 16 16" fill="none">
          <path d="M5 2.5H2.5V13.5H5M11 2.5H13.5V13.5H11" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      )}
    </motion.div>
  );
});

const ParallaxBackground = memo(function ParallaxBackground() {
  const reduceMotion = !!useReducedMotion();
  const { scrollYProgress } = useScroll();
  const glowTopY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 180]);
  const glowBotY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -180]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none" aria-hidden="true">
      {/* Soft zero-blur ambient radial pools */}
      <motion.div
        style={{
          y: glowTopY,
          background:
            "radial-gradient(circle at center, rgba(217,255,0,0.055) 0%, rgba(217,255,0,0.014) 40%, transparent 70%)",
        }}
        className="absolute -top-[18vw] -right-[14vw] w-[58vw] h-[58vw] max-w-[820px] max-h-[820px] will-change-transform"
      />
      <motion.div
        style={{
          y: glowBotY,
          background:
            "radial-gradient(circle at center, rgba(52,211,153,0.042) 0%, rgba(52,211,153,0.01) 42%, transparent 72%)",
        }}
        className="absolute -bottom-[20vw] -left-[14vw] w-[54vw] h-[54vw] max-w-[760px] max-h-[760px] will-change-transform"
      />

      {/* Quiet dispersed floating micro-elements */}
      {AMBIENT_GLYPHS.map((glyph) => (
        <AmbientGlyphItem
          key={glyph.id}
          glyph={glyph}
          progress={scrollYProgress}
          reduced={reduceMotion}
        />
      ))}
    </div>
  );
});

// ─── Luxury Spotlight Card (Clean, Refined, Non-aggressive) ───────────────────
const LuxuryCard = memo(function LuxuryCard({
  children, className = "", onClick, href, target, rel, disableReveal = false, ...props
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  disableReveal?: boolean;
  [key: string]: any;
}) {
  const cardRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty("--mouse-x", `${x}px`);
    cardRef.current.style.setProperty("--mouse-y", `${y}px`);
  };

  const Component = href ? motion.a : motion.div;
  const isInteractive = Boolean(onClick || href);

  return (
    <Component
      ref={cardRef as any}
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      initial={shouldReduceMotion || disableReveal ? undefined : { opacity: 0, y: 18 }}
      whileInView={shouldReduceMotion || disableReveal ? undefined : { opacity: 1, y: 0 }}
      viewport={disableReveal ? undefined : { once: true, amount: 0.06 }}
      transition={{ duration: 0.42, ease: EASE_DECEL }}
      whileHover={!shouldReduceMotion ? { y: -3, transition: { duration: 0.2, ease: EASE_DECEL } } : undefined}
      whileTap={isInteractive && !shouldReduceMotion ? { scale: 0.985 } : undefined}
      className={[
        "spotlight-card relative overflow-hidden rounded-2xl block",
        "border border-white/10 bg-[#0b0b0b]/88",
        "transition-colors duration-300",
        isInteractive ? "cursor-pointer hover:border-white/25 hover:bg-[#111111]/92 hover:shadow-[0_12px_32px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF00]" : "hover:border-white/20",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </Component>
  );
});

// ─── Clean Section Heading (Pure Numbers, Configurable Bottom Margin) ─────────
function SectionHeading({
  num,
  title,
  subtitle,
  className = "mb-10",
}: {
  num: string;
  title: string;
  subtitle?: string;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  const lineScale = useTransform(scrollYProgress, [0.08, 0.32], [shouldReduceMotion ? 1 : 0, 1]);
  const ghostY = useTransform(scrollYProgress, [0, 1], [shouldReduceMotion ? 0 : 70, shouldReduceMotion ? 0 : -70]);
  const ghostX = useTransform(scrollYProgress, [0, 1], [shouldReduceMotion ? 0 : -30, shouldReduceMotion ? 0 : 30]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.span
        aria-hidden="true"
        style={{ y: ghostY, x: ghostX }}
        className="absolute -top-12 -left-2 sm:-left-4 text-[120px] sm:text-[170px] leading-none font-black font-mono tracking-tighter text-white/[0.035] select-none pointer-events-none"
      >
        {num}
      </motion.span>

      <div className="relative flex items-center gap-3 mb-2.5">
        <span className="text-[#D9FF00] font-mono font-bold text-xs">{num}</span>
        <motion.div
          className="h-px w-16 bg-[#D9FF00]/60 origin-left"
          style={{ scaleX: lineScale }}
        />
        <span className="text-[11px] font-bold tracking-[0.25em] text-[#D9FF00] uppercase">{title}</span>
      </div>
      {subtitle && (
        <p className="relative text-white/60 text-sm sm:text-base font-light max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ─── Static Datasets ──────────────────────────────────────────────────────────
const storyMetrics = [
  { label: "EXPERIENCE",     val: "3+ YRS",   sub: "Enterprise Automation" },
  { label: "HOURS SAVED",    val: "2,000+",   sub: "Annual Process Gains" },
  { label: "ASSETS MANAGED", val: "30,000+",  sub: "Enterprise Knowledge Base" },
  { label: "SECTORS SERVED", val: "13 GLOBAL", sub: "Cross-Industry Practice" },
  { label: "HONORS WON",     val: "5×",       sub: "KPMG Excellence Awards" },
];

export type ProjectItem = {
  id: string;
  category: "power-platform" | "genai" | "analytics";
  org: string;
  title: string;
  desc: string;
  impact: string;
  tags: string[];
  challenge: string;
  solution: string;
  architecture: string;
  outcomes: string[];
  techStack: string[];
};

const allProjects: ProjectItem[] = [
  {
    id: "kpmg-harvest",
    category: "power-platform",
    org: "KPMG",
    title: "Automated Knowledge Harvesting",
    desc: "Engineered automated Power Apps + Power Automate workflow for harvesting, vetting, and categorizing enterprise knowledge assets across 13 global sectors.",
    impact: "1,200 hrs / year saved",
    tags: ["POWER APPS", "POWER AUTOMATE", "SHAREPOINT"],
    challenge: "Manual harvesting of intellectual capital, credentials, and RFP proposals across 13 cross-functional sectors required over 1,500 hours annually, leading to submission delays, missing metadata, and lost proposal collateral.",
    solution: "Architected an end-to-end Power Apps portal combined with scheduled Power Automate multi-stage approval flows, automatic taxonomy tagging, and automated metadata validation.",
    architecture: "Integrated with enterprise Azure Active Directory for role-based governance, automated multi-tier approval routing, and scheduled SPO document indexing with continuous audit logging.",
    outcomes: [
      "Saved 1,200+ consulting and analyst hours annually",
      "Turnaround time from project close to asset publication dropped from 14 days to under 48 hours",
      "Eliminated duplicate proposals across all 13 industry sectors",
      "Achieved 100% adherence to KPMG global taxonomy guidelines",
    ],
    techStack: ["Microsoft Power Apps", "Power Automate Cloud Flows", "SharePoint Online", "Azure AD"],
  },
  {
    id: "kpmg-migration",
    category: "power-platform",
    org: "KPMG",
    title: "SPO List Migration & Modernization",
    desc: "Migrated legacy disparate Excel trackers to unified SharePoint Online architecture with automated alert webhooks and SLA tracking.",
    impact: "500 hrs saved",
    tags: ["SHAREPOINT ONLINE", "POWER AUTOMATE", "VBA & EXCEL"],
    challenge: "Legacy Excel spreadsheets across different practice teams suffered from frequent version control conflicts, absence of centralized audit logging, and lack of real-time multi-user synchronization.",
    solution: "Transitioned datasets into relational SharePoint Online lists with role-based view permissions, automated webhook notifications, and Power Automate update triggers.",
    architecture: "Engineered automated data hygiene validation routines, custom Microsoft Teams webhook integrations for instant notifications, and automated weekly status reconciliation.",
    outcomes: [
      "Saved 500+ hours in manual reconciliation and status emails",
      "Achieved 100% audit logging compliance for sensitive client assets",
      "Real-time visibility for project leads and executive sponsors",
      "Zero data collisions across multi-user concurrent updates",
    ],
    techStack: ["SharePoint Online", "Power Automate", "Microsoft Teams Webhooks", "Excel VBA Scripts"],
  },
  {
    id: "kpmg-copilot",
    category: "genai",
    org: "KPMG",
    title: "Content Drafter Copilot Agent",
    desc: "Developed custom Copilot Studio agent to parse unstructured deliverables, draft fields, and apply taxonomy tags based on KPMG editorial guidelines.",
    impact: "325 hrs saved",
    tags: ["COPILOT STUDIO", "GENAI", "LEAN SIX SIGMA"],
    challenge: "Consultants submitted raw deliverables with inconsistent summaries, missing sector classifications, and variable naming conventions, demanding extensive manual editing.",
    solution: "Built a customized Microsoft Copilot Studio AI agent fine-tuned on KPMG standard operating guidelines to extract key insights, summarize proposals, and suggest compliant taxonomy.",
    architecture: "Designed multi-turn validation prompts, context extraction pipelines, and automated feedback loops aligned directly with Lean Six Sigma DMAIC quality gates.",
    outcomes: [
      "Saved 325 hours annually across knowledge management curators",
      "Standardized 100% of asset metadata against the master taxonomy rubric",
      "Honored with KPMG Kudos Award for GenAI innovation",
      "Accelerated review cycle times by 68%",
    ],
    techStack: ["Microsoft Copilot Studio", "Agentic Orchestration", "Prompt Engineering", "SharePoint Syntex"],
  },
  {
    id: "kpmg-metrics",
    category: "analytics",
    org: "KPMG",
    title: "Engagement Metrics BI Dashboard",
    desc: "Centralized executive repository for engagement metrics across 30,000+ assets, visualized in Power BI for executive and stakeholder decision-making.",
    impact: "30K+ assets tracked",
    tags: ["POWER BI", "DATA ANALYTICS", "SHAREPOINT"],
    challenge: "Practice teams lacked unified intelligence on which knowledge assets, RFP templates, and whitepapers were actually driving deal conversion and reuse across sectors.",
    solution: "Constructed comprehensive Power BI dashboards connecting transactional audit logs and usage telemetry with automated refresh schedules and interactive slicers.",
    architecture: "Designed custom DAX measures for asset velocity, multi-source aggregation pipelines, and automated monthly PowerPoint export packs for sector leads.",
    outcomes: [
      "Identified top 10% highest-converting proposal collateral for executive review",
      "Decommissioned 2,000+ obsolete or redundant documentation files",
      "Automated monthly KPI packs for 13 global practice teams",
      "Unlocked data-driven content retirement and update roadmaps",
    ],
    techStack: ["Power BI Desktop & Service", "DAX", "Power Query (M)", "SharePoint Lists"],
  },
  {
    id: "gl-genai",
    category: "genai",
    org: "GLOBALLOGIC",
    title: "GenAI Training Dataset — Google",
    desc: "Piloted and delivered foundational test and production datasets for multimodal GenAI training on mobile screens.",
    impact: "74% → 95% quality",
    tags: ["GENAI", "QA DESIGN", "PROCESS ENGINEERING"],
    challenge: "Initial training dataset for on-screen intent recognition and multimodal search on mobile operating systems suffered from prompt ambiguity and annotation variance.",
    solution: "Formulated rigorous quality assurance benchmarks, golden evaluation sets, and systematic reviewer validation guidelines to calibrate annotator outputs.",
    architecture: "Built statistical error-tracking matrix, edge-case triage protocol, and automated verification scripts ensuring high inter-annotator agreement.",
    outcomes: [
      "Elevated project quality score from 74% to 95%",
      "Reduced annotation error rate by 25% within first 6 weeks",
      "Delivered production milestones two weeks ahead of committed schedule",
      "Awarded extended contract expansion from client leadership",
    ],
    techStack: ["Google Multimodal Data Evaluation", "Python Data Scripts", "Quality Benchmarking", "Taxonomy Mapping"],
  },
  {
    id: "gl-retrieval",
    category: "genai",
    org: "GLOBALLOGIC",
    title: "Multi-Level Document Retrieval AI",
    desc: "Engineered retrieval pipeline pulling context-aware answers from deep hierarchical enterprise documentation.",
    impact: "1 of 3 pilots secured",
    tags: ["AI PIPELINES", "RAG", "PILOT MGMT"],
    challenge: "Complex regulatory and technical PDF documents prevented standard keyword search from retrieving correct nested subsections and specifications.",
    solution: "Piloted an extraction and retrieval pipeline benchmarked against competitors, combining semantic chunking and structured context scoring.",
    architecture: "Created hierarchical document parsing trees, semantic vector scoring models, and latency-optimized response generation modules.",
    outcomes: [
      "Won competitive pilot benchmarking against prominent multinational software competitors",
      "Secured formal multi-quarter implementation contract for the practice",
      "Achieved sub-second contextual retrieval for technical documentation",
      "Demonstrated 100% precision on critical regulatory compliance queries",
    ],
    techStack: ["Semantic Retrieval", "RAG Architecture", "Benchmarking", "Document Parsing"],
  },
];

const chartData = [
  { name: "Power Platform",        hours: 1200, color: "#D9FF00" },
  { name: "VBA & Process Scripts", hours: 785,  color: "#34D399" },
  { name: "Copilot Agents",        hours: 325,  color: "#A855F7" },
  { name: "SharePoint Systems",    hours: 150,  color: "#F43F5E" },
  { name: "Process Optimization",  hours: 100,  color: "#F59E0B" },
];

// ─── Hours chart: bars grow in the first time it scrolls into view ─────────────
const HoursChart = memo(function HoursChart() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const reduced = useReducedMotion();

  return (
    <div ref={ref} className="h-[280px] sm:h-[300px] w-full" aria-label="Horizontal bar chart of hours saved per initiative">
      {(inView || reduced) && (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 5, right: 30, top: 10, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" horizontal={false} />
            <XAxis type="number" hide />
            <YAxis
              dataKey="name"
              type="category"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#ffffff80", fontSize: 11, fontWeight: 600 }}
              width={140}
            />
            <Tooltip
              cursor={{ fill: "#ffffff08" }}
              contentStyle={{
                background: "#0c0c0c",
                border: "1px solid rgba(217,255,0,0.3)",
                borderRadius: "12px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.8)",
              }}
              itemStyle={{ color: "#D9FF00", fontWeight: "bold" }}
              formatter={(v: any) => [`${v} hrs / yr`, "Efficiency Gain"]}
            />
            <Bar
              dataKey="hours"
              radius={[0, 6, 6, 0]}
              barSize={22}
              isAnimationActive={!reduced}
              animationDuration={1200}
              animationEasing="ease-out"
            >
              {chartData.map((e, idx) => (
                <Cell key={idx} fill={e.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
});

const toolkitBento = [
  {
    category: "Microsoft Power Platform",
    tagline: "High-Scale Low-Code Engineering",
    iconType: "cpu" as const,
    accent: "#D9FF00",
    icon: <Cpu className="text-[#D9FF00]" size={20} />,
    items: [
      { label: "Power Apps", icon: <PowerAppsIcon size={20} /> },
      { label: "Power Automate", icon: <PowerAutomateIcon size={20} /> },
      { label: "Power BI", icon: <PowerBiIcon size={20} /> },
    ],
    metric: "1,700+ hrs / yr",
  },
  {
    category: "Copilot & Agentic GenAI",
    tagline: "Autonomous Workflow Intelligence",
    iconType: "sparkles" as const,
    accent: "#A855F7",
    icon: <Sparkles className="text-[#A855F7]" size={20} />,
    items: [
      { label: "Copilot Studio", icon: <CopilotStudioIcon size={20} /> },
      { label: "Agentic Flows", icon: <Workflow size={18} className="text-[#C084FC]" /> },
      { label: "Prompt Engineering", icon: <MessageSquareCode size={18} className="text-[#A855F7]" /> },
    ],
    metric: "325 hrs drafted",
  },
  {
    category: "Enterprise Ecosystem",
    tagline: "Collaborative Data Backbones",
    iconType: "layers" as const,
    accent: "#34D399",
    icon: <Layers className="text-[#34D399]" size={20} />,
    items: [
      { label: "SharePoint Online", icon: <SharePointIcon size={20} /> },
      { label: "Excel & VBA", icon: <ExcelIcon size={20} /> },
      { label: "Teams Webhooks", icon: <TeamsIcon size={20} /> },
    ],
    metric: "30,000+ assets",
  },
  {
    category: "Lean Six Sigma & Delivery",
    tagline: "Quantified Process Excellence",
    iconType: "terminal" as const,
    accent: "#F59E0B",
    icon: <Terminal className="text-[#F59E0B]" size={20} />,
    items: [
      { label: "DMAIC Engineering", icon: <Repeat2 size={18} className="text-[#F59E0B]" /> },
      { label: "RFP & RFI Bids", icon: <FileCheck2 size={18} className="text-[#FBBF24]" /> },
      { label: "Taxonomy & Governance", icon: <ShieldCheck size={18} className="text-[#F59E0B]" /> },
    ],
    metric: "2× Kudos Awards",
  },
];

const ToolkitCard = memo(function ToolkitCard({
  bento,
  className = "",
}: {
  bento: typeof toolkitBento[number];
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const iconMotion = useMemo(() => {
    if (shouldReduceMotion || !hovered) {
      return { rotate: 0, scale: 1, x: 0, y: 0 };
    }
    switch (bento.iconType) {
      case "cpu":
        return { rotate: 90, scale: 1.12, x: 0, y: 0 };
      case "sparkles":
        return { rotate: [0, -16, 14, -6, 0], scale: [1, 1.24, 1.1, 1.16], x: 0, y: 0 };
      case "layers":
        return { rotate: 0, scale: 1.12, x: 0, y: [0, -4, 1, -2.5] };
      case "terminal":
        return { rotate: 0, scale: 1.12, x: [0, 3, -1, 1.5], y: 0 };
    }
  }, [bento.iconType, hovered, shouldReduceMotion]);

  const iconTransition = useMemo(() => {
    if (bento.iconType === "cpu") {
      return { type: "spring" as const, stiffness: 260, damping: 18 };
    }
    return { duration: 0.52, ease: EASE_DECEL };
  }, [bento.iconType]);

  return (
    <LuxuryCard
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`p-6 flex flex-col justify-between h-full group ${className}`}
    >
      <div className="flex flex-col h-full">
        {/* Animated Icon on left of Title & Subline, Metric aligned on right */}
        <div className="flex items-start justify-between gap-3 mb-6">
          <div className="flex items-start gap-3 min-w-0">
            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      scale: hovered ? 1.08 : 1,
                      borderColor: hovered ? `${bento.accent}66` : "rgba(255,255,255,0.1)",
                      boxShadow: hovered
                        ? `0 0 22px ${bento.accent}33`
                        : "0 0 0px rgba(0,0,0,0)",
                    }
              }
              transition={{ duration: 0.25, ease: EASE_DECEL }}
              className="p-2 rounded-xl bg-white/5 border border-white/10 shrink-0 flex items-center justify-center"
            >
              <motion.div
                animate={iconMotion}
                transition={iconTransition}
                className="flex items-center justify-center"
              >
                {bento.icon}
              </motion.div>
            </motion.div>

            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white leading-snug mb-0.5 group-hover:text-[#D9FF00] transition-colors">
                {bento.category}
              </h3>
              <div className="text-[11px] font-mono text-white/50 uppercase tracking-wider truncate">
                {bento.tagline}
              </div>
            </div>
          </div>

          <span className="text-xs font-mono font-bold text-[#D9FF00] bg-[#D9FF00]/10 px-2.5 py-0.5 rounded-md whitespace-nowrap shrink-0 tabular-nums mt-0.5">
            {bento.metric}
          </span>
        </div>

        {/* Compact, uniform horizontal icon + label tiles with subtle entrance and hover lift */}
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-auto">
          {bento.items.map((item, idx) => (
            <motion.li
              key={item.label}
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.42,
                delay: shouldReduceMotion ? 0 : 0.08 + idx * 0.07,
                ease: EASE_DECEL,
              }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: -2.5,
                      scale: 1.02,
                      transition: { type: "spring", stiffness: 360, damping: 24 },
                    }
              }
              className="h-[54px] flex items-center gap-2.5 px-3 rounded-xl bg-white/[0.025] border border-white/[0.08] hover:bg-white/[0.055] hover:border-white/25 transition-colors duration-200 min-w-0 will-change-transform group/tile"
            >
              <span className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 group-hover/tile:border-white/20 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/tile:scale-105">
                {item.icon}
              </span>
              <span className="text-[12px] font-semibold text-white/90 group-hover/tile:text-white leading-tight transition-colors">
                {item.label}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </LuxuryCard>
  );
});

const certifications = [
  {
    id: "ai901", issuer: "Microsoft", accent: "#0F6CBD",
    name: "Azure AI Fundamentals", code: "AI-901", image: "/ai-901.webp",
    url: "https://learn.microsoft.com/api/credentials/share/en-us/KartikBhatt-9674/36CD65E522C4D856?sharingId",
  },
  {
    id: "agenticaioracle", issuer: "Oracle", accent: "#C74634",
    name: "Agentic AI Certified Foundations Associate", code: "Oracle", image: "/oracle.png",
    url: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=FC5EEEF261EFB38E89BA1D693D13D762945C8B8DA908F314D2CFB18501BFAD70",
  },
  {
    id: "ab731", issuer: "Microsoft", accent: "#D83B01",
    name: "AI Transformation Leader", code: "AB-731", image: "/ai-transformation-leader.svg",
    url: "https://learn.microsoft.com/api/credentials/share/en-us/KartikBhatt-9674/C3EAB8B975263DC4?sharingId=E5019B4408E33F28",
  },
  {
    id: "ab730", issuer: "Microsoft", accent: "#D83B01",
    name: "AI Business Professional", code: "AB-730", image: "/ai-business-professional.webp",
    url: "https://learn.microsoft.com/api/credentials/share/en-gb/KartikBhatt-9674/93E6DA71E489D648?sharingId",
  },
  {
    id: "lss", issuer: "KPMG", accent: "#F2B705",
    name: "Lean Six Sigma Yellow Belt", code: "LSS-YB", image: "/lss-yellow-belt.webp",
    url: "https://www.linkedin.com/in/kartik-bhatt-b77249219/overlay/Certifications/588596833/treasury/?profileId=ACoAADcH70sBCPygwhhyc7sNsaMsnUNn8mJC50I",
  },
  {
    id: "pbi", issuer: "NASBA", accent: "#314EF5",
    name: "Power BI Essential Training", code: "NASBA", image: "/nasba.webp",
    url: "https://www.linkedin.com/learning/certificates/9e8c7d709aa9da810e5dff415caf1d30ff07a2d1a6009bfd6aad17ffbda3e771?u=88586714",
  },
  {
    id: "anthropic", issuer: "Anthropic", accent: "#D97757",
    name: "AI Fluency Framework & Foundations", code: "Anthropic", image: "/anthropic.jpeg",
    url: "https://verify.skilljar.com/c/8d48xix5aujm",
  },
  {
    id: "cisco", issuer: "Cisco", accent: "#049FD9",
    name: "Data Analytics Essentials", code: "Cisco", image: "/cisco.png",
    url: "https://www.credly.com/badges/eccf1481-fea5-4a16-b999-5f085aefa4f8/print",
  },
  {
    id: "mckinsey-forward", issuer: "McKinsey.org", accent: "#2563FF",
    name: "Forward Program", code: "McKinsey.org", image: "/assets/aistudio/blob_6ead14c8.png",
    url: "https://www.credly.com/badges/db01a892-6bb9-491b-8daa-07dceac82aa0/linked_in_profile",
  },
];

const awards = [
  { num: "01", title: "Kudos Award × 2", org: "KPMG", icon: <Award size={19} className="text-[#D9FF00]" />, desc: "Awarded twice for Lean Six Sigma process re-engineering saving 2,000+ hours annually, and migrating legacy Excel trackers to automated GenAI Copilot workflows." },
  { num: "02", title: "Super Team Award", org: "KPMG", icon: <Users size={19} className="text-[#34D399]" />, desc: "Recognized for organizing and hosting employee council events, uniting cross-functional teams and fostering firm-wide collaboration." },
  { num: "03", title: "Ally of Inclusion", org: "KPMG", icon: <HeartHandshake size={19} className="text-[#A855F7]" />, desc: "Honored for championing a culture of diversity, accessibility, and mutual respect across KPMG." },
  { num: "04", title: "Gurus@Work", org: "KPMG", icon: <GraduationCap size={19} className="text-[#F59E0B]" />, desc: "Acknowledged for contributions to the firm's learning ecosystem, mentoring peers on automation tooling." },
];

const contactItems = [
  { id: "email" as const, icon: <Mail size={20} />, label: "EMAIL", val: "kb270102@gmail.com", href: "mailto:kb270102@gmail.com", cta: "Send Email" },
  { id: "linkedin" as const, icon: <Linkedin size={20} />, label: "LINKEDIN", val: "linkedin.com/in/kartik-bhatt", href: "https://www.linkedin.com/in/kartik-bhatt-b77249219/", cta: "Open Profile" },
];

const ContactCard = memo(function ContactCard({
  item,
}: {
  item: typeof contactItems[number];
}) {
  const [hovered, setHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const iconMotion = useMemo(() => {
    if (shouldReduceMotion || !hovered) {
      return { rotate: 0, scale: 1, y: 0 };
    }
    switch (item.id) {
      case "email":
        return { rotate: [0, -12, 8, -3, 0], y: [0, -3.5, -1], scale: 1.1 };
      case "linkedin":
        return { rotate: [0, 8, -4, 0], y: [0, -4, -1.5], scale: 1.12 };
    }
  }, [item.id, hovered, shouldReduceMotion]);

  return (
    <LuxuryCard
      href={item.href}
      target={item.href.startsWith("http") ? "_blank" : undefined}
      rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="p-5 flex items-center justify-between gap-4 text-left group flex-1 select-none cursor-pointer border-white/10 bg-white/[0.015] hover:bg-white/[0.035] transition-all duration-300"
      data-testid={`contact-button-${item.id}`}
      aria-label={`${item.label}: ${item.val}`}
    >
      <div className="flex items-center gap-4 min-w-0">
        <motion.div
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  scale: hovered ? 1.08 : 1,
                  borderColor: hovered ? "rgba(217,255,0,0.45)" : "rgba(255,255,255,0.1)",
                  boxShadow: hovered
                    ? "0 0 20px rgba(217,255,0,0.22)"
                    : "0 0 0px rgba(0,0,0,0)",
                }
          }
          transition={{ duration: 0.25, ease: EASE_DECEL }}
          className="text-white/55 group-hover:text-[#D9FF00] group-hover:bg-[#D9FF00]/10 transition-colors duration-300 p-3 rounded-xl bg-white/5 border shrink-0 flex items-center justify-center"
        >
          <motion.div
            animate={iconMotion}
            transition={{ duration: 0.5, ease: EASE_DECEL }}
            className="flex items-center justify-center"
          >
            {item.icon}
          </motion.div>
        </motion.div>

        <div className="min-w-0">
          <div className="text-[9px] font-mono font-bold tracking-[0.22em] text-white/35 group-hover:text-[#D9FF00]/80 transition-colors uppercase">
            {item.label}
          </div>
          <div
            className="text-sm font-semibold text-white/85 group-hover:text-white transition-colors truncate mt-0.5"
            data-testid={`contact-link-${item.id}`}
          >
            {item.val}
          </div>
          <div className="text-[10px] font-mono text-white/30 group-hover:text-[#D9FF00] transition-colors uppercase tracking-wider mt-1">
            {item.cta}
          </div>
        </div>
      </div>

      <ArrowUpRight
        size={16}
        className="text-white/25 group-hover:text-[#D9FF00] transition-colors duration-200 shrink-0 btn-anim-diag"
      />
    </LuxuryCard>
  );
});

// ─── Direct Inbox Contact Form (Grounded Card + Lit Fields + Flying Plane) ──
const ContactForm = memo(function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honey, setHoney] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [planeLaunching, setPlaneLaunching] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [mailtoHref, setMailtoHref] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const launchTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (launchTimerRef.current !== null) window.clearTimeout(launchTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText("kb270102@gmail.com").catch(() => {});
    setCopiedEmail(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 2000);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honey) return; // Honeypot spam trap

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMsg) {
      setStatus("error");
      setMailtoHref(null);
      setErrorMsg("Please fill in your name, email, and message.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus("error");
      setMailtoHref(null);
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const fallbackMailto = `mailto:kb270102@gmail.com?subject=${encodeURIComponent(
      `Portfolio Inquiry from ${trimmedName}`
    )}&body=${encodeURIComponent(
      `Name: ${trimmedName}\nEmail: ${trimmedEmail}\n\n${trimmedMsg}`
    )}`;

    setErrorMsg("");
    setMailtoHref(null);

    // Start the network request immediately in parallel with the paper airplane launch
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);
    const accessKey =
      (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim() ||
      "4b5b6b77-2cda-4754-95ce-0109203c5fda";

    const requestPromise = fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: accessKey,
        name: trimmedName,
        email: trimmedEmail,
        message: trimmedMsg,
        subject: `Portfolio Inquiry from ${trimmedName}`,
        from_name: "Kartik Bhatt Portfolio",
        botcheck: "",
      }),
      signal: controller.signal,
    }).then(async (res) => {
      const data = await res.json().catch(() => null);
      if (res.status >= 500) {
        throw new Error(`HTTP_${res.status}`);
      }
      if (!res.ok || !data || data.success === false || data.success === "false") {
        const msg = typeof data?.message === "string" ? data.message : "";
        throw new Error(msg || "Could not deliver message right now.");
      }
      return data;
    });

    if (!shouldReduceMotion) {
      setPlaneLaunching(true);
      await new Promise<void>((resolve) => {
        launchTimerRef.current = window.setTimeout(resolve, 440);
      });
      setPlaneLaunching(false);
    }

    setStatus("sending");

    try {
      await requestPromise;
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === "AbortError";
      const msg = err instanceof Error ? err.message : "";
      const isServerTimeout = msg.startsWith("HTTP_5");
      setStatus("error");
      setMailtoHref(fallbackMailto);
      setErrorMsg(
        isServerTimeout
          ? `Mail service unavailable (${msg.replace("HTTP_", "")}). Try again shortly or email directly:`
          : isTimeout
          ? "Request timed out. Try again or email directly:"
          : "Delivery failed. Email directly:"
      );
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const fieldClasses =
    "w-full rounded-xl bg-black/55 border border-white/12 px-4 py-2.5 text-sm text-white placeholder:text-white/25 outline-none transition-all duration-200 hover:border-[#D9FF00]/35 hover:bg-white/[0.03] hover:shadow-[0_0_16px_rgba(217,255,0,0.07)] focus:border-[#D9FF00]/80 focus:bg-[#D9FF00]/[0.04] focus:shadow-[0_0_24px_rgba(217,255,0,0.16),inset_0_0_0_1px_rgba(217,255,0,0.22)]";

  return (
    <div className="relative rounded-2xl p-6 sm:p-7 text-left h-full border border-white/10 bg-[#0b0b0b]/90 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="text-[10px] font-mono font-bold tracking-[0.22em] text-[#D9FF00] uppercase">
          Send a Message
        </span>
      </div>

      <AnimatePresence mode="wait">
        {status === "sent" ? (
          <motion.div
            key="sent"
            initial={shouldReduceMotion ? undefined : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE_DECEL }}
            className="flex-1 flex flex-col items-center justify-center text-center py-6 gap-3"
          >
            <div className="p-3 rounded-2xl bg-[#D9FF00]/10 border border-[#D9FF00]/35 text-[#D9FF00]">
              <CheckCircle2 size={26} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Message Sent</h3>
              <p className="text-xs text-white/60 mt-1 max-w-xs">
                Thanks for reaching out. Your note is on its way straight to my inbox.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-widest uppercase text-[#D9FF00] hover:underline cursor-pointer group"
            >
              <RotateCw size={11} className="btn-anim-spin" />
              <span>Send another note</span>
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={shouldReduceMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="flex flex-col gap-3.5 flex-1"
            noValidate
            data-testid="contact-form"
          >
            {/* Hidden honeypot field */}
            <input
              type="text"
              name="_honey"
              value={honey}
              onChange={(e) => setHoney(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="group">
                <label
                  htmlFor="contact-name"
                  className="block text-[9px] font-mono font-bold tracking-[0.18em] text-white/45 group-hover:text-white/75 group-focus-within:text-[#D9FF00] uppercase mb-1.5 transition-colors"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className={fieldClasses}
                />
              </div>

              <div className="group">
                <label
                  htmlFor="contact-email"
                  className="block text-[9px] font-mono font-bold tracking-[0.18em] text-white/45 group-hover:text-white/75 group-focus-within:text-[#D9FF00] uppercase mb-1.5 transition-colors"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className={fieldClasses}
                />
              </div>
            </div>

            <div className="flex-1 flex flex-col group">
              <label
                htmlFor="contact-message"
                className="block text-[9px] font-mono font-bold tracking-[0.18em] text-white/45 group-hover:text-white/75 group-focus-within:text-[#D9FF00] uppercase mb-1.5 transition-colors"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="So, what are we thinking to build?"
                className={`${fieldClasses} flex-1 min-h-[84px] max-h-[130px] resize-none`}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
              <div className="min-h-[18px] flex flex-wrap items-center gap-2">
                {status === "error" && (
                  <div className="text-[11px] text-rose-400 flex flex-wrap items-center gap-x-2 gap-y-1" role="alert">
                    <span className="inline-flex items-center gap-1.5">
                      <AlertCircle size={13} className="shrink-0" />
                      <span>{errorMsg}</span>
                    </span>
                    {mailtoHref && (
                      <a
                        href={mailtoHref}
                        className="inline-flex items-center gap-1 text-[#D9FF00] underline hover:text-white transition-colors whitespace-nowrap group"
                      >
                        <span>Open Email App</span>
                        <ArrowUpRight size={12} className="btn-anim-diag" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 text-white/75 hover:text-[#D9FF00] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copiedEmail ? <Check size={12} className="text-[#D9FF00]" /> : <Copy size={12} />}
                      <span>{copiedEmail ? "Copied!" : "Copy Email"}</span>
                    </button>
                  </div>
                )}
              </div>

              <MagneticPull strength={0.2}>
                <motion.button
                  type="submit"
                  disabled={status === "sending" || planeLaunching}
                  whileHover={shouldReduceMotion || status === "sending" ? undefined : { scale: 1.02 }}
                  whileTap={shouldReduceMotion || status === "sending" ? undefined : { scale: 0.97 }}
                  transition={SPRING_SNAPPY}
                  className="group relative overflow-hidden bg-[#D9FF00] text-black hover:bg-[#cbf000] hover:shadow-[0_0_28px_rgba(217,255,0,0.34)] disabled:opacity-75 disabled:cursor-not-allowed font-bold text-xs uppercase tracking-wider px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(217,255,0,0.2)] transition-[background-color,box-shadow] shrink-0 cursor-pointer"
                  data-testid="contact-submit-btn"
                >
                  {status === "sending" ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <span>{planeLaunching ? "Launching..." : "Send Message"}</span>
                      <motion.span
                        className={`inline-flex items-center justify-center ${!planeLaunching && !shouldReduceMotion ? "btn-anim-plane" : ""}`}
                        animate={
                          planeLaunching && !shouldReduceMotion
                            ? {
                                x: [0, -5, 46],
                                y: [0, 4, -38],
                                rotate: [0, -14, -10],
                                scale: [1, 0.95, 0.65],
                                opacity: [1, 1, 0],
                              }
                            : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }
                        }
                        transition={
                          planeLaunching
                            ? { duration: 0.48, times: [0, 0.22, 1], ease: [0.22, 1, 0.36, 1] }
                            : { duration: 0.2, ease: EASE_DECEL }
                        }
                      >
                        <Send size={13} />
                      </motion.span>
                    </>
                  )}
                </motion.button>
              </MagneticPull>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
});

// ─── Hero Cycling Role Accent ─────────────────────────────────────────────────
const HERO_ROLES = [
  "Power Platform Automation",
  "Copilot Studio AI Agents",
  "Enterprise Knowledge Systems",
  "Lean Six Sigma Optimization",
] as const;

const HeroRoleTicker = memo(function HeroRoleTicker() {
  const [idx, setIdx] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % HERO_ROLES.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <div className="mt-4 h-6 overflow-hidden flex items-center gap-2.5" aria-live="polite">
      <span className="w-1.5 h-1.5 rounded-full bg-[#D9FF00] shrink-0" style={{ animation: "dotblink 2s ease-in-out infinite" }} />
      <AnimatePresence mode="wait">
        <motion.span
          key={HERO_ROLES[idx]}
          initial={reduced ? undefined : { y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? undefined : { y: -14, opacity: 0 }}
          transition={{ duration: 0.36, ease: EASE_DECEL }}
          className="text-xs sm:text-[13px] font-mono font-bold tracking-[0.2em] uppercase text-[#D9FF00]"
        >
          {HERO_ROLES[idx]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
});

// ─── Certification Badge Component ────────────────────────────────────────────
function CertificationBadge({
  cert, hovered, dimmed, offset, onSelect,
}: {
  cert: typeof certifications[number];
  hovered: boolean;
  dimmed: boolean;
  offset: number;
  onSelect: (cert: typeof certifications[number]) => void;
}) {
  const { accent, name, issuer, image } = cert;
  const shouldReduceMotion = useReducedMotion();

  const badgeVisual = image ? (
    <img
      src={image}
      alt={`${issuer} credential: ${name}`}
      loading="eager"
      decoding="async"
      className={`w-full h-full object-contain ${cert.id === "mckinsey-forward" ? "rounded-xl" : ""}`}
      style={{ filter: hovered ? `drop-shadow(0 0 18px ${accent}85)` : "none" }}
    />
  ) : (
    <div className="w-full h-full flex items-center justify-center font-bold text-xs" style={{ color: accent }}>
      {name}
    </div>
  );

  return (
    <motion.div
      className="relative shrink-0 select-none flex items-center justify-center w-[clamp(58px,7.3vw,110px)] h-[clamp(62px,8vw,122px)]"
      style={{ zIndex: hovered ? 40 : 10 }}
      animate={shouldReduceMotion ? undefined : {
        x: offset,
        scale: hovered ? 1.18 : 1,
        y: hovered ? -8 : 0,
        opacity: dimmed ? 0.35 : 1,
      }}
      transition={SPRING_BOUNCY}
      data-hover
    >
      <button
        type="button"
        onClick={() => onSelect(cert)}
        aria-label={`View ${issuer} ${name} credential details`}
        className="w-full h-full flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#D9FF00] rounded-xl cursor-pointer"
      >
        {badgeVisual}
      </button>
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15, ease: EASE_DECEL }}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-max text-center pointer-events-none bg-black/95 px-3 py-1.5 rounded-lg border border-white/12 shadow-xl z-50"
          >
            <div className="text-[10px] font-black tracking-widest uppercase" style={{ color: accent }}>{issuer}</div>
            <div className="text-[9px] font-medium text-white/75">{name}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const CertificationsRow = memo(function CertificationsRow({
  onSelectCert,
}: {
  onSelectCert: (cert: typeof certifications[number]) => void;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? "visible" : "hidden"}
      whileInView="visible"
      viewport={{ once: false, amount: 0.14 }}
      className="relative w-full max-w-7xl mx-auto mt-2"
    >
      {/* Pure transparent single-line track — all certifications unfurl in a slow flowy ribbon wave */}
      <div className="relative z-10 flex flex-nowrap items-center justify-between gap-2 sm:gap-2.5 md:gap-3 py-10 sm:py-12 overflow-x-auto sm:overflow-visible no-scrollbar">
        {certifications.map((cert, i) => {
          const hovered = hoverIdx === i;
          const dimmed  = hoverIdx !== null && !hovered;
          const offset  = hoverIdx === null ? 0 : i < hoverIdx ? -6 : i > hoverIdx ? 6 : 0;
          const waveY   = Math.round(Math.sin(i * 1.15) * 38);
          const waveRot = Number((Math.cos(i * 1.15) * 10).toFixed(2));
          return (
            <motion.div
              key={cert.id}
              variants={
                shouldReduceMotion
                  ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
                  : {
                      hidden: {
                        opacity: 0,
                        x: 72,
                        y: waveY,
                        rotate: waveRot,
                        scale: 0.82,
                        transition: { duration: 0.25 },
                      },
                      visible: {
                        opacity: 1,
                        x: 0,
                        y: 0,
                        rotate: 0,
                        scale: 1,
                        transition: {
                          duration: 1.12,
                          delay: i * 0.095,
                          ease: EASE_DECEL,
                        },
                      },
                    }
              }
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="shrink-0 p-1 will-change-transform"
            >
              <CertificationBadge
                cert={cert}
                hovered={hovered}
                dimmed={dimmed}
                offset={offset}
                onSelect={onSelectCert}
              />
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
});

// ─── Main Application Component ───────────────────────────────────────────────
export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCert, setSelectedCert] = useState<typeof certifications[number] | null>(null);
  const [resumeDownloading, setResumeDownloading] = useState(false);
  const resumeTimerRef = useRef<number | null>(null);
  const heroNameRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleResumeClick = useCallback(() => {
    setResumeDownloading(true);
    if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => setResumeDownloading(false), 950);
  }, []);

  const handleHeroNameMove = useCallback((e: React.MouseEvent<HTMLSpanElement>) => {
    const el = heroNameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--torch-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--torch-y", `${e.clientY - rect.top}px`);
    el.style.setProperty("--torch-opacity", "1");
  }, []);

  const handleHeroNameLeave = useCallback(() => {
    const el = heroNameRef.current;
    if (!el) return;
    el.style.setProperty("--torch-opacity", "0");
  }, []);

  const shouldReduceMotion = useReducedMotion();

  // Desktop check for project scroller
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const pinProjects = isDesktop && !shouldReduceMotion;

  const { scrollY } = useScroll();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroTextY = useTransform(heroProgress, [0, 1], [0, shouldReduceMotion ? 0 : -90]);
  const heroTextOpacity = useTransform(heroProgress, [0, 0.75], [1, shouldReduceMotion ? 1 : 0]);
  const heroPhotoY = useTransform(heroProgress, [0, 1], [0, shouldReduceMotion ? 0 : 70]);
  const heroPhotoScale = useTransform(heroProgress, [0, 1], [1, shouldReduceMotion ? 1 : 0.93]);

  // Scroll cue: starts fading out as soon as user begins scrolling, completely gone & hidden by 160px
  // (when Section 01 About Me and its 01 line animation are reached / complete)
  const scrollCueOpacity = useTransform(scrollY, [0, 40, 160], [1, 0.4, 0]);
  const scrollCueDisplay = useTransform(scrollY, (v) => (v >= 160 ? "none" : "flex"));

  // Contact headline: bold two-line masthead settles horizontally from opposite edges on arrival
  const contactRef = useRef<HTMLElement>(null);
  const { scrollYProgress: contactProgress } = useScroll({
    target: contactRef,
    offset: ["start 0.95", "start 0.35"],
  });
  const contactX1 = useTransform(contactProgress, [0, 1], [shouldReduceMotion ? 0 : -56, 0]);
  const contactX2 = useTransform(contactProgress, [0, 1], [shouldReduceMotion ? 0 : 56, 0]);
  const contactOpacity = useTransform(contactProgress, [0, 0.55], [shouldReduceMotion ? 1 : 0.15, 1]);

  // Subtle interactive 3D portrait mouse tilt
  const portraitMouseX = useMotionValue(0);
  const portraitMouseY = useMotionValue(0);
  const tiltX = useSpring(useTransform(portraitMouseY, [-0.5, 0.5], [3, -3]), { stiffness: 120, damping: 20 });
  const tiltY = useSpring(useTransform(portraitMouseX, [-0.5, 0.5], [-4, 4]), { stiffness: 120, damping: 20 });

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    portraitMouseX.set(x);
    portraitMouseY.set(y);
  };

  const handleHeroMouseLeave = () => {
    portraitMouseX.set(0);
    portraitMouseY.set(0);
  };

  // Tick clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  // Track scroll position for docked → de-docked navbar transition
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 36);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedProject) setSelectedProject(null);
        if (selectedCert) setSelectedCert(null);
        if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject, selectedCert, mobileMenuOpen]);

  const handleLoadComplete = useCallback(() => setLoaded(true), []);

  const handleAnchorClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollToElementId(href, 68);
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans overflow-x-clip selection:bg-[#D9FF00] selection:text-black">
      <style>{`
        @media (pointer: fine) { *, *::before, *::after { cursor: none !important; } }
        @keyframes dotblink { 0%,100% { opacity:1; } 50% { opacity:0.2; } }
        .hero-torch-overlay {
          color: transparent;
          -webkit-background-clip: text;
          background-clip: text;
          background-image: radial-gradient(
            circle 115px at var(--torch-x, 50%) var(--torch-y, 50%),
            #D9FF00 0%,
            rgba(217, 255, 0, 0.72) 34%,
            rgba(217, 255, 0, 0.14) 62%,
            transparent 82%
          );
          opacity: var(--torch-opacity, 0);
          transition: opacity 0.25s ease;
        }
        @keyframes btnNudgeRight {
          0%, 100% { transform: translateX(0); }
          42% { transform: translateX(5px); }
        }
        @keyframes btnNudgeUp {
          0%, 100% { transform: translateY(0); }
          42% { transform: translateY(-4px); }
        }
        @keyframes btnPopDiag {
          0%, 100% { transform: translate(0, 0); }
          42% { transform: translate(3.5px, -3.5px); }
        }
        @keyframes btnMailPulse {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          38% { transform: translateY(-2.5px) rotate(-10deg) scale(1.1); }
          70% { transform: translateY(0.5px) rotate(4deg) scale(1.02); }
        }
        @keyframes btnPlaneHover {
          0%, 100% { transform: translate(0, 0) rotate(0deg) scale(1); }
          42% { transform: translate(5px, -4.5px) rotate(-10deg) scale(1.1); }
        }
        @keyframes btnSpinOnce {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes resumeArrowLoop {
          0% { transform: translateY(0); opacity: 1; }
          36% { transform: translateY(15px); opacity: 0; }
          37% { transform: translateY(-15px); opacity: 0; }
          76% { transform: translateY(0); opacity: 1; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .group:hover .btn-anim-right { animation: btnNudgeRight 0.52s cubic-bezier(0.16, 1, 0.3, 1); }
          .group:hover .btn-anim-up { animation: btnNudgeUp 0.52s cubic-bezier(0.16, 1, 0.3, 1); }
          .group:hover .btn-anim-diag { animation: btnPopDiag 0.52s cubic-bezier(0.16, 1, 0.3, 1); }
          .group:hover .btn-anim-mail { animation: btnMailPulse 0.56s cubic-bezier(0.16, 1, 0.3, 1); }
          .group:hover .btn-anim-plane { animation: btnPlaneHover 0.58s cubic-bezier(0.16, 1, 0.3, 1); }
          .group:hover .btn-anim-spin { animation: btnSpinOnce 0.55s cubic-bezier(0.16, 1, 0.3, 1); }
          .group:hover .resume-arrow-anim { animation: resumeArrowLoop 0.95s cubic-bezier(0.45, 0, 0.55, 1) infinite; }
          .resume-arrow-playing { animation: resumeArrowLoop 0.95s cubic-bezier(0.45, 0, 0.55, 1) 1; }
        }
        section[id] { scroll-margin-top: 68px; }
        body { background: #050505; }
        h1, h2, h3 { font-family: 'Plus Jakarta Sans', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
      `}</style>

      {/* Weighted Inertia Smooth Scroll + CountUp Scroll Gate */}
      <WeightedSmoothScroll />

      {/* Custom Cursor with magnetic behavior */}
      <div className="hidden md:block"><CustomCursor /></div>

      {/* Cinematic Editorial Preloader (Real Preloading & Font Warm-up) */}
      <LoadingScreen onComplete={handleLoadComplete} />

      {/* Top Scroll Progress Indicator */}
      <ScrollProgressBar />

      {/*
        PRE-WARMED DOM ARCHITECTURE:
        The site DOM is mounted immediately from frame 0 beneath the preloader overlay.
        Fonts, stylesheets, SVGs, charts, and layout calculations are already completely
        warm and measured before the preloader lifts, giving a locked 60fps stutter-free
        experience from the very first frame.
      */}
      <div className="overflow-x-clip w-full relative">
        <ParallaxBackground />

        {/* ══════════════════════════════════════════════════
            TOP BAR CONTRACT: Stable links, smooth glass pop-out on scroll (no squishing)
        ══════════════════════════════════════════════════ */}
        <motion.header
          initial={{ y: -24, opacity: 0 }}
          animate={loaded ? { y: 0, opacity: 1 } : { y: -24, opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE_DECEL }}
          className="fixed top-0 left-0 right-0 z-[900] flex flex-col items-center pointer-events-none px-[16px] md:px-[40px]"
        >
          {/* Exactly 8px wider on left and right than max-w-7xl (1280px) section tiles */}
          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    y: scrolled ? 10 : 0,
                    borderRadius: scrolled ? 14 : 0,
                  }
            }
            transition={{ duration: 0.34, ease: EASE_DECEL }}
            className={[
              "pointer-events-auto w-full max-w-[1296px] border transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 will-change-transform",
              scrolled ? "backdrop-blur-2xl" : "backdrop-blur-md",
            ].join(" ")}
            style={{
              background: scrolled ? "rgba(12, 12, 14, 0.56)" : "rgba(5, 5, 5, 0.36)",
              borderTopColor: scrolled ? "rgba(255,255,255,0.16)" : "transparent",
              borderLeftColor: scrolled ? "rgba(255,255,255,0.13)" : "transparent",
              borderRightColor: scrolled ? "rgba(255,255,255,0.13)" : "transparent",
              borderBottomColor: scrolled ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.08)",
              boxShadow: scrolled
                ? "0 18px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)"
                : "none",
            }}
          >
            <nav
              className="flex items-center justify-between w-full h-14 px-4 md:px-5"
              aria-label="Primary Navigation"
            >
            {/* Zone 1: Single element wordmark */}
            <a
              href="#"
              onClick={(e) => handleAnchorClick(e, "#")}
              className="flex items-center gap-2.5 group focus-visible:outline-none shrink-0"
              aria-label="Kartik Bhatt Home"
            >
              <img
                src="/favicon.png"
                alt="KB logo"
                className="w-6 h-6 rounded-full object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
              />
              <span className="font-extrabold tracking-tight text-sm uppercase group-hover:text-[#D9FF00] transition-colors">
                kartik.bhatt
              </span>
            </a>

            {/* Zone 2: Canonical Navigation Links for Desktop */}
            <div className="hidden lg:flex items-center gap-5 xl:gap-7 text-[11px] font-bold tracking-wider uppercase">
              {navLinks.map(link => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href)}
                  whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                  transition={{ duration: 0.15, ease: EASE_DECEL }}
                  className="text-white/60 hover:text-[#D9FF00] transition-colors relative py-1 focus-visible:outline-none whitespace-nowrap"
                >
                  {link.label}
                </motion.a>
              ))}
            </div>

            {/* Zone 3: Primary action + Mobile menu trigger */}
            <div className="flex items-center gap-3 shrink-0">
              <motion.a
                href="/Resume.pdf"
                download="Kartik_Bhatt_Resume.pdf"
                target="_blank"
                rel="noreferrer"
                onClick={handleResumeClick}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                transition={SPRING_SNAPPY}
                className="group bg-[#D9FF00] text-black px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase flex items-center gap-1.5 hover:bg-[#cbf000] shadow-[0_0_20px_rgba(217,255,0,0.25)] hover:shadow-[0_0_28px_rgba(217,255,0,0.38)] transition-[background-color,box-shadow] focus-visible:outline-none"
                data-testid="download-resume-btn"
              >
                <span>Resume</span>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <defs>
                    <clipPath id="resume-arrow-clip">
                      <rect x="2" y="1" width="20" height="16.5" />
                    </clipPath>
                  </defs>
                  <g clipPath="url(#resume-arrow-clip)">
                    <g className={resumeDownloading && !shouldReduceMotion ? "resume-arrow-playing" : "resume-arrow-anim"}>
                      <path d="M12 3v12" />
                      <path d="m7 10 5 5 5-5" />
                    </g>
                  </g>
                  <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                </svg>
              </motion.a>

              {/* Mobile toggle button (shown on < lg) */}
              <motion.button
                onClick={() => setMobileMenuOpen(prev => !prev)}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
                className="lg:hidden p-2 rounded-xl border border-white/10 text-white/70 hover:text-white hover:border-[#D9FF00]/40 transition-colors focus-visible:outline-none"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                data-testid="mobile-menu-btn"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </motion.button>
            </div>
          </nav>
          </motion.div>

          {/* Mobile Navigation Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.15, ease: EASE_EXIT } }}
                transition={SPRING_SNAPPY}
                className="pointer-events-auto lg:hidden mt-2 w-[92%] max-w-md p-4 rounded-2xl bg-[#0a0a0a]/95 border border-white/10 backdrop-blur-2xl shadow-2xl flex flex-col gap-1.5 max-h-[80vh] overflow-y-auto"
              >
                {navLinks.map((link, idx) => (
                  <motion.a
                    key={link.label}
                    href={link.href}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03, duration: 0.2, ease: EASE_DECEL }}
                    onClick={(e) => handleAnchorClick(e, link.href)}
                    className="text-sm font-semibold tracking-wide text-white/75 hover:text-[#D9FF00] py-2.5 px-3 rounded-lg hover:bg-white/5 border-b border-white/5 flex items-center justify-between transition-colors"
                  >
                    <span>{link.label}</span>
                    <ChevronRight size={14} className="text-white/30" />
                  </motion.a>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.header>

        {/* ══════════════════════════════════════════════════
            HERO SECTION (Theatrical Stagger, Masked Text, 3D Tilt Portrait)
        ══════════════════════════════════════════════════ */}
        <main className="overflow-x-clip w-full">
          <section
            ref={heroRef}
            onMouseMove={handleHeroMouseMove}
            onMouseLeave={handleHeroMouseLeave}
            className="relative min-h-[100dvh] pt-24 md:pt-28 pb-20 md:pb-24 px-6 md:px-12 max-w-7xl mx-auto flex items-center justify-center"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
              {/* Left column (Text & Actions) — drifts up and fades as you scroll away */}
              <motion.div
                style={{ y: heroTextY, opacity: heroTextOpacity }}
                className="lg:col-span-7 flex flex-col justify-center py-2"
              >
                <div>
                  {/* Clean Eyebrow with kinetic line reveal */}
                  <motion.div
                    className="flex items-center gap-3 mb-4"
                    initial={{ opacity: 0, x: -20 }}
                    animate={loaded ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                    transition={{ duration: 0.5, ease: EASE_DECEL, delay: 0.1 }}
                  >
                    <div className="w-8 h-px bg-[#D9FF00]" />
                    <span className="text-xs font-mono font-bold tracking-[0.25em] text-[#D9FF00] uppercase">
                      Portfolio // Kartik Bhatt
                    </span>
                  </motion.div>

                  {/* Main Typography with masked slide-up reveal + cursor-tracked green torch clipped to letters */}
                  <div className="overflow-visible">
                    <motion.h1
                      className="text-[72px] sm:text-[98px] md:text-[118px] lg:text-[128px] font-black leading-[0.88] tracking-tighter text-white"
                      initial={{ y: 40, opacity: 0 }}
                      animate={loaded ? { y: 0, opacity: 1 } : { y: 40, opacity: 0 }}
                      transition={{ duration: 0.65, ease: EASE_DECEL, delay: 0.15 }}
                    >
                      <span
                        ref={heroNameRef}
                        onMouseMove={shouldReduceMotion ? undefined : handleHeroNameMove}
                        onMouseLeave={shouldReduceMotion ? undefined : handleHeroNameLeave}
                        className="relative inline-block select-none"
                      >
                        <span className="block">
                          kartik<br />
                          <span>bhatt</span>
                          <span
                            className="text-[#D9FF00]"
                            style={shouldReduceMotion ? undefined : { animation: "dotblink 1.4s ease-in-out infinite" }}
                          >
                            _
                          </span>
                        </span>
                        {!shouldReduceMotion && (
                          <span
                            aria-hidden="true"
                            className="hero-torch-overlay absolute inset-0 pointer-events-none block"
                          >
                            kartik<br />
                            <span>bhatt</span>
                            <span className="text-transparent">_</span>
                          </span>
                        )}
                      </span>
                    </motion.h1>
                  </div>

                  {/* Cycling specialization ticker */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={loaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{ duration: 0.5, ease: EASE_DECEL, delay: 0.25 }}
                  >
                    <HeroRoleTicker />
                  </motion.div>

                  {/* Professional Bio */}
                  <motion.p
                    className="mt-4 md:mt-5 text-base sm:text-lg md:text-xl text-white/85 font-normal leading-relaxed max-w-xl"
                    initial={{ opacity: 0, y: 15 }}
                    animate={loaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
                    transition={{ duration: 0.6, ease: EASE_DECEL, delay: 0.3 }}
                  >
                    Business Associate at <span className="text-white font-semibold">KPMG</span> specializing in enterprise
                    Power Platform automation, Copilot Studio agents, and knowledge repository ecosystems across 13 global sectors.
                  </motion.p>

                  {/* Quantified Metrics Ribbon - seamlessly connected to bio with clean formal spacing */}
                  <motion.div
                    className="mt-6 sm:mt-7 flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-[13px] font-semibold text-white/50 tracking-wider uppercase font-mono"
                    initial={{ opacity: 0, y: 15 }}
                    animate={loaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
                    transition={{ duration: 0.6, ease: EASE_DECEL, delay: 0.4 }}
                  >
                    <span className="text-[#D9FF00] font-bold">2,000+ Hours Saved</span>
                    <span className="text-white/20">·</span>
                    <span className="text-white/85 font-bold">30,000+ Assets Catalogued</span>
                    <span className="text-white/20">·</span>
                    <span className="text-[#D9FF00] font-bold">5× Honors Won</span>
                  </motion.div>

                  {/* Interactive Buttons */}
                  <motion.div
                    className="mt-8 flex flex-wrap items-center gap-4"
                    initial={{ opacity: 0, y: 15 }}
                    animate={loaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
                    transition={{ duration: 0.6, ease: EASE_DECEL, delay: 0.5 }}
                  >
                    <MagneticPull strength={0.22}>
                      <motion.a
                        href="#work"
                        onClick={(e) => handleAnchorClick(e, "#work")}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                        transition={SPRING_SNAPPY}
                        className="px-7 py-3.5 rounded-xl bg-[#D9FF00] hover:bg-[#cbf000] text-black shadow-[0_0_24px_rgba(217,255,0,0.22)] hover:shadow-[0_0_34px_rgba(217,255,0,0.38)] font-bold text-xs uppercase tracking-wider transition-[background-color,box-shadow] flex items-center gap-2 group"
                      >
                        <span>Explore Projects</span>
                        <ArrowRight size={14} className="btn-anim-right" />
                      </motion.a>
                    </MagneticPull>
                    <MagneticPull strength={0.22}>
                      <motion.a
                        href="#contact"
                        onClick={(e) => handleAnchorClick(e, "#contact")}
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                        transition={SPRING_SNAPPY}
                        className="px-7 py-3.5 rounded-xl border border-white/15 hover:border-[#D9FF00]/45 hover:bg-white/[0.04] text-white/90 hover:text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-2 group"
                      >
                        <span>Get in Touch</span>
                        <Mail size={13} className="text-white/60 group-hover:text-[#D9FF00] transition-colors duration-200 btn-anim-mail" />
                      </motion.a>
                    </MagneticPull>
                  </motion.div>
                </div>
              </motion.div>

              {/* Right column: Black & White Photo — scroll parallax wrapper + mouse-tilt inner */}
              <motion.div
                className="lg:col-span-5 flex flex-col items-center justify-center"
                style={{ y: heroPhotoY, scale: heroPhotoScale }}
              >
                <motion.div
                  className="w-full flex flex-col flex-1"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={loaded ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.7, ease: EASE_DECEL, delay: 0.25 }}
                  style={shouldReduceMotion ? undefined : { rotateX: tiltX, rotateY: tiltY, transformPerspective: 800 }}
                >
                  <motion.div
                    animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
                    transition={shouldReduceMotion ? undefined : { duration: 6.2, repeat: Infinity, ease: "easeInOut" }}
                    className="relative w-full h-[440px] sm:h-[480px] md:h-[500px] lg:h-[520px] max-h-[62vh] border border-white/15 rounded-3xl overflow-hidden bg-[#111111] shadow-[0_0_50px_rgba(217,255,0,0.06)] group"
                  >
                    <motion.img
                      src="/profile.jpg"
                      alt="Portrait of Kartik Bhatt"
                      loading="eager"
                      animate={shouldReduceMotion ? undefined : { scale: [1, 1.028, 1] }}
                      transition={shouldReduceMotion ? undefined : { duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-0 w-full h-full object-cover filter grayscale contrast-110 brightness-100 transition-transform duration-700 group-hover:scale-105 will-change-transform"
                    />
                    <div className="absolute bottom-6 left-6 z-20">
                      <div className="flex items-center gap-2.5 bg-black/80 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-xl shadow-lg">
                        <div className="w-2 h-2 bg-[#D9FF00] rounded-full animate-pulse" />
                        <span className="text-[10px] font-bold tracking-widest uppercase text-white font-mono">
                          KPMG · BUSINESS ASSOCIATE
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>

            {/* Scroll cue — centered and clearly visible in the initial viewport */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: scrollCueOpacity,
                display: scrollCueDisplay,
              }}
              className="flex absolute bottom-6 md:bottom-8 lg:bottom-9 left-1/2 -translate-x-1/2 flex-col items-center gap-2 pointer-events-none select-none z-20"
            >
              <span className="text-[10px] font-mono font-bold tracking-[0.25em] text-white/50 uppercase">
                Scroll
              </span>
              <div className="w-5 h-8 rounded-full border border-white/25 bg-white/[0.04] flex items-start justify-center p-1 backdrop-blur-sm shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
                <motion.div
                  animate={{
                    y: [0, 13, 0],
                    opacity: [1, 0.4, 1],
                  }}
                  transition={{
                    duration: 2.0,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="w-1.5 h-1.5 rounded-full bg-[#D9FF00] shadow-[0_0_8px_#D9FF00]"
                />
              </div>
            </motion.div>
          </section>

          {/* ══════════════════════════════════════════════════
              01. ABOUT (Unboxed Narrative & Clean Executive Summary)
          ══════════════════════════════════════════════════ */}
          <section id="about" className="py-16 md:py-20 px-6 md:px-12 border-b border-white/5 overflow-hidden">
            <div className="max-w-7xl mx-auto">
              <SectionHeading
                num="01"
                title="About Me"
                subtitle="Turning fragmented spreadsheets and manual administrative bottlenecks into resilient, self-healing automation systems."
              />

              {/* Quantitative proof ribbon */}
              <div className="mb-14">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                  {storyMetrics.map((stat, i) => {
                    const networkConfig = ACTIVE_STAT_NETWORKS[stat.label];
                    const tileCard = (
                      <LuxuryCard className="p-6 flex flex-col justify-between h-full group relative">
                        {networkConfig && (
                          <span
                            aria-hidden="true"
                            className="absolute top-3.5 right-3.5 w-1.5 h-1.5 rounded-full bg-white/15 group-hover:bg-[#D9FF00]/70 transition-colors"
                          />
                        )}
                        <div className="text-3xl md:text-4xl font-mono font-black tracking-tight tabular-nums text-white group-hover:text-[#D9FF00] transition-colors">
                          <CountUp value={stat.val} />
                        </div>
                        <div className="mt-2">
                          <div className="text-[10px] font-mono font-bold tracking-wider text-[#D9FF00] uppercase">
                            {stat.label}
                          </div>
                          <div className="text-[9px] text-white/50 uppercase tracking-wide mt-0.5">
                            {stat.sub}
                          </div>
                        </div>
                      </LuxuryCard>
                    );

                    return (
                      <ScrollReveal key={stat.label} delay={i * 0.04} className="h-full">
                        {networkConfig ? (
                          <StatNodeNetwork config={networkConfig}>
                            {tileCard}
                          </StatNodeNetwork>
                        ) : (
                          tileCard
                        )}
                      </ScrollReveal>
                    );
                  })}
                </div>
                <p
                  className="mt-2.5 text-right text-[9px] font-mono tracking-[0.22em] text-white/25 uppercase select-none"
                  aria-hidden="true"
                >
                  <span className="hidden md:inline">Hover any tile to know more</span>
                  <span className="md:hidden">Tap any tile to know more</span>
                </p>
              </div>

              {/* Equal-Height Unboxed Narrative & Executive Summary Block */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Left text column - Unified narrative with matching height */}
                <ScrollReveal direction="left" className="lg:col-span-7 flex flex-col h-full">
                  <div className="text-white/80 text-base md:text-[17px] font-light leading-relaxed space-y-6 flex-grow">
                    {/* Unified paragraph container with consistent font sizes */}
                    <div className="space-y-5">
                      <ScrollWords
                        className="text-white"
                        segments={[
                          { text: "Across three continuous years at " },
                          { text: "KPMG", className: "text-white font-medium" },
                          { text: " and " },
                          { text: "GlobalLogic", className: "text-white font-medium" },
                          { text: ", my focus has been consistent: replacing fragmented, high-friction manual operations with automated, auditable, enterprise-grade architectures." },
                        ]}
                      />
                      <ScrollWords
                        className="text-white"
                        segments={[
                          { text: "Whether orchestrating end-to-end Power Apps harvesting workflows that reclaim 1,500+ hours annually, or developing Copilot Studio agents that summarize deliverables against KPMG taxonomy standards, I bridge technical capability with measurable efficiency." },
                        ]}
                      />
                    </div>
                    <div className="space-y-5">
                      <ScrollWords
                        className="text-white"
                        segments={[
                          { text: "Certified in Microsoft Azure AI, Oracle Agentic AI, and Lean Six Sigma, I build solutions designed for production stability, data compliance, and reliable operational adoption across global practice teams." },
                        ]}
                      />
                      <ScrollWords
                        className="text-white"
                        segments={[
                          { text: "Specialized in automating complex enterprise approval cycles, designing high-adoption SharePoint knowledge catalogs, and transforming disparate spreadsheets into centralized, self-updating data backbones." },
                        ]}
                      />
                    </div>
                  </div>
                </ScrollReveal>

                {/* Right executive summary card (Clean table, zero status bit, matching height) */}
                <ScrollReveal direction="right" className="lg:col-span-5 flex flex-col h-full">
                  <LuxuryCard className="p-8 md:p-9 h-full flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-mono font-bold tracking-[0.2em] text-[#D9FF00] uppercase mb-5 flex items-center justify-between">
                        <span>Executive Summary</span>
                        <span className="text-white/40 font-normal">Profile</span>
                      </div>
                      <div className="space-y-1">
                        {[
                          { l: "NAME",         v: "Kartik Bhatt" },
                          { l: "ORGANIZATION", v: "KPMG" },
                          { l: "ROLE",         v: "Business Associate" },
                          { l: "PRACTICE",     v: "13 Global Sectors" },
                          { l: "LOCATION",     v: "Delhi NCR, India" },
                          { l: "ACADEMIA",     v: "BCA Computer Science (9.3/10)" },
                          { l: "RANK",         v: "Top 1% Cohort Distinction" },
                        ].map(item => (
                          <div key={item.l} className="flex justify-between items-center py-2.5 border-b border-white/5 text-sm gap-2">
                            <span className="text-[10px] font-mono font-bold text-white/50 tracking-[0.15em] uppercase shrink-0">{item.l}</span>
                            <span className="font-medium text-white/95 text-right">{item.v}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </LuxuryCard>
                </ScrollReveal>
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════
              02. EXPERIENCE (Updated Roles & Top Right Tags)
          ══════════════════════════════════════════════════ */}
          <section id="experience" className="py-20 md:py-24 px-6 md:px-12 border-b border-white/5 overflow-hidden">
            <div className="max-w-7xl mx-auto">
              <SectionHeading
                num="02"
                title="Experience"
                subtitle="Chronology of technical execution, workflow automation, and multi-year delivery across premier enterprise firms."
              />

              <div className="space-y-8">
                {/* Organization 1: KPMG */}
                <ScrollReveal direction="up">
                  <LuxuryCard className="p-8 md:p-10">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-6 mb-8 border-b border-white/10">
                      <div>
                        <div className="text-xs font-mono font-bold text-[#D9FF00] tracking-widest uppercase mb-1">
                          Current Arena · May 2024 — Present
                        </div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-3xl font-black tracking-tight text-white">
                            KPMG
                          </h3>
                          <img
                            src="/kpmg.svg"
                            alt="KPMG"
                            className="h-6 w-auto object-contain rounded shrink-0"
                          />
                        </div>
                        <div className="text-xs font-mono text-white/40 mt-1 uppercase">
                          Gurugram, Haryana · {calcTenure(new Date(2024, 4, 1), now)} Tenure
                        </div>
                      </div>

                      {/* Requested tag on top right */}
                      <div className="text-xs font-mono text-[#D9FF00] bg-[#D9FF00]/10 px-3.5 py-1.5 rounded-lg border border-[#D9FF00]/25 font-bold uppercase tracking-wider self-start sm:self-auto shadow-sm">
                        Knowledge Management
                      </div>
                    </div>

                    {/* Roles */}
                    <div className="space-y-8">
                      {/* Current Role */}
                      <TimelineRole accent="#D9FF00">
                        <span className="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-[#D9FF00] shadow-[0_0_10px_#D9FF00]" />
                        <h4 className="text-xl font-bold text-white mb-1">Business Associate</h4>
                        <div className="text-xs font-mono text-white/50 mb-3 uppercase tracking-wider">
                          October 2026 — Present
                        </div>
                        <p className="text-white/70 text-sm leading-relaxed mb-4 font-light">
                          Managing knowledge management operations, stakeholder coordination, and Power Platform automation across global accounts.
                        </p>
                        <ul className="space-y-2.5">
                          {[
                            {
                              text: "Expanded scope across Power Platform and modern SharePoint Online ecosystem",
                              icon: <SharePointIcon size={15} />,
                            },
                            {
                              text: "Cross-functional stakeholder coordination across 13 global industry sectors",
                              icon: <Globe size={14} className="text-[#D9FF00]" />,
                            },
                            {
                              text: "Delivery of key automation workflows and knowledge management initiatives",
                              icon: <PowerAutomateIcon size={15} />,
                            },
                          ].map(b => (
                            <li key={b.text} className="flex gap-3 text-sm items-center text-white/85">
                              <span className="w-6 h-6 rounded-md bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                                {b.icon}
                              </span>
                              <span>{b.text}</span>
                            </li>
                          ))}
                        </ul>
                      </TimelineRole>

                      {/* Previous Analyst Role */}
                      <TimelineRole accent="rgba(255,255,255,0.55)">
                        <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-white/40" />
                        <h4 className="text-lg font-bold text-white/95 mb-1">Analyst</h4>
                        <div className="text-xs font-mono text-white/50 mb-3 uppercase tracking-wider">
                          May 2024 — September 2026
                        </div>
                        <p className="text-white/70 text-sm leading-relaxed mb-4 font-light">
                          Led cross-functional initiatives across 13 sectors with end-to-end stakeholder coordination, proposal enablement, and Power Platform process re-engineering.
                        </p>
                        <ul className="space-y-2.5">
                          {[
                            {
                              text: "Architected Power Platform automations saving 2,000+ hours annually",
                              icon: <PowerAppsIcon size={15} />,
                            },
                            {
                              text: "Managed centralized repositories cataloguing over 30,000 enterprise assets",
                              icon: <Database size={14} className="text-[#34D399]" />,
                            },
                            {
                              text: "Earned 5 recognition awards including 2× Kudos Awards for Lean Six Sigma impact",
                              icon: <Award size={14} className="text-[#F59E0B]" />,
                            },
                          ].map(b => (
                            <li key={b.text} className="flex gap-3 text-sm items-center text-white/85">
                              <span className="w-6 h-6 rounded-md bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                                {b.icon}
                              </span>
                              <span>{b.text}</span>
                            </li>
                          ))}
                        </ul>
                      </TimelineRole>
                    </div>
                  </LuxuryCard>
                </ScrollReveal>

                {/* Organization 2: GlobalLogic */}
                <ScrollReveal direction="up">
                  <LuxuryCard className="p-8 md:p-10">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-6 mb-8 border-b border-white/10">
                      <div>
                        <div className="text-xs font-mono font-bold text-white/50 tracking-widest uppercase mb-1">
                          September 2022 — October 2023
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-3xl font-black tracking-tight text-white">
                            GlobalLogic Technologies
                          </h3>
                          <img
                            src="/globallogic.svg"
                            alt="GlobalLogic"
                            className="h-5 w-auto object-contain rounded shrink-0"
                          />
                        </div>
                        <div className="text-xs font-mono text-white/40 mt-1 uppercase">
                          Gurugram, Haryana · 1 YR 2 MOS
                        </div>
                      </div>

                      {/* Requested tag on top right */}
                      <span className="px-3.5 py-1.5 rounded-lg bg-[#D9FF00]/10 border border-[#D9FF00]/25 text-xs font-mono text-[#D9FF00] font-bold uppercase tracking-wider self-start sm:self-auto shadow-sm">
                        Content Engineering
                      </span>
                    </div>

                    <TimelineRole accent="rgba(255,255,255,0.55)">
                      <span className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-white/40" />
                      <h4 className="text-xl font-bold text-white mb-1">Associate Analyst</h4>
                      <div className="text-xs font-mono text-white/50 mb-3 uppercase tracking-wider">
                        Sep 2022 — Oct 2023
                      </div>
                      <p className="text-white/70 text-sm leading-relaxed mb-4 font-light">
                        Delivered content engineering and AI training datasets for Google &amp; Microsoft flagship initiatives, securing competitive pilot bids against major multinational software competitors.
                      </p>
                      <ul className="space-y-2.5">
                        {[
                          {
                            text: "Formulated GenAI training and evaluation datasets for Google Android search",
                            icon: <GoogleGIcon size={14} />,
                          },
                          {
                            text: "Enhanced QA benchmark accuracy from 74% to 95%",
                            icon: <TrendingUp size={14} className="text-[#34D399]" />,
                          },
                          {
                            text: "Led 3 competitive pilot evaluation phases — securing 100% award rate",
                            icon: <Trophy size={14} className="text-[#F59E0B]" />,
                          },
                        ].map(b => (
                          <li key={b.text} className="flex gap-3 text-sm items-center text-white/85">
                            <span className="w-6 h-6 rounded-md bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                              {b.icon}
                            </span>
                            <span>{b.text}</span>
                          </li>
                        ))}
                      </ul>
                    </TimelineRole>
                  </LuxuryCard>
                </ScrollReveal>
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════
              03. EDUCATION
          ══════════════════════════════════════════════════ */}
          <section id="education" className="py-20 md:py-24 px-6 md:px-12 border-b border-white/5 overflow-hidden">
            <div className="max-w-7xl mx-auto">
              <SectionHeading
                num="03"
                title="Education"
                subtitle="Computer science foundation rooted in software systems, database architecture, and graduating in the top 1% of the cohort."
              />

              <ScrollReveal direction="up">
                <LuxuryCard className="p-8 md:p-10 relative overflow-hidden">
                  <Parallax
                    distance={55}
                    className="absolute top-0 right-0 p-6 opacity-[0.03] pointer-events-none select-none font-mono text-[120px] font-black italic"
                  >
                    BCA
                  </Parallax>

                  <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6 pb-6 border-b border-white/10">
                    <div>
                      <div className="text-xs font-mono font-bold text-[#D9FF00] tracking-widest uppercase mb-1">
                        Guru Gobind Singh Indraprastha University (GGSIPU)
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black uppercase text-white">
                        Bachelor of Computer Applications (BCA)
                      </h3>
                      <div className="text-sm text-white/70 font-medium mt-1">
                        Maharaja Surajmal Institute · Computer Science Specialization
                      </div>
                    </div>

                    <div className="text-left md:text-right shrink-0">
                      <div className="text-[10px] font-mono tracking-widest text-white/50 uppercase mb-0.5">Timeline</div>
                      <div className="text-sm font-mono text-white/95">JUL 2019 — AUG 2022</div>
                    </div>
                  </div>

                  <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center">
                    <div className="flex-1 space-y-3">
                      <p className="text-white/70 text-sm leading-relaxed font-light">
                        Built formal foundational knowledge in software design patterns, relational database modeling, algorithms, object-oriented architecture, and data analytics.
                      </p>
                      <p className="text-white/70 text-sm leading-relaxed font-light">
                        Graduated with academic distinction, maintaining an aggregate GPA of 9.3 out of 10 and ranking in the top 1% of the graduating cohort.
                      </p>
                    </div>

                    <div className="border border-[#D9FF00]/40 bg-[#D9FF00]/[0.08] backdrop-blur-md px-8 py-5 rounded-2xl flex flex-col items-center justify-center text-[#D9FF00] shrink-0 shadow-[0_0_36px_rgba(217,255,0,0.1)]">
                      <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight tabular-nums">
                        <CountUp value="9.3 / 10" />
                      </div>
                      <div className="text-[10px] font-mono font-bold tracking-widest uppercase mt-1 text-white/80">
                        GPA · TOP 1% RANK
                      </div>
                    </div>
                  </div>
                </LuxuryCard>
              </ScrollReveal>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════
              CONTINUOUS SKILLS MARQUEE (Shifted above Toolkit & Expertise)
          ══════════════════════════════════════════════════ */}
          <VelocityMarquee items={marqueeSkills} />

          {/* ══════════════════════════════════════════════════
              04. TOOLKIT & EXPERTISE (Original Clean Responsive Grid)
          ══════════════════════════════════════════════════ */}
          <section id="toolkit" className="py-20 md:py-24 px-6 md:px-12 border-b border-white/5 overflow-hidden">
            <div className="max-w-7xl mx-auto">
              <SectionHeading
                num="04"
                title="Toolkit &amp; Expertise"
                subtitle="Technical capabilities partitioned into four specialized domains powering workflow automation, intelligent agents, and quantitative delivery."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
                {toolkitBento.map((bento, i) => (
                  <ScrollReveal
                    key={bento.category}
                    delay={i * 0.05}
                    direction={i % 2 === 0 ? "left" : "right"}
                    className="h-full"
                  >
                    <ToolkitCard bento={bento} />
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════
              05. PROJECTS (Stop and Scroll on Desktop)
          ══════════════════════════════════════════════════ */}
          <section
            id="work"
            className={`border-b border-white/5 overflow-x-clip ${pinProjects ? "pt-0 pb-16 md:pb-20" : "py-20 md:py-24"}`}
          >
            {pinProjects ? (
              <HorizontalScroller
                header={
                  <div className="max-w-7xl mx-auto mb-2">
                    <SectionHeading
                      num="05"
                      title="Projects"
                      subtitle="Measurable deliverables that moved enterprise needles, saved thousands of consulting hours, and standardized global data flows."
                      className="mb-0"
                    />
                  </div>
                }
              >
                {allProjects.map((p, i) => (
                  <ConveyorCard
                    key={p.id}
                    index={i}
                    total={allProjects.length}
                    testId={`project-card-${p.id}`}
                    className="w-[min(82vw,420px)] shrink-0 flex"
                  >
                    <LuxuryCard
                      disableReveal
                      onClick={() => setSelectedProject(p)}
                      className="p-6 sm:p-7 flex flex-col justify-between h-full w-full gap-5 select-none"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <img
                            src={p.org === "KPMG" ? "/kpmg.svg" : "/globallogic.svg"}
                            alt={p.org}
                            className="h-5 w-auto object-contain rounded"
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-[#D9FF00] bg-[#D9FF00]/10 px-2 py-0.5 rounded">
                          {p.impact}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-lg sm:text-xl font-bold leading-snug mb-2 text-white">
                          {p.title}
                        </h3>
                        <p className="text-sm text-white/60 leading-relaxed font-light line-clamp-3">
                          {p.desc}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-auto">
                        {p.tags.map(t => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold tracking-wider uppercase border border-white/10 text-white/70"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-semibold text-white/50 hover:text-white transition-colors">
                        <span>View Project Breakdown</span>
                        <ArrowRight size={14} className="btn-anim-right" />
                      </div>
                    </LuxuryCard>
                  </ConveyorCard>
                ))}
              </HorizontalScroller>
            ) : (
              <div className="max-w-7xl mx-auto px-6 md:px-12">
                <div className="mb-10">
                  <SectionHeading
                    num="05"
                    title="Projects"
                    subtitle="Measurable deliverables that moved enterprise needles, saved thousands of consulting hours, and standardized global data flows."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
                  {allProjects.map((p, i) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: i * 0.05, ease: EASE_DECEL }}
                      data-testid={`project-card-${p.id}`}
                    >
                      <LuxuryCard
                        onClick={() => setSelectedProject(p)}
                        className="p-7 flex flex-col h-full gap-5 select-none"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <img
                              src={p.org === "KPMG" ? "/kpmg.svg" : "/globallogic.svg"}
                              alt={p.org}
                              className="h-5 w-auto object-contain rounded"
                            />
                          </div>
                          <span className="text-xs font-mono font-bold text-[#D9FF00] bg-[#D9FF00]/10 px-2 py-0.5 rounded">
                            {p.impact}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-xl font-bold leading-snug mb-2 text-white">
                            {p.title}
                          </h3>
                          <p className="text-sm text-white/60 leading-relaxed font-light line-clamp-3">
                            {p.desc}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 mt-auto">
                          {p.tags.map(t => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold tracking-wider uppercase border border-white/10 text-white/70"
                            >
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="pt-4 border-t border-white/5 flex items-center justify-between text-xs font-semibold text-white/50 hover:text-white transition-colors">
                          <span>View Project Breakdown</span>
                          <ArrowRight size={14} className="btn-anim-right" />
                        </div>
                      </LuxuryCard>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Horizontal Bar Chart: Hours Saved by Initiative (Always rendered below) */}
            <div className="max-w-7xl mx-auto px-6 md:px-12 mt-12 md:mt-16">
              <ScrollReveal direction="up">
                <LuxuryCard className="p-7 md:p-10">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                      <div className="text-xs font-mono font-bold tracking-widest text-[#D9FF00] uppercase mb-1">
                        Process Analytics
                      </div>
                      <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                        Hours Saved by Initiative. <span className="text-[#D9FF00] italic">2,560+ hours automated.</span>
                      </h3>
                    </div>
                    <div className="sm:text-right">
                      <div className="text-2xl font-mono font-black text-[#D9FF00] tabular-nums">
                        <CountUp value="2,560 hrs" />
                      </div>
                      <div className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">Annualized Efficiency Gain</div>
                    </div>
                  </div>

                  <HoursChart />
                </LuxuryCard>
              </ScrollReveal>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════
              06. CERTIFICATIONS
          ══════════════════════════════════════════════════ */}
          <section id="certifications" className="py-20 md:py-24 px-6 md:px-12 border-b border-white/5 overflow-x-clip">
            <div className="max-w-7xl mx-auto">
              <SectionHeading
                num="06"
                title="Certifications"
                subtitle="Industry certifications from Microsoft, Oracle, KPMG, Anthropic, Cisco, McKinsey.org, and NASBA validating architecture, AI fluency, and Lean Six Sigma methodology."
              />

              <CertificationsRow onSelectCert={setSelectedCert} />
            </div>
          </section>

          {/* ══════════════════════════════════════════════════
              07. HONORS & RECOGNITION (Zero Formal Recognition Tag)
          ══════════════════════════════════════════════════ */}
          <section id="honors" className="py-20 md:py-24 px-6 md:px-12 border-b border-white/5 overflow-hidden">
            <div className="max-w-7xl mx-auto">
              <SectionHeading
                num="07"
                title="Honors &amp; Awards"
                subtitle="Formal awards acknowledging process innovation, firm-wide learning culture, and inclusion."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {awards.map((award, i) => (
                  <motion.div
                    key={award.num}
                    initial={
                      shouldReduceMotion
                        ? undefined
                        : {
                            opacity: 0,
                            x: i % 2 === 0 ? -42 : 42,
                            y: 26,
                            rotate: i % 2 === 0 ? -1.6 : 1.6,
                            scale: 0.95,
                          }
                    }
                    whileInView={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.72,
                      delay: shouldReduceMotion ? 0 : i * 0.11,
                      ease: EASE_DECEL,
                    }}
                    className="h-full will-change-transform"
                  >
                    <LuxuryCard disableReveal className="p-7 md:p-8 flex flex-col justify-between h-full group">
                      <div>
                        <div className="flex items-center justify-between gap-4 mb-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 group-hover:border-white/25 flex items-center justify-center shrink-0 transition-colors duration-200">
                              {award.icon}
                            </span>
                            <h3 className="text-xl font-bold tracking-tight text-white group-hover:text-[#D9FF00] transition-colors">
                              {award.title}
                            </h3>
                          </div>
                          <img
                            src={award.org === "KPMG" ? "/kpmg.svg" : "/globallogic.svg"}
                            alt={award.org}
                            className="h-5 w-auto object-contain rounded shrink-0"
                          />
                        </div>
                        <p className="text-sm text-white/70 leading-relaxed font-light">
                          {award.desc}
                        </p>
                      </div>
                    </LuxuryCard>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════════
              08. CONTACT (Single-Viewport: Full-Width Animated Masthead + Stacked Links + Form)
          ══════════════════════════════════════════════════ */}
          <section
            ref={contactRef}
            id="contact"
            className="min-h-[calc(100svh-4rem)] flex flex-col justify-center py-10 md:py-14 px-6 md:px-12 overflow-hidden relative border-t border-white/5"
          >
            {/* Zero-blur ambient glow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse 65% 48% at 50% 42%, rgba(217,255,0,0.045) 0%, transparent 72%)",
              }}
            />

            <div className="max-w-7xl w-full mx-auto relative z-10">
              <div className="flex flex-col items-stretch">
                {/* Full-width kinetic two-line editorial headline */}
                <div className="mb-7 md:mb-9 w-full text-center">
                  <div className="overflow-hidden">
                    <motion.h2
                      style={{ x: contactX1, opacity: contactOpacity }}
                      className="text-[clamp(2rem,5.2vw,4.7rem)] font-black leading-[0.94] uppercase tracking-[-0.04em] text-white will-change-transform"
                    >
                      Let's Build Something
                    </motion.h2>
                  </div>
                  <div className="overflow-hidden mt-1">
                    <motion.h2
                      style={{ x: contactX2, opacity: contactOpacity }}
                      className="text-[clamp(2.4rem,7.2vw,6.4rem)] font-black leading-[0.9] uppercase tracking-[-0.03em] text-[#D9FF00] will-change-transform"
                    >
                      Extraordinary
                    </motion.h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 w-full items-stretch">
                  {/* Left column: Email & LinkedIn stacked on top of each other */}
                  <div className="lg:col-span-5 flex flex-col gap-4">
                    {contactItems.map((item, i) => (
                      <ScrollReveal key={item.id} delay={0.12 + i * 0.06} direction="left" className="flex-1 flex flex-col">
                        <ContactCard item={item} />
                      </ScrollReveal>
                    ))}
                  </div>

                  {/* Right column: Grounded direct-to-inbox contact form */}
                  <ScrollReveal delay={0.18} direction="right" className="lg:col-span-7 flex flex-col">
                    <ContactForm />
                  </ScrollReveal>
                </div>
              </div>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="py-5 px-6 md:px-12 border-t border-white/5">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-[10px] font-mono font-bold text-white/35 uppercase tracking-wider">
                © 2026–27 Kartik Bhatt. All rights reserved.
              </p>
              <div className="flex items-center gap-4 text-[10px] font-mono font-bold text-white/35 uppercase tracking-wider">
                <span>New Delhi, India</span>
                <span className="text-white/15" aria-hidden="true">·</span>
                <a
                  href="#"
                  onClick={(e) => handleAnchorClick(e, "#")}
                  className="group inline-flex items-center gap-1 hover:text-[#D9FF00] transition-colors"
                >
                  <span>Back to top</span>
                  <ArrowUp size={11} className="btn-anim-up" />
                </a>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* PROJECT DETAIL MODAL */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE_EXIT } }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/85 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
            onClick={() => setSelectedProject(null)}
            data-testid="project-modal"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10, transition: { duration: 0.16, ease: EASE_EXIT } }}
              transition={{ duration: 0.22, ease: EASE_DECEL }}
              className="relative w-full max-w-4xl max-h-[88vh] sm:max-h-[90vh] flex flex-col bg-[#0c0c0c] border border-white/15 rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-8 shadow-2xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10 shrink-0">
                <div className="flex-1 pr-2">
                  <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                    <div className="flex items-center">
                      <img
                        src={selectedProject.org === "KPMG" ? "/kpmg.svg" : "/globallogic.svg"}
                        alt={selectedProject.org}
                        className="h-5 w-auto object-contain rounded"
                      />
                    </div>
                    <span className="text-white/20">·</span>
                    <span className="text-xs font-mono font-bold text-[#D9FF00] bg-[#D9FF00]/10 px-2 py-0.5 rounded">
                      {selectedProject.impact}
                    </span>
                  </div>

                  <h2 id="modal-project-title" className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                    {selectedProject.title}
                  </h2>
                </div>

                <motion.button
                  onClick={() => setSelectedProject(null)}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.08, rotate: 90 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                  transition={{ duration: 0.2, ease: EASE_DECEL }}
                  className="p-2 sm:p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white transition-colors focus-visible:outline-none shrink-0 cursor-pointer"
                  aria-label="Close project details"
                  data-testid="close-project-modal"
                >
                  <X size={18} />
                </motion.button>
              </div>

              {/* Scrollable Content Body */}
              <div className="overflow-y-auto flex-1 pt-4 space-y-4 no-scrollbar">
                <p className="text-white/80 text-xs sm:text-sm leading-relaxed font-light">
                  {selectedProject.desc}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-2 text-xs sm:text-sm">
                  <div className="md:col-span-7 space-y-4">
                    <div>
                      <div className="text-[11px] font-mono font-bold text-[#D9FF00] uppercase tracking-wider mb-1">
                        The Challenge &amp; Problem Statement
                      </div>
                      <p className="text-white/70 leading-relaxed font-light">
                        {selectedProject.challenge}
                      </p>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono font-bold text-[#D9FF00] uppercase tracking-wider mb-1">
                        Engineering &amp; Architectural Solution
                      </div>
                      <p className="text-white/70 leading-relaxed font-light">
                        {selectedProject.solution}
                      </p>
                    </div>

                    <div>
                      <div className="text-[11px] font-mono font-bold text-[#D9FF00] uppercase tracking-wider mb-1">
                        Operational Architecture &amp; Governance
                      </div>
                      <p className="text-white/70 leading-relaxed font-light">
                        {selectedProject.architecture}
                      </p>
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-4 bg-white/[0.02] border border-white/5 rounded-2xl p-4 sm:p-5 flex flex-col justify-start">
                    <div>
                      <div className="text-[11px] font-mono font-bold text-[#D9FF00] uppercase tracking-wider mb-2.5">
                        Key Deliverables &amp; Outcomes
                      </div>
                      <ul className="space-y-2 mb-4">
                        {selectedProject.outcomes.map((outcome, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-white/85 text-xs">
                            <span className="text-[#D9FF00] font-bold shrink-0">✓</span>
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="text-[11px] font-mono font-bold text-white/50 uppercase tracking-wider mb-2">
                        Technologies &amp; Frameworks
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedProject.techStack.map(tech => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-[11px] font-mono text-white/85"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CERTIFICATION DETAIL MODAL (Same-Window Viewer with Company Bar & Jump Link) */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.16, ease: EASE_EXIT } }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-cert-title"
            onClick={() => setSelectedCert(null)}
            data-testid="certification-modal"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10, transition: { duration: 0.16, ease: EASE_EXIT } }}
              transition={{ duration: 0.22, ease: EASE_DECEL }}
              className="relative w-full max-w-2xl bg-[#0c0c0c] border border-white/15 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Bar: Certifying Agency Name (once, accent color) + Close */}
              <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-4 border-b border-white/10 bg-white/[0.02]">
                <span
                  className="text-xs font-mono font-bold tracking-[0.2em] uppercase"
                  style={{ color: selectedCert.accent }}
                >
                  {selectedCert.issuer}
                </span>

                <motion.button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.08, rotate: 90 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
                  transition={{ duration: 0.2, ease: EASE_DECEL }}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white transition-colors cursor-pointer"
                  aria-label="Close certification details"
                  data-testid="close-certification-modal"
                >
                  <X size={16} />
                </motion.button>
              </div>

              {/* Body: Badge stretches to match exact height of right-hand details */}
              <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-stretch gap-6 sm:gap-8">
                <div className="w-40 h-40 sm:w-44 md:w-48 sm:h-auto shrink-0 rounded-2xl bg-white/[0.03] border border-white/10 p-5 flex items-center justify-center">
                  <img
                    src={selectedCert.image}
                    alt={`${selectedCert.issuer} ${selectedCert.name}`}
                    className={`w-full h-full max-h-48 object-contain ${selectedCert.image.endsWith(".jpg") ? "rounded-xl" : ""}`}
                    style={{ filter: `drop-shadow(0 0 18px ${selectedCert.accent}45)` }}
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between text-center sm:text-left min-w-0">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-[#D9FF00] mb-2">
                      <ShieldCheck size={13} />
                      <span>Verified Credential</span>
                    </div>
                    <h2
                      id="modal-cert-title"
                      className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug"
                    >
                      {selectedCert.name}
                    </h2>
                    <p className="text-sm text-white/60 mt-2.5 leading-relaxed font-light">
                      {selectedCert.code !== selectedCert.issuer ? (
                        <>Credential ID <span className="font-mono text-white/85">{selectedCert.code}</span>. </>
                      ) : null}
                      {selectedCert.url
                        ? "Open the official portal to inspect the live badge and issuance record."
                        : "Official credential verification link will be attached shortly."}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                    {selectedCert.url ? (
                      <motion.a
                        href={selectedCert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -1 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                        transition={SPRING_SNAPPY}
                        className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D9FF00] hover:bg-[#cbf000] text-black shadow-[0_0_22px_rgba(217,255,0,0.2)] hover:shadow-[0_0_30px_rgba(217,255,0,0.34)] text-xs font-bold uppercase tracking-wider transition-[background-color,box-shadow]"
                      >
                        <span>Verify Certification</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="overflow-visible">
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <g className="btn-anim-diag">
                            <path d="M15 3h6v6" />
                            <path d="M10 14 21 3" />
                          </g>
                        </svg>
                      </motion.a>
                    ) : (
                      <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-white/60 text-xs font-bold uppercase tracking-wider">
                        Verification Link Pending
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
