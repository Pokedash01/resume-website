import React, { useState, useEffect, useRef, ReactNode } from "react";
import { motion, useAnimationFrame, useMotionValue } from "framer-motion";

type NodeData = {
  id: string;
  label: string;
  icon?: ReactNode;
  details?: string;
};

type RadialNetworkProps = {
  nodes: NodeData[];
  className?: string;
};

export const RadialNetwork = ({ nodes, className }: RadialNetworkProps) => {
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Animation variables
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Track mouse position within the component
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      mouseX.set(e.clientX - rect.left);
      mouseY.set(e.clientY - rect.top);
    };

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => {
      setIsHovered(false);
      setActiveNode(null);
    };

    const node = containerRef.current;
    node.addEventListener("mousemove", handleMouseMove);
    node.addEventListener("mouseenter", handleMouseEnter);
    node.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      node.removeEventListener("mousemove", handleMouseMove);
      node.removeEventListener("mouseenter", handleMouseEnter);
      node.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [mouseX, mouseY]);

  // Generate random positions within bounds (avoiding overlap)
  const positions = useMemo(() => {
    const pos: { [key: string]: { x: number; y: number } } = {};
    const padding = 80;
    const minDistance = 60;

    const placeNode = (id: string) => {
      let x, y;
      let attempts = 0;
      do {
        x = Math.random() * (containerRef.current?.clientWidth! - 2 * padding) + padding;
        y = Math.random() * (containerRef.current?.clientHeight! - 2 * padding) + padding;
        attempts++;
      } while (
        attempts < 100 &&
        Object.values(pos).some(p => {
          const dx = p.x - x;
          const dy = p.y - y;
          return Math.sqrt(dx * dx + dy * dy) < minDistance;
        })
      );
      pos[id] = { x, y };
    };

    nodes.forEach(node => placeNode(node.id));
    return pos;
  }, [nodes]);

  // Animate dots along lines
  const dotPositions = useRef(new Map<string, number>());
  useAnimationFrame(() => {
    if (!isHovered) return;

    dotPositions.current.clear();
    nodes.forEach(node => {
      const currentPos = dotPositions.current.get(node.id) || 0;
      const newPos = (currentPos + 0.5) % 100;
      dotPositions.current.set(node.id, newPos);
    });
  });

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full pointer-events-none ${className}`}
    >
      {isHovered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-[999] pointer-events-none"
        />
      )}

      {nodes.map((node, i) => {
        const pos = positions[node.id];
        const dotPos = dotPositions.current.get(node.id) || 0;

        return (
          <motion.div
            key={node.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
              x: pos.x,
              y: pos.y,
            }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 150,
              damping: 20,
              delay: i * 0.05,
            }}
            className="absolute flex flex-col items-center justify-center pointer-events-auto"
            style={{
              translateX: "-50%",
              translateY: "-50%",
            }}
            onHoverStart={() => setActiveNode(node.id)}
            onHoverEnd={() => setActiveNode(null)}
          >
            {/* Node Icon */}
            <div className="w-12 h-12 rounded-full bg-[#050505] border border-[#D9FF00]/40 flex items-center justify-center shadow-[0_0_20px_rgba(217,255,0,0.2)] text-[#D9FF00]">
              {node.icon || <div className="w-2 h-2 rounded-full bg-[#D9FF00]" />}
            </div>

            {/* Detail Card */}
            {activeNode === node.id && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-full mb-4 px-3 py-2 rounded-lg bg-[#050505]/95 border border-[#D9FF00]/20 text-white text-xs max-w-xs"
              >
                {node.details || "Details not provided"}
              </motion.div>
            )}

            {/* Label */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="mt-2 text-[10px] font-mono text-white/90 uppercase tracking-wider"
            >
              {node.label}
            </motion.div>

            {/* Connector Line with Dot */}
            <motion.svg
              className="absolute top-1/2 left-1/2"
              width="100%"
              height="100%"
              style={{
                transform: "translate(-50%, -50%)",
              }}
            >
              <motion.line
                x1="50%"
                y1="50%"
                x2="50%"
                y2="50%"
                stroke="#D9FF00"
                strokeWidth="1.5"
                strokeOpacity="0.8"
                strokeDasharray="4 4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
              <motion.circle
                cx="50%"
                cy="50%"
                r="3"
                fill="#D9FF00"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              />
            </motion.svg>
          </motion.div>
        );
      })}
    </div>
  );
};
