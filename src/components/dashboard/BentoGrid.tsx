"use client";

import { motion } from "framer-motion";
import { TransactionList } from "./TransactionList";
import { PerspectiveSwitcher } from "./PerspectiveSwitcher";
import { PredictiveHorizon } from "./PredictiveHorizon";
import { InsightCards } from "./InsightCards";
import { RoleSwitcher } from "./RoleSwitcher";
import { PulseRing } from "@/components/ui/PulseRing";
import { AuditLog } from "./AuditLog";

export function BentoGrid() {
  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-8 pt-20 pb-40 min-h-screen relative z-10">
      
      {/* Header section with Ambient Pulse */}
      <motion.div 
        initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.8 }}
        className="flex md:items-center items-start justify-between mb-12 flex-col md:flex-row gap-6 md:gap-0"
      >
        <div>
          <h1 className="text-4xl md:text-5xl font-mono tracking-tighter flex items-center gap-4">
            <span className="w-10 h-1 md:w-16 bg-[var(--cyber-lime)] block" />
            <span className="opacity-90">THE OBSIDIAN LEDGER</span>
          </h1>
          <p className="text-white/40 mt-4 text-sm max-w-xl leading-relaxed">
            A high-fidelity, predictive financial intelligence suite. Use <kbd className="font-mono text-[10px] px-1.5 py-0.5 bg-white/10 rounded-md text-white border border-white/20 mx-1">CMD+K</kbd> to unlock the command palette.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-white/[0.03] px-6 py-3 rounded-full border border-white/10 glass-panel">
          <span className="text-xs font-mono tracking-widest uppercase text-[var(--cyber-lime)] opacity-70">Secured Network</span>
          <PulseRing status="healthy" />
        </div>
      </motion.div>

      <motion.div 
         initial="hidden" 
         animate="visible" 
         variants={{
           hidden: {},
           visible: { transition: { staggerChildren: 0.15 } }
         }}
         className="grid grid-cols-1 lg:grid-cols-12 gap-8"
       >
          <motion.div variants={{ hidden: { opacity: 0, y: 30, filter: 'blur(10px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)' }}} transition={{ type: 'spring', bounce: 0, duration: 0.8 }} className="lg:col-span-8 flex flex-col gap-8">
            <PerspectiveSwitcher />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <InsightCards />
            </div>
            
            {/* Added the Enterprise Audit Log UI here */}
            <AuditLog />
          </motion.div>

          <motion.div variants={{ hidden: { opacity: 0, y: 30, filter: 'blur(10px)' }, visible: { opacity: 1, y: 0, filter: 'blur(0px)' }}} transition={{ type: 'spring', bounce: 0, duration: 0.8 }} className="lg:col-span-4 flex flex-col gap-8">
            <PredictiveHorizon />
            <TransactionList />
          </motion.div>
       </motion.div>

       <RoleSwitcher />
    </div>
  );
}
