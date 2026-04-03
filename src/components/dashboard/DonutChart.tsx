"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { useDashboard } from "@/store/useDashboard";
import { calculateCategoryBreakdown } from "@/lib/analytics";
import { ValidatedTransaction } from "@/lib/schema";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#6366f1", "#818cf8", "#2dd4bf", "#fbbf24", "#f43f5e", "#a3e635"];

const RADIAN = Math.PI / 180;
const renderCustomLabel = (props: import("recharts").PieLabelRenderProps) => {
  const _cx = Number(props.cx ?? 0);
  const _cy = Number(props.cy ?? 0);
  const _ma = Number(props.midAngle ?? 0);
  const _ir = Number(props.innerRadius ?? 0);
  const _or = Number(props.outerRadius ?? 0);
  const _p = Number(props.percent ?? 0);
  if (_p < 0.05) return null;
  const radius = _ir + (_or - _ir) * 0.55;
  const x = _cx + radius * Math.cos(-_ma * RADIAN);
  const y = _cy + radius * Math.sin(-_ma * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={10}
      fontWeight={600}
    >
      {`${(_p * 100).toFixed(0)}%`}
    </text>
  );
};

export function DonutChart() {
  const { transactions } = useDashboard();
  const data = calculateCategoryBreakdown(transactions as ValidatedTransaction[]);

  if (!data.length) {
    return (
      <GlassCard className="p-5 flex flex-col" style={{ minHeight: 300 }}>
        <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono mb-2">
          Expense by Category
        </p>
        <div className="flex-1 flex items-center justify-center text-[var(--text-muted)] text-sm">
          No expense data yet.
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-5 flex flex-col" style={{ minHeight: 300 }}>
      <div className="mb-3">
        <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">
          Expense by Category
        </p>
        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
          Spending distribution across all categories
        </p>
      </div>

      {/* Explicit height so ResponsiveContainer always measures correctly */}
      <div style={{ height: 220, width: "100%" }}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <Pie
              data={data}
              cx="50%"
              cy="46%"
              innerRadius={55}
              outerRadius={82}
              paddingAngle={4}
              dataKey="value"
              labelLine={false}
              label={renderCustomLabel}
              animationBegin={0}
              animationDuration={700}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.9} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#07071a",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 10,
                fontSize: 12,
              }}
              formatter={(v: unknown) => [`$${Number(v).toLocaleString()}`, "Spent"]}
            />
            <Legend
              iconType="circle"
              iconSize={7}
              wrapperStyle={{ paddingTop: 6, fontSize: 11 }}
              formatter={(value) => (
                <span style={{ color: "rgba(241,245,249,0.65)" }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
