"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useDashboard } from "@/store/useDashboard";
import { Transaction } from "@/lib/mockData";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { GlassCard } from "@/components/ui/GlassCard";
import { Trash2, Ghost, ChevronRight, Download, Filter, ArrowUpDown } from "lucide-react";
import { Category } from "@/lib/schema";
import { useState } from "react";

const CATEGORIES: Category[] = ["Food", "Transport", "Entertainment", "Tech", "Subscriptions", "Other"];

const categoryColors: Record<Category, string> = {
  Food: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  Transport: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  Entertainment: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  Tech: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  Subscriptions: "bg-teal-500/20 text-teal-300 border-teal-500/30",
  Other: "bg-slate-500/20 text-slate-300 border-slate-500/30",
};

function exportCSV(transactions: Transaction[]) {
  const header = ["ID", "Title", "Type", "Category", "Amount", "Date", "Status"];
  const rows = transactions.map((tx) => [
    tx.id, tx.title, tx.type, tx.category,
    tx.amount.toFixed(2), new Date(tx.date).toLocaleDateString(), tx.status,
  ]);
  const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "obsidian-ledger-transactions.csv";
  a.click();
  URL.revokeObjectURL(url);
}

interface Props {
  onViewAll: () => void;
}

const TOP_N = 10;

export function TransactionList({ onViewAll }: Props) {
  const {
    role, transactions, deleteTransaction, ghostTransaction,
    filterCategory, setFilterCategory,
    filterType, setFilterType,
    sortKey, sortDir, setSortKey, setSortDir,
    searchQuery,
  } = useDashboard();

  const isAdmin = role === "Admin";
  const [showFilters, setShowFilters] = useState(false);

  const allTx = ghostTransaction ? [ghostTransaction, ...transactions] : transactions;

  const filteredTx = allTx
    .filter((tx) => {
      if (searchQuery && !tx.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !tx.category.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (filterCategory !== "all" && tx.category !== filterCategory) return false;
      if (filterType !== "all" && !tx.isGhost && tx.type !== filterType) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortKey === "date") {
        const diff = new Date(b.date).getTime() - new Date(a.date).getTime();
        return sortDir === "desc" ? diff : -diff;
      }
      const diff = b.amount - a.amount;
      return sortDir === "desc" ? diff : -diff;
    });

  const displayed = filteredTx.slice(0, TOP_N);
  const hasMore = filteredTx.length > TOP_N;

  const toggleSort = (key: "date" | "amount") => {
    if (sortKey === key) setSortDir(sortDir === "desc" ? "asc" : "desc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  return (
    <GlassCard className={cn(
      "flex flex-col h-full",
      isAdmin && "ring-1 ring-[var(--accent-lime)]/20"
    )}>
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.05] shrink-0">
        <div>
          <h2 className="text-sm font-semibold text-white/90">Recent Transactions</h2>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Showing top {Math.min(TOP_N, filteredTx.length)} of {filteredTx.length}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => exportCSV(filteredTx.filter((t) => !t.isGhost) as Transaction[])}
            title="Export CSV"
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/35 hover:text-white transition-all"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={cn(
              "p-1.5 rounded-lg transition-all",
              showFilters
                ? "bg-[var(--accent-violet)]/20 text-[var(--accent-indigo)]"
                : "hover:bg-white/10 text-white/35 hover:text-white"
            )}
          >
            <Filter className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => toggleSort("date")}
            className="flex items-center gap-0.5 px-1.5 py-1 rounded-lg hover:bg-white/10 text-white/35 hover:text-white text-[10px] font-mono transition-all"
          >
            <ArrowUpDown className="w-3 h-3" />
            {sortKey === "date" ? (sortDir === "desc" ? "New" : "Old") : "Date"}
          </button>
          <button
            onClick={() => toggleSort("amount")}
            className="px-1.5 py-1 rounded-lg hover:bg-white/10 text-white/35 hover:text-white text-[10px] font-mono transition-all"
          >
            {sortKey === "amount" ? (sortDir === "desc" ? "Hi↓" : "Lo↑") : "$"}
          </button>
        </div>
      </div>

      {/* ── Filter bar ── */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden shrink-0"
          >
            <div className="flex gap-2 px-4 py-2.5 border-b border-white/[0.04] flex-wrap">
              <div className="flex bg-white/5 rounded-lg p-0.5 gap-0.5">
                {(["all", "income", "expense"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={cn(
                      "px-2 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wide transition-colors",
                      filterType === t
                        ? t === "income" ? "bg-teal-500/30 text-teal-300"
                          : t === "expense" ? "bg-rose-500/30 text-rose-300"
                          : "bg-white/15 text-white"
                        : "text-white/35 hover:text-white/70"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-white outline-none"
              >
                <option value="all" className="bg-[#07071a]">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-[#07071a]">{c}</option>
                ))}
              </select>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── List (top 10 only) — data-lenis-prevent stops Lenis hijacking scroll ── */}
      <div
        data-lenis-prevent
        className="flex-1 overflow-y-auto px-3 py-2.5 space-y-1.5 min-h-0"
        style={{ overscrollBehavior: "contain" }}
      >
        <AnimatePresence mode="popLayout">
          {displayed.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-2 py-10 text-[var(--text-muted)]"
            >
              <span className="text-3xl">🔍</span>
              <p className="text-xs">No transactions match your filters.</p>
            </motion.div>
          ) : (
            displayed.map((tx, i) => (
              <motion.div
                layout
                key={tx.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18, delay: i < 5 ? i * 0.035 : 0 }}
                className={cn(
                  "group flex items-center gap-2.5 p-2.5 rounded-xl border transition-colors",
                  tx.isGhost
                    ? "border-[var(--accent-lime)] border-dashed bg-[var(--accent-lime)]/5"
                    : "border-white/[0.04] bg-white/[0.015] hover:bg-white/[0.04]"
                )}
              >
                {/* Icon */}
                <div className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold border shrink-0",
                  tx.isGhost
                    ? "border-[var(--accent-lime)]/40 bg-[var(--accent-lime)]/10 text-[var(--accent-lime)]"
                    : categoryColors[tx.category as Category] ?? categoryColors["Other"]
                )}>
                  {tx.isGhost ? <Ghost className="w-3 h-3" /> : tx.category.slice(0, 2).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-medium text-white/90 truncate">{tx.title}</p>
                  <p className="text-[10px] text-white/30 mt-0.5">{formatDate(tx.date)}</p>
                </div>

                {/* Type badge */}
                {!tx.isGhost && (
                  <span className={cn(
                    "text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded border shrink-0",
                    tx.type === "income"
                      ? "bg-teal-500/15 text-teal-400 border-teal-500/25"
                      : "bg-rose-500/15 text-rose-400 border-rose-500/25"
                  )}>
                    {tx.type}
                  </span>
                )}

                {/* Amount */}
                <span className={cn(
                  "tabular-nums text-[12px] font-semibold shrink-0",
                  tx.type === "income" && !tx.isGhost ? "text-teal-400" : "text-white/75"
                )}>
                  {tx.type === "income" && !tx.isGhost ? "+" : ""}
                  {formatCurrency(tx.amount)}
                </span>

                {/* Delete (admin) */}
                {isAdmin && !tx.isGhost && (
                  <button
                    onClick={() => deleteTransaction(tx.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-500/20 text-white/25 hover:text-rose-400 transition-all shrink-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* ── View All footer ── */}
      <div className="shrink-0 border-t border-white/[0.05] p-3">
        <button
          onClick={onViewAll}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] text-xs font-medium text-white/60 hover:text-white transition-all group"
        >
          View all {transactions.length} transactions
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
        {hasMore && (
          <p className="text-center text-[10px] text-[var(--text-muted)] mt-1.5">
            +{filteredTx.length - TOP_N} more match your current filters
          </p>
        )}
      </div>
    </GlassCard>
  );
}
