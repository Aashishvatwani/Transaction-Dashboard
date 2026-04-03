"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { useDashboard } from "@/store/useDashboard";
import { cn } from "@/lib/utils";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = ["6am", "9am", "12pm", "3pm", "6pm", "9pm", "12am"];

export function FrequencyHeatmap() {
  const { transactions } = useDashboard();

  // Build a 7x7 grid of spend intensity (day x time-of-day bucket)
  const grid: number[][] = Array.from({ length: 7 }, () => Array(7).fill(0));

  transactions.forEach(tx => {
    const d = new Date(tx.date);
    const dayIdx = (d.getDay() + 6) % 7; // Mon=0
    const hour = d.getHours();
    const timeIdx = Math.min(Math.floor(hour / 3.5), 6);
    grid[dayIdx][timeIdx] += tx.amount;
  });

  const maxVal = Math.max(...grid.flat());

  const intensityColor = (val: number) => {
    if (!val) return "rgba(99,102,241,0.04)";
    const t = val / maxVal;
    if (t < 0.2) return "rgba(99,102,241,0.15)";
    if (t < 0.4) return "rgba(99,102,241,0.35)";
    if (t < 0.6) return "rgba(129,140,248,0.55)";
    if (t < 0.8) return "rgba(168,85,247,0.65)";
    return "rgba(217,70,239,0.85)";
  };

  return (
    <GlassCard className="p-5 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">Spend Frequency</p>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Day × Time heatmap</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
          <div className="flex gap-0.5">
            {[0.04, 0.2, 0.4, 0.6, 0.8, 1].map((o, i) => (
              <div key={i} className="w-3 h-3 rounded-sm" style={{ background: `rgba(168,85,247,${o})` }} />
            ))}
          </div>
          <span>Low → High</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[320px]">
          {/* Hour labels */}
          <div className="flex mb-1 ml-10">
            {HOURS.map(h => (
              <div key={h} className="flex-1 text-center text-[9px] text-[var(--text-muted)] font-mono">{h}</div>
            ))}
          </div>

          {/* Grid rows */}
          {grid.map((row, di) => (
            <div key={di} className="flex items-center gap-1 mb-1">
              <span className="text-[9px] text-[var(--text-muted)] font-mono w-8 shrink-0">{DAYS[di]}</span>
              {row.map((val, ti) => (
                <div
                  key={ti}
                  className="flex-1 h-7 rounded-md transition-all duration-300 cursor-default hover:scale-110"
                  style={{ background: intensityColor(val) }}
                  title={`${DAYS[di]} ${HOURS[ti]}: $${val.toFixed(0)}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}
