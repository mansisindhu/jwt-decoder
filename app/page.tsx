import Link from 'next/link';
import { JWTDecoder } from '@/components';

export default function Home() {
  return (
    <div className="min-h-screen">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#3b82f6]/10 border border-[#3b82f6]/30 mb-5">
            <span className="text-xl">🔐</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-semibold text-white mb-3 tracking-tight">
            JWT Decoder
          </h1>
          
          <p className="text-[#888] max-w-md mx-auto mb-5">
            Decode, inspect, and validate JSON Web Tokens. 
            All processing happens in your browser.
          </p>
          
          <div className="flex items-center justify-center gap-4 text-xs">
            <Link 
              href="/guide"
              className="text-[#3b82f6] hover:text-[#60a5fa] transition-colors"
            >
              Documentation →
            </Link>
            <span className="text-[#333]">•</span>
            <div className="flex items-center gap-1.5 text-[#666]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
              Client-side only
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main>
          <JWTDecoder />
        </main>

        {/* Footer */}
        <footer className="text-center py-12 mt-12 border-t border-[#1a1a1a]">
          <p className="text-[#444] text-xs">
            Built for developers. No data leaves your browser.
          </p>
        </footer>
      </div>
    </div>
  );
}
