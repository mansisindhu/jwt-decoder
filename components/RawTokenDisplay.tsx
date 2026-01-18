'use client';

import React from 'react';

interface RawTokenDisplayProps {
  parts: [string, string, string];
}

export function RawTokenDisplay({ parts }: RawTokenDisplayProps) {
  const [header, payload, signature] = parts;

  return (
    <div className="gradient-border rounded-2xl overflow-hidden">
      <div className="glass-card p-6 rounded-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
            🔤
          </div>
          <div>
            <h2 className="text-lg font-bold text-gradient">Token Structure</h2>
            <p className="text-xs text-[var(--text-secondary)]">Color-coded visualization</p>
          </div>
        </div>
        
        <div className="bg-black/40 rounded-xl p-5 font-mono text-sm break-all relative overflow-hidden">
          {/* Decorative gradient line */}
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-pink-500 via-purple-500 to-emerald-500" />
          
          <span className="bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent font-medium">
            {header}
          </span>
          <span className="text-white/30 mx-1">.</span>
          <span className="bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent font-medium">
            {payload}
          </span>
          <span className="text-white/30 mx-1">.</span>
          <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent font-medium">
            {signature}
          </span>
        </div>
        
        {/* Legend */}
        <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-white/5">
          <LegendItem color="from-pink-500 to-rose-500" label="Header" />
          <LegendItem color="from-purple-500 to-violet-500" label="Payload" />
          <LegendItem color="from-emerald-500 to-teal-500" label="Signature" />
        </div>
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${color} shadow-lg`} />
      <span className="text-sm text-[var(--text-secondary)]">{label}</span>
    </div>
  );
}
