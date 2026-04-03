"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { AreaChart, Area, XAxis, ResponsiveContainer, Tooltip } from "recharts";
import { TrendingDown } from "lucide-react";

const data = [
  { m: "Jan", v: 5800 }, { m: "Feb", v: 4900 }, { m: "Mar", v: 4300 },
  { m: "Apr", v: 3600 }, { m: "May", v: 2950, projected: true },
  { m: "Jun", v: 2300, projected: true }, { m: "Jul", v: 1700, projected: true },
];

export function PredictiveHorizon() {
  return (
    <GlassCard className="p-5 flex flex-col" style={{ minHeight: 200 }}>
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">Predictive Horizon</p>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">90-day cash-flow projection</p>
        </div>
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <TrendingDown className="w-4 h-4 text-amber-400" />
        </div>
      </div>
      <div style={{ height: 130, width: "100%", position: "relative" }}>
        <ResponsiveContainer width="100%" height={130}>
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="proj" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="m" tick={{ fill: "rgba(241,245,249,0.35)", fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "#07071a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 12 }}
              formatter={(v: unknown) => [`$${Number(v).toLocaleString()}`, "Balance"]}
            />
            <Area type="monotone" dataKey="v" stroke="#fbbf24" strokeWidth={2} fill="url(#proj)" />
          </AreaChart>
        </ResponsiveContainer>
        {/* fog mask for projected side */}
        <div className="absolute top-0 right-0 w-2/5 h-full bg-gradient-to-l from-[var(--bg-surface)] to-transparent pointer-events-none" />
      </div>
    </GlassCard>
  );
}
