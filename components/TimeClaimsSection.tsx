'use client';

import React, { useState, useEffect } from 'react';
import {
  JWTPayload,
  getTimeValidity,
  formatTimestamp,
  getTimeProgress,
  TimeValidityResult
} from '@/lib/jwt';

interface TimeClaimsSectionProps {
  payload: JWTPayload;
}

export function TimeClaimsSection({ payload }: TimeClaimsSectionProps) {
  const [timeValidity, setTimeValidity] = useState<TimeValidityResult>(() => 
    getTimeValidity(payload)
  );
  const [currentTime, setCurrentTime] = useState<number>(() => 
    Math.floor(Date.now() / 1000)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeValidity(getTimeValidity(payload));
      setCurrentTime(Math.floor(Date.now() / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [payload]);

  const hasTimeClaims = payload.exp !== undefined || payload.iat !== undefined || payload.nbf !== undefined;

  if (!hasTimeClaims) {
    return (
      <div className="gradient-border rounded-2xl overflow-hidden">
        <div className="glass-card p-8 rounded-2xl text-center">
          <div className="text-5xl mb-4 opacity-50">🕐</div>
          <h3 className="text-xl font-bold text-[var(--text-secondary)] mb-2">No Time Claims</h3>
          <p className="text-[var(--text-secondary)] text-sm">
            This token has no <code className="px-2 py-0.5 rounded bg-white/5">exp</code>,{' '}
            <code className="px-2 py-0.5 rounded bg-white/5">iat</code>, or{' '}
            <code className="px-2 py-0.5 rounded bg-white/5">nbf</code> claims.
          </p>
        </div>
      </div>
    );
  }

  const getStatusGradient = () => {
    if (timeValidity.isExpired) return 'from-red-600 via-red-500 to-rose-600';
    if (timeValidity.isNotYetValid) return 'from-amber-600 via-orange-500 to-yellow-600';
    if (timeValidity.hasClockSkew) return 'from-orange-600 via-amber-500 to-orange-600';
    if (timeValidity.expInfo.urgencyLevel === 'critical') return 'from-red-500 via-orange-500 to-red-500';
    if (timeValidity.expInfo.urgencyLevel === 'high') return 'from-orange-500 via-amber-500 to-orange-500';
    if (timeValidity.expInfo.urgencyLevel === 'medium') return 'from-yellow-500 via-amber-500 to-yellow-500';
    return 'from-emerald-500 via-green-500 to-teal-500';
  };

  const getStatusIcon = () => {
    if (timeValidity.isExpired) return '⛔';
    if (timeValidity.isNotYetValid) return '⏳';
    if (timeValidity.hasClockSkew) return '🕐';
    if (timeValidity.expInfo.urgencyLevel === 'critical') return '🚨';
    if (timeValidity.expInfo.urgencyLevel === 'high') return '⚠️';
    if (timeValidity.expInfo.urgencyLevel === 'medium') return '⏰';
    return '✅';
  };

  const progress = typeof payload.iat === 'number' && typeof payload.exp === 'number'
    ? getTimeProgress(payload.iat, payload.exp)
    : null;

  return (
    <div className="rounded-2xl overflow-hidden relative">
      {/* Animated border glow */}
      <div className={`absolute inset-0 bg-gradient-to-r ${getStatusGradient()} opacity-50 blur-xl`} />
      
      <div className="relative glass-card rounded-2xl overflow-hidden">
        {/* Status Header */}
        <div className={`bg-gradient-to-r ${getStatusGradient()} p-6 relative overflow-hidden`}>
          {/* Shimmer effect */}
          <div className="absolute inset-0 shimmer" />
          
          <div className="relative flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-3xl ${timeValidity.expInfo.urgencyLevel === 'critical' ? 'status-pulse' : ''}`}>
              {getStatusIcon()}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-black text-white drop-shadow-lg">
                {timeValidity.isExpired ? 'Token Expired' : 
                 timeValidity.isNotYetValid ? 'Not Yet Valid' :
                 timeValidity.hasClockSkew ? 'Clock Skew Detected' :
                 timeValidity.expInfo.urgencyLevel !== 'none' ? 'Expiring Soon' :
                 'Token Valid'}
              </h2>
              <p className="text-white/90 text-lg">
                {timeValidity.isExpired
                  ? `Expired ${timeValidity.expInfo.timeExpiredAgo} ago`
                  : timeValidity.isNotYetValid
                  ? `Valid in ${timeValidity.nbfInfo.timeUntilValid}`
                  : timeValidity.hasClockSkew
                  ? 'Issued in the future'
                  : payload.exp
                  ? `${timeValidity.expInfo.timeRemaining} remaining`
                  : 'No expiration set'}
              </p>
            </div>
            
            {/* Countdown badge */}
            {payload.exp && (
              <div className="hidden sm:flex flex-col items-end bg-black/20 backdrop-blur rounded-xl px-4 py-2">
                <span className="text-xs text-white/70 uppercase tracking-wider">
                  {timeValidity.isExpired ? 'Expired' : 'Remaining'}
                </span>
                <span className="text-xl font-mono font-bold text-white">
                  {timeValidity.isExpired 
                    ? timeValidity.expInfo.timeExpiredAgo
                    : timeValidity.expInfo.timeRemaining}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        {progress && (
          <div className="px-6 pt-6">
            <div className="relative">
              <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-2">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Issued
                </span>
                <span className="font-mono font-bold text-[var(--accent-cyan)]">
                  {progress.percentElapsed.toFixed(1)}% elapsed
                </span>
                <span className="flex items-center gap-1">
                  Expires
                  <span className={`w-2 h-2 rounded-full ${progress.isExpired ? 'bg-red-500' : 'bg-green-500'}`} />
                </span>
              </div>
              
              <div className="h-4 bg-black/40 rounded-full overflow-hidden relative">
                {/* Progress fill */}
                <div 
                  className={`h-full transition-all duration-1000 relative overflow-hidden ${
                    progress.isExpired 
                      ? 'bg-gradient-to-r from-red-600 to-red-500' 
                      : progress.percentElapsed > 90 
                      ? 'bg-gradient-to-r from-orange-600 to-red-500'
                      : progress.percentElapsed > 75 
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                      : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
                  }`}
                  style={{ width: `${Math.min(100, progress.percentElapsed)}%` }}
                >
                  {/* Shine effect */}
                  <div className="absolute inset-0 progress-shine" />
                </div>
                
                {/* Current time marker */}
                {!progress.isExpired && (
                  <div 
                    className="absolute top-0 h-full w-0.5 bg-white shadow-lg shadow-white/50"
                    style={{ left: `${Math.min(100, progress.percentElapsed)}%` }}
                  />
                )}
              </div>
              
              <div className="flex justify-between text-xs text-[var(--text-secondary)] mt-2">
                <span className="font-mono">{timeValidity.iatInfo.tokenAge} ago</span>
                <span className="font-mono">
                  {progress.isExpired 
                    ? `Expired ${timeValidity.expInfo.timeExpiredAgo} ago`
                    : `${timeValidity.expInfo.timeRemaining} left`}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Time Claims Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <TimeClaimCard
            label="Issued At"
            code="iat"
            timestamp={payload.iat}
            status={timeValidity.iatInfo.status === 'future' ? 'warning' : 'normal'}
            description={
              typeof payload.iat === 'number'
                ? timeValidity.iatInfo.message
                : payload.iat === undefined
                ? 'Not specified'
                : 'Invalid value'
            }
            icon="📝"
            gradient="from-blue-500 to-cyan-500"
          />

          <TimeClaimCard
            label="Not Before"
            code="nbf"
            timestamp={payload.nbf}
            status={timeValidity.nbfInfo.status === 'not-yet-valid' ? 'warning' : 'normal'}
            description={
              typeof payload.nbf === 'number'
                ? timeValidity.nbfInfo.message
                : payload.nbf === undefined
                ? 'Valid immediately'
                : 'Invalid value'
            }
            icon="⏳"
            gradient="from-purple-500 to-pink-500"
          />

          <TimeClaimCard
            label="Expires At"
            code="exp"
            timestamp={payload.exp}
            status={
              timeValidity.isExpired 
                ? 'expired' 
                : timeValidity.expInfo.urgencyLevel === 'critical' || timeValidity.expInfo.urgencyLevel === 'high'
                ? 'warning'
                : 'normal'
            }
            description={
              typeof payload.exp === 'number'
                ? timeValidity.expInfo.message
                : payload.exp === undefined
                ? 'Never expires'
                : 'Invalid value'
            }
            icon={timeValidity.isExpired ? '⛔' : '⏰'}
            gradient={timeValidity.isExpired ? 'from-red-500 to-rose-500' : 'from-emerald-500 to-teal-500'}
            highlight
          />
        </div>

        {/* Current Time Reference */}
        <div className="px-6 pb-6">
          <div className="bg-black/20 backdrop-blur rounded-xl p-4 text-center border border-white/5">
            <div className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">
              Current Time Reference
            </div>
            <div className="font-mono text-lg text-[var(--foreground)]">
              {formatTimestamp(currentTime)}
            </div>
            <div className="text-xs text-[var(--text-secondary)] font-mono mt-1">
              Unix: {currentTime}
            </div>
          </div>
        </div>

        {/* Token Lifetime Stats */}
        {timeValidity.tokenLifetime && (
          <div className="px-6 pb-6">
            <div className="grid grid-cols-3 gap-4">
              <StatCard 
                label="Total Lifetime"
                value={timeValidity.tokenLifetime.total}
                icon="📊"
                color="cyan"
              />
              <StatCard 
                label="Time Used"
                value={`${timeValidity.tokenLifetime.percentUsed}%`}
                icon="⏱️"
                color="purple"
              />
              <StatCard 
                label="Time Left"
                value={timeValidity.isExpired ? '0%' : `${100 - timeValidity.tokenLifetime.percentUsed}%`}
                icon={timeValidity.isExpired ? '❌' : '✨'}
                color={timeValidity.isExpired ? 'red' : 'green'}
              />
            </div>
          </div>
        )}

        {/* Warning Banner */}
        {!timeValidity.isCurrentlyValid && (
          <div className="mx-6 mb-6">
            <div className={`rounded-xl p-4 border-2 ${
              timeValidity.isExpired 
                ? 'bg-red-500/10 border-red-500/50' 
                : 'bg-amber-500/10 border-amber-500/50'
            }`}>
              <div className="flex items-start gap-3">
                <span className="text-2xl">
                  {timeValidity.isExpired ? '🚫' : '⚠️'}
                </span>
                <div>
                  <div className={`font-bold ${
                    timeValidity.isExpired ? 'text-red-400' : 'text-amber-400'
                  }`}>
                    {timeValidity.isExpired 
                      ? 'This token should NOT be accepted'
                      : 'This token cannot be used yet'}
                  </div>
                  <div className="text-sm text-[var(--text-secondary)] mt-1">
                    {timeValidity.isExpired
                      ? 'The token has passed its expiration time. Request a new token from your authentication server.'
                      : timeValidity.isNotYetValid
                      ? `Wait until ${timeValidity.nbfInfo.validFromDate} before using this token.`
                      : 'There may be a clock synchronization issue between systems.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Time Claim Card
interface TimeClaimCardProps {
  label: string;
  code: string;
  timestamp?: number;
  status: 'normal' | 'warning' | 'expired';
  description: string;
  icon: string;
  gradient: string;
  highlight?: boolean;
}

function TimeClaimCard({ label, code, timestamp, status, description, icon, gradient, highlight }: TimeClaimCardProps) {
  return (
    <div className={`relative rounded-xl overflow-hidden transition-all duration-300 card-hover ${
      highlight ? 'ring-2 ring-white/10' : ''
    }`}>
      {/* Background glow */}
      {status === 'expired' && (
        <div className="absolute inset-0 bg-red-500/20 animate-pulse" />
      )}
      
      <div className="relative bg-black/30 backdrop-blur p-4 h-full">
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center text-sm`}>
            {icon}
          </div>
          <div>
            <span className="text-sm font-medium text-[var(--text-secondary)]">{label}</span>
            <span className="ml-2 text-xs font-mono px-1.5 py-0.5 rounded bg-white/5 text-[var(--text-secondary)]">
              {code}
            </span>
          </div>
        </div>
        
        {typeof timestamp === 'number' ? (
          <>
            <div className="font-mono text-2xl font-bold mb-1 text-gradient">
              {timestamp}
            </div>
            <div className="text-sm text-[var(--foreground)]">
              {formatTimestamp(timestamp)}
            </div>
          </>
        ) : (
          <div className="text-[var(--text-secondary)] italic py-2">
            {timestamp === undefined ? 'Not set' : 'Invalid'}
          </div>
        )}
        
        <div className={`text-xs mt-3 pt-3 border-t border-white/5 ${
          status === 'expired' ? 'text-red-400' :
          status === 'warning' ? 'text-amber-400' :
          'text-[var(--text-secondary)]'
        }`}>
          {description}
        </div>
      </div>
    </div>
  );
}

// Stat Card
interface StatCardProps {
  label: string;
  value: string;
  icon: string;
  color: 'cyan' | 'purple' | 'green' | 'red';
}

function StatCard({ label, value, icon, color }: StatCardProps) {
  const colorClasses = {
    cyan: 'from-cyan-500/20 to-blue-500/20 text-cyan-400',
    purple: 'from-purple-500/20 to-pink-500/20 text-purple-400',
    green: 'from-emerald-500/20 to-teal-500/20 text-emerald-400',
    red: 'from-red-500/20 to-rose-500/20 text-red-400',
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} rounded-xl p-4 text-center border border-white/5`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-[var(--text-secondary)] uppercase tracking-wider">{label}</div>
    </div>
  );
}
