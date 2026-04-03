"use client";

import { useDashboard, AuditLogEntry } from "@/store/useDashboard";
import { GlassCard } from "@/components/ui/GlassCard";
import { Shield, Terminal, AlertTriangle, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

const ACTION_META: Record<string, {
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  label: string;
  isSecurity?: boolean;
}> = {
  TX_ADDED:              { icon: CheckCircle,  color: "text-teal-400",   label: "TX Added" },
  TX_DELETED:            { icon: XCircle,      color: "text-rose-400",   label: "TX Deleted",  isSecurity: true },
  TX_INJECTION_REJECTED: { icon: AlertTriangle,color: "text-red-400",    label: "Blocked",     isSecurity: true },
  ROLE_SWITCH:           { icon: Shield,       color: "text-amber-400",  label: "Role Switch", isSecurity: true },
  SIMULATION_EXECUTED:   { icon: RefreshCw,    color: "text-violet-400", label: "Simulation" },
  RATE_LIMIT_EXCEEDED:   { icon: AlertTriangle,color: "text-red-500",    label: "Rate Limited",isSecurity: true },
  SECURITY_VIOLATION:    { icon: AlertTriangle,color: "text-red-500",    label: "Violation",   isSecurity: true },
  AMOUNT_CAPPED:         { icon: AlertTriangle,color: "text-orange-400", label: "Capped",      isSecurity: true },
};

function LogRow({ log }: { log: AuditLogEntry }) {
  const meta = ACTION_META[log.action] ?? {
    icon: Terminal, color: "text-[var(--accent-indigo)]", label: log.action,
  };
  const Icon = meta.icon;

  return (
    <div className={cn(
      "flex items-start gap-2.5 px-3 py-2 rounded-lg transition-colors",
      meta.isSecurity
        ? "bg-red-500/[0.06] border border-red-500/10"
        : "hover:bg-white/[0.03]"
    )}>
      <Icon className={cn("w-3.5 h-3.5 shrink-0 mt-0.5", meta.color)} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn("text-[10px] font-mono font-semibold uppercase tracking-wide", meta.color)}>
            {meta.label}
          </span>
          <span className={cn(
            "text-[9px] font-mono px-1.5 py-0.5 rounded border",
            log.user === "Admin"
              ? "text-[var(--accent-lime)] border-[var(--accent-lime)]/25 bg-[var(--accent-lime)]/10"
              : "text-[var(--accent-indigo)] border-[var(--accent-indigo)]/25 bg-[var(--accent-indigo)]/10"
          )}>
            {log.user}
          </span>
          <span className="text-[9px] text-white/25 font-mono ml-auto shrink-0">
            {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        </div>
        <p className="text-[11px] text-white/45 mt-0.5 leading-snug truncate">
          {log.details}
        </p>
      </div>
    </div>
  );
}

export function AuditLog() {
  const { auditLogs } = useDashboard();
  const securityEvents = auditLogs.filter((l) => ACTION_META[l.action]?.isSecurity);

  return (
    <GlassCard className="flex flex-col h-full min-h-[240px]">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.05] shrink-0">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <Terminal className="w-3.5 h-3.5 text-[var(--accent-violet)] shrink-0" />
          <span className="text-[10px] uppercase tracking-widest font-mono text-[var(--text-muted)]">
            Audit Log
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {securityEvents.length > 0 && (
            <span className="flex items-center gap-1 text-[9px] font-mono font-semibold text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full">
              <AlertTriangle className="w-2.5 h-2.5" />
              {securityEvents.length} security
            </span>
          )}
          <span className="text-[10px] font-mono text-[var(--text-muted)]">
            {auditLogs.length}/50
          </span>
        </div>
      </div>

      {/* Log entries */}
      <div
        data-lenis-prevent
        className="flex-1 overflow-y-auto p-2 space-y-1 min-h-0"
        style={{ overscrollBehavior: "contain" }}
      >
        {auditLogs.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-[var(--text-muted)]">
            <Terminal className="w-5 h-5 opacity-30" />
            <p className="text-[11px]">No events recorded yet.</p>
            <p className="text-[10px] opacity-60">Actions will appear here.</p>
          </div>
        ) : (
          auditLogs.map((log) => <LogRow key={log.id} log={log} />)
        )}
      </div>
    </GlassCard>
  );
}
