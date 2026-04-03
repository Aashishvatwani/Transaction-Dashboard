"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PulseRingProps {
  status: "healthy" | "warning";
  className?: string;
}

export function PulseRing({ status, className }: PulseRingProps) {
  const isHealthy = status === "healthy";
  const color = isHealthy ? "var(--cyber-lime)" : "#ff3333";
  const duration = isHealthy ? 3 : 1.2;

  return (
    <div className={cn("relative flex items-center justify-center w-8 h-8", className)}>
      <motion.div
        className="absolute inset-0 rounded-full border-[1.5px]"
        style={{ borderColor: color }}
        animate={{
          scale: [1, 1.8, 1],
          opacity: [0.8, 0, 0.8],
        }}
        transition={{
          duration,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />
      <div 
        className="w-2.5 h-2.5 rounded-full"
        style={{ 
          backgroundColor: color, 
          boxShadow: `0 0 12px ${color}`
        }}
      />
    </div>
  );
}
