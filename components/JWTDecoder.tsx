'use client';

import React, { useState, useCallback } from 'react';
import {
  decodeJWT,
  DecodedJWT,
  DecodeError,
  getExpirationStatus,
  generateSampleToken,
  generateExpiredToken,
  generateNotYetValidToken,
  generateExpiringSoonToken,
  generateMinimalToken,
  generateLongLivedToken,
} from '@/lib/jwt';
import { validateJWTComprehensive, ValidationItem, getValidationSummary } from '@/lib/validation';
import { JsonDisplay } from './JsonDisplay';

export function JWTDecoder() {
  const [token, setToken] = useState('');
  const [decoded, setDecoded] = useState<DecodedJWT | null>(null);
  const [error, setError] = useState<DecodeError | null>(null);
  const [validationItems, setValidationItems] = useState<ValidationItem[]>([]);
  const [activeTab, setActiveTab] = useState<'decoded' | 'validation' | 'time'>('decoded');

  const processToken = useCallback((tokenValue: string) => {
    if (!tokenValue.trim()) {
      setDecoded(null);
      setError(null);
      setValidationItems([]);
      return;
    }

    const result = decodeJWT(tokenValue);

    if (result.success) {
      setDecoded(result.data);
      setError(null);
      setValidationItems(
        validateJWTComprehensive(result.data.header, result.data.payload, result.data.signature)
      );
    } else {
      setDecoded(null);
      setError(result.error);
      setValidationItems([]);
    }
  }, []);

  const handleClear = useCallback(() => {
    setToken('');
    setDecoded(null);
    setError(null);
    setValidationItems([]);
  }, []);

  const loadToken = useCallback((generator: () => string) => {
    const newToken = generator();
    setToken(newToken);
    processToken(newToken);
  }, [processToken]);

  const expirationStatus = decoded ? getExpirationStatus(decoded.payload.exp) : null;
  const validationSummary = validationItems.length > 0 ? getValidationSummary(validationItems) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[600px]">
      {/* LEFT PANEL - Input */}
      <div className="flex flex-col">
        <div className="bg-[#0a0a0a] border border-[#222] rounded-lg flex flex-col h-full">
          {/* Input Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#222]">
            <span className="text-sm font-medium text-white">Token Input</span>
            <div className="flex gap-2">
              <button
                onClick={() => processToken(token)}
                className="px-3 py-1.5 text-xs font-medium bg-[#3b82f6] text-white rounded hover:bg-[#2563eb] transition-colors"
              >
                Decode
              </button>
              <button
                onClick={handleClear}
                className="px-3 py-1.5 text-xs font-medium text-[#888] hover:text-white border border-[#333] rounded hover:border-[#555] transition-colors"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Token Input */}
          <div className="flex-1 p-4">
            <textarea
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                setTimeout(() => processToken(e.target.value), 200);
              }}
              placeholder="Paste your JWT token here..."
              className="w-full h-full min-h-[200px] bg-transparent text-[#ededed] font-mono text-sm resize-none focus:outline-none placeholder:text-[#444]"
              spellCheck={false}
            />
          </div>

          {/* Sample Tokens */}
          <div className="px-4 py-3 border-t border-[#222]">
            <div className="text-xs text-[#666] mb-2">Sample tokens:</div>
            <div className="flex flex-wrap gap-2">
              <SampleChip onClick={() => loadToken(generateSampleToken)} label="Valid" variant="success" />
              <SampleChip onClick={() => loadToken(generateExpiringSoonToken)} label="Expiring" variant="warning" />
              <SampleChip onClick={() => loadToken(generateExpiredToken)} label="Expired" variant="error" />
              <SampleChip onClick={() => loadToken(generateNotYetValidToken)} label="Future" variant="default" />
              <SampleChip onClick={() => loadToken(generateMinimalToken)} label="Minimal" variant="default" />
              <SampleChip onClick={() => loadToken(generateLongLivedToken)} label="Long-lived" variant="default" />
            </div>
          </div>

          {/* Token Structure Preview */}
          {decoded && (
            <div className="px-4 py-3 border-t border-[#222]">
              <div className="text-xs text-[#666] mb-2">Token structure:</div>
              <div className="font-mono text-xs break-all leading-relaxed">
                <span className="text-[#3b82f6]">{decoded.rawParts[0]}</span>
                <span className="text-[#333]">.</span>
                <span className="text-[#a78bfa]">{decoded.rawParts[1]}</span>
                <span className="text-[#333]">.</span>
                <span className="text-[#888]">{decoded.rawParts[2]}</span>
              </div>
              <div className="flex gap-4 mt-2 text-xs text-[#888]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#3b82f6]"></span> Header</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#a78bfa]"></span> Payload</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#888]"></span> Signature</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL - Results */}
      <div className="flex flex-col">
        {error ? (
          <div className="bg-[#0a0a0a] border border-[#ef4444]/30 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <span className="text-xl">❌</span>
              <div>
                <div className="font-medium text-[#ef4444] mb-1">Invalid Token</div>
                <div className="text-sm text-[#888]">{error.message}</div>
              </div>
            </div>
          </div>
        ) : decoded ? (
          <div className="bg-[#0a0a0a] border border-[#222] rounded-lg flex flex-col h-full">
            {/* Status Bar */}
            {expirationStatus && (
              <div className={`px-4 py-2 border-b border-[#222] flex items-center justify-between ${
                expirationStatus.status === 'expired' ? 'bg-[#ef4444]/10' :
                expirationStatus.status === 'expiring-very-soon' ? 'bg-[#f59e0b]/10' :
                expirationStatus.status === 'expiring-soon' ? 'bg-[#f59e0b]/5' :
                expirationStatus.status === 'valid' ? 'bg-[#10b981]/10' :
                'bg-[#111]'
              }`}>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    expirationStatus.status === 'expired' ? 'bg-[#ef4444]' :
                    expirationStatus.status === 'expiring-very-soon' ? 'bg-[#f59e0b] animate-pulse' :
                    expirationStatus.status === 'expiring-soon' ? 'bg-[#f59e0b]' :
                    expirationStatus.status === 'valid' ? 'bg-[#10b981]' :
                    'bg-[#666]'
                  }`}></span>
                  <span className="text-sm font-medium text-white">
                    {expirationStatus.status === 'expired' ? 'Expired' :
                     expirationStatus.status === 'expiring-very-soon' ? 'Expiring now!' :
                     expirationStatus.status === 'expiring-soon' ? 'Expiring soon' :
                     expirationStatus.status === 'valid' ? 'Valid' : 'No expiration'}
                  </span>
                </div>
                {expirationStatus.timeRemaining && (
                  <span className="text-xs text-[#888] font-mono">{expirationStatus.timeRemaining}</span>
                )}
                {expirationStatus.timeExpiredAgo && (
                  <span className="text-xs text-[#ef4444] font-mono">{expirationStatus.timeExpiredAgo} ago</span>
                )}
              </div>
            )}

            {/* Validation Summary */}
            {validationSummary && (
              <div className="px-4 py-2 border-b border-[#222] flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1 text-[#10b981]">
                  <span>✓</span> {validationSummary.passed}
                </span>
                {validationSummary.warnings > 0 && (
                  <span className="flex items-center gap-1 text-[#f59e0b]">
                    <span>⚠</span> {validationSummary.warnings}
                  </span>
                )}
                {validationSummary.errors > 0 && (
                  <span className="flex items-center gap-1 text-[#ef4444]">
                    <span>✗</span> {validationSummary.errors}
                  </span>
                )}
              </div>
            )}

            {/* Tabs */}
            <div className="flex border-b border-[#222]">
              <TabButton active={activeTab === 'decoded'} onClick={() => setActiveTab('decoded')}>
                Decoded
              </TabButton>
              <TabButton active={activeTab === 'validation'} onClick={() => setActiveTab('validation')}>
                Validation
              </TabButton>
              <TabButton active={activeTab === 'time'} onClick={() => setActiveTab('time')}>
                Time Claims
              </TabButton>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-auto p-4">
              {activeTab === 'decoded' && (
                <div className="space-y-4">
                  {/* Header */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-3 h-3 rounded-full bg-[#3b82f6]"></span>
                      <span className="text-sm font-medium text-white">Header</span>
                      <span className="text-xs text-[#666] font-mono">ALGORITHM & TOKEN TYPE</span>
                    </div>
                    <JsonDisplay data={decoded.header} />
                  </div>

                  {/* Payload */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-3 h-3 rounded-full bg-[#a78bfa]"></span>
                      <span className="text-sm font-medium text-white">Payload</span>
                      <span className="text-xs text-[#666] font-mono">CLAIMS</span>
                    </div>
                    <JsonDisplay data={decoded.payload} />
                  </div>

                  {/* Signature */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-3 h-3 rounded-full bg-[#888]"></span>
                      <span className="text-sm font-medium text-white">Signature</span>
                      <span className="text-xs text-[#666] font-mono">VERIFY SIGNATURE</span>
                    </div>
                    <div className="bg-[#111] rounded p-3 font-mono text-xs text-[#888] break-all">
                      {decoded.signature}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'validation' && (
                <div className="space-y-2">
                  {validationItems.map((item, i) => (
                    <ValidationItemRow key={i} item={item} />
                  ))}
                </div>
              )}

              {activeTab === 'time' && (
                <TimeClaimsPanel payload={decoded.payload} />
              )}
            </div>
          </div>
        ) : (
          <div className="bg-[#0a0a0a] border border-[#222] rounded-lg flex items-center justify-center h-full min-h-[400px]">
            <div className="text-center">
              <div className="text-4xl mb-4 opacity-20">🔐</div>
              <div className="text-[#666] text-sm">Paste a JWT token to decode</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Tab button component
function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium transition-colors ${
        active 
          ? 'text-[#3b82f6] border-b-2 border-[#3b82f6] -mb-px' 
          : 'text-[#666] hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

// Sample chip component
function SampleChip({ onClick, label, variant }: { onClick: () => void; label: string; variant: 'success' | 'warning' | 'error' | 'default' }) {
  const colors = {
    success: 'text-[#10b981] hover:bg-[#10b981]/10 border-[#10b981]/30',
    warning: 'text-[#f59e0b] hover:bg-[#f59e0b]/10 border-[#f59e0b]/30',
    error: 'text-[#ef4444] hover:bg-[#ef4444]/10 border-[#ef4444]/30',
    default: 'text-[#888] hover:bg-[#888]/10 border-[#333]',
  };

  return (
    <button
      onClick={onClick}
      className={`px-2 py-1 text-xs rounded border transition-colors ${colors[variant]}`}
    >
      {label}
    </button>
  );
}

// Validation item row
function ValidationItemRow({ item }: { item: ValidationItem }) {
  const [expanded, setExpanded] = useState(false);
  
  const colors = {
    pass: 'text-[#10b981]',
    warning: 'text-[#f59e0b]',
    error: 'text-[#ef4444]',
    info: 'text-[#3b82f6]',
  };

  return (
    <div 
      className={`p-3 rounded bg-[#111] border border-[#222] ${item.recommendation ? 'cursor-pointer hover:bg-[#1a1a1a]' : ''}`}
      onClick={() => item.recommendation && setExpanded(!expanded)}
    >
      <div className="flex items-start gap-3">
        <span className={colors[item.type]}>{item.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-white">{item.title}</div>
          <div className="text-xs text-[#888] mt-0.5">{item.message}</div>
          {expanded && item.recommendation && (
            <div className="text-xs text-[#666] mt-2 pt-2 border-t border-[#222] italic">
              💡 {item.recommendation}
            </div>
          )}
        </div>
        {item.recommendation && (
          <span className={`text-[#444] text-xs transition-transform ${expanded ? 'rotate-180' : ''}`}>▼</span>
        )}
      </div>
    </div>
  );
}

// Time claims panel
import { getTimeValidity, formatTimestamp } from '@/lib/jwt';

function TimeClaimsPanel({ payload }: { payload: Record<string, unknown> }) {
  const timeValidity = getTimeValidity(payload as import('@/lib/jwt').JWTPayload);
  
  return (
    <div className="space-y-4">
      {/* Time Status */}
      <div className={`p-4 rounded border ${
        timeValidity.isExpired ? 'bg-[#ef4444]/10 border-[#ef4444]/30' :
        !timeValidity.isCurrentlyValid ? 'bg-[#f59e0b]/10 border-[#f59e0b]/30' :
        'bg-[#10b981]/10 border-[#10b981]/30'
      }`}>
        <div className="text-sm font-medium text-white mb-1">
          {timeValidity.isExpired ? '⛔ Token Expired' :
           timeValidity.isNotYetValid ? '⏳ Not Yet Valid' :
           timeValidity.hasClockSkew ? '🕐 Clock Skew Detected' :
           '✅ Token Valid'}
        </div>
        <div className="text-xs text-[#888]">{timeValidity.overallMessage}</div>
      </div>

      {/* Time Claims */}
      <div className="grid gap-3">
        {payload.iat !== undefined && (
          <TimeClaimRow 
            label="Issued At (iat)" 
            value={payload.iat as number} 
            status={timeValidity.iatInfo}
          />
        )}
        {payload.nbf !== undefined && (
          <TimeClaimRow 
            label="Not Before (nbf)" 
            value={payload.nbf as number} 
            status={timeValidity.nbfInfo}
          />
        )}
        {payload.exp !== undefined && (
          <TimeClaimRow 
            label="Expires At (exp)" 
            value={payload.exp as number} 
            status={timeValidity.expInfo}
            highlight
          />
        )}
      </div>

      {/* Lifetime Progress */}
      {timeValidity.tokenLifetime && (
        <div className="p-3 rounded bg-[#111] border border-[#222]">
          <div className="flex justify-between text-xs text-[#888] mb-2">
            <span>Token Lifetime</span>
            <span>{timeValidity.tokenLifetime.percentUsed}% used</span>
          </div>
          <div className="h-2 bg-[#222] rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all ${
                timeValidity.isExpired ? 'bg-[#ef4444]' :
                timeValidity.tokenLifetime.percentUsed > 90 ? 'bg-[#ef4444]' :
                timeValidity.tokenLifetime.percentUsed > 75 ? 'bg-[#f59e0b]' :
                'bg-[#10b981]'
              }`}
              style={{ width: `${Math.min(100, timeValidity.tokenLifetime.percentUsed)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-[#666] mt-2">
            <span>Total: {timeValidity.tokenLifetime.total}</span>
            <span>{timeValidity.isExpired ? 'Expired' : `${timeValidity.tokenLifetime.remaining} left`}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function TimeClaimRow({ label, value, status, highlight }: { 
  label: string; 
  value: number; 
  status: { message: string }; 
  highlight?: boolean;
}) {
  return (
    <div className={`p-3 rounded border ${highlight ? 'bg-[#111] border-[#333]' : 'bg-[#0a0a0a] border-[#222]'}`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs text-[#666] uppercase tracking-wide">{label}</div>
          <div className="text-lg font-mono text-white mt-1">{value}</div>
          <div className="text-xs text-[#888] mt-1">{formatTimestamp(value)}</div>
        </div>
      </div>
      <div className="text-xs text-[#666] mt-2 pt-2 border-t border-[#222]">
        {status.message}
      </div>
    </div>
  );
}
