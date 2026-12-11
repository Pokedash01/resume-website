/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Specific Context-Aware Radial Menu for Metric Tiles.
 */

import React, { memo, useState, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Cpu, Award, Briefcase, FileText, Globe, CheckCircle, Shield, Zap, Layers, BarChart2 } from "lucide-react";

export type FloatingItem = { id: string; label: string; icon?: ReactNode };

// Specific mapping of items for each tile type
export function getItemsForMetric(label: string): FloatingItem[] {
  switch (label) {
    case "EXPERIENCE":
      return [
        { id: "e1", label: "KPMG Global Services", icon: <Briefcase size={16} /> },
        { id: "e2", label: "GlobalLogic", icon: <Cpu size={16} /> },
        { id: "e3", label: "Business Associate", icon: <Shield size={16} /> },
      ];
    case "HOURS SAVED":
      return [
        { id: "h1", label: "Power Apps Harvesting", icon: <Zap size={16} /> },
        { id: "h2", label: "Copilot Studio Agents", icon: <Cpu size={16} /> },
        { id: "h3", label: "Automated Approvals", icon: <CheckCircle size={16} /> },
      ];
    case "ASSETS MANAGED":
      return [
        { id: "a1", label: "Wins & Credentials", icon: <Award size={16} /> },
        { id: "a2", label: "Thought Leadership", icon: <FileText size={16} /> },
        { id: "a3", label: "Marketing Materials", icon: <BarChart2 size={16} /> },
        { id: "a4", label: "Go-To-Market (GTM)", icon: <Layers size={16} /> },
        { id: "a5", label: "Press Releases & Comms", icon: <Globe size={16} /> },
      ];
    case "SECTORS SERVED":
      return [
        { id: "s1", label: "Financial Services", icon: <Globe size={16} /> },
        { id: "s2", label: "Healthcare & Life Sciences", icon: <Shield size={16} /> },
        { id: "s3", label: "Technology & SaaS", icon: <Cpu size={16} /> },
        { id: "s4", label: "Energy & Utilities", icon: <Zap size={16} /> },
        { id: "s5", label: "Consumer & Retail", icon: <BarChart2 size={16} /> },
      ];
    case "HONORS WON":
      return [
        { id: "o1", label: "Kudos Award × 2", icon: <Award size={16} /> },
        { id: "o2", label: "Super Team Award", icon: <Shield size={16} /> },
        { id: "o3", label: "Ally of Inclusion", icon: <CheckCircle size={16} /> },
        { id: "o4", label: "Gurus@Work", icon: <Zap size={16} /> },
      ];
    default:
      return [
        { id: "d1", label: "Enterprise Automation", icon: <Cpu size={16} /> },
      ];
  }
}

const EASE_DECEL = [0.16, 1, 0.3, 1];

export const RadialMenuReveal = memo(function RadialMenuReveal({
  trigger,
  metricLabel,
  className = "",
}: {
  trigger: ReactNode;
  metricLabel: string;
  className?: string;
}) {
  const [active, setActive] = useState(false);
  const items = getItemsForMetric(metricLabel);

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      {/* Background Dimming & Blur Overlay */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_DECEL }}
            className="fixed inset-0 z-[998] bg-black/85 backdrop-blur-[10px] pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Trigger: Retain exact card height and layout */}
      <div className={`relative z-[999] w-full h-full transition-all duration-500 ${active ? "scale-105 z-[1001]" : ""}`}>
        {trigger}
      </div>

      {/* Floating Web Items */}
      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center pointer-events-none">
            {items.map((item, i) => {
              const angle = (i / items.length) * 2 * Math.PI - Math.PI / 2;
              const baseRadius = 170 + (i % 2) * 30; // Varied radius for organic look
              const x = baseRadius * Math.cos(angle);
              const y = baseRadius * Math.sin(angle);

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                  animate={{ opacity: 1, x, y, scale: 1 }}
                  exit={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                  transition={{ type: "spring", stiffness: 140, damping: 18, delay: i * 0.04 }}
                  className="absolute flex flex-col items-center justify-center pointer-events-auto"
                >
                  {/* Perfectly Centered Connector Line */}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: baseRadius }}
                    className="absolute bottom-0 left-1/2 -ml-[0.5px] bg-gradient-to-b from-[#D9FF00] to-transparent origin-bottom"
                    style={{
                      width: "1.5px",
                      transform: `rotate(${angle * (180/Math.PI) + 90}deg)`,
                      transformOrigin: "bottom center"
                    }}
                  />

                  {/* Icon Node with Subtle Floating Animation */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ repeat: Infinity, duration: 2.2 + (i * 0.4), ease: "easeInOut" }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#0c0c0c] border border-[#D9FF00] flex items-center justify-center shadow-[0_0_20px_rgba(217,255,0,0.3)] text-[#D9FF00]">
                      {item.icon}
                    </div>
                    <span className="mt-2 text-[10px] font-mono font-bold text-white uppercase tracking-wider bg-black/90 px-2.5 py-1 rounded-md border border-white/10 whitespace-nowrap shadow-lg">
                      {item.label}
                    </span>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
});
