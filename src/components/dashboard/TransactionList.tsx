"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useDashboard } from "@/store/useDashboard";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import { GlassCard } from "@/components/ui/GlassCard";
import { Trash2, Edit2, Plus, Ghost } from "lucide-react";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function TransactionList() {
  const { role, transactions, deleteTransaction, ghostTransaction, searchQuery } = useDashboard();
  const isAdmin = role === "Admin";

  const allTx = ghostTransaction ? [ghostTransaction, ...transactions] : transactions;
  
  // Basic search filter acting like natural language search for simplicity
  const filteredTx = allTx.filter(tx => 
    tx.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    tx.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <GlassCard className={cn(
      "p-6 h-[500px] flex flex-col",
      isAdmin && "ring-1 ring-[var(--cyber-lime)]/30 shadow-[0_0_40px_rgba(182,255,0,0.05)] transition-all duration-700"
    )}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-medium tracking-tight">Recent Activity</h2>
        <AnimatePresence>
          {isAdmin && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <MagneticButton className="!px-4 !py-2 text-xs bg-[var(--cyber-lime)] text-black border-transparent hover:bg-[#9add00]">
                <Plus className="w-4 h-4 inline-block mr-1" /> Add
              </MagneticButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-3 
        [&::-webkit-scrollbar]:w-1.5
        [&::-webkit-scrollbar-track]:bg-transparent
        [&::-webkit-scrollbar-thumb]:bg-white/10
        [&::-webkit-scrollbar-thumb]:rounded-full
      ">
        <AnimatePresence mode="popLayout">
          {filteredTx.map((tx) => (
            <motion.div
              layout
              key={tx.id}
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
              transition={{ type: "spring", bounce: 0, duration: 0.5 }}
              className={cn(
                "group relative p-4 rounded-xl border flex items-center justify-between transition-colors",
                tx.isGhost 
                  ? "bg-white/5 border-[var(--cyber-lime)] border-dashed animate-pulse" 
                  : "bg-white/[0.02] border-white/5 hover:bg-white/[0.05]"
              )}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-sm font-medium">
                  {tx.isGhost ? <Ghost className="w-4 h-4 text-[var(--cyber-lime)]" /> : tx.category[0]}
                </div>
                <div>
                  <p className="font-medium text-sm flex items-center gap-2">
                    {tx.title}
                    {tx.isGhost && <span className="text-[10px] uppercase text-[var(--cyber-lime)] tracking-widest border border-[var(--cyber-lime)]/30 px-1 rounded">Simulation</span>}
                  </p>
                  <p className="text-xs text-white/50">{formatDate(tx.date)} &bull; {tx.category}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-5">
                <p className="font-mono tabular-nums font-medium">
                  {formatCurrency(tx.amount)}
                </p>

                {/* Admin Controls Reveal */}
                <AnimatePresence>
                  {isAdmin && !tx.isGhost && (
                    <motion.div
                      initial={{ opacity: 0, width: 0, filter: "blur(5px)" }}
                      animate={{ opacity: 1, width: "50px", filter: "blur(0px)" }}
                      exit={{ opacity: 0, width: 0, filter: "blur(5px)" }}
                      className="flex items-center gap-1 overflow-hidden shrink-0"
                    >
                      <button className="p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors">
                        <Edit2 className="w-[14px] h-[14px]" />
                      </button>
                      <button 
                        onClick={() => deleteTransaction(tx.id)}
                        className="p-2 rounded-full hover:bg-red-500/20 text-white/50 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-[14px] h-[14px]" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
