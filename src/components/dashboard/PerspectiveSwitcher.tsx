"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { useDashboard } from "@/store/useDashboard";
import { calculateMonthlyFlow } from "@/lib/analytics";
import { ValidatedTransaction } from "@/lib/schema";
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip, XAxis, YAxis,
  Cell, Legend, ReferenceLine,
} from "recharts";

const DENSITY_COLORS = ["#6366f1", "#818cf8", "#2dd4bf", "#fbbf24", "#f43f5e", "#a3e635"];

const OBSERVATIONS: Record<string, string> = {
  pulse: "Spend velocity by day — reveals lifestyle patterns.",
  density: "Category density — where your money flows most.",
  radar: "Time-of-day spend distribution across the week.",
  flow: "Income vs expenses monthly — your cash flow story.",
};

const LENS_COLORS: Record<string, string> = {
  pulse: "#6366f1", density: "#2dd4bf", radar: "#a78bfa", flow: "#fbbf24",
};

const tooltipStyle = {
  contentStyle: {
    background: "#07071a",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 10,
    fontSize: 12,
  },
  itemStyle: { color: "#f1f5f9" },
};

const RADAR_DATA = [
  { subject: "Morning", A: 80 }, { subject: "Noon", A: 110 },
  { subject: "Evening", A: 140 }, { subject: "Night", A: 95 }, { subject: "Dawn", A: 45 },
];

type Lens = "pulse" | "density" | "radar" | "flow";

const CHART_HEIGHT = 280;

export function PerspectiveSwitcher() {
  const [lens, setLens] = useState<Lens>("pulse");
  const { transactions } = useDashboard();

  // Aggregate expenses by day-of-week (Mon–Sun) — always has data
  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayTotals = transactions.reduce((acc, tx) => {
    if (tx.type === "expense") {
      const dow = new Date(tx.date).getDay();
      acc[dow] = (acc[dow] || 0) + tx.amount;
    }
    return acc;
  }, {} as Record<number, number>);
  const pulseData = [1, 2, 3, 4, 5, 6, 0].map(i => ({
    d: dayLabels[i],
    v: Math.round(dayTotals[i] || 0),
  }));

  // Real category breakdown
  const breakdown = transactions.reduce((acc, tx) => {
    if (tx.type === "expense") acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {} as Record<string, number>);
  const densityData = Object.entries(breakdown)
    .sort((a, b) => b[1] - a[1])
    .map(([name, val]) => ({ name: name.slice(0, 5), val: Math.round(val) }));

  const flowData = calculateMonthlyFlow(transactions as ValidatedTransaction[]);

  return (
    <GlassCard className="p-5 flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5 shrink-0">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">
            Observation Engine
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 max-w-xs">
            {OBSERVATIONS[lens]}
          </p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-full border border-white/[0.06] gap-0.5 flex-wrap">
          {(["pulse", "density", "radar", "flow"] as Lens[]).map(l => (
            <button
              key={l}
              onClick={() => setLens(l)}
              className="relative px-3 py-1.5 rounded-full text-[10px] uppercase tracking-wider font-medium transition-colors z-10"
              style={{ color: lens === l ? "#fff" : "rgba(241,245,249,0.4)" }}
            >
              {lens === l && (
                <motion.div
                  layoutId="lens-bg"
                  className="absolute inset-0 rounded-full -z-10"
                  style={{ background: LENS_COLORS[l] }}
                  transition={{ type: "spring", bounce: 0.25, duration: 0.35 }}
                />
              )}
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Chart — use explicit height, NOT absolute positioning */}
      <div style={{ height: CHART_HEIGHT, width: "100%" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={lens}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            style={{ height: "100%", width: "100%" }}
          >
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              {lens === "pulse" ? (
                <AreaChart data={pulseData} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="d" tick={{ fill: "rgba(241,245,249,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(241,245,249,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} width={42} />
                  <Tooltip {...tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toFixed(0)}`, "Expenses"]} />
                  <Area type="monotone" dataKey="v" stroke="#6366f1" strokeWidth={2.5} fill="url(#pg)" dot={{ fill: "#6366f1", r: 4 }} />
                </AreaChart>
              ) : lens === "density" ? (
                <BarChart data={densityData} barSize={36} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
                  <XAxis dataKey="name" tick={{ fill: "rgba(241,245,249,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(241,245,249,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} width={42} />
                  <Tooltip {...tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toFixed(0)}`, "Total"]} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="val" radius={[6, 6, 0, 0]}>
                    {densityData.map((_, i) => <Cell key={i} fill={DENSITY_COLORS[i % DENSITY_COLORS.length]} fillOpacity={0.9} />)}
                  </Bar>
                </BarChart>
              ) : lens === "radar" ? (
                <RadarChart cx="50%" cy="50%" outerRadius="72%" data={RADAR_DATA}>
                  <PolarGrid stroke="rgba(255,255,255,0.07)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "rgba(241,245,249,0.5)", fontSize: 11 }} />
                  <Radar dataKey="A" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.22} dot={{ fill: "#a78bfa", r: 3 }} />
                  <Tooltip {...tooltipStyle} />
                </RadarChart>
              ) : (
                <BarChart data={flowData} barSize={14} barGap={4} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
                  <XAxis dataKey="label" tick={{ fill: "rgba(241,245,249,0.4)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "rgba(241,245,249,0.3)", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} width={36} />
                  <Tooltip {...tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toLocaleString()}`, ""]} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Legend iconType="circle" iconSize={7} formatter={v => <span style={{ color: "rgba(241,245,249,0.6)", fontSize: 11 }}>{v}</span>} />
                  <ReferenceLine y={0} stroke="rgba(255,255,255,0.06)" />
                  <Bar dataKey="income" name="Income" fill="#2dd4bf" fillOpacity={0.85} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#f43f5e" fillOpacity={0.75} radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </motion.div>
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
