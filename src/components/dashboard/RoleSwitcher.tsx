"use client";

import { motion } from "framer-motion";
import { useDashboard, Role } from "@/store/useDashboard";
import { cn } from "@/lib/utils";

export function RoleSwitcher() {
  const { role, setRole } = useDashboard();

  return (
    <div className="fixed bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-50">
      <div className="glass-panel p-1.5 rounded-full flex items-center gap-1 shadow-2xl shadow-black/80">
        {(["Viewer", "Admin"] as Role[]).map((r) => {
          const isActive = role === r;

          return (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={cn(
                "relative px-6 py-2 rounded-full text-sm font-medium transition-colors z-10",
                isActive ? "text-black" : "text-white/60 hover:text-white"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="role-indicator"
                  className={cn(
                    "absolute inset-0 rounded-full -z-10",
                    r === "Admin" ? "bg-[var(--cyber-lime)] shadow-[0_0_20px_var(--cyber-lime)]" : "bg-white"
                  )}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              {r}
            </button>
          );
        })}
      </div>
    </div>
  );
}
