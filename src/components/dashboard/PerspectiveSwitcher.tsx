"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { useDashboard } from "@/store/useDashboard";
import { AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip, XAxis } from "recharts";

export function PerspectiveSwitcher() {
  const [lens, setLens] = useState<"pulse" | "density" | "radar">("pulse");
  
  // Mock data derivation for charts
  const pulseData = [
    { name: "Mon", val: 400 }, { name: "Tue", val: 300 }, { name: "Wed", val: 550 },
    { name: "Thu", val: 200 }, { name: "Fri", val: 700 }, { name: "Sat", val: 800 }, { name: "Sun", val: 450 }
  ];

  const categoryDensity = [
    { name: "Food", val: 800 }, { name: "Tech", val: 1299 }, { name: "Transport", val: 400 },
    { name: "Subs", val: 150 }, { name: "Entertain", val: 350 }
  ];

  const radarData = [
    { subject: 'Morning', A: 120, fullMark: 150 },
    { subject: 'Noon', A: 98, fullMark: 150 },
    { subject: 'Evening', A: 86, fullMark: 150 },
    { subject: 'Night', A: 99, fullMark: 150 },
    { subject: 'Dawn', A: 85, fullMark: 150 },
  ];

  return (
    <GlassCard interactive className="h-[400px] p-6 flex flex-col relative z-20">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-[11px] font-mono uppercase tracking-widest text-[var(--cyber-lime)]">Observation Engine</h3>
          <p className="text-xs text-white/40 mt-1">AI-assisted pattern recognition</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
          {(['pulse', 'density', 'radar'] as const).map((l) => (
            <button 
              key={l}
              onClick={() => setLens(l)}
              className={`relative px-4 py-1.5 rounded-full text-[11px] uppercase tracking-widest transition-all duration-500 z-10 ${
                lens === l ? 'text-black font-semibold' : 'text-white/60 hover:text-white'
              }`}
            >
              {lens === l && (
                <motion.div
                  layoutId="lens-pill"
                  className="absolute inset-0 bg-white rounded-full -z-10 shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 relative w-full h-full mt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={lens}
            initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.4, ease: "anticipate" }}
            className="absolute inset-0"
          >
            <ResponsiveContainer width="100%" height="100%">
              {lens === 'pulse' ? (
                <AreaChart data={pulseData} className="[&_.recharts-tooltip-cursor]:fill-white/5">
                  <defs>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--cyber-lime)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--cyber-lime)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: 'var(--cyber-lime)' }}
                  />
                  <Area type="monotone" dataKey="val" stroke="var(--cyber-lime)" fillOpacity={1} fill="url(#colorVal)" strokeWidth={2} />
                </AreaChart>
              ) : lens === 'density' ? (
                <BarChart data={categoryDensity}>
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  />
                  <Bar dataKey="val" fill="#8b00ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="subject" tick={{fill: 'rgba(255,255,255,0.5)', fontSize: 10}} />
                  <Radar name="Activity" dataKey="A" stroke="#00e5ff" fill="#00e5ff" fillOpacity={0.2} />
                </RadarChart>
              )}
            </ResponsiveContainer>
          </motion.div>
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
