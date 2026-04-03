"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useDashboard } from "@/store/useDashboard";
import { GlassCard } from "@/components/ui/GlassCard";
import { validateTransaction } from "@/lib/schema";
import { Category } from "@/lib/schema";
import { Check, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES: Category[] = ["Food", "Transport", "Entertainment", "Tech", "Subscriptions", "Other"];

interface Props {
  onClose: () => void;
}

export function AddTransactionPanel({ onClose }: Props) {
  const { addTransaction } = useDashboard();
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food" as Category,
    type: "expense" as "income" | "expense",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleAdd = () => {
    setError("");
    const amount = parseFloat(form.amount);
    if (!form.title.trim() || isNaN(amount) || amount <= 0) {
      setError("Please enter a valid title and a positive amount.");
      return;
    }
    const newTx = {
      id: `tx-${Date.now()}`,
      title: form.title.trim(),
      amount,
      date: new Date().toISOString(),
      category: form.category,
      type: form.type,
      status: "completed" as const,
    };
    const parsed = validateTransaction(newTx);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    addTransaction(newTx);
    setSuccess(true);
    setTimeout(() => {
      setForm({ title: "", amount: "", category: "Food", type: "expense" });
      setSuccess(false);
      onClose();
    }, 900);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.97 }}
      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
    >
      <GlassCard className="p-6 ring-1 ring-[var(--accent-violet)]/25 shadow-[0_0_40px_rgba(99,102,241,0.08)]">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-mono">
              New Transaction
            </p>
            <h3 className="text-base font-semibold text-white mt-0.5">Add to Ledger</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success flash */}
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 bg-teal-500/15 border border-teal-500/25 rounded-xl px-4 py-3 mb-4 text-teal-300 text-sm"
          >
            <Check className="w-4 h-4 shrink-0" />
            Transaction added successfully!
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Type */}
          <div className="lg:col-span-1">
            <label className="text-[10px] uppercase tracking-widest text-white/40 mb-1.5 block font-mono">
              Type
            </label>
            <div className="flex bg-white/5 rounded-xl p-1 gap-1 border border-white/[0.06]">
              {(["expense", "income"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setForm((f) => ({ ...f, type: t }))}
                  className={cn(
                    "flex-1 py-2.5 rounded-lg text-xs font-semibold capitalize transition-all",
                    form.type === t
                      ? t === "income"
                        ? "bg-teal-500/25 text-teal-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                        : "bg-rose-500/25 text-rose-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                      : "text-white/40 hover:text-white/70"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="lg:col-span-1">
            <label className="text-[10px] uppercase tracking-widest text-white/40 mb-1.5 block font-mono">
              Title
            </label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="e.g. Netflix Subscription"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/25 outline-none focus:border-[var(--accent-violet)] transition-colors"
            />
          </div>

          {/* Amount */}
          <div className="lg:col-span-1">
            <label className="text-[10px] uppercase tracking-widest text-white/40 mb-1.5 block font-mono">
              Amount (USD)
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              placeholder="0.00"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/25 outline-none focus:border-[var(--accent-violet)] transition-colors tabular-nums"
            />
          </div>

          {/* Category */}
          <div className="lg:col-span-1">
            <label className="text-[10px] uppercase tracking-widest text-white/40 mb-1.5 block font-mono">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Category }))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-[var(--accent-violet)] transition-colors"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-[#07071a]">
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-rose-400 text-xs bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2 mt-3"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
          </motion.div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-violet)] hover:bg-[var(--accent-indigo)] text-white font-medium text-sm transition-colors"
          >
            <Check className="w-4 h-4" />
            Confirm Transaction
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-white/50 hover:text-white text-sm transition-colors hover:bg-white/5"
          >
            Cancel
          </button>
        </div>
      </GlassCard>
    </motion.div>
  );
}
