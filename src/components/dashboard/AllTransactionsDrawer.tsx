"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboard } from "@/store/useDashboard";
import { Transaction } from "@/lib/mockData";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { Category } from "@/lib/schema";
import {
  X, Trash2, Ghost, Download, Filter, ArrowUpDown, Search,
} from "lucide-react";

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
  a.download = "obsidian-ledger-all-transactions.csv";
  a.click();
  URL.revokeObjectURL(url);
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export function AllTransactionsDrawer({ open, onClose }: Props) {
  const {
    role, transactions, ghostTransaction, deleteTransaction,
  } = useDashboard();
  const isAdmin = role === "Admin";

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");
  const [filterCat, setFilterCat] = useState("all");
  const [sortKey, setSortKey] = useState<"date" | "amount">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const allTx = ghostTransaction ? [ghostTransaction, ...transactions] : transactions;

  const visible = allTx
    .filter((tx) => {
      if (search && !tx.title.toLowerCase().includes(search.toLowerCase()) &&
        !tx.category.toLowerCase().includes(search.toLowerCase())) return false;
      if (filterType !== "all" && !tx.isGhost && tx.type !== filterType) return false;
      if (filterCat !== "all" && tx.category !== filterCat) return false;
      return true;
    })
    .sort((a, b) => {
      const sign = sortDir === "desc" ? 1 : -1;
      if (sortKey === "date")
        return sign * (new Date(b.date).getTime() - new Date(a.date).getTime());
      return sign * (b.amount - a.amount);
    });

  const toggleSort = (key: "date" | "amount") => {
    if (sortKey === key) setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Drawer panel */}
          <motion.div
            key="drawer-panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-xl flex flex-col"
            style={{
              background: "rgba(7, 7, 26, 0.97)",
              borderLeft: "1px solid rgba(255,255,255,0.07)",
              backdropFilter: "blur(24px)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] shrink-0">
              <div>
                <h2 className="text-sm font-semibold text-white">All Transactions</h2>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                  {visible.length} result{visible.length !== 1 ? "s" : ""}
                  {" "}· {transactions.length} total
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportCSV(visible.filter((t) => !t.isGhost) as Transaction[])}
                  title="Export CSV"
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-all"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="px-5 py-3 border-b border-white/[0.05] shrink-0 space-y-2.5">
              {/* Search */}
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                <Search className="w-3.5 h-3.5 text-white/30 shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search transactions..."
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-white/25 outline-none"
                />
              </div>

              {/* Type + Category + Sort row */}
              <div className="flex flex-wrap gap-2 items-center">
                {/* Type filter */}
                <div className="flex bg-white/5 rounded-lg p-0.5 gap-0.5">
                  {(["all", "income", "expense"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setFilterType(t)}
                      className={cn(
                        "px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wide transition-colors",
                        filterType === t
                          ? t === "income" ? "bg-teal-500/30 text-teal-300"
                            : t === "expense" ? "bg-rose-500/30 text-rose-300"
                            : "bg-white/15 text-white"
                          : "text-white/40 hover:text-white/70"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {/* Category */}
                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 text-[11px] text-white outline-none"
                >
                  <option value="all" className="bg-[#07071a]">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#07071a]">{c}</option>
                  ))}
                </select>

                {/* Sort buttons */}
                <button
                  onClick={() => toggleSort("date")}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono text-white/40 hover:text-white hover:bg-white/10 transition-all"
                >
                  <ArrowUpDown className="w-3 h-3" />
                  {sortKey === "date" ? (sortDir === "desc" ? "Newest" : "Oldest") : "Date"}
                </button>
                <button
                  onClick={() => toggleSort("amount")}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-mono text-white/40 hover:text-white hover:bg-white/10 transition-all"
                >
                  {sortKey === "amount" ? (sortDir === "desc" ? "High→Low" : "Low→High") : "$"}
                </button>
              </div>
            </div>

            {/* Transaction list — data-lenis-prevent stops Lenis intercepting scroll */}
            <div
              data-lenis-prevent
              className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5"
              style={{ overscrollBehavior: "contain" }}
            >
              <AnimatePresence mode="popLayout">
                {visible.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-3 py-16 text-[var(--text-muted)]"
                  >
                    <span className="text-4xl">🔍</span>
                    <p className="text-sm">No transactions match your filters.</p>
                  </motion.div>
                ) : (
                  visible.map((tx, i) => (
                    <motion.div
                      layout
                      key={tx.id}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8, scale: 0.97 }}
                      transition={{ duration: 0.18, delay: i < 8 ? i * 0.025 : 0 }}
                      className={cn(
                        "group flex items-center gap-3 p-3 rounded-xl border transition-colors",
                        tx.isGhost
                          ? "border-[var(--accent-lime)] border-dashed bg-[var(--accent-lime)]/5"
                          : "border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.04]"
                      )}
                    >
                      {/* Icon */}
                      <div
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold border shrink-0",
                          tx.isGhost
                            ? "border-[var(--accent-lime)]/40 bg-[var(--accent-lime)]/10 text-[var(--accent-lime)]"
                            : categoryColors[tx.category as Category] ?? categoryColors["Other"]
                        )}
                      >
                        {tx.isGhost ? <Ghost className="w-3.5 h-3.5" /> : tx.category.slice(0, 2).toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-white/90 truncate">{tx.title}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <p className="text-[10px] text-white/30">{formatDate(tx.date)}</p>
                          {tx.status === "pending" && (
                            <span className="text-[9px] uppercase tracking-wider text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-md border border-amber-500/20">
                              pending
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Type badge */}
                      {!tx.isGhost && (
                        <span
                          className={cn(
                            "text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded-md border shrink-0",
                            tx.type === "income"
                              ? "bg-teal-500/15 text-teal-400 border-teal-500/25"
                              : "bg-rose-500/15 text-rose-400 border-rose-500/25"
                          )}
                        >
                          {tx.type}
                        </span>
                      )}

                      {/* Amount */}
                      <span
                        className={cn(
                          "tabular-nums text-[13px] font-semibold shrink-0",
                          tx.type === "income" && !tx.isGhost ? "text-teal-400" : "text-white/80"
                        )}
                      >
                        {tx.type === "income" && !tx.isGhost ? "+" : ""}
                        {formatCurrency(tx.amount)}
                      </span>

                      {/* Delete */}
                      {isAdmin && !tx.isGhost && (
                        <button
                          onClick={() => deleteTransaction(tx.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-500/20 text-white/30 hover:text-rose-400 transition-all shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="shrink-0 px-5 py-3 border-t border-white/[0.05] flex items-center justify-between">
              <p className="text-[11px] text-[var(--text-muted)]">
                Showing <span className="text-white font-medium">{visible.length}</span> of{" "}
                <span className="text-white font-medium">{allTx.length}</span> entries
              </p>
              <button
                onClick={() => { setSearch(""); setFilterType("all"); setFilterCat("all"); }}
                className="text-[11px] text-[var(--text-muted)] hover:text-white transition-colors"
              >
                Clear filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
