"use client";

import { GlassCard } from "@/components/ui/GlassCard";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import { ScanSearch } from "lucide-react";

export function PredictiveHorizon() {
  
  // Generating a fake predictive line
  const predictData = [
    { month: "Jan", val: 5000 },
    { month: "Feb", val: 4200 },
    { month: "Mar", val: 4600 },
    { month: "Apr", val: 3100 },
    { month: "May", val: 2400 },
  ];

  return (
    <GlassCard interactive className="h-[250px] p-6 flex flex-col justify-between relative overflow-hidden">
      <div className="flex justify-between items-center mb-4 z-10">
        <div>
          <h3 className="text-sm font-medium tracking-tight flex items-center gap-2">
            <ScanSearch className="w-4 h-4 text-orange-400" />
            Predictive Horizon
          </h3>
        </div>
      </div>

      <div className="flex-1 w-full relative z-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={predictData}>
             <defs>
                <linearGradient id="projColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FB923C" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#FB923C" stopOpacity={0}/>
                </linearGradient>
              </defs>
            <Tooltip 
              contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
            />
             <Area 
               type="monotone" 
               dataKey="val" 
               stroke="#FB923C" 
               strokeDasharray="4 4" 
               fillOpacity={1} 
               fill="url(#projColor)" 
               strokeWidth={2} 
             />
          </AreaChart>
        </ResponsiveContainer>
        
        {/* Blurring the future side visually via a CSS overlay mask */}
        <div className="absolute top-0 right-0 w-[45%] h-full bg-gradient-to-l from-[#050505] to-transparent pointer-events-none backdrop-blur-[2px]" />
      </div>
    </GlassCard>
  );
}
