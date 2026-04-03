"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { useDashboard } from "@/store/useDashboard";
import { calculateMonthlyFlow } from "@/lib/analytics";
import { ValidatedTransaction } from "@/lib/schema";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { TrendingUp } from "lucide-react";

const tooltipStyle = {
  contentStyle: {
    background: "#07071a",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 10,
    fontSize: 12,
  },
  itemStyle: { color: "#f1f5f9" },
};

export function MonthlyFlow() {
  const { transactions } = useDashboard();
  const data = calculateMonthlyFlow(transactions as ValidatedTransaction[]);

  return (
    <GlassCard className="p-5 flex flex-col" style={{ minHeight: 260 }}>
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">
            Monthly Cash Flow
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
            Income vs. Expenses — last 6 months
          </p>
        </div>
        <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
          <TrendingUp className="w-4 h-4 text-teal-400" />
        </div>
      </div>
      <div style={{ height: 180, width: "100%" }}>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} barSize={14} barGap={4}>
            <XAxis
              dataKey="label"
              tick={{ fill: "rgba(241,245,249,0.4)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "rgba(241,245,249,0.3)", fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              width={36}
            />
            <Tooltip
              {...tooltipStyle}
              formatter={(v: unknown) => [`$${Number(v).toLocaleString()}`, ""]}
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
            />
            <Legend
              iconType="circle"
              iconSize={7}
              formatter={(value) => (
                <span style={{ color: "rgba(241,245,249,0.6)", fontSize: 11 }}>
                  {value}
                </span>
              )}
            />
            <ReferenceLine y={0} stroke="rgba(255,255,255,0.06)" />
            <Bar dataKey="income" name="Income" fill="#2dd4bf" fillOpacity={0.85} radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Expenses" fill="#f43f5e" fillOpacity={0.75} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
