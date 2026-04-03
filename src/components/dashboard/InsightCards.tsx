"use client";

import { useDashboard } from "@/store/useDashboard";
import { formatCurrency } from "@/lib/utils";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  calculateHighestSpendingCategory,
  calculateMonthlyComparison,
  calculateNetFlow,
  calculateSavingsRate,
} from "@/lib/analytics";
import { ValidatedTransaction } from "@/lib/schema";
import { TrendingUp, TrendingDown, PiggyBank, Clock } from "lucide-react";

export function InsightCards() {
  const { transactions } = useDashboard();
  const txs = transactions as ValidatedTransaction[];

  const { category: topCategory, amount: topAmount } = calculateHighestSpendingCategory(txs);
  const { delta, curExpenses, prevExpenses } = calculateMonthlyComparison(txs);
  const { net } = calculateNetFlow(txs);
  const savingsRate = calculateSavingsRate(txs);
  const pendingCount = transactions.filter(tx => tx.status === "pending").length;

  const deltaPositive = delta <= 0;
  const netPositive = net >= 0;

  return (
    <>
      {/* Top Spend Category */}
      <GlassCard interactive className="p-5 flex flex-col justify-between min-h-[160px]">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">Top Spend</p>
            <h3 className="text-2xl font-bold tabular-nums mt-1 text-white">
              {topAmount > 0 ? formatCurrency(topAmount) : "—"}
            </h3>
          </div>
          <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center shrink-0">
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
          <span className="text-white font-medium">{topCategory ?? "N/A"}</span> is your highest
          spending category this period.
        </p>
      </GlassCard>

      {/* Monthly Change */}
      <GlassCard interactive className="p-5 flex flex-col justify-between min-h-[160px]">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">Monthly Δ</p>
            <h3 className={`text-2xl font-bold tabular-nums mt-1 ${deltaPositive ? "text-[var(--accent-teal)]" : "text-rose-400"}`}>
              {delta > 0 ? "+" : ""}{delta}%
            </h3>
          </div>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${deltaPositive ? "bg-teal-500/10 border border-teal-500/20" : "bg-rose-500/10 border border-rose-500/20"}`}>
            {deltaPositive
              ? <TrendingDown className="w-4 h-4 text-teal-400" />
              : <TrendingUp className="w-4 h-4 text-rose-400" />}
          </div>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
          Expenses {deltaPositive ? "down" : "up"} vs last month.{" "}
          <span className="text-white font-medium">{formatCurrency(curExpenses)}</span> this month vs{" "}
          <span className="text-white/70">{formatCurrency(prevExpenses)}</span>.
        </p>
      </GlassCard>

      {/* Savings Rate */}
      <GlassCard interactive className="p-5 flex flex-col justify-between min-h-[160px]">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">Savings Rate</p>
            <h3 className={`text-2xl font-bold tabular-nums mt-1 ${savingsRate >= 20 ? "text-[var(--accent-teal)]" : savingsRate > 0 ? "text-[var(--accent-amber)]" : "text-rose-400"}`}>
              {savingsRate}%
            </h3>
          </div>
          <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
            <PiggyBank className="w-4 h-4 text-violet-400" />
          </div>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
          Net balance is{" "}
          <span className={`font-medium ${netPositive ? "text-[var(--accent-teal)]" : "text-rose-400"}`}>
            {formatCurrency(net)}
          </span>
          . {savingsRate >= 20 ? "Excellent financial discipline." : savingsRate > 0 ? "Room to improve." : "Expenses exceed income."}
        </p>
      </GlassCard>

      {/* Pending Transactions */}
      <GlassCard interactive className="p-5 flex flex-col justify-between min-h-[160px]">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">Pending</p>
            <h3 className={`text-2xl font-bold tabular-nums mt-1 ${pendingCount > 0 ? "text-[var(--accent-amber)]" : "text-white"}`}>
              {pendingCount}
            </h3>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
          {pendingCount > 0
            ? <><span className="text-white font-medium">{pendingCount} transaction{pendingCount > 1 ? "s" : ""}</span> awaiting settlement.</>
            : "All transactions settled. No pending items."}
        </p>
      </GlassCard>
    </>
  );
}
