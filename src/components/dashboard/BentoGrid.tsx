"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TransactionList } from "./TransactionList";
import { PerspectiveSwitcher } from "./PerspectiveSwitcher";
import { PredictiveHorizon } from "./PredictiveHorizon";
import { InsightCards } from "./InsightCards";
import { RoleSwitcher } from "./RoleSwitcher";
import { FrequencyHeatmap } from "./FrequencyHeatmap";
import { SpendHistogram } from "./SpendHistogram";
import { AuditLog } from "./AuditLog";
import { DonutChart } from "./DonutChart";
import { MonthlyFlow } from "./MonthlyFlow";
import { AddTransactionPanel } from "./AddTransactionPanel";
import { AllTransactionsDrawer } from "./AllTransactionsDrawer";
import { PulseRing } from "@/components/ui/PulseRing";
import { useDashboard } from "@/store/useDashboard";
import { formatCurrency } from "@/lib/utils";
import { calculateNetFlow, calculateSavingsRate } from "@/lib/analytics";
import { ValidatedTransaction } from "@/lib/schema";
import { TrendingUp, TrendingDown, Wallet, Percent, Plus } from "lucide-react";

const ANIM = {
  hidden: { opacity: 0, y: 20, filter: "blur(6px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
};
const SPRING = { type: "spring" as const, bounce: 0, duration: 0.5 };

function SummaryCard({
  label, value, sub, accent,
  icon: Icon,
}: {
  label: string; value: string; sub?: string; accent: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="glass-panel rounded-2xl px-4 py-3.5 flex items-center gap-3 min-w-[150px] flex-1">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: `${accent}18`, border: `1px solid ${accent}30` }}
      >
        <span style={{ color: accent, display: "flex" }}>
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-widest font-mono text-[var(--text-muted)] truncate">
          {label}
        </p>
        <p className="text-base font-bold tabular-nums mt-0.5" style={{ color: accent }}>
          {value}
        </p>
        {sub && <p className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  );
}

export function BentoGrid() {
  const { transactions, role } = useDashboard();
  const isAdmin = role === "Admin";

  const { income, expenses, net } = calculateNetFlow(transactions as ValidatedTransaction[]);
  const savingsRate = calculateSavingsRate(transactions as ValidatedTransaction[]);

  const [showAdd, setShowAdd] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      {/* All Transactions drawer — rendered at root level so it overlays everything */}
      <AllTransactionsDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-36 min-h-screen relative z-10">

        {/* ── Header ── */}
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col gap-5 mb-10"
        >
          {/* Title row */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-7 h-7 rounded-xl bg-[var(--accent-violet)]/20 border border-[var(--accent-violet)]/30 flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-violet)]" />
                </div>
                <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">
                  Financial Intelligence
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-none">
                Obsidian Ledger
              </h1>
              <p className="text-sm text-[var(--text-secondary)] mt-2">
                Press{" "}
                <kbd className="font-mono text-[10px] px-1.5 py-0.5 bg-white/10 rounded border border-white/20 text-white mx-0.5">
                  ⌘K
                </kbd>
                {" "}for command palette · Role:{" "}
                <span className={`font-semibold ${isAdmin ? "text-[var(--accent-lime)]" : "text-[var(--accent-indigo)]"}`}>
                  {role}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-3 self-start">
              {/* Admin: Add Transaction button */}
              {isAdmin && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={() => setShowAdd((v) => !v)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${showAdd
                      ? "bg-white/10 text-white border border-white/20"
                      : "bg-[var(--accent-violet)] hover:bg-[var(--accent-indigo)] text-white"
                    }`}
                >
                  <Plus className={`w-4 h-4 transition-transform ${showAdd ? "rotate-45" : ""}`} />
                  {showAdd ? "Cancel" : "Add Transaction"}
                </motion.button>
              )}

              <div className="flex items-center gap-2">

              </div>
            </div>
          </div>

          {/* Summary cards */}
          <div className="flex flex-wrap gap-3">
            <SummaryCard
              label="Net Balance"
              value={formatCurrency(net)}
              sub={net >= 0 ? "Positive cash flow" : "Expenses exceed income"}
              accent={net >= 0 ? "var(--accent-teal)" : "#f43f5e"}
              icon={net >= 0 ? TrendingUp : TrendingDown}
            />
            <SummaryCard
              label="Total Income"
              value={formatCurrency(income)}
              sub={`${transactions.filter((tx) => tx.type === "income").length} sources`}
              accent="var(--accent-teal)"
              icon={TrendingUp}
            />
            <SummaryCard
              label="Total Expenses"
              value={formatCurrency(expenses)}
              sub={`${transactions.filter((tx) => tx.type === "expense").length} transactions`}
              accent="#f43f5e"
              icon={TrendingDown}
            />
            <SummaryCard
              label="Savings Rate"
              value={`${savingsRate}%`}
              sub={savingsRate >= 20 ? "On track" : "Needs attention"}
              accent="var(--accent-violet)"
              icon={Percent}
            />
            <div className="glass-panel rounded-2xl px-4 py-3.5 flex items-center gap-2.5 min-w-[110px]">
              <span style={{ color: "var(--accent-amber)", display: "flex" }}>
                <Wallet className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-widest font-mono text-[var(--text-muted)]">Total</p>
                <p className="text-base font-bold text-[var(--accent-amber)]">{transactions.length}</p>
              </div>
            </div>
          </div>
        </motion.header>

        {/* ── Main grid ── */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5"
        >
          {/* LEFT — 8 cols */}
          <motion.div
            variants={ANIM}
            transition={SPRING}
            className="lg:col-span-8 flex flex-col gap-5"
          >
            {/* Inline Add Transaction Panel (Admin only, animated) */}
            <AnimatePresence>
              {showAdd && isAdmin && (
                <AddTransactionPanel onClose={() => setShowAdd(false)} />
              )}
            </AnimatePresence>

            <PerspectiveSwitcher />

            <div className="grid grid-cols-2 gap-5">
              <InsightCards />
            </div>

            <MonthlyFlow />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <DonutChart />
              <FrequencyHeatmap />
            </div>

            <SpendHistogram />
          </motion.div>

          {/* RIGHT — 4 cols */}
          <motion.div
            variants={ANIM}
            transition={SPRING}
            className="lg:col-span-4 flex flex-col gap-5"
          >
            <PredictiveHorizon />
            <TransactionList onViewAll={() => setDrawerOpen(true)} />
            {isAdmin && (
              <div className="flex-1">
                <AuditLog />
              </div>
            )}
          </motion.div>
        </motion.div>

        <RoleSwitcher />
      </div>
    </>
  );
}
