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
 * Estimates the exact rendered visual bounding box of a node relative to its icon circle center,
 * accounting for circle size, monospace label length, optional meta sub-line, and drift excursion.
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

  // Monospace font-semibold tracking-wide character width + px-2.5 (20px) + border + safety cushion
  const charW = isDense ? 6.7 : 7.4;
  const labelW = node.item.label.length * charW + 26;
  const metaW = node.item.meta ? node.item.meta.length * 6.0 + 26 : 0;
  const boxW = Math.max(circleR * 2 + 8, labelW, metaW);

  const labelH = node.item.meta ? 36 : 24;
  const gapY = 6; // mt-1.5

  // Each node's half-clearance includes its max live drift excursion so drifting nodes never touch
  const driftPadX = reducedMotion ? 8 : isDense ? 14 : 18;
  const driftPadY = reducedMotion ? 8 : isDense ? 14 : 18;

  return {
    halfW: boxW / 2 + 4,
    topExt: circleR + 6,
    botExt: circleR + gapY + labelH + 6,
    driftPadX,
    driftPadY,
  };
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
function buildSimulationNodes(
  config: StatNetworkConfig,
  tileRect: DOMRect,
  vw: number,
  vh: number,
  reducedMotion: boolean
): SimNode[] {
  const flat = flattenNodes(config.nodes);
  const rand = mulberry32(hashString(config.id + ":" + flat.length + ":v4"));
  const isDense = flat.length >= 10;

  const cx = tileRect.left + tileRect.width / 2;
  const cy = tileRect.top + tileRect.height / 2;

  // Precompute exact per-node visual footprints (icon circle + full label width + drift cushion)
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

  // Safe nominal screen bounds for initial ray measurement
  const padX = isDense
    ? Math.min(118, Math.max(92, vw * 0.08))
    : Math.min(122, Math.max(92, vw * 0.085));
  const padTop = isDense ? 56 : Math.min(84, Math.max(62, vh * 0.08));
  const padBottom = isDense ? 76 : Math.min(96, Math.max(76, vh * 0.095));

  const minX = padX;
  const maxX = Math.max(minX + 80, vw - padX);
  const minY = padTop;
  const maxY = Math.max(minY + 80, vh - padBottom);

  const availLeft = Math.max(0, tileRect.left - minX);
  const availRight = Math.max(0, maxX - tileRect.right);
  const availTop = Math.max(0, tileRect.top - minY);
  const availBottom = Math.max(0, maxY - tileRect.bottom);

  const primaries = flat.filter((n) => n.depth === 0);
  const children = flat.filter((n) => n.depth === 1);
  const posMap = new Map<string, { x: number; y: number }>();

  // Only treat TRUE extreme-edge tiles as one-sided (Tile 1 on far left, Tile 5 on far right)
  const isExtremeLeft = availLeft < 130;
  const isExtremeRight = availRight < 130;

  // Directional sweep spans ALL open space (including top-middle & bottom-middle for edge tiles!)
  let angleStart: number;
  let angleSpan: number;

  if (isExtremeLeft) {
    // Top-middle (-96°) through right (0°) to bottom-middle (+96°)
    angleStart = -Math.PI * 0.53;
    angleSpan = Math.PI * 1.06;
  } else if (isExtremeRight) {
    // Bottom-middle (+82°) through left (180°) to top-middle (+278° / -82°)
    angleStart = Math.PI * 0.46;
    angleSpan = Math.PI * 1.08;
  } else {
    // Full 360° scatter for Tile 2, Tile 3, and Tile 4 — uses BOTH left AND right open space!
    angleStart = -Math.PI + rand() * 0.35;
    angleSpan = Math.PI * 2;
  }

  // Shuffle tier pairings so the pattern is genuinely irregular (never circular or monotonic)
  const radialTiers = isDense
    ? [0.58, 0.94, 0.72, 1.0, 0.64, 0.88, 0.78, 0.96, 0.62, 0.86]
    : [0.66, 1.0, 0.78, 0.94, 0.7, 0.98, 0.84];

  const slotIndices = primaries.map((_, i) => i);
  for (let i = slotIndices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [slotIndices[i], slotIndices[j]] = [slotIndices[j], slotIndices[i]];
  }

  // Keep parent nodes with children slightly closer to tile so their children have room to branch outward
  const parentIds = new Set(children.map((c) => c.parentId!));

  primaries.forEach((node, idx) => {
    const slot = slotIndices[idx];
    const isFullCircle = !isExtremeLeft && !isExtremeRight;
    const denom = isFullCircle ? primaries.length : Math.max(1, primaries.length - 1);
    const frac = primaries.length === 1 ? 0.5 : slot / denom;

    // Irregular angular jitter breaks equal spacing
    const stepAngle = angleSpan / Math.max(3, primaries.length);
    const jitter = (rand() - 0.5) * stepAngle * 0.48;
    const angle = angleStart + frac * angleSpan + jitter;

    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Measure actual directional runway to the viewport boundary along this ray
    const distToXEdge =
      cosA > 0.02
        ? (maxX - cx) / cosA
        : cosA < -0.02
          ? (cx - minX) / -cosA
          : Infinity;
    const distToYEdge =
      sinA > 0.02
        ? (maxY - cy) / sinA
        : sinA < -0.02
          ? (cy - minY) / -sinA
          : Infinity;
    const rayLimit = Math.min(distToXEdge, distToYEdge);

    // Tile half-extent along this ray (minimum clearance)
    const minRay = Math.hypot(
      cosA * (tileRect.width * 0.5 + 80),
      sinA * (tileRect.height * 0.5 + 66)
    );

    // Cohesive elliptical reach around the tile so lines stay crisp and never span the entire page
    const reachX = isDense ? 430 : 300;
    const reachY = isDense ? 305 : 220;
    const ellipticalCap = 1 / Math.hypot(cosA / reachX, sinA / reachY);
    const maxCap = Math.min(rayLimit * 0.92, ellipticalCap);
    const usableRunway = Math.max(24, maxCap - minRay);

    const hasOwnChildren = parentIds.has(node.id);
    // Parent nodes sit closer so their sub-nodes can fan outward cleanly
    const tierFactor = hasOwnChildren
      ? 0.2 + rand() * 0.18
      : (radialTiers[idx % radialTiers.length] - 0.55) * 1.4 + 0.3;
    const clampedFactor = Math.max(0.15, Math.min(0.95, tierFactor));

    const targetDist = Math.min(maxCap, minRay + usableRunway * clampedFactor);

    const rawX = cx + cosA * targetDist + (rand() - 0.5) * 22;
    const rawY = cy + sinA * targetDist + (rand() - 0.5) * 18;

    posMap.set(node.id, clampNodePos(node.id, rawX, rawY));
  });

  // Place branching child nodes (depth 1) fanning outward from their parent node into open space
  const childCountByParent = new Map<string, number>();
  children.forEach((c) => {
    const pid = c.parentId!;
    childCountByParent.set(pid, (childCountByParent.get(pid) || 0) + 1);
  });
  const childIdxByParent = new Map<string, number>();

  children.forEach((child) => {
    const pid = child.parentId!;
    const parentPos = posMap.get(pid) || { x: cx, y: cy };
    const siblingCount = childCountByParent.get(pid) || 1;
    const siblingIdx = childIdxByParent.get(pid) || 0;
    childIdxByParent.set(pid, siblingIdx + 1);

    let outAngle = Math.atan2(parentPos.y - cy, parentPos.x - cx);
    if (isExtremeLeft) {
      outAngle = Math.max(-Math.PI * 0.36, Math.min(Math.PI * 0.36, outAngle * 0.65));
    }

    const fanSpread = siblingCount === 2 ? 1.05 : siblingCount >= 3 ? 1.55 : 0.38;
    const fanOffset =
      siblingCount === 1
        ? (rand() - 0.5) * 0.38
        : (siblingIdx / (siblingCount - 1) - 0.5) * fanSpread + (rand() - 0.5) * 0.12;
    const childAngle = outAngle + fanOffset;
    const dist = (isDense ? 158 : 152) + rand() * 32;

    posMap.set(
      child.id,
      clampNodePos(
        child.id,
        parentPos.x + Math.cos(childAngle) * dist,
        parentPos.y + Math.sin(childAngle) * dist
      )
    );
  });

  // Soft outer tether ellipse so repulsion resolves around the tile rather than flinging nodes across the page
  const tetherX = isDense ? 465 : 330;
  const tetherY = isDense ? 325 : 245;

  // Helper: exact AABB separation push between node A and node B (Minimum Translation Vector)
  const separatePair = (
    idA: string,
    idB: string,
    depthA: 0 | 1,
    depthB: 0 | 1,
    strength: number
  ) => {
    const a = posMap.get(idA)!;
    const b = posMap.get(idB)!;
    const fpA = fpMap.get(idA)!;
    const fpB = fpMap.get(idB)!;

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

    if (overlapX > 0 && overlapY > 0) {
      // Slightly heavier weight on parent so children cleanly fan away from their parent
      let wA = depthA === 0 && depthB === 1 ? 0.36 : depthA === 1 && depthB === 0 ? 0.64 : 0.5;
      let wB = 1 - wA;

      // Resolve along the Minimum Translation Vector axis (prefers vertical nudge for wide labels)
      if (overlapY <= overlapX * 0.85) {
        const signY = dy >= 0 ? 1 : -1;
        const aMinY = fpA.topExt + fpA.driftPadY + edgeMargin + 2;
        const aMaxY = vh - fpA.botExt - fpA.driftPadY - edgeMargin - 2;
        const bMinY = fpB.topExt + fpB.driftPadY + edgeMargin + 2;
        const bMaxY = vh - fpB.botExt - fpB.driftPadY - edgeMargin - 2;
        const aPinned = (signY > 0 && a.y <= aMinY) || (signY < 0 && a.y >= aMaxY);
        const bPinned = (signY > 0 && b.y >= bMaxY) || (signY < 0 && b.y <= bMinY);
        if (aPinned && !bPinned) {
          wA = 0.05;
          wB = 0.95;
        } else if (bPinned && !aPinned) {
          wA = 0.95;
          wB = 0.05;
        }
        const shiftY = overlapY * strength;
        a.y -= signY * shiftY * wA;
        b.y += signY * shiftY * wB;
        // Gentle lateral glide if both are vertically pinned so they slip past each other
        if (aPinned && bPinned) {
          const signX = dx >= 0 ? 1 : -1;
          a.x -= signX * overlapX * 0.25;
          b.x += signX * overlapX * 0.25;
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
          wA = 0.05;
          wB = 0.95;
        } else if (bPinned && !aPinned) {
          wA = 0.95;
          wB = 0.05;
        }
        const shiftX = overlapX * strength;
        a.x -= signX * shiftX * wA;
        b.x += signX * shiftX * wB;
        if (aPinned && bPinned) {
          const signY = dy >= 0 ? 1 : -1;
          a.y -= signY * overlapY * 0.25;
          b.y += signY * overlapY * 0.25;
        }
      }
    }
  };

  // Helper: push node completely outside the hovered stat tile's visual exclusion box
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

  // Phase 1: Cohesive force relaxation (AABB separation + child/parent tether + outer tether)
  const mainIterations = isDense ? 150 : 110;
  for (let iter = 0; iter < mainIterations; iter++) {
    // 1. Exact AABB pairwise separation
    for (let i = 0; i < flat.length; i++) {
      for (let j = i + 1; j < flat.length; j++) {
        separatePair(flat[i].id, flat[j].id, flat[i].depth, flat[j].depth, 0.52);
      }
    }

    // 2. Keep branching children tethered near their parent without pulling them into overlap
    for (const child of children) {
      const p = posMap.get(child.parentId!)!;
      const c = posMap.get(child.id)!;
      const dx = c.x - p.x;
      const dy = c.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const maxChildDist = isDense ? 235 : 215;
      const minChildDist = isDense ? 130 : 136;
      if (d > maxChildDist) {
        const pull = (d - maxChildDist) * 0.14;
        c.x -= (dx / d) * pull;
        c.y -= (dy / d) * pull;
      } else if (d < minChildDist) {
        const push = (minChildDist - d) * 0.2;
        c.x += (dx / d) * push;
        c.y += (dy / d) * push;
      }
    }

    // 3. Soft outer tether + tile exclusion + exact per-node viewport clamping
    for (const n of flat) {
      const p = posMap.get(n.id)!;
      if (n.depth === 0) {
        const rdx = (p.x - cx) / tetherX;
        const rdy = (p.y - cy) / tetherY;
        const ellR = Math.hypot(rdx, rdy);
        if (ellR > 1) {
          const excess = (ellR - 1) / ellR;
          p.x -= (p.x - cx) * excess * 0.16;
          p.y -= (p.y - cy) * excess * 0.16;
        }
      }
      enforceTileExclusion(n.id);
    }
  }

  // Phase 2: Strict zero-overlap polish pass (no inward pull, only AABB separation + tile/viewport bounds)
  const polishIterations = isDense ? 70 : 40;
  for (let iter = 0; iter < polishIterations; iter++) {
    for (let i = 0; i < flat.length; i++) {
      for (let j = i + 1; j < flat.length; j++) {
        separatePair(flat[i].id, flat[j].id, flat[i].depth, flat[j].depth, 0.72);
      }
    }
    for (const n of flat) {
      enforceTileExclusion(n.id);
    }
  }

  const parentFinishMap = new Map<string, number>();

  return flat.map((node, idx) => {
    const pos = posMap.get(node.id)!;
    const fp = fpMap.get(node.id)!;
    // Independent organic drift: strictly 10–19px in X & Y (bounded inside driftPad so nodes never touch)
    const ampX = reducedMotion ? 0 : (isDense ? 10 : 11) + rand() * (isDense ? 3.5 : 6.5);
    const ampY = reducedMotion ? 0 : (isDense ? 10 : 11) + rand() * (isDense ? 3.5 : 6.5);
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
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2.5 py-1 rounded-md border border-white/15 bg-[#080808]/92 backdrop-blur-md whitespace-nowrap shadow-[0_6px_20px_rgba(0,0,0,0.85)] text-center">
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
