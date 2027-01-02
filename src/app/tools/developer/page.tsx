'use client';

import { useState } from 'react';
import { useT } from '@/lib/i18n';
import YAML from 'yaml';
import { Check, Copy, Play, RefreshCw } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';

type DevToolId =
  | 'json-format'
  | 'json-minify'
  | 'json-to-yaml'
  | 'yaml-to-json'
  | 'json-to-csv'
  | 'base64-encode'
  | 'base64-decode'
  | 'url-encode'
  | 'url-decode'
  | 'jwt-decode'
  | 'sha256'
  | 'uuid'
  | 'password'
  | 'timestamp'
  | 'regex';

const DEV_TOOLS: { id: DevToolId; label: string; sample: string }[] = [
  { id: 'json-format', label: 'JSON Formatter', sample: '{"service":"AC Tune-Up","priceLkr":6500,"verified":true}' },
  { id: 'json-minify', label: 'JSON Minifier', sample: '{\n  "service": "AC Tune-Up",\n  "priceLkr": 6500\n}' },
  { id: 'json-to-yaml', label: 'JSON → YAML', sample: '{"name":"Blu","region":"LK","currency":"LKR"}' },
  { id: 'yaml-to-json', label: 'YAML → JSON', sample: 'name: Blu\nregion: LK\ncurrency: LKR' },
  { id: 'json-to-csv', label: 'JSON → CSV', sample: '[{"id":1,"name":"Plumbing","price":3500},{"id":2,"name":"Electrical","price":4200}]' },
  { id: 'base64-encode', label: 'Base64 Encode', sample: 'Hello from Blu Sri Lanka!' },
  { id: 'base64-decode', label: 'Base64 Decode', sample: 'SGVsbG8gZnJvbSBCbHUgU3JpIExhbmthIQ==' },
  { id: 'url-encode', label: 'URL Encode', sample: 'https://blu.lk/professionals?q=NVQ L4 Electrician&district=Colombo' },
  { id: 'url-decode', label: 'URL Decode', sample: 'https%3A%2F%2Fblu.lk%2Fprofessionals%3Fq%3DNVQ%20L4' },
  { id: 'jwt-decode', label: 'JWT Inspector', sample: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkJsdSBVc2VyIiwicm9sZSI6ImN1c3RvbWVyIn0.signature' },
  { id: 'sha256', label: 'SHA-256 Hash', sample: 'blu-sri-lanka' },
  { id: 'uuid', label: 'UUID v4 Generator', sample: '' },
  { id: 'password', label: 'Secure Password', sample: '' },
  { id: 'timestamp', label: 'Unix Timestamp', sample: String(Math.floor(Date.now() / 1000)) },
  { id: 'regex', label: 'Regex Tester', sample: 'Contact +94 77 123 4567 or +94 71 987 6543 today.' },
];

export default function DeveloperWorkbenchPage() {
  const tx = useT();
  const [tool, setTool] = useState<DevToolId>('json-format');
  const [input, setInput] = useState(DEV_TOOLS[0].sample);
  const [regexPattern, setRegexPattern] = useState('\\+94\\s?\\d{2}\\s?\\d{3}\\s?\\d{4}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  async function run(selectedTool = tool, raw = input) {
    setError('');
    try {
      let res = '';
      switch (selectedTool) {
        case 'json-format':
          res = JSON.stringify(JSON.parse(raw), null, 2);
          break;
        case 'json-minify':
          res = JSON.stringify(JSON.parse(raw));
          break;
        case 'json-to-yaml':
          res = YAML.stringify(JSON.parse(raw));
          break;
        case 'yaml-to-json':
          res = JSON.stringify(YAML.parse(raw), null, 2);
          break;
        case 'json-to-csv': {
          const arr = JSON.parse(raw);
          if (!Array.isArray(arr) || arr.length === 0) throw new Error(tx('Provide a JSON array of objects.'));
          const keys = Object.keys(arr[0]);
          const rows = arr.map((row) => keys.map((k) => JSON.stringify(row[k] ?? '')).join(','));
          res = [keys.join(','), ...rows].join('\n');
          break;
        }
        case 'base64-encode':
          res = btoa(unescape(encodeURIComponent(raw)));
          break;
        case 'base64-decode':
          res = decodeURIComponent(escape(atob(raw.trim())));
          break;
        case 'url-encode':
          res = encodeURIComponent(raw);
          break;
        case 'url-decode':
          res = decodeURIComponent(raw);
          break;
        case 'jwt-decode': {
          const parts = raw.trim().split('.');
          if (parts.length < 2) throw new Error(tx('Invalid JWT format (expected header.payload.signature).'));
          const dec = (s: string) => JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')));
          res = JSON.stringify({ header: dec(parts[0]), payload: dec(parts[1]) }, null, 2);
          break;
        }
        case 'sha256': {
          const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
          res = Array.from(new Uint8Array(buf))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
          break;
        }
        case 'uuid':
          res = Array.from({ length: 5 }, () => crypto.randomUUID()).join('\n');
          break;
        case 'password': {
          const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=';
          const bytes = new Uint32Array(24);
          crypto.getRandomValues(bytes);
          res = Array.from(bytes, (b) => chars[b % chars.length]).join('');
          break;
        }
        case 'timestamp': {
          const trimmed = raw.trim();
          if (/^\d+$/.test(trimmed)) {
            const ms = trimmed.length > 11 ? Number(trimmed) : Number(trimmed) * 1000;
            const d = new Date(ms);
            res = `UTC:     ${d.toUTCString()}\nISO:     ${d.toISOString()}\nColombo: ${d.toLocaleString('en-LK', { timeZone: 'Asia/Colombo' })}`;
          } else {
            const d = new Date(trimmed);
            if (Number.isNaN(d.getTime())) throw new Error(tx('Enter epoch seconds or an ISO date string.'));
            res = `Seconds: ${Math.floor(d.getTime() / 1000)}\nMillis:  ${d.getTime()}\nISO:     ${d.toISOString()}`;
          }
          break;
        }
        case 'regex': {
          const re = new RegExp(regexPattern, 'g');
          const matches = Array.from(raw.matchAll(re)).map((m) => m[0]);
          res = matches.length > 0 ? `Found ${matches.length} match(es):\n\n${matches.join('\n')}` : 'No matches found.';
          break;
        }
      }
      setOutput(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Processing error'));
    }
  }

  function selectTool(id: DevToolId) {
    setTool(id);
    const found = DEV_TOOLS.find((t) => t.id === id);
    const nextInput = found?.sample ?? '';
    setInput(nextInput);
    run(id, nextInput);
  }

  function copyOut() {
    if (!output) return;
    navigator.clipboard?.writeText(output).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title={tx('Blu Developer Workbench')}
      subtitle={tx('15 fast client-side utilities: JSON, YAML, CSV, JWT inspection, SHA-256, Regex, Base64, Timestamps & Crypto generators.')}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Tool List */}
        <aside className="blu-card p-3 lg:col-span-3">
          <div className="space-y-1">
            {DEV_TOOLS.map((t) => (
              <button
                key={t.id}
                onClick={() => selectTool(t.id)}
                className={`w-full rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                  tool === t.id
                    ? 'bg-blu-ink text-white'
                    : 'text-blu-inkSecondary hover:bg-blu-warm'
                }`}
              >
                {tx(t.label)}
              </button>
            ))}
          </div>
        </aside>

        {/* Split Editor / Output */}
        <div className="space-y-4 lg:col-span-9">
          {tool === 'regex' && (
            <div className="blu-card p-4">
              <label className="text-xs font-semibold text-blu-ink">{tx('Regex Pattern (global flag)')}</label>
              <input
                value={regexPattern}
                onChange={(e) => setRegexPattern(e.target.value)}
                className="blu-input mt-1 font-mono text-xs"
              />
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="blu-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blu-inkMuted">{tx('Input')}</span>
                <button onClick={() => run()} className="blu-btn-primary !py-1.5 !px-3.5 !text-xs">
                  {tool === 'uuid' || tool === 'password' ? (
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {tx('Run')}
                </button>
              </div>
              <textarea
                rows={15}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={tx('Paste your input here…')}
                className="mt-3 w-full rounded-xl border border-blu-border bg-blu-warm/60 p-4 font-mono text-xs text-blu-ink focus:border-blu-electric focus:bg-white focus:outline-none"
              />
            </div>

            <div className="blu-card bg-blu-charcoal p-5 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blu-sky">
                  {tx('Output')}
                </span>
                <button
                  onClick={copyOut}
                  disabled={!output}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 disabled:opacity-40"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                  {copied ? tx('Copied') : tx('Copy')}
                </button>
              </div>

              {error ? (
                <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/15 p-4 font-mono text-xs text-rose-200">
                  {error}
                </div>
              ) : (
                <pre className="mt-3 h-[340px] overflow-auto rounded-xl border border-white/10 bg-blu-charcoal2 p-4 font-mono text-xs leading-relaxed text-blu-iceInk whitespace-pre-wrap">
                  {output || 'Click Run to generate output.'}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
