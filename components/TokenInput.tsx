'use client';

import React, { useCallback, useEffect, useRef } from 'react';

interface TokenInputProps {
  value: string;
  onChange: (value: string) => void;
  onDecode: () => void;
  onClear: () => void;
  onLoadSample: () => void;
  onLoadExpired: () => void;
}

export function TokenInput({
  value,
  onChange,
  onDecode,
  onClear,
  onLoadSample,
  onLoadExpired
}: TokenInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    onChange(newValue);

    // Debounced auto-decode
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      if (newValue.trim()) {
        onDecode();
      }
    }, 500);
  }, [onChange, onDecode]);

  const handlePaste = useCallback(() => {
    // Trigger decode shortly after paste
    setTimeout(() => {
      onDecode();
    }, 100);
  }, [onDecode]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return (
    <div className="bg-[var(--card-bg)] rounded-xl p-6 border border-[var(--border-color)]">
      <label htmlFor="jwt-input" className="block font-semibold mb-3 text-[var(--accent-blue)]">
        Paste your JWT token:
      </label>
      <textarea
        ref={textareaRef}
        id="jwt-input"
        value={value}
        onChange={handleInputChange}
        onPaste={handlePaste}
        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
        className="w-full min-h-[120px] p-4 border-2 border-[var(--border-color)] rounded-lg bg-[var(--secondary-bg)] text-[var(--foreground)] font-mono text-sm resize-y transition-colors focus:outline-none focus:border-[var(--accent-blue)] placeholder:text-[var(--text-secondary)]"
      />
      <div className="flex flex-wrap gap-3 mt-4">
        <button
          onClick={onDecode}
          className="px-5 py-3 bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-purple)] text-white font-semibold rounded-lg hover:opacity-90 transition-all hover:-translate-y-0.5 active:translate-y-0"
        >
          🔍 Decode Token
        </button>
        <button
          onClick={onClear}
          className="px-5 py-3 bg-[var(--secondary-bg)] text-[var(--foreground)] font-semibold rounded-lg border border-[var(--border-color)] hover:bg-[var(--border-color)] transition-all hover:-translate-y-0.5 active:translate-y-0"
        >
          🗑️ Clear
        </button>
        <button
          onClick={onLoadSample}
          className="px-5 py-3 bg-[var(--secondary-bg)] text-[var(--accent-green)] font-semibold rounded-lg border border-[var(--accent-green)] hover:bg-[var(--accent-green)]/10 transition-all hover:-translate-y-0.5 active:translate-y-0"
        >
          📋 Load Sample Token
        </button>
        <button
          onClick={onLoadExpired}
          className="px-5 py-3 bg-[var(--secondary-bg)] text-[var(--accent-yellow)] font-semibold rounded-lg border border-[var(--accent-yellow)] hover:bg-[var(--accent-yellow)]/10 transition-all hover:-translate-y-0.5 active:translate-y-0"
        >
          ⏰ Load Expired Token
        </button>
      </div>
    </div>
  );
}
