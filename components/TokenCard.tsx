'use client';

import React from 'react';
import { JsonDisplay } from './JsonDisplay';

type CardType = 'header' | 'payload' | 'signature';

interface TokenCardProps {
  type: CardType;
  data: unknown;
  isSignature?: boolean;
}

const cardConfig: Record<CardType, { 
  title: string; 
  gradient: string;
  glowColor: string;
  icon: string;
}> = {
  header: {
    title: 'Header',
    gradient: 'from-pink-500 to-rose-500',
    glowColor: 'shadow-pink-500/30',
    icon: '📋'
  },
  payload: {
    title: 'Payload',
    gradient: 'from-purple-500 to-violet-500',
    glowColor: 'shadow-purple-500/30',
    icon: '📦'
  },
  signature: {
    title: 'Signature',
    gradient: 'from-emerald-500 to-teal-500',
    glowColor: 'shadow-emerald-500/30',
    icon: '🔏'
  }
};

export function TokenCard({ type, data, isSignature = false }: TokenCardProps) {
  const config = cardConfig[type];

  return (
    <div className={`glass-card rounded-2xl overflow-hidden card-hover ${config.glowColor} shadow-lg`}>
      {/* Header */}
      <div className={`bg-gradient-to-r ${config.gradient} p-4 relative overflow-hidden`}>
        <div className="absolute inset-0 shimmer" />
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-xl">
            {config.icon}
          </div>
          <h2 className="text-lg font-bold text-white">{config.title}</h2>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4">
        {isSignature ? (
          <div className="bg-black/30 rounded-xl p-4 font-mono text-sm break-all">
            <span className={`bg-gradient-to-r ${config.gradient} bg-clip-text text-transparent`}>
              {String(data)}
            </span>
          </div>
        ) : (
          <JsonDisplay data={data} />
        )}
      </div>
    </div>
  );
}
