'use client';

import React from 'react';
import { COMMON_CLAIMS, formatTimestamp, JWTPayload } from '@/lib/jwt';

interface ClaimsGridProps {
  payload: JWTPayload;
}

const claimGradients: Record<string, string> = {
  iss: 'from-blue-500 to-cyan-500',
  sub: 'from-purple-500 to-pink-500',
  aud: 'from-amber-500 to-orange-500',
  exp: 'from-red-500 to-rose-500',
  nbf: 'from-yellow-500 to-amber-500',
  iat: 'from-emerald-500 to-teal-500',
  jti: 'from-indigo-500 to-violet-500',
};

export function ClaimsGrid({ payload }: ClaimsGridProps) {
  const claims = Object.entries(COMMON_CLAIMS)
    .filter(([key]) => payload[key] !== undefined)
    .map(([key, info]) => {
      const value = payload[key];
      let displayValue: string;

      if (['exp', 'nbf', 'iat'].includes(key) && typeof value === 'number') {
        displayValue = formatTimestamp(value);
      } else if (typeof value === 'object') {
        displayValue = JSON.stringify(value);
      } else {
        displayValue = String(value);
      }

      return {
        key,
        name: info.name,
        description: info.description,
        rawValue: value,
        displayValue,
        gradient: claimGradients[key] || 'from-gray-500 to-slate-500'
      };
    });

  if (claims.length === 0) {
    return null;
  }

  return (
    <div className="gradient-border rounded-2xl overflow-hidden">
      <div className="glass-card p-6 rounded-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            📌
          </div>
          <div>
            <h2 className="text-lg font-bold text-gradient">Standard Claims</h2>
            <p className="text-xs text-[var(--text-secondary)]">Common JWT claims found in this token</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {claims.map(claim => (
            <div
              key={claim.key}
              className="group relative rounded-xl overflow-hidden transition-all duration-300 card-hover"
            >
              {/* Gradient border effect on hover */}
              <div className={`absolute inset-0 bg-gradient-to-r ${claim.gradient} opacity-0 group-hover:opacity-20 transition-opacity`} />
              
              <div className="relative bg-black/30 backdrop-blur p-4 h-full border-l-4 border-transparent group-hover:border-white/20 transition-all">
                {/* Claim header */}
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-6 h-6 rounded-md bg-gradient-to-br ${claim.gradient} flex items-center justify-center`}>
                    <span className="text-xs font-bold text-white">{claim.key[0].toUpperCase()}</span>
                  </div>
                  <div>
                    <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-white/5 text-[var(--text-secondary)]">
                      {claim.key}
                    </span>
                  </div>
                </div>
                
                {/* Claim name */}
                <div className="text-sm font-semibold text-[var(--foreground)] mb-1">
                  {claim.name}
                </div>
                
                {/* Value */}
                <div className="font-mono text-sm break-all text-[var(--accent-cyan)] mb-2">
                  {typeof claim.rawValue === 'number' && ['exp', 'nbf', 'iat'].includes(claim.key) ? (
                    <>
                      <div className="text-lg font-bold">{claim.rawValue}</div>
                      <div className="text-xs text-[var(--text-secondary)] mt-1">{claim.displayValue}</div>
                    </>
                  ) : (
                    <div className="truncate" title={claim.displayValue}>{claim.displayValue}</div>
                  )}
                </div>
                
                {/* Description */}
                <div className="text-xs text-[var(--text-secondary)] italic border-t border-white/5 pt-2 mt-auto">
                  {claim.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
