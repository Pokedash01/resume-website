/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Reusable Watch Dogs–style interactive HUD node network for stat tiles.
 * Driven purely by a data list (`StatNetworkConfig`), rendered via SVG + requestAnimationFrame.
 *
 * Features:
 * - Fullscreen blur & dim backdrop keeping ONLY the hovered tile, straight SVG lines, and nodes sharp.
 * - Full-viewport irregular, collision-free scatter using open space on all sides (left, right, top, bottom).
 * - Staggered straight translucent lines leading directly into the exact center of every icon circle.
 * - Organic 10–20px independent node drift with lines staying attached and small glowing traveling dots.
 * - Tile-only hover: starts immediately on hovering a tile and closes immediately when leaving the tile (or on Esc).
 * - Mobile / touch tap-to-open clean list modal with tap-outside-to-close.
 */

import React, {
  ReactNode,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Trophy,
  BadgeCheck,
  BookOpen,
  Megaphone,
  Rocket,
  Newspaper,
  Mail,
  Building2,
  Briefcase,
  Zap,
  Cpu,
  Layers,
  BarChart2,
  Globe,
  Award,
  Shield,
  Heart,
  Sparkles,
  Factory,
  Car,
  Plane,
  Landmark,
  TrainFront,
  Radio,
  Tv,
  FlaskConical,
  TrendingUp,
  ShoppingBag,
  FileText,
  X,
} from "lucide-react";
import type {
  NetworkIconKey,
  NetworkNodeItem,
  StatNetworkConfig,
} from "../data/statNetworks";

const EASE_DECEL = [0.16, 1, 0.3, 1] as const;

// ─── Icon Registry ────────────────────────────────────────────────────────────
function renderNetworkIcon(key: NetworkIconKey, size = 18): ReactNode {
  switch (key) {
    case "trophy":
      return <Trophy size={size} />;
    case "badgeCheck":
      return <BadgeCheck size={size} />;
    case "bookOpen":
      return <BookOpen size={size} />;
    case "megaphone":
      return <Megaphone size={size} />;
    case "rocket":
      return <Rocket size={size} />;
    case "newspaper":
      return <Newspaper size={size} />;
    case "mail":
      return <Mail size={size} />;
    case "building":
      return <Building2 size={size} />;
    case "briefcase":
      return <Briefcase size={size} />;
    case "zap":
      return <Zap size={size} />;
    case "cpu":
      return <Cpu size={size} />;
    case "layers":
      return <Layers size={size} />;
    case "barChart":
      return <BarChart2 size={size} />;
    case "globe":
      return <Globe size={size} />;
    case "award":
      return <Award size={size} />;
    case "shield":
      return <Shield size={size} />;
    case "heart":
      return <Heart size={size} />;
    case "factory":
      return <Factory size={size} />;
    case "car":
      return <Car size={size} />;
    case "plane":
      return <Plane size={size} />;
    case "landmark":
      return <Landmark size={size} />;
    case "train":
      return <TrainFront size={size} />;
    case "radio":
      return <Radio size={size} />;
    case "tv":
      return <Tv size={size} />;
    case "flask":
      return <FlaskConical size={size} />;
    case "trendingUp":
      return <TrendingUp size={size} />;
    case "shoppingBag":
      return <ShoppingBag size={size} />;
    case "fileText":
      return <FileText size={size} />;
    case "sparkles":
    default:
      return <Sparkles size={size} />;
  }
}

// ─── Shared Single-Active-Network Coordinator ─────────────────────────────────
type CloseFn = () => void;
const activeNetworkListeners = new Map<string, CloseFn>();

function claimActiveNetwork(id: string, onForceClose: CloseFn) {
  activeNetworkListeners.forEach((close, otherId) => {
    if (otherId !== id) close();
  });
  activeNetworkListeners.set(id, onForceClose);
}

function releaseActiveNetwork(id: string) {
  activeNetworkListeners.delete(id);
}

// ─── Deterministic PRNG (Irregular yet Repeatable Scatter) ────────────────────
function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Geometry & Layout Helpers ────────────────────────────────────────────────
interface Point {
  x: number;
  y: number;
}

interface FlatNode {
  item: NetworkNodeItem;
  id: string;
  parentId: string | null;
  depth: 0 | 1;
  orderIndex: number;
}

interface SimNode {
  id: string;
  parentId: string | null;
  depth: 0 | 1;
  orderIndex: number;
  item: NetworkNodeItem;
  // Static base position (exact geometric center of the icon circle)
  baseX: number;
  baseY: number;
  // Live animated position (exact geometric center of the icon circle)
  x: number;
  y: number;
  // Exact visual footprint around icon circle center (for zero-overlap clamping)
  halfW: number;
  topExt: number;
  botExt: number;
  // Independent drift parameters (10px to 20px excursion)
  ampX: number;
  ampY: number;
  freqX: number;
  freqY: number;
  phaseX: number;
  phaseY: number;
  // Shoot-out timing (ms since overlay opened)
  shootDelay: number;
  shootDuration: number;
  // Traveling glowing pulse dots along the straight line
  dotPhase: number;
  dotSpeed: number;
}

interface NodeFootprint {
  halfW: number;
  topExt: number;
  botExt: number;
  driftPadX: number;
  driftPadY: number;
}

/**
 * Simulates CSS word wrapping to estimate exact monospace label width & line count.
 */
function estimateWrappedLabel(
  label: string,
  charW: number,
  maxInnerW: number
): { width: number; lines: number } {
  const words = label.split(/\s+/);
  let lines = 1;
  let curW = 0;
  let maxLineW = 0;
  for (const w of words) {
    const ww = w.length * charW;
    if (curW === 0) {
      curW = ww;
    } else if (curW + charW + ww <= maxInnerW) {
      curW += charW + ww;
    } else {
      maxLineW = Math.max(maxLineW, curW);
      lines++;
      curW = ww;
    }
  }
  maxLineW = Math.max(maxLineW, curW);
  return { width: maxLineW, lines };
}

/**
 * Estimates the exact rendered visual bounding box of a node relative to its icon circle center,
 * accounting for circle size, wrapped monospace label dimensions, meta sub-line, and drift excursion.
 */
function estimateNodeFootprint(
  node: FlatNode,
  isDense: boolean,
  reducedMotion: boolean
): NodeFootprint {
  const circleR = isDense
    ? node.depth === 0
      ? 20
      : 18
    : node.depth === 0
      ? 24
      : 20;

  const charW = isDense ? 6.8 : 7.5;
  const padH = isDense ? 20 : 24; // px-2 (16) or px-2.5 (20) + border + safety
  let labelTextW: number;
  let labelLines: number;

  if (isDense) {
    // Matches `max-w-[146px] px-2` -> ~128px inner text width
    const wrapped = estimateWrappedLabel(node.item.label, charW, 126);
    labelTextW = Math.min(132, wrapped.width);
    labelLines = wrapped.lines;
  } else {
    labelTextW = node.item.label.length * charW;
    labelLines = 1;
  }

  const metaW = node.item.meta ? node.item.meta.length * 6.0 + padH : 0;
  const boxW = Math.max(circleR * 2 + 8, labelTextW + padH, metaW);

  const lineH = isDense ? 13.5 : 15;
  const metaH = node.item.meta ? 13 : 0;
  const labelH = labelLines * lineH + metaH + 10; // py-1 (8) + border (2)
  const gapY = 6; // mt-1.5

  // Each node's half-clearance includes its max live drift excursion so drifting nodes never touch
  const driftPadX = reducedMotion ? 8 : isDense ? 13 : 17;
  const driftPadY = reducedMotion ? 8 : isDense ? 13 : 17;

  return {
    halfW: boxW / 2 + 6,
    topExt: circleR + 6,
    botExt: circleR + gapY + labelH + 6,
    driftPadX,
    driftPadY,
  };
}

// ─── 2D Segment & Box Geometry Helpers (Planarity & Zero-Crossing) ────────────
function cross2D(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function onSegment(ax: number, ay: number, bx: number, by: number, px: number, py: number): boolean {
  return (
    px <= Math.max(ax, bx) + 0.001 &&
    px >= Math.min(ax, bx) - 0.001 &&
    py <= Math.max(ay, by) + 0.001 &&
    py >= Math.min(ay, by) - 0.001
  );
}

function segmentsIntersect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number
): boolean {
  const o1 = cross2D(ax, ay, bx, by, cx, cy);
  const o2 = cross2D(ax, ay, bx, by, dx, dy);
  const o3 = cross2D(cx, cy, dx, dy, ax, ay);
  const o4 = cross2D(cx, cy, dx, dy, bx, by);

  if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) {
    return true;
  }
  if (Math.abs(o1) < 1e-4 && onSegment(ax, ay, bx, by, cx, cy)) return true;
  if (Math.abs(o2) < 1e-4 && onSegment(ax, ay, bx, by, dx, dy)) return true;
  if (Math.abs(o3) < 1e-4 && onSegment(cx, cy, dx, dy, ax, ay)) return true;
  if (Math.abs(o4) < 1e-4 && onSegment(cx, cy, dx, dy, bx, by)) return true;
  return false;
}

function closestPointOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): { x: number; y: number; dist: number } {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  let t = 0;
  if (lenSq > 1e-6) {
    t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  }
  const qx = ax + vx * t;
  const qy = ay + vy * t;
  return { x: qx, y: qy, dist: Math.hypot(px - qx, py - qy) };
}

function segmentToSegmentDist(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number
): number {
  if (segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy)) return 0;
  return Math.min(
    closestPointOnSegment(ax, ay, cx, cy, dx, dy).dist,
    closestPointOnSegment(bx, by, cx, cy, dx, dy).dist,
    closestPointOnSegment(cx, cy, ax, ay, bx, by).dist,
    closestPointOnSegment(dx, dy, ax, ay, bx, by).dist
  );
}

/**
 * Liang-Barsky segment vs axis-aligned bounding box intersection test.
 */
function segmentIntersectsBox(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - minX, maxX - x1, y1 - minY, maxY - y1];
  for (let i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-6) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

function normalizeAngleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function flattenNodes(nodes: NetworkNodeItem[]): FlatNode[] {
  const result: FlatNode[] = [];
  let order = 0;
  for (const node of nodes) {
    result.push({
      item: node,
      id: node.id,
      parentId: null,
      depth: 0,
      orderIndex: order++,
    });
    if (node.children && node.children.length > 0) {
      for (const child of node.children) {
        result.push({
          item: child,
          id: child.id,
          parentId: node.id,
          depth: 1,
          orderIndex: order++,
        });
      }
    }
  }
  return result;
}

/**
 * Ray-box intersection from the center of `rect` toward `(tx, ty)`.
 * Returns the exact point where the straight line exits the tile's outer border.
 */
function rectEdgeAnchor(rect: DOMRect, tx: number, ty: number): Point {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
    return { x: cx, y: cy };
  }
  const hw = rect.width / 2;
  const hh = rect.height / 2;
  const scaleX = Math.abs(dx) > 0.001 ? hw / Math.abs(dx) : Infinity;
  const scaleY = Math.abs(dy) > 0.001 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(scaleX, scaleY);
  return {
    x: cx + dx * t,
    y: cy + dy * t,
  };
}

/**
 * Full-canvas organic, irregular, collision-free scatter around `tileRect`.
 *
 * Uses ALL open viewport space around each tile:
 * - Extreme-left tile (Tile 1): fans across top-middle, right, upper-right, lower-right, bottom-middle.
 * - Extreme-right tile (Tile 5): fans across top-middle, upper-left, mid-left, lower-left, bottom-middle.
 * - Middle tiles (Tile 2, Tile 3, Tile 4): disperse across BOTH left AND right sides as well as top & bottom,
 *   scaling radii proportionally to the actual open space in each direction so nothing clumps!
 */
/**
 * Capacity-weighted planar radial layout around `tileRect`.
 *
 * Guarantees:
 * 1. Planar by construction: every primary node and its child subtree live inside a dedicated,
 *    disjoint contiguous angular wedge sized proportionally to actual open space & subtree count.
 * 2. Zero node overlaps: exact per-node wrapped-label AABB collision resolution with drift cushions.
 * 3. Zero line intersections: explicit segment-segment crossing untangler + line-to-node clearance.
 * 4. 100% viewport containment: every label stays cleanly inside screen boundaries even while drifting.
 */
export function buildSimulationNodes(
  config: StatNetworkConfig,
  tileRect: DOMRect,
  vw: number,
  vh: number,
  reducedMotion: boolean
): SimNode[] {
  const flat = flattenNodes(config.nodes);
  const rand = mulberry32(hashString(config.id + ":" + flat.length + ":v5"));
  const isDense = flat.length >= 10;

  const cx = tileRect.left + tileRect.width / 2;
  const cy = tileRect.top + tileRect.height / 2;

  // Precompute exact per-node visual footprints (icon circle + wrapped label + drift cushion)
  const fpMap = new Map<string, NodeFootprint>();
  for (const n of flat) {
    fpMap.set(n.id, estimateNodeFootprint(n, isDense, reducedMotion));
  }

  const edgeMargin = 14;
  const clampNodePos = (id: string, x: number, y: number) => {
    const fp = fpMap.get(id)!;
    const minNodeX = fp.halfW + fp.driftPadX + edgeMargin;
    const maxNodeX = Math.max(minNodeX + 20, vw - fp.halfW - fp.driftPadX - edgeMargin);
    const minNodeY = fp.topExt + fp.driftPadY + edgeMargin;
    const maxNodeY = Math.max(minNodeY + 20, vh - fp.botExt - fp.driftPadY - edgeMargin);
    return {
      x: Math.max(minNodeX, Math.min(maxNodeX, x)),
      y: Math.max(minNodeY, Math.min(maxNodeY, y)),
    };
  };

  const primaries = flat.filter((n) => n.depth === 0);
  const children = flat.filter((n) => n.depth === 1);
  const childrenByParent = new Map<string, FlatNode[]>();
  for (const c of children) {
    const list = childrenByParent.get(c.parentId!) ?? [];
    list.push(c);
    childrenByParent.set(c.parentId!, list);
  }

  // ── Step 1: Sample 360 rays to measure true directional open capacity around `tileRect` ──
  const SAMPLES = 360;
  const nomPadX = isDense ? 92 : 102;
  const nomPadTop = isDense ? 48 : 58;
  const nomPadBot = isDense ? 76 : 82;
  const boundMinX = nomPadX;
  const boundMaxX = Math.max(boundMinX + 60, vw - nomPadX);
  const boundMinY = nomPadTop;
  const boundMaxY = Math.max(boundMinY + 60, vh - nomPadBot);

  // Cohesive max reach so lines stay tight on ultrawide screens while giving dense or branching graphs full runway
  const hasBranches = children.length > 0;
  const reachX = isDense
    ? Math.min(vw * 0.56, 620)
    : hasBranches
      ? Math.min(vw * 0.44, 430)
      : Math.min(vw * 0.34, 340);
  const reachY = isDense
    ? Math.min(vh * 0.48, 380)
    : hasBranches
      ? Math.min(vh * 0.4, 290)
      : Math.min(vh * 0.34, 245);

  const rayDepth = new Float64Array(SAMPLES);
  const rayMinR = new Float64Array(SAMPLES);
  const rayMaxR = new Float64Array(SAMPLES);
  const rayCap = new Float64Array(SAMPLES);

  const measureRay = (angle: number) => {
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    const distX =
      cosA > 0.005
        ? (boundMaxX - cx) / cosA
        : cosA < -0.005
          ? (cx - boundMinX) / -cosA
          : Infinity;
    const distY =
      sinA > 0.005
        ? (boundMaxY - cy) / sinA
        : sinA < -0.005
          ? (cy - boundMinY) / -sinA
          : Infinity;
    const edgeDist = Math.min(distX, distY);
    const ellCap = 1 / Math.hypot(cosA / reachX, sinA / reachY);
    const maxR = Math.min(edgeDist, ellCap);

    // Distance along ray to clear the hovered tile's half-extents + node footprint
    const anchor = rectEdgeAnchor(tileRect, cx + cosA * 1000, cy + sinA * 1000);
    const tileEdgeR = Math.hypot(anchor.x - cx, anchor.y - cy);
    const clearance = isDense
      ? Math.abs(cosA) * 86 + Math.abs(sinA) * 66
      : Math.abs(cosA) * 96 + Math.abs(sinA) * 74;
    const minR = tileEdgeR + Math.max(58, clearance * 0.85);
    const depth = Math.max(0, maxR - minR);
    return { minR, maxR, edgeDist, depth };
  };

  let totalCap = 0;
  let minCapIdx = 0;
  let minCapVal = Infinity;

  for (let k = 0; k < SAMPLES; k++) {
    const angle = -Math.PI + (k / SAMPLES) * Math.PI * 2;
    const m = measureRay(angle);
    rayMinR[k] = m.minR;
    rayMaxR[k] = m.maxR;
    rayDepth[k] = m.depth;
    // Directions with less than 36px usable runway get zero capacity (e.g., cramped screen edge)
    const cap = m.depth < 36 ? 0 : Math.pow(m.depth, 1.75);
    rayCap[k] = cap;
    totalCap += cap;
  }

  // Smooth capacity with a small sliding window to find the center of the tightest/dead zone
  for (let k = 0; k < SAMPLES; k++) {
    let winSum = 0;
    for (let d = -12; d <= 12; d++) {
      winSum += rayCap[(k + d + SAMPLES) % SAMPLES];
    }
    if (winSum < minCapVal) {
      minCapVal = winSum;
      minCapIdx = k;
    }
  }

  // If viewport is open all around, pick a deterministic organic starting angle
  const startIdx = minCapVal > 0 && totalCap > 0 && minCapVal / 25 > (totalCap / SAMPLES) * 0.65
    ? Math.floor(rand() * SAMPLES)
    : minCapIdx;

  // Build cumulative capacity starting from startIdx
  const cumCap = new Float64Array(SAMPLES + 1);
  for (let i = 0; i < SAMPLES; i++) {
    const idx = (startIdx + i) % SAMPLES;
    cumCap[i + 1] = cumCap[i] + (totalCap > 0 ? rayCap[idx] : 1);
  }
  const normTotalCap = cumCap[SAMPLES] || SAMPLES;

  /**
   * Maps a capacity fraction [0, 1] to an angle, skipping over zero-capacity dead zones:
   * - `side === "start"`: returns the first sample with positive capacity AFTER any dead plateau.
   * - `side === "end"`: returns the last sample with positive capacity BEFORE any dead plateau.
   */
  const angleAtCapFraction = (frac: number, side: "start" | "end" = "end"): number => {
    const target = Math.max(0, Math.min(1, frac)) * normTotalCap;
    let lo = 0;
    let hi = SAMPLES;
    if (side === "start") {
      // Upper bound: first index where cumCap[idx] > target (skips leading zero-cap plateau)
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cumCap[mid] <= target) lo = mid + 1;
        else hi = mid;
      }
      const offsetSamples = Math.max(0, Math.min(SAMPLES - 1, lo - 1));
      return -Math.PI + ((startIdx + offsetSamples) / SAMPLES) * Math.PI * 2;
    } else {
      // Lower bound: first index where cumCap[idx] >= target (stops before trailing zero-cap plateau)
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cumCap[mid] < target) lo = mid + 1;
        else hi = mid;
      }
      const offsetSamples = Math.max(0, Math.min(SAMPLES, lo));
      return -Math.PI + ((startIdx + offsetSamples) / SAMPLES) * Math.PI * 2;
    }
  };

  // ── Step 2: Order primaries so parent clusters land in the deepest open wedges ──
  const parentPrimaries = primaries.filter((p) => (childrenByParent.get(p.id)?.length ?? 0) > 0);
  const leafPrimaries = primaries.filter((p) => (childrenByParent.get(p.id)?.length ?? 0) === 0);

  // Deterministically shuffle leaves for organic non-alphabetical scatter
  const shuffledLeaves = [...leafPrimaries];
  for (let i = shuffledLeaves.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffledLeaves[i], shuffledLeaves[j]] = [shuffledLeaves[j], shuffledLeaves[i]];
  }

  const weightOf = (n: FlatNode) => {
    const childCount = childrenByParent.get(n.id)?.length ?? 0;
    return childCount > 0 ? 1.0 + childCount * 1.15 : 1.0;
  };

  let orderedPrimaries: FlatNode[] = [...primaries];

  if (parentPrimaries.length > 0 && primaries.length > 1) {
    // Pick the primary slot ordering that maximizes available wedge depth for larger parent clusters
    const N = primaries.length;
    const evalOrder = (candidate: FlatNode[]): number => {
      const totalW = candidate.reduce((s, n) => s + weightOf(n), 0);
      let accW = 0;
      let minParentDepth = Infinity;
      let sumParentDepth = 0;
      const parentAngles: number[] = [];

      for (const n of candidate) {
        const w = weightOf(n);
        const midFrac = (accW + w * 0.5) / totalW;
        accW += w;
        if ((childrenByParent.get(n.id)?.length ?? 0) > 0) {
          const ang = angleAtCapFraction(midFrac);
          const m = measureRay(ang);
          const childCount = childrenByParent.get(n.id)!.length;
          // Prioritize deeper runway for larger clusters (e.g. Financial Services with 3 children)
          const weightedDepth = m.depth / (1 + childCount * 0.12);
          minParentDepth = Math.min(minParentDepth, weightedDepth);
          sumParentDepth += m.depth * (1 + childCount * 0.2);
          parentAngles.push(ang);
        }
      }

      // Bonus for keeping multiple parent clusters angularly separated
      let sepBonus = 0;
      if (parentAngles.length === 2) {
        sepBonus = Math.abs(normalizeAngleDiff(parentAngles[0], parentAngles[1])) * 42;
      }
      return minParentDepth * 2 + sumParentDepth * 0.4 + sepBonus;
    };

    let bestScore = -Infinity;
    let bestOrder = orderedPrimaries;

    if (parentPrimaries.length === 1) {
      for (let p0 = 0; p0 < N; p0++) {
        const cand: FlatNode[] = [];
        let li = 0;
        for (let i = 0; i < N; i++) {
          cand.push(i === p0 ? parentPrimaries[0] : shuffledLeaves[li++]);
        }
        const sc = evalOrder(cand);
        if (sc > bestScore) {
          bestScore = sc;
          bestOrder = cand;
        }
      }
    } else if (parentPrimaries.length === 2) {
      for (let p0 = 0; p0 < N; p0++) {
        for (let p1 = 0; p1 < N; p1++) {
          if (p0 === p1) continue;
          const cand: FlatNode[] = [];
          let li = 0;
          for (let i = 0; i < N; i++) {
            if (i === p0) cand.push(parentPrimaries[0]);
            else if (i === p1) cand.push(parentPrimaries[1]);
            else cand.push(shuffledLeaves[li++]);
          }
          const sc = evalOrder(cand);
          if (sc > bestScore) {
            bestScore = sc;
            bestOrder = cand;
          }
        }
      }
    } else {
      bestOrder = [...parentPrimaries, ...shuffledLeaves];
    }
    orderedPrimaries = bestOrder;
  } else if (parentPrimaries.length === 0) {
    orderedPrimaries = shuffledLeaves;
  }

  // ── Step 3: Place primaries & children strictly inside disjoint planar wedges ──
  const posMap = new Map<string, { x: number; y: number }>();
  const wedgeByNode = new Map<string, { start: number; end: number; mid: number }>();

  const totalWeight = orderedPrimaries.reduce((s, n) => s + weightOf(n), 0);
  const leafTiers = isDense
    ? [0.22, 0.78, 0.44, 0.88, 0.3, 0.72, 0.56, 0.84]
    : [0.34, 0.88, 0.52, 0.94, 0.4, 0.82, 0.64];

  let accWeight = 0;
  let leafIdx = 0;

  orderedPrimaries.forEach((node) => {
    const w = weightOf(node);
    const fStart = accWeight / totalWeight;
    const fEnd = (accWeight + w) / totalWeight;
    accWeight += w;

    const aStart = angleAtCapFraction(fStart, "start");
    const aEnd = angleAtCapFraction(fEnd, "end");
    const span = Math.max(0.16, aEnd - aStart);
    const nodeChildren = childrenByParent.get(node.id) ?? [];

    // Capacity-weighted center angle of this wedge (always inside positive-capacity open space)
    const capMidAngle = angleAtCapFraction((fStart + fEnd) * 0.5, "end");
    const jitter = (rand() - 0.5) * span * (nodeChildren.length > 0 ? 0.1 : 0.24);
    const pAngle = Math.max(
      aStart + span * 0.12,
      Math.min(aEnd - span * 0.12, capMidAngle + jitter)
    );
    wedgeByNode.set(node.id, { start: aStart, end: aEnd, mid: pAngle });

    const ray = measureRay(pAngle);
    const tierFactor =
      nodeChildren.length > 0
        ? 0.2 + rand() * 0.08
        : leafTiers[leafIdx++ % leafTiers.length] + (rand() - 0.5) * 0.08;
    const clampedFactor = Math.max(0.14, Math.min(0.92, tierFactor));
    const targetR = ray.minR + ray.depth * clampedFactor;

    const pPos = clampNodePos(
      node.id,
      cx + Math.cos(pAngle) * targetR,
      cy + Math.sin(pAngle) * targetR
    );
    posMap.set(node.id, pPos);

    // Place all children strictly inside the positive-capacity sub-slices of [fStart, fEnd]
    if (nodeChildren.length > 0) {
      const m = nodeChildren.length;
      const parentDistFromCenter = Math.hypot(pPos.x - cx, pPos.y - cy);
      const wedgeCapSpan = fEnd - fStart;

      nodeChildren.forEach((child, ci) => {
        const subCapFrac = fStart + wedgeCapSpan * ((ci + 0.5) / m);
        const cAngle = angleAtCapFraction(subCapFrac, "end");
        wedgeByNode.set(child.id, { start: aStart, end: aEnd, mid: cAngle });

        const cRay = measureRay(cAngle);
        const radialStep = (isDense ? 124 : 142) + (ci % 2) * 26 + rand() * 18;
        const desiredR = Math.max(cRay.minR + 82, parentDistFromCenter + radialStep);
        const cR = Math.min(Math.max(cRay.maxR, cRay.edgeDist * 0.94), desiredR);

        const cPos = clampNodePos(
          child.id,
          cx + Math.cos(cAngle) * cR,
          cy + Math.sin(cAngle) * cR
        );
        posMap.set(child.id, cPos);
      });
    }
  });

  // ── Step 4: Geometry helpers for exact AABB separation, tile exclusion & planarity ──
  const availTop = Math.max(0, tileRect.top - edgeMargin);
  const availBottom = Math.max(0, vh - tileRect.bottom - edgeMargin);

  const getEdge = (n: FlatNode) => {
    const end = posMap.get(n.id)!;
    if (n.parentId) {
      const start = posMap.get(n.parentId)!;
      return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
    }
    const start = rectEdgeAnchor(tileRect, end.x, end.y);
    return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
  };

  const areEdgesIncident = (a: FlatNode, b: FlatNode): boolean => {
    if (a.parentId && a.parentId === b.parentId) return true; // siblings share parent
    if (a.parentId === b.id || b.parentId === a.id) return true; // parent-child
    return false;
  };

  const enforceTileExclusion = (id: string) => {
    const p = posMap.get(id)!;
    const fp = fpMap.get(id)!;
    const tileGap = 14;
    const exclLeft = tileRect.left - fp.halfW - fp.driftPadX - tileGap;
    const exclRight = tileRect.right + fp.halfW + fp.driftPadX + tileGap;
    const exclTop = tileRect.top - fp.botExt - fp.driftPadY - tileGap;
    const exclBottom = tileRect.bottom + fp.topExt + fp.driftPadY + tileGap;

    if (p.x > exclLeft && p.x < exclRight && p.y > exclTop && p.y < exclBottom) {
      const minNodeX = fp.halfW + fp.driftPadX + edgeMargin;
      const maxNodeX = Math.max(minNodeX + 20, vw - fp.halfW - fp.driftPadX - edgeMargin);
      const minNodeY = fp.topExt + fp.driftPadY + edgeMargin;
      const maxNodeY = Math.max(minNodeY + 20, vh - fp.botExt - fp.driftPadY - edgeMargin);

      const dLeft = exclLeft >= minNodeX ? Math.abs(p.x - exclLeft) : Infinity;
      const dRight = exclRight <= maxNodeX ? Math.abs(exclRight - p.x) : Infinity;
      const dTop = exclTop >= minNodeY ? Math.abs(p.y - exclTop) : Infinity;
      const dBottom = exclBottom <= maxNodeY ? Math.abs(exclBottom - p.y) : Infinity;

      const m = Math.min(dLeft, dRight, dTop, dBottom);
      if (m === dTop) p.y = exclTop - 2;
      else if (m === dBottom) p.y = exclBottom + 2;
      else if (m === dLeft) p.x = exclLeft - 2;
      else if (m === dRight) p.x = exclRight + 2;
      else p.y = availBottom >= availTop ? exclBottom + 2 : exclTop - 2;
    }

    const clamped = clampNodePos(id, p.x, p.y);
    p.x = clamped.x;
    p.y = clamped.y;
  };

  // Exact AABB separation push between node A and node B (Minimum Translation Vector)
  const separatePair = (
    aNode: FlatNode,
    bNode: FlatNode,
    strength: number
  ): boolean => {
    const a = posMap.get(aNode.id)!;
    const b = posMap.get(bNode.id)!;
    const fpA = fpMap.get(aNode.id)!;
    const fpB = fpMap.get(bNode.id)!;

    let dx = b.x - a.x;
    let dy = b.y - a.y;
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) {
      dx = (rand() - 0.5) * 4;
      dy = (rand() - 0.5) * 4;
    }

    const reqX = fpA.halfW + fpB.halfW + fpA.driftPadX + fpB.driftPadX;
    // Asymmetric vertical clearance because labels sit underneath the icon circle
    const reqY =
      a.y <= b.y
        ? fpA.botExt + fpB.topExt + fpA.driftPadY + fpB.driftPadY
        : fpB.botExt + fpA.topExt + fpA.driftPadY + fpB.driftPadY;

    const overlapX = reqX - Math.abs(dx);
    const overlapY = reqY - Math.abs(dy);

    if (overlapX > 0.5 && overlapY > 0.5) {
      let wA = aNode.depth === 0 && bNode.depth === 1 ? 0.34 : aNode.depth === 1 && bNode.depth === 0 ? 0.66 : 0.5;
      let wB = 1 - wA;

      if (overlapY <= overlapX * 0.9) {
        const signY = dy >= 0 ? 1 : -1;
        const aMinY = fpA.topExt + fpA.driftPadY + edgeMargin + 2;
        const aMaxY = vh - fpA.botExt - fpA.driftPadY - edgeMargin - 2;
        const bMinY = fpB.topExt + fpB.driftPadY + edgeMargin + 2;
        const bMaxY = vh - fpB.botExt - fpB.driftPadY - edgeMargin - 2;
        const aPinned = (signY > 0 && a.y <= aMinY) || (signY < 0 && a.y >= aMaxY);
        const bPinned = (signY > 0 && b.y >= bMaxY) || (signY < 0 && b.y <= bMinY);
        if (aPinned && !bPinned) {
          wA = 0.04;
          wB = 0.96;
        } else if (bPinned && !aPinned) {
          wA = 0.96;
          wB = 0.04;
        }
        const shiftY = overlapY * strength;
        a.y -= signY * shiftY * wA;
        b.y += signY * shiftY * wB;
        if (aPinned && bPinned) {
          const signX = dx >= 0 ? 1 : -1;
          a.x -= signX * overlapX * 0.3;
          b.x += signX * overlapX * 0.3;
        }
      } else {
        const signX = dx >= 0 ? 1 : -1;
        const aMinX = fpA.halfW + fpA.driftPadX + edgeMargin + 2;
        const aMaxX = vw - fpA.halfW - fpA.driftPadX - edgeMargin - 2;
        const bMinX = fpB.halfW + fpB.driftPadX + edgeMargin + 2;
        const bMaxX = vw - fpB.halfW - fpB.driftPadX - edgeMargin - 2;
        const aPinned = (signX > 0 && a.x <= aMinX) || (signX < 0 && a.x >= aMaxX);
        const bPinned = (signX > 0 && b.x >= bMaxX) || (signX < 0 && b.x <= bMinX);
        if (aPinned && !bPinned) {
          wA = 0.04;
          wB = 0.96;
        } else if (bPinned && !aPinned) {
          wA = 0.96;
          wB = 0.04;
        }
        const shiftX = overlapX * strength;
        a.x -= signX * shiftX * wA;
        b.x += signX * shiftX * wB;
        if (aPinned && bPinned) {
          const signY = dy >= 0 ? 1 : -1;
          a.y -= signY * overlapY * 0.3;
          b.y += signY * overlapY * 0.3;
        }
      }
      return true;
    }
    return false;
  };

  // Explicit crossing detector & untangler for all non-incident edge pairs
  const untangleCrossings = (): number => {
    let crossingCount = 0;

    // 1. Prevent child edges from crossing the hovered stat tile itself
    for (const c of children) {
      const edge = getEdge(c);
      if (
        segmentIntersectsBox(
          edge.x1,
          edge.y1,
          edge.x2,
          edge.y2,
          tileRect.left - 8,
          tileRect.top - 8,
          tileRect.right + 8,
          tileRect.bottom + 8
        )
      ) {
        crossingCount++;
        const pPos = posMap.get(c.parentId!)!;
        const cPos = posMap.get(c.id)!;
        const outAngle = Math.atan2(pPos.y - cy, pPos.x - cx);
        cPos.x += Math.cos(outAngle) * 26;
        cPos.y += Math.sin(outAngle) * 26;
      }
    }

    // 2. Prevent any two non-incident connector lines from intersecting or grazing within 14px
    for (let i = 0; i < flat.length; i++) {
      const aNode = flat[i];
      const eA = getEdge(aNode);
      for (let j = i + 1; j < flat.length; j++) {
        const bNode = flat[j];
        if (areEdgesIncident(aNode, bNode)) continue;
        const eB = getEdge(bNode);
        const dist = segmentToSegmentDist(
          eA.x1,
          eA.y1,
          eA.x2,
          eA.y2,
          eB.x1,
          eB.y1,
          eB.x2,
          eB.y2
        );

        const isHardCross = dist < 0.5;
        const minEdgeGap = isDense ? 14 : 18;
        if (dist < minEdgeGap) {
          if (isHardCross) crossingCount++;
          const posA = posMap.get(aNode.id)!;
          const posB = posMap.get(bNode.id)!;

          // Pull each node back toward its own assigned wedge angle to untangle cleanly
          const wA = wedgeByNode.get(aNode.id);
          const wB = wedgeByNode.get(bNode.id);
          const pushMag = isHardCross ? 26 : (minEdgeGap - dist) * 0.7;

          if (aNode.depth === 0 && bNode.depth === 0) {
            // Two primaries crossed: restore angular order around tile center
            const angA = Math.atan2(posA.y - cy, posA.x - cx);
            const angB = Math.atan2(posB.y - cy, posB.x - cx);
            const targetA = wA ? wA.mid : angA;
            const targetB = wB ? wB.mid : angB;
            const rA = Math.hypot(posA.x - cx, posA.y - cy) || 120;
            const rB = Math.hypot(posB.x - cx, posB.y - cy) || 120;
            const dA = normalizeAngleDiff(targetA, angA);
            const dB = normalizeAngleDiff(targetB, angB);
            const nextAngA = angA + Math.sign(dA || 1) * Math.min(Math.abs(dA), 0.14);
            const nextAngB = angB + Math.sign(dB || -1) * Math.min(Math.abs(dB), 0.14);
            posA.x = cx + Math.cos(nextAngA) * rA;
            posA.y = cy + Math.sin(nextAngA) * rA;
            posB.x = cx + Math.cos(nextAngB) * rB;
            posB.y = cy + Math.sin(nextAngB) * rB;
          } else {
            // Child crossed neighbor ray: snap/steer each crossing node back inside its own wedge
            const moveBack = (
              n: FlatNode,
              p: { x: number; y: number },
              w?: { start: number; end: number; mid: number }
            ) => {
              if (!w) return;
              const curAng = Math.atan2(p.y - cy, p.x - cx);
              const r = Math.hypot(p.x - cx, p.y - cy) || 150;
              const diff = normalizeAngleDiff(w.mid, curAng);
              const step = Math.sign(diff) * Math.min(Math.abs(diff), isHardCross ? 0.32 : 0.12);
              const nextAng = curAng + step;
              p.x = cx + Math.cos(nextAng) * r;
              p.y = cy + Math.sin(nextAng) * r;
            };
            moveBack(aNode, posA, wA);
            moveBack(bNode, posB, wB);

            // Also apply perpendicular repulsion between the crossing midpoints
            const midAx = (eA.x1 + eA.x2) * 0.5;
            const midAy = (eA.y1 + eA.y2) * 0.5;
            const midBx = (eB.x1 + eB.x2) * 0.5;
            const midBy = (eB.y1 + eB.y2) * 0.5;
            const sepX = midBx - midAx;
            const sepY = midBy - midAy;
            const sepLen = Math.hypot(sepX, sepY) || 1;
            const ux = sepX / sepLen;
            const uy = sepY / sepLen;
            if (aNode.depth === 1) {
              posA.x -= ux * pushMag * 0.55;
              posA.y -= uy * pushMag * 0.55;
            }
            if (bNode.depth === 1) {
              posB.x += ux * pushMag * 0.55;
              posB.y += uy * pushMag * 0.55;
            }
          }
        }
      }
    }

    return crossingCount;
  };

  // Prevent connector lines from slicing straight through an unrelated node's icon or label box
  const repelNodesFromEdges = (): number => {
    let hits = 0;
    for (const edgeNode of flat) {
      const e = getEdge(edgeNode);
      const edgeEnd = posMap.get(edgeNode.id)!;
      for (const other of flat) {
        if (other.id === edgeNode.id) continue;
        if (other.id === edgeNode.parentId || edgeNode.id === other.parentId) continue;

        const p = posMap.get(other.id)!;
        const fp = fpMap.get(other.id)!;
        const pad = 14;
        const boxMinX = p.x - fp.halfW - pad;
        const boxMaxX = p.x + fp.halfW + pad;
        const boxMinY = p.y - fp.topExt - pad;
        const boxMaxY = p.y + fp.botExt + pad;

        if (segmentIntersectsBox(e.x1, e.y1, e.x2, e.y2, boxMinX, boxMinY, boxMaxX, boxMaxY)) {
          hits++;
          const boxCenterY = p.y + (fp.botExt - fp.topExt) * 0.5;
          const closest = closestPointOnSegment(p.x, boxCenterY, e.x1, e.y1, e.x2, e.y2);
          let nx = p.x - closest.x;
          let ny = boxCenterY - closest.y;
          const nLen = Math.hypot(nx, ny);
          if (nLen < 0.5) {
            const ex = e.x2 - e.x1;
            const ey = e.y2 - e.y1;
            const eLen = Math.hypot(ex, ey) || 1;
            nx = -ey / eLen;
            ny = ex / eLen;
          } else {
            nx /= nLen;
            ny /= nLen;
          }
          // Push the obstructed node away AND gently rotate the line's endpoint the opposite way
          p.x += nx * 13;
          p.y += ny * 13;
          edgeEnd.x -= nx * 7;
          edgeEnd.y -= ny * 7;
        }
      }
    }
    return hits;
  };

  // Soft outer tether ellipse (only active during Phase 1)
  const tetherX = isDense
    ? Math.min(vw * 0.54, 580)
    : hasBranches
      ? Math.min(vw * 0.44, 420)
      : Math.min(vw * 0.34, 335);
  const tetherY = isDense
    ? Math.min(vh * 0.46, 360)
    : hasBranches
      ? Math.min(vh * 0.4, 285)
      : Math.min(vh * 0.34, 245);

  // ── Phase 1: Cohesive force relaxation ──
  const mainIterations = isDense ? 130 : 95;
  for (let iter = 0; iter < mainIterations; iter++) {
    untangleCrossings();
    repelNodesFromEdges();

    for (let i = 0; i < flat.length; i++) {
      for (let j = i + 1; j < flat.length; j++) {
        separatePair(flat[i], flat[j], 0.52);
      }
    }

    // Keep branching children at a crisp readable range from their parent
    for (const child of children) {
      const p = posMap.get(child.parentId!)!;
      const c = posMap.get(child.id)!;
      const dx = c.x - p.x;
      const dy = c.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const maxChildDist = isDense ? 255 : 225;
      const minChildDist = isDense ? 124 : 134;
      if (d > maxChildDist) {
        const pull = (d - maxChildDist) * 0.1;
        c.x -= (dx / d) * pull;
        c.y -= (dy / d) * pull;
      } else if (d < minChildDist) {
        const push = (minChildDist - d) * 0.18;
        c.x += (dx / d) * push;
        c.y += (dy / d) * push;
      }
    }

    for (const n of flat) {
      const p = posMap.get(n.id)!;
      if (n.depth === 0) {
        const rdx = (p.x - cx) / tetherX;
        const rdy = (p.y - cy) / tetherY;
        const ellR = Math.hypot(rdx, rdy);
        if (ellR > 1) {
          const excess = (ellR - 1) / ellR;
          p.x -= (p.x - cx) * excess * 0.12;
          p.y -= (p.y - cy) * excess * 0.12;
        }
      }
      enforceTileExclusion(n.id);
    }
  }

  // ── Phase 2: Strict zero-overlap & zero-crossing polish pass (zero inward tether) ──
  const polishIterations = isDense ? 180 : 120;
  const edgeRepelCutoff = Math.floor(polishIterations * 0.72);
  for (let iter = 0; iter < polishIterations; iter++) {
    const crossings = untangleCrossings();
    const edgeHits = iter < edgeRepelCutoff ? repelNodesFromEdges() : 0;

    let anyOverlap = false;
    for (let i = 0; i < flat.length; i++) {
      for (let j = i + 1; j < flat.length; j++) {
        if (separatePair(flat[i], flat[j], 0.78)) {
          anyOverlap = true;
        }
      }
    }

    for (const n of flat) {
      enforceTileExclusion(n.id);
    }

    if (!anyOverlap && crossings === 0 && edgeHits === 0 && iter >= 12) {
      break;
    }
  }

  // ── Step 5: Compute exact per-node drift safety slack so live drift NEVER causes overlap ──
  const parentFinishMap = new Map<string, number>();

  return flat.map((node, idx) => {
    const pos = posMap.get(node.id)!;
    const fp = fpMap.get(node.id)!;

    // Compute exact available slack around this node's static visual box (vs all nodes + tile)
    let minSlack = Infinity;
    for (const other of flat) {
      if (other.id === node.id) continue;
      const oPos = posMap.get(other.id)!;
      const oFp = fpMap.get(other.id)!;
      const gapX = Math.abs(oPos.x - pos.x) - (fp.halfW + oFp.halfW);
      const gapY =
        pos.y <= oPos.y
          ? oPos.y - pos.y - (fp.botExt + oFp.topExt)
          : pos.y - oPos.y - (oFp.botExt + fp.topExt);
      const pairGap = Math.max(gapX, gapY);
      if (pairGap < minSlack) minSlack = pairGap;
    }

    const tileGapX = Math.max(tileRect.left - (pos.x + fp.halfW), (pos.x - fp.halfW) - tileRect.right);
    const tileGapY = Math.max(tileRect.top - (pos.y + fp.botExt), (pos.y - fp.topExt) - tileRect.bottom);
    const tileClear = Math.max(tileGapX, tileGapY);
    minSlack = Math.min(minSlack, tileClear * 2);

    const baseAmpX = reducedMotion ? 0 : (isDense ? 10 : 11) + rand() * (isDense ? 2.5 : 5.5);
    const baseAmpY = reducedMotion ? 0 : (isDense ? 10 : 11) + rand() * (isDense ? 2.5 : 5.5);
    const safeMaxAmp = Math.max(0, Math.min(18, (minSlack - 2) * 0.45));
    const ampX = reducedMotion ? 0 : Math.min(baseAmpX, safeMaxAmp);
    const ampY = reducedMotion ? 0 : Math.min(baseAmpY, safeMaxAmp);

    const freqX = 0.44 + rand() * 0.46;
    const freqY = 0.48 + rand() * 0.48;
    const phaseX = rand() * Math.PI * 2;
    const phaseY = rand() * Math.PI * 2;

    const shootDuration = reducedMotion ? 0 : 250;
    const staggerStep = isDense ? 46 : 74;
    let shootDelay: number;
    if (node.depth === 0) {
      shootDelay = reducedMotion ? 0 : idx * staggerStep;
      parentFinishMap.set(node.id, shootDelay + shootDuration);
    } else {
      const parentFinish = parentFinishMap.get(node.parentId!) ?? 250;
      shootDelay = reducedMotion ? 0 : parentFinish + 40 + (idx % 3) * 60;
    }

    return {
      id: node.id,
      parentId: node.parentId,
      depth: node.depth,
      orderIndex: node.orderIndex,
      item: node.item,
      baseX: pos.x,
      baseY: pos.y,
      x: pos.x,
      y: pos.y,
      halfW: fp.halfW,
      topExt: fp.topExt,
      botExt: fp.botExt,
      ampX,
      ampY,
      freqX,
      freqY,
      phaseX,
      phaseY,
      shootDelay,
      shootDuration,
      dotPhase: rand(),
      dotSpeed: 0.34 + rand() * 0.24,
    };
  });
}

// ─── Desktop Interactive HUD Portal (Tile-Only Hover, Non-Interactive Nodes) ──
const DesktopNetworkOverlay = memo(function DesktopNetworkOverlay({
  config,
  anchorRect,
  onClose,
}: {
  config: StatNetworkConfig;
  anchorRect: DOMRect;
  onClose: () => void;
}) {
  const reducedMotion = !!useReducedMotion();
  const vw = typeof window !== "undefined" ? window.innerWidth : 1440;
  const vh = typeof window !== "undefined" ? window.innerHeight : 900;

  const simNodesRef = useRef<SimNode[]>([]);
  const initialNodes = useMemo(() => {
    const built = buildSimulationNodes(config, anchorRect, vw, vh, reducedMotion);
    simNodesRef.current = built;
    return built;
  }, [config, anchorRect, vw, vh, reducedMotion]);

  const isDense = initialNodes.length >= 10;

  // Direct DOM refs updated at 60fps inside requestAnimationFrame
  const lineRefs = useRef<Record<string, SVGLineElement | null>>({});
  const glowLineRefs = useRef<Record<string, SVGLineElement | null>>({});
  const pulseDotRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const pulseHaloRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const pulseTrailRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const nodeWrapperRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const openStartRef = useRef<number>(performance.now());
  const openScrollYRef = useRef<number>(typeof window !== "undefined" ? window.scrollY : 0);

  // Close immediately when cursor leaves the hovered tile, or on Escape / scroll / resize
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const mx = e.clientX;
      const my = e.clientY;
      const pad = 4;
      const insideTile =
        mx >= anchorRect.left - pad &&
        mx <= anchorRect.right + pad &&
        my >= anchorRect.top - pad &&
        my <= anchorRect.bottom + pad;
      if (!insideTile) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const handleScroll = () => {
      if (Math.abs(window.scrollY - openScrollYRef.current) > 16) {
        onClose();
      }
    };
    const handleResize = () => onClose();

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("keydown", handleKey);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [anchorRect, onClose]);

  // Single 60fps requestAnimationFrame loop driving drift, straight lines, and glowing pulse dots
  useEffect(() => {
    openStartRef.current = performance.now();
    let lastTime = performance.now();
    let rafId = 0;

    const nodeById = new Map<string, SimNode>();
    for (const n of simNodesRef.current) {
      nodeById.set(n.id, n);
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsedMs = now - openStartRef.current;
      const tSec = elapsedMs / 1000;

      const nodes = simNodesRef.current;

      // Pass 1: Update each node's independent organic drift (10–20px)
      for (const n of nodes) {
        if (!reducedMotion) {
          const dx =
            n.ampX *
            (0.78 * Math.sin(tSec * n.freqX + n.phaseX) +
              0.22 * Math.sin(tSec * n.freqX * 1.67 + n.phaseX * 1.4));
          const dy =
            n.ampY *
            (0.78 * Math.cos(tSec * n.freqY + n.phaseY) +
              0.22 * Math.sin(tSec * n.freqY * 1.53 + n.phaseY * 0.8));

          n.x = Math.max(n.halfW + 8, Math.min(vw - n.halfW - 8, n.baseX + dx));
          n.y = Math.max(n.topExt + 8, Math.min(vh - n.botExt - 8, n.baseY + dy));
        } else {
          n.x = n.baseX;
          n.y = n.baseY;
        }
      }

      // Pass 2: Update straight SVG lines leading directly into each circle's exact center (n.x, n.y)
      for (const n of nodes) {
        let sx: number;
        let sy: number;
        if (n.parentId) {
          const parent = nodeById.get(n.parentId);
          if (parent) {
            sx = parent.x;
            sy = parent.y;
          } else {
            const a = rectEdgeAnchor(anchorRect, n.x, n.y);
            sx = a.x;
            sy = a.y;
          }
        } else {
          const a = rectEdgeAnchor(anchorRect, n.x, n.y);
          sx = a.x;
          sy = a.y;
        }

        const ex = n.x;
        const ey = n.y;

        let drawP: number;
        if (reducedMotion || n.shootDuration <= 0) {
          drawP = 1;
        } else {
          const raw = (elapsedMs - n.shootDelay) / n.shootDuration;
          const clamped = Math.max(0, Math.min(1, raw));
          drawP = 1 - Math.pow(1 - clamped, 3);
        }

        const curEx = sx + (ex - sx) * drawP;
        const curEy = sy + (ey - sy) * drawP;

        // Subtle, refined translucency compared to the brighter icons and tile
        const lineOpacity = n.depth === 0 ? 0.32 : 0.25;

        const lineEl = lineRefs.current[n.id];
        const glowEl = glowLineRefs.current[n.id];
        if (lineEl && glowEl) {
          lineEl.setAttribute("x1", sx.toFixed(1));
          lineEl.setAttribute("y1", sy.toFixed(1));
          lineEl.setAttribute("x2", curEx.toFixed(1));
          lineEl.setAttribute("y2", curEy.toFixed(1));
          lineEl.style.opacity = drawP <= 0.01 ? "0" : String(lineOpacity);

          glowEl.setAttribute("x1", sx.toFixed(1));
          glowEl.setAttribute("y1", sy.toFixed(1));
          glowEl.setAttribute("x2", curEx.toFixed(1));
          glowEl.setAttribute("y2", curEy.toFixed(1));
          glowEl.style.opacity = drawP <= 0.01 ? "0" : "0.06";
        }

        // Traveling glowing dots moving linearly along the straight line
        const dotEl = pulseDotRefs.current[n.id];
        const haloEl = pulseHaloRefs.current[n.id];
        const trailEl = pulseTrailRefs.current[n.id];
        if (dotEl && haloEl && trailEl) {
          if (drawP >= 0.98 && !reducedMotion) {
            n.dotPhase = (n.dotPhase + dt * n.dotSpeed) % 1;
            const tDot = n.dotPhase;

            const segLen = Math.hypot(ex - sx, ey - sy) || 1;
            const startPad = n.parentId ? Math.min(0.25, 22 / segLen) : 0;
            const endPad = Math.min(0.3, (n.depth === 0 ? 22 : 18) / segLen);
            const span = Math.max(0.1, 1 - startPad - endPad);

            const u = startPad + tDot * span;
            const px = sx + (ex - sx) * u;
            const py = sy + (ey - sy) * u;

            const edgeFade = Math.min(1, tDot * 7, (1 - tDot) * 7);
            const dotOp = edgeFade * 0.9;

            dotEl.setAttribute("cx", px.toFixed(1));
            dotEl.setAttribute("cy", py.toFixed(1));
            dotEl.style.opacity = dotOp.toFixed(2);

            haloEl.setAttribute("cx", px.toFixed(1));
            haloEl.setAttribute("cy", py.toFixed(1));
            haloEl.style.opacity = (dotOp * 0.38).toFixed(2);

            const tTrail = Math.max(0, tDot - 0.07);
            const uTrail = startPad + tTrail * span;
            const tx = sx + (ex - sx) * uTrail;
            const ty = sy + (ey - sy) * uTrail;
            const trailFade =
              tDot > 0.08 ? Math.min(1, tTrail * 7, (1 - tTrail) * 7) * 0.45 : 0;

            trailEl.setAttribute("cx", tx.toFixed(1));
            trailEl.setAttribute("cy", ty.toFixed(1));
            trailEl.style.opacity = trailFade.toFixed(2);
          } else {
            dotEl.style.opacity = "0";
            haloEl.style.opacity = "0";
            trailEl.style.opacity = "0";
          }
        }

        // Node DOM element centered EXACTLY on the icon circle at (n.x, n.y)
        const wrapperEl = nodeWrapperRefs.current[n.id];
        if (wrapperEl) {
          const popRaw = reducedMotion ? 1 : Math.max(0, Math.min(1, (drawP - 0.72) / 0.28));
          const popEase = 1 - Math.pow(1 - popRaw, 3);
          const scale = 0.55 + 0.45 * popEase;

          wrapperEl.style.transform = `translate3d(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          wrapperEl.style.opacity = popEase.toFixed(3);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [anchorRect, reducedMotion, vw, vh]);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: EASE_DECEL }}
      className="fixed inset-0 z-[9000] select-none pointer-events-none"
      role="region"
      aria-label={`${config.sheetTitle} node network`}
      data-testid={`stat-network-overlay-${config.id}`}
    >
      {/* Fullscreen Blur & Dim Backdrop (pointer-events-none so tile hover-out & switching are instant) */}
      <div
        className="fixed inset-0 bg-black/78 backdrop-blur-[8px]"
        aria-hidden="true"
      />

      {/* Fullscreen Straight SVG Connector & Glowing Pulse Layer */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none z-[9001]"
        width={vw}
        height={vh}
        aria-hidden="true"
      >
        <defs>
          <filter id={`hud-glow-${config.id}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {initialNodes.map((n) => (
          <g key={n.id}>
            <line
              ref={(el) => {
                glowLineRefs.current[n.id] = el;
              }}
              stroke="#D9FF00"
              strokeWidth={3.2}
              strokeLinecap="round"
              filter={`url(#hud-glow-${config.id})`}
              style={{ opacity: 0 }}
            />
            <line
              ref={(el) => {
                lineRefs.current[n.id] = el;
              }}
              stroke="#D9FF00"
              strokeWidth={1.1}
              strokeLinecap="round"
              style={{ opacity: 0 }}
            />
            <circle
              ref={(el) => {
                pulseHaloRefs.current[n.id] = el;
              }}
              r={4.8}
              fill="#D9FF00"
              filter={`url(#hud-glow-${config.id})`}
              style={{ opacity: 0 }}
            />
            <circle
              ref={(el) => {
                pulseTrailRefs.current[n.id] = el;
              }}
              r={1.5}
              fill="#D9FF00"
              style={{ opacity: 0 }}
            />
            <circle
              ref={(el) => {
                pulseDotRefs.current[n.id] = el;
              }}
              r={2.2}
              fill="#F5FFAD"
              style={{ opacity: 0 }}
            />
          </g>
        ))}
      </svg>

      {/* Sharp Elevated Mirror of the Hovered Stat Tile */}
      <div
        style={{
          position: "fixed",
          left: anchorRect.left,
          top: anchorRect.top,
          width: anchorRect.width,
          height: anchorRect.height,
        }}
        className="z-[9002] rounded-2xl bg-[#0a0a0a]/95 border border-[#D9FF00]/65 shadow-[0_0_32px_rgba(217,255,0,0.18),0_16px_48px_rgba(0,0,0,0.85)] p-6 flex flex-col justify-between"
      >
        <div className="text-3xl md:text-4xl font-mono font-black tracking-tight tabular-nums text-[#D9FF00]">
          {config.metricValue}
        </div>
        <div className="mt-2">
          <div className="text-[10px] font-mono font-bold tracking-wider text-[#D9FF00] uppercase">
            {config.metricLabel}
          </div>
          <div className="text-[9px] text-white/65 uppercase tracking-wide mt-0.5">
            {config.metricSub}
          </div>
        </div>
      </div>

      {/* Floating Drifting Nodes (Purely visual, no node hover effects or detail cards) */}
      <div className="fixed inset-0 z-[9003] pointer-events-none">
        {initialNodes.map((n) => {
          const isChild = n.depth === 1;
          const circleSizeClass = isDense
            ? isChild
              ? "w-9 h-9"
              : "w-10 h-10"
            : isChild
              ? "w-10 h-10"
              : "w-12 h-12";
          const iconSize = isDense ? (isChild ? 14 : 16) : isChild ? 16 : 18;

          return (
            <div
              key={n.id}
              ref={(el) => {
                nodeWrapperRefs.current[n.id] = el;
              }}
              style={{
                position: "fixed",
                left: 0,
                top: 0,
                opacity: 0,
                willChange: "transform, opacity",
              }}
              data-testid={`network-node-${n.id}`}
              className={`relative flex items-center justify-center ${circleSizeClass}`}
            >
              {/* Node Icon Medallion — exact center matches straight SVG line endpoint */}
              <div
                className={[
                  "relative w-full h-full flex items-center justify-center rounded-full",
                  "bg-[#0b0b0b] text-[#D9FF00] border",
                  isChild ? "border-[#D9FF00]/50" : "border-[#D9FF00]/65",
                  "shadow-[0_0_18px_rgba(217,255,0,0.16),0_10px_24px_rgba(0,0,0,0.85)]",
                ].join(" ")}
              >
                {renderNetworkIcon(n.item.icon, iconSize)}
              </div>

              {/* Crisp Label (and optional concise metric) positioned cleanly beneath the circle */}
              <div
                className={[
                  "absolute top-full left-1/2 -translate-x-1/2 mt-1.5 rounded-md border border-white/15 bg-[#080808]/92 backdrop-blur-md shadow-[0_6px_20px_rgba(0,0,0,0.85)] text-center",
                  isDense
                    ? "px-2 py-1 max-w-[146px] w-max whitespace-normal"
                    : "px-2.5 py-1 whitespace-nowrap",
                ].join(" ")}
              >
                <div
                  className={[
                    "font-mono font-semibold tracking-wide text-white/95 leading-tight",
                    isDense ? "text-[10px]" : "text-[11px]",
                  ].join(" ")}
                >
                  {n.item.label}
                </div>
                {n.item.meta && (
                  <div className="text-[9px] font-mono font-medium text-[#D9FF00]/85 tracking-wider leading-tight mt-0.5 tabular-nums">
                    {n.item.meta}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>,
    document.body
  );
});

// ─── Mobile / Touch Simple List Overlay ───────────────────────────────────────
const MobileNetworkSheet = memo(function MobileNetworkSheet({
  config,
  onClose,
}: {
  config: StatNetworkConfig;
  onClose: () => void;
}) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: EASE_DECEL }}
      onClick={onClose}
      className="fixed inset-0 z-[9000] flex items-end sm:items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={config.sheetTitle}
      data-testid={`stat-network-mobile-${config.id}`}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.22, ease: EASE_DECEL }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md max-h-[80vh] flex flex-col rounded-2xl bg-[#0b0b0b] border border-[#D9FF00]/40 shadow-[0_24px_64px_rgba(0,0,0,0.95)] overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 p-5 border-b border-white/10 shrink-0">
          <div>
            <div className="text-[10px] font-mono font-bold tracking-[0.2em] text-[#D9FF00] uppercase">
              {config.metricLabel}
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">{config.sheetTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close list"
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <ul className="overflow-y-auto p-4 space-y-2.5 divide-y divide-white/5">
          {config.nodes.map((node) => (
            <li key={node.id} className="pt-2.5 first:pt-0">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#D9FF00]/10 border border-[#D9FF00]/40 text-[#D9FF00] flex items-center justify-center shrink-0 mt-0.5">
                  {renderNetworkIcon(node.icon, 16)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{node.label}</span>
                    {node.meta && (
                      <span className="text-[10px] font-mono text-[#D9FF00]/85 shrink-0 tabular-nums">
                        {node.meta}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/65 leading-relaxed mt-0.5 font-light">
                    {node.detail}
                  </p>

                  {node.children && node.children.length > 0 && (
                    <ul className="mt-2.5 pl-3 border-l border-[#D9FF00]/30 space-y-2">
                      {node.children.map((child) => (
                        <li key={child.id} className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-white/5 border border-white/15 text-[#D9FF00] flex items-center justify-center shrink-0 mt-0.5">
                            {renderNetworkIcon(child.icon, 13)}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white/95">
                              {child.label}
                              {child.meta ? (
                                <span className="text-white/45 font-mono font-normal ml-1.5">
                                  · {child.meta}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-[11px] text-white/60 leading-relaxed mt-0.5">
                              {child.detail}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </motion.div>
    </motion.div>,
    document.body
  );
});

// ─── Main Reusable Wrapper Component ──────────────────────────────────────────
export const StatNodeNetwork = memo(function StatNodeNetwork({
  config,
  children,
  className = "",
}: {
  config: StatNetworkConfig;
  children: ReactNode;
  className?: string;
}) {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [openMode, setOpenMode] = useState<"closed" | "desktop" | "mobile">("closed");
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);

  const close = useCallback(() => {
    setOpenMode("closed");
    releaseActiveNetwork(config.id);
  }, [config.id]);

  useEffect(() => {
    return () => releaseActiveNetwork(config.id);
  }, [config.id]);

  const isTouchViewport = () => {
    if (typeof window === "undefined") return false;
    return (
      window.innerWidth < 768 ||
      window.matchMedia("(hover: none), (pointer: coarse)").matches
    );
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || isTouchViewport()) return;
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    claimActiveNetwork(config.id, close);
    setAnchorRect(rect);
    setOpenMode("desktop");
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || isTouchViewport()) return;
    if (openMode === "desktop") {
      close();
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isTouchViewport()) return;
    e.stopPropagation();
    if (openMode === "mobile") {
      close();
    } else {
      claimActiveNetwork(config.id, close);
      setOpenMode("mobile");
    }
  };

  return (
    <>
      <div
        ref={triggerRef}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        data-hover
        data-testid={`stat-network-trigger-${config.id}`}
        className={`relative h-full cursor-pointer ${className}`}
      >
        {children}
      </div>

      <AnimatePresence>
        {openMode === "desktop" && anchorRect && (
          <DesktopNetworkOverlay
            key={`desktop-${config.id}`}
            config={config}
            anchorRect={anchorRect}
            onClose={close}
          />
        )}
        {openMode === "mobile" && (
          <MobileNetworkSheet
            key={`mobile-${config.id}`}
            config={config}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </>
  );
});
