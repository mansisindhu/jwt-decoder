import Link from 'next/link';

export const metadata = {
  title: 'User Guide - JWT Decoder',
  description: 'Learn how to use the JWT Decoder tool',
};

export default function GuidePage() {
  return (
    <div className="min-h-screen">
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Header */}
        <Link 
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[#3b82f6] hover:text-[#60a5fa] mb-8"
        >
          ← Back to Decoder
        </Link>

        <h1 className="text-2xl font-semibold text-white mb-3">User Guide</h1>
        <p className="text-[#888] mb-12">
          Everything you need to know about using the JWT Decoder.
        </p>

        {/* Content */}
        <div className="space-y-10">
          <Section title="What is a JWT?">
            <p className="text-[#888] mb-4">
              A JSON Web Token (JWT) is a compact, URL-safe way to represent claims between two parties. 
              It consists of three parts separated by dots:
            </p>
            <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-4 font-mono text-sm">
              <span className="text-[#3b82f6]">header</span>
              <span className="text-[#444]">.</span>
              <span className="text-[#a78bfa]">payload</span>
              <span className="text-[#444]">.</span>
              <span className="text-[#888]">signature</span>
            </div>
          </Section>

          <Section title="Quick Start">
            <ol className="list-decimal list-inside space-y-2 text-[#888]">
              <li>Paste your JWT token in the left panel</li>
              <li>The token is automatically decoded</li>
              <li>View the decoded data in the right panel</li>
              <li>Switch tabs to see validation and time claims</li>
            </ol>
          </Section>

          <Section title="Time-Based Claims">
            <div className="space-y-3">
              <ClaimInfo 
                code="iat" 
                name="Issued At" 
                description="Unix timestamp when the token was created"
              />
              <ClaimInfo 
                code="exp" 
                name="Expiration" 
                description="Unix timestamp when the token expires"
              />
              <ClaimInfo 
                code="nbf" 
                name="Not Before" 
                description="Token is not valid before this time"
              />
            </div>
          </Section>

          <Section title="Validation">
            <p className="text-[#888] mb-4">
              The decoder performs automatic validation checks:
            </p>
            <ul className="space-y-2 text-[#888]">
              <li className="flex items-center gap-2">
                <span className="text-[#10b981]">✓</span> Algorithm verification
              </li>
              <li className="flex items-center gap-2">
                <span className="text-[#10b981]">✓</span> Time claim consistency
              </li>
              <li className="flex items-center gap-2">
                <span className="text-[#10b981]">✓</span> Claim type validation
              </li>
              <li className="flex items-center gap-2">
                <span className="text-[#10b981]">✓</span> Security warnings
              </li>
            </ul>
          </Section>

          <Section title="Security">
            <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-4">
              <p className="text-[#888] text-sm">
                <strong className="text-white">Note:</strong> This tool runs entirely in your browser. 
                No data is sent to any server. However, this tool does not verify JWT signatures — 
                that requires the secret key and should be done on your server.
              </p>
            </div>
          </Section>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-[#1a1a1a] text-center">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#3b82f6] text-white rounded text-sm font-medium hover:bg-[#2563eb] transition-colors"
          >
            Go to Decoder →
          </Link>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-medium text-white mb-3">{title}</h2>
      {children}
    </section>
  );
}

function ClaimInfo({ code, name, description }: { code: string; name: string; description: string }) {
  return (
    <div className="bg-[#0a0a0a] border border-[#222] rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <code className="px-2 py-0.5 bg-[#3b82f6]/20 rounded text-sm text-[#3b82f6]">{code}</code>
        <span className="text-white font-medium">{name}</span>
      </div>
      <p className="text-sm text-[#888]">{description}</p>
    </div>
  );
}
