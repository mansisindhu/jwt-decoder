'use client';

import React, { useState, useEffect } from 'react';
import { ExpirationStatus, ExpirationInfo, getExpirationStatus } from '@/lib/jwt';

interface ExpirationBannerProps {
  status: ExpirationStatus;
  message: string;
  exp?: number;
}

const statusConfig: Record<ExpirationStatus, { 
  icon: string; 
  gradient: string;
  glowColor: string;
  pulseAnimation?: boolean;
}> = {
  'valid': {
    icon: '✅',
    gradient: 'from-emerald-500 via-green-500 to-teal-500',
    glowColor: 'shadow-emerald-500/50'
  },
  'expired': {
    icon: '⛔',
    gradient: 'from-red-600 via-red-500 to-rose-500',
    glowColor: 'shadow-red-500/50'
  },
  'expiring-soon': {
    icon: '⏰',
    gradient: 'from-yellow-500 via-amber-500 to-orange-500',
    glowColor: 'shadow-yellow-500/50'
  },
  'expiring-very-soon': {
    icon: '🚨',
    gradient: 'from-orange-500 via-red-500 to-pink-500',
    glowColor: 'shadow-orange-500/50',
    pulseAnimation: true
  },
  'no-exp': {
    icon: 'ℹ️',
    gradient: 'from-slate-500 via-gray-500 to-zinc-500',
    glowColor: 'shadow-gray-500/30'
  }
};

export function ExpirationBanner({ status, message, exp }: ExpirationBannerProps) {
  const [currentInfo, setCurrentInfo] = useState<ExpirationInfo | null>(null);
  const [countdown, setCountdown] = useState<string>('');

  useEffect(() => {
    if (!exp) return;

    const updateCountdown = () => {
      const info = getExpirationStatus(exp);
      setCurrentInfo(info);
      
      if (info.timeRemaining) {
        setCountdown(info.timeRemaining);
      } else if (info.timeExpiredAgo) {
        setCountdown(info.timeExpiredAgo);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [exp]);

  const config = statusConfig[currentInfo?.status || status];

  return (
    <div className="relative rounded-2xl overflow-hidden">
      {/* Glow effect */}
      <div className={`absolute inset-0 bg-gradient-to-r ${config.gradient} opacity-30 blur-2xl`} />
      
      <div 
        className={`relative bg-gradient-to-r ${config.gradient} p-6 rounded-2xl shadow-xl ${config.glowColor} ${config.pulseAnimation ? 'animate-pulse' : ''}`}
      >
        {/* Shimmer overlay */}
        <div className="absolute inset-0 shimmer rounded-2xl" />
        
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-4 flex-1">
            <div className={`w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-3xl ${config.pulseAnimation ? 'status-pulse' : ''}`}>
              {config.icon}
            </div>
            <div>
              <div className="font-black text-xl text-white drop-shadow-lg">
                {currentInfo?.status === 'expired' ? 'TOKEN EXPIRED' :
                 currentInfo?.status === 'expiring-very-soon' ? 'EXPIRING NOW!' :
                 currentInfo?.status === 'expiring-soon' ? 'EXPIRING SOON' :
                 currentInfo?.status === 'valid' ? 'TOKEN VALID' :
                 'NO EXPIRATION'}
              </div>
              <div className="text-white/90 text-sm mt-1">
                {currentInfo?.message || message}
              </div>
            </div>
          </div>
          
          {/* Countdown Display */}
          {exp && countdown && (
            <div className="bg-black/20 backdrop-blur rounded-xl px-5 py-3 text-center border border-white/10">
              <div className="text-xs text-white/70 uppercase tracking-wider font-medium">
                {currentInfo?.status === 'expired' ? 'Expired' : 'Time Left'}
              </div>
              <div className="font-mono font-black text-2xl text-white mt-1">
                {countdown}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
