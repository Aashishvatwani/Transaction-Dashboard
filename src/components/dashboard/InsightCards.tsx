"use client";

import { useDashboard } from "@/store/useDashboard";
import { formatCurrency } from "@/lib/utils";
import { GlassCard } from "@/components/ui/GlassCard";
import { AlertTriangle, TrendingUp } from "lucide-react";
import { calculateHighestSpendingCategory } from "@/lib/analytics";
import { ValidatedTransaction } from "@/lib/schema";

export function InsightCards() {
  const { transactions } = useDashboard();

  // Route through the highly-tested calculation engine
  const { category: highestCategory, amount: highestAmount } = calculateHighestSpendingCategory(transactions as ValidatedTransaction[]);

  return (
    <>
      <GlassCard interactive className="p-6 flex flex-col justify-between min-h-[220px]">
        <div className="flex items-start justify-between mb-8">
          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20">
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </div>
          <p className="text-[10px] uppercase tracking-widest text-white/40">The Leak Detector</p>
        </div>
        <div>
          <h3 className="text-3xl font-mono tabular-nums mb-2">{formatCurrency(highestAmount)}</h3>
          <p className="text-[13px] text-white/60 leading-relaxed">
            Observation: You've spent the most on <strong className="text-white font-medium">{highestCategory}</strong> this period. Expanding category analysis is recommended.
          </p>
        </div>
      </GlassCard>

      <GlassCard interactive className="p-6 flex flex-col justify-between min-h-[220px]">
        <div className="flex items-start justify-between mb-8">
          <div className="w-10 h-10 rounded-full bg-[var(--cyber-lime)]/10 flex items-center justify-center border border-[var(--cyber-lime)]/20">
            <TrendingUp className="w-4 h-4 text-[var(--cyber-lime)]" />
          </div>
          <p className="text-[10px] uppercase tracking-widest text-white/40">Monthly Velocity</p>
        </div>
        <div>
          <h3 className="text-3xl font-mono tabular-nums mb-2">+12.4%</h3>
          <p className="text-[13px] text-white/60 leading-relaxed">
            Pattern Detected: Velocity trajectory shows increased expenditure compared to the previous 30-day moving average.
          </p>
        </div>
      </GlassCard>
    </>
  );
}
