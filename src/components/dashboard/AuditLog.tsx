"use client";

import { useDashboard } from "@/store/useDashboard";
import { GlassCard } from "@/components/ui/GlassCard";
import { Terminal, ShieldCheck } from "lucide-react";

export function AuditLog() {
  const { auditLogs } = useDashboard();

  return (
    <GlassCard className="p-6 h-[400px] flex flex-col font-mono relative overflow-hidden ring-1 ring-white/5 bg-[#0a0a0a]/80">
      <div className="flex items-center justify-between mb-6 z-10">
        <h3 className="text-xs tracking-widest uppercase text-[var(--cyber-lime)] flex items-center gap-2">
          <Terminal className="w-4 h-4" /> System Audit Log
        </h3>
        <ShieldCheck className="w-4 h-4 text-white/20" />
      </div>

      <div className="flex-1 overflow-y-auto text-xs space-y-4 z-10 pb-8
        [&::-webkit-scrollbar]:w-1.5
        [&::-webkit-scrollbar-track]:bg-transparent
        [&::-webkit-scrollbar-thumb]:bg-[var(--cyber-lime)]/20
        [&::-webkit-scrollbar-thumb]:rounded-full
      ">
        {auditLogs.length === 0 ? (
          <p className="text-white/30 text-center mt-10 text-[11px] uppercase tracking-widest">No structural mutations detected.</p>
        ) : (
          auditLogs.map((log) => (
            <div key={log.id} className="border-l border-[var(--cyber-lime)]/30 pl-4 py-1 flex flex-col gap-1.5 relative group">
               <div className="absolute top-2 -left-[5px] w-2 h-2 rounded-full bg-[var(--cyber-lime)]/50 group-hover:bg-[var(--cyber-lime)] transition-colors shadow-[0_0_8px_var(--cyber-lime)]" />
               <div className="flex items-center justify-between text-white/50">
                  <span className="text-[10px] tabular-nums tracking-widest bg-white/5 px-2 py-0.5 rounded">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className="text-[10px] text-[var(--cyber-lime)] tracking-widest opacity-80 uppercase">{log.action}</span>
               </div>
               <p className="text-white/80 leading-relaxed font-sans">{log.details}</p>
            </div>
          ))
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none z-20" />
    </GlassCard>
  );
}
