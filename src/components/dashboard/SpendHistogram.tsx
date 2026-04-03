"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { useDashboard } from "@/store/useDashboard";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export function SpendHistogram() {
  const { transactions } = useDashboard();

  // Bucket spending into ranges
  const buckets = [
    { label: "$0–25",    min: 0,   max: 25   },
    { label: "$25–75",   min: 25,  max: 75   },
    { label: "$75–150",  min: 75,  max: 150  },
    { label: "$150–300", min: 150, max: 300  },
    { label: "$300–500", min: 300, max: 500  },
    { label: "$500+",    min: 500, max: Infinity },
  ];

  const data = buckets.map(b => ({
    label: b.label,
    count: transactions.filter(tx => tx.amount >= b.min && tx.amount < b.max).length,
  }));

  const colors = ["#6366f1","#7c3aed","#8b5cf6","#a78bfa","#c4b5fd","#e9d5ff"];

  return (
    <GlassCard className="p-5 flex flex-col">
      <div className="mb-4">
        <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">Spend Distribution</p>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">Transaction count by amount range</p>
      </div>
      <div className="flex-1 min-h-[140px]">
        <ResponsiveContainer width="100%" height={140}>
          <BarChart data={data} barSize={28}>
            <XAxis
              dataKey="label"
              tick={{ fill: "rgba(241,245,249,0.35)", fontSize: 9, fontFamily: "var(--font-mono-custom)" }}
              axisLine={false} tickLine={false}
            />
            <YAxis hide allowDecimals={false} />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
              contentStyle={{ background: "#07071a", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 12 }}
              formatter={(v: unknown) => [Number(v), "Transactions"]}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={colors[i]} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}
