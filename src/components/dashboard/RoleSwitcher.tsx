"use client";

import { motion } from "framer-motion";
import { useDashboard, Role } from "@/store/useDashboard";
import { cn } from "@/lib/utils";

export function RoleSwitcher() {
  const { role, setRole } = useDashboard();

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", bounce: 0.3, duration: 0.5 }}
        className="glass-panel-bright rounded-full p-1 flex items-center gap-1 shadow-2xl shadow-black/80"
      >
        {(["Viewer", "Admin"] as Role[]).map((r) => {
          const isActive = role === r;
          return (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={cn(
                "relative px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-colors z-10 min-w-[80px]",
                isActive ? "text-[#02020a]" : "text-white/50 hover:text-white"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="role-pill"
                  className={cn("absolute inset-0 rounded-full -z-10", r === "Admin" ? "bg-[var(--accent-lime)]" : "bg-white")}
                  transition={{ type: "spring", bounce: 0.25, duration: 0.35 }}
                />
              )}
              {r}
            </button>
          );
        })}
      </motion.div>
    </div>
  );
}
