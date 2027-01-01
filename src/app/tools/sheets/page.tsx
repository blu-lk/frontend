'use client';

import { useEffect, useMemo, useState } from 'react';
import { useT } from '@/lib/i18n';
import { Download, Eraser, MessageCircle, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';

const COLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const SHEETS_STORAGE_KEY = 'blu_boq_sheets_v2';

function parseCsvRow(line: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

interface SheetTab {
  id: string;
  name: string;
  rows: number;
  grid: Record<string, string>;
}

function evalCell(
  raw: string,
  grid: Record<string, string>,
  visited = new Set<string>()
): string {
  const trimmed = (raw || '').trim();
  if (!trimmed.startsWith('=')) return trimmed;

  const expr = trimmed.slice(1).trim().toUpperCase();

  const resolveRef = (ref: string): number => {
    if (visited.has(ref)) return 0;
    const nextVisited = new Set(visited);
    nextVisited.add(ref);
    const val = evalCell(grid[ref] || '0', grid, nextVisited);
    const num = parseFloat(val);
    return Number.isNaN(num) ? 0 : num;
  };

  const expandNumericRange = (start: string, end: string): number[] => {
    const m1 = start.match(/^([A-Z]+)(\d+)$/);
    const m2 = end.match(/^([A-Z]+)(\d+)$/);
    if (!m1 || !m2) return [];
    const c1 = COLS.indexOf(m1[1]);
    const c2 = COLS.indexOf(m2[1]);
    const r1 = parseInt(m1[2], 10);
    const r2 = parseInt(m2[2], 10);
    if (c1 < 0 || c2 < 0) return [];
    const nums: number[] = [];
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
        const key = `${COLS[c]}${r}`;
        if (visited.has(key)) continue;
        const rawCell = (grid[key] ?? '').trim();
        if (!rawCell) continue;
        const evaluated = rawCell.startsWith('=') ? evalCell(rawCell, grid, new Set([...visited, key])) : rawCell;
        const num = Number(evaluated);
        if (evaluated !== '' && Number.isFinite(num)) {
          nums.push(num);
        }
      }
    }
    return nums;
  };

  // Safe recursive-descent arithmetic evaluator (zero eval / Function)
  const evalArithmetic = (input: string): number => {
    const tokens = input.match(/\d+(?:\.\d+)?|[+\-*/()]/g);
    if (!tokens || tokens.join('') !== input.replace(/\s+/g, '')) return Number.NaN;
    let idx = 0;

    const parseExpr = (): number => {
      let left = parseTerm();
      while (idx < tokens.length && (tokens[idx] === '+' || tokens[idx] === '-')) {
        const op = tokens[idx++];
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    };

    const parseTerm = (): number => {
      let left = parseFactor();
      while (idx < tokens.length && (tokens[idx] === '*' || tokens[idx] === '/')) {
        const op = tokens[idx++];
        const right = parseFactor();
        left = op === '*' ? left * right : right === 0 ? Number.NaN : left / right;
      }
      return left;
    };

    const parseFactor = (): number => {
      if (tokens[idx] === '-') {
        idx++;
        return -parseFactor();
      }
      if (tokens[idx] === '+') {
        idx++;
        return parseFactor();
      }
      if (tokens[idx] === '(') {
        idx++;
        const val = parseExpr();
        if (tokens[idx] !== ')') return Number.NaN;
        idx++;
        return val;
      }
      const tok = tokens[idx++];
      return tok !== undefined ? Number(tok) : Number.NaN;
    };

    const res = parseExpr();
    return idx === tokens.length ? res : Number.NaN;
  };

  try {
    // Expand range functions anywhere inside compound formulas (e.g. =SUM(D2:D4)*1.18)
    const withRanges = expr.replace(
      /\b(SUM|AVG|AVERAGE|MIN|MAX|COUNT)\(([A-Z]+\d+):([A-Z]+\d+)\)/g,
      (_, fn: string, s: string, e: string) => {
        const vals = expandNumericRange(s, e);
        if (vals.length === 0) return '0';
        if (fn === 'SUM') return String(vals.reduce((a, b) => a + b, 0));
        if (fn === 'AVG' || fn === 'AVERAGE') return String(vals.reduce((a, b) => a + b, 0) / vals.length);
        if (fn === 'MIN') return String(Math.min(...vals));
        if (fn === 'MAX') return String(Math.max(...vals));
        if (fn === 'COUNT') return String(vals.length);
        return '0';
      }
    );

    const replaced = withRanges.replace(/\b([A-Z]+\d+)\b/g, (_, ref) => String(resolveRef(ref)));
    if (!/^[0-9+\-*/().\s]+$/.test(replaced)) return '#ERR';
    const result = evalArithmetic(replaced);
    return Number.isFinite(result) ? String(Math.round(result * 100) / 100) : '#ERR';
  } catch {
    return '#ERR';
  }
}

const DEFAULT_SHEETS: SheetTab[] = [
  {
    id: 'budget',
    name: 'Service Budget',
    rows: 16,
    grid: {
      A1: 'Line Item',
      B1: 'Qty',
      C1: 'Rate (LKR)',
      D1: 'Subtotal',
      E1: 'Status',
      A2: 'AC Full Service & Wash',
      B2: '2',
      C2: '6500',
      D2: '=B2*C2',
      E2: 'Scheduled',
      A3: 'Gas Pressure Refill',
      B3: '1',
      C3: '8500',
      D3: '=B3*C3',
      E3: 'Optional',
      A4: 'Electrical DB Check',
      B4: '1',
      C4: '4000',
      D4: '=B4*C4',
      E4: 'Confirmed',
      A6: 'Grand Total',
      D6: '=SUM(D2:D4)',
      A7: 'Average Item',
      D7: '=AVG(D2:D4)',
      A8: 'Highest Line',
      D8: '=MAX(D2:D4)',
    },
  },
  {
    id: 'expenses',
    name: 'Monthly Expenses',
    rows: 16,
    grid: {
      A1: 'Expense',
      B1: 'Category',
      C1: 'Amount (LKR)',
      A2: 'Transport & Fuel',
      B2: 'Operations',
      C2: '18500',
      A3: 'Spare Parts & Wiring',
      B3: 'Materials',
      C3: '34200',
      A5: 'Total Spend',
      C5: '=SUM(C2:C3)',
    },
  },
];

export default function FormulaSheetsPage() {
  const tx = useT();
  const [title, setTitle] = useState('BLU Job BOQ Workbook');
  const [sheets, setSheets] = useState<SheetTab[]>(DEFAULT_SHEETS);
  const [activeSheetId, setActiveSheetId] = useState('budget');
  const [activeCell, setActiveCell] = useState('D6');
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SHEETS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { title?: string; sheets?: SheetTab[] };
        if (parsed.title) setTitle(parsed.title);
        if (Array.isArray(parsed.sheets) && parsed.sheets.length > 0) {
          setSheets(parsed.sheets);
          setActiveSheetId(parsed.sheets[0].id);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(SHEETS_STORAGE_KEY, JSON.stringify({ title, sheets }));
    } catch {
      // ignore quota errors
    }
  }, [title, sheets, storageReady]);

  const sheet = sheets.find((s) => s.id === activeSheetId) || sheets[0];

  function updateActiveSheet(updater: (s: SheetTab) => SheetTab) {
    setSheets((prev) => prev.map((s) => (s.id === sheet.id ? updater(s) : s)));
  }

  function setCell(key: string, value: string) {
    updateActiveSheet((s) => ({ ...s, grid: { ...s.grid, [key]: value } }));
  }

  const computed = useMemo(() => {
    const out: Record<string, string> = {};
    for (let r = 1; r <= sheet.rows; r++) {
      for (const c of COLS) {
        const key = `${c}${r}`;
        out[key] = evalCell(sheet.grid[key] || '', sheet.grid, new Set([key]));
      }
    }
    return out;
  }, [sheet]);

  // Live active column stats (Apple Numbers style status footer)
  const colStats = useMemo(() => {
    const match = activeCell.match(/^([A-Z]+)(\d+)$/);
    if (!match) return { col: 'A', sum: 0, avg: 0, count: 0 };
    const col = match[1];
    const nums: number[] = [];
    for (let r = 2; r <= sheet.rows; r++) {
      const raw = (sheet.grid[`${col}${r}`] || '').trim();
      // Count plain numbers AND row-level formulas (e.g. =B2*C2), while excluding range aggregates
      if (/^=\s*(SUM|AVG|AVERAGE|MIN|MAX|COUNT)\s*\(/i.test(raw)) continue;
      const n = parseFloat(computed[`${col}${r}`] || '');
      if (!Number.isNaN(n)) nums.push(n);
    }
    const sum = nums.reduce((a, b) => a + b, 0);
    return { col, sum, avg: nums.length ? sum / nums.length : 0, count: nums.length };
  }, [activeCell, computed, sheet]);

  function insertQuickFormula(fn: 'SUM' | 'AVG' | 'MIN' | 'MAX') {
    const m = activeCell.match(/^([A-Z]+)(\d+)$/);
    const col = m ? m[1] : 'D';
    const currentRow = m ? parseInt(m[2], 10) : 6;
    if (currentRow <= 2) {
      // Avoid self-reference when inserting on Row 1 or Row 2
      setCell(activeCell, `=${fn}(${col}${currentRow + 1}:${col}${Math.min(sheet.rows, currentRow + 3)})`);
      return;
    }
    setCell(activeCell, `=${fn}(${col}2:${col}${currentRow - 1})`);
  }

  function addSheet() {
    const id = `sheet-${Date.now()}`;
    const next: SheetTab = {
      id,
      name: `Sheet ${sheets.length + 1}`,
      rows: 16,
      grid: { A1: 'Item', B1: 'Quantity', C1: 'Rate', D1: 'Total' },
    };
    setSheets((p) => [...p, next]);
    setActiveSheetId(id);
    setActiveCell('A2');
  }

  function removeSheet(id: string) {
    if (sheets.length <= 1) return;
    const remaining = sheets.filter((s) => s.id !== id);
    setSheets(remaining);
    if (activeSheetId === id) setActiveSheetId(remaining[0].id);
  }

  function exportCsv() {
    const lines: string[] = [];
    for (let r = 1; r <= sheet.rows; r++) {
      const vals = COLS.map((c) => {
        const v = computed[`${c}${r}`] || '';
        return v.includes(',') ? `"${v.replace(/"/g, '""')}"` : v;
      });
      lines.push(vals.join(','));
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sheet.name.toLowerCase().replace(/\s+/g, '-') || 'blu-sheet'}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function importCsv(file: File | undefined) {
    if (!file) return;
    file.text().then((text) => {
      const next: Record<string, string> = {};
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      lines.forEach((line, rIdx) => {
        const cols = parseCsvRow(line);
        cols.slice(0, COLS.length).forEach((val, cIdx) => {
          next[`${COLS[cIdx]}${rIdx + 1}`] = val.trim();
        });
      });
      updateActiveSheet((s) => ({
        ...s,
        rows: Math.max(16, lines.length + 2),
        grid: next,
      }));
    });
  }

  function resetWorkbook() {
    setTitle('BLU Job BOQ Workbook');
    setSheets(DEFAULT_SHEETS);
    setActiveSheetId(DEFAULT_SHEETS[0].id);
    setActiveCell('D6');
  }

  const whatsappSummary = (() => {
    const rows: string[] = [`*${title} - ${sheet.name}*`];
    for (let r = 1; r <= sheet.rows; r++) {
      const vals = COLS.map((c) => (computed[`${c}${r}`] || '').trim()).filter(Boolean);
      if (vals.length > 0) rows.push(vals.join(' | '));
    }
    return `https://wa.me/?text=${encodeURIComponent(rows.slice(0, 24).join('\n'))}`;
  })();

  return (
    <ToolShell
      title={tx('BLU BOQ & Formula Sheets')}
      subtitle={tx('Auto-saved multi-sheet BOQ spreadsheet with =SUM, =AVG, =MIN, =MAX, =COUNT formulas, WhatsApp summary, and CSV import/export.')}
      actions={
        <>
          <CloudSaveButton kind="sheets" title={title} payload={{ title, sheets }} />
          <a
            href={whatsappSummary}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {tx('WhatsApp')}
          </a>
          <label className="cursor-pointer blu-btn-outline !py-1.5 !px-3 !text-xs">
            <Upload className="h-3.5 w-3.5" />{' '}{tx('Import CSV')}
            <input
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => importCsv(e.target.files?.[0])}
            />
          </label>
          <button type="button" onClick={resetWorkbook} aria-label={tx('Reset workbook')} className="blu-btn-outline !py-1.5 !px-2.5 !text-xs">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button type="button" onClick={exportCsv} className="blu-btn-primary !py-1.5 !px-3.5 !text-xs">
            <Download className="h-3.5 w-3.5" />{' '}{tx('Export CSV')}
          </button>
        </>
      }
    >
      <div className="overflow-hidden rounded-3xl border border-blu-border bg-white shadow-blu-soft">
        {/* Top Formula & Quick-Function Toolbar */}
        <div className="space-y-3 border-b border-blu-border bg-blu-iceSubtle px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border border-blu-darkSecondary bg-white px-3.5 py-2 text-sm font-extrabold text-blu-charcoal focus:border-blu-electric focus:outline-none"
            />
            <span className="rounded-xl bg-blu-charcoal px-3 py-2 font-mono text-xs font-extrabold text-blu-sky">
              {activeCell}
            </span>
            <input
              value={sheet.grid[activeCell] || ''}
              onChange={(e) => setCell(activeCell, e.target.value)}
              placeholder={tx('Enter value or formula like =SUM(D2:D4) or =B2*C2')}
              className="flex-1 min-w-[220px] rounded-xl border border-blu-darkSecondary bg-white px-4 py-2 font-mono text-sm text-blu-charcoal focus:border-blu-electric focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setCell(activeCell, '')}
              className="inline-flex items-center gap-1 rounded-xl border border-blu-border bg-white px-3 py-2 text-xs font-semibold text-blu-inkSecondary hover:text-blu-charcoal"
              title={tx('Clear selected cell')}
            >
              <Eraser className="h-3.5 w-3.5" />{' '}{tx('Clear')}
            </button>
          </div>

          {/* Quick Formula Chips */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-blu-inkMuted mr-1">{tx('Insert formula:')}</span>
              {(['SUM', 'AVG', 'MIN', 'MAX'] as const).map((fn) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => insertQuickFormula(fn)}
                  className="rounded-lg border border-blu-border bg-white px-2.5 py-1 font-mono text-xs font-bold text-blu-electric transition hover:border-blu-electric hover:bg-[#EFF3FE]"
                >
                  ={fn}()
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => updateActiveSheet((s) => ({ ...s, rows: s.rows + 5 }))}
              className="inline-flex items-center gap-1 rounded-lg border border-blu-border bg-white px-3 py-1 text-xs font-bold text-blu-charcoal hover:border-blu-charcoal"
            >
              <Plus className="h-3.5 w-3.5" />{' '}{tx('Add 5 Rows')}
            </button>
          </div>
        </div>

        {/* Crisp Grid */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-blu-iceSubtle text-blu-inkSecondary">
                <th className="w-12 border border-blu-border py-2.5 text-center font-mono text-xs">#</th>
                {COLS.map((col) => (
                  <th
                    key={col}
                    className={`min-w-[135px] border border-blu-border py-2.5 text-center font-mono text-xs font-extrabold ${
                      activeCell.startsWith(col) ? 'bg-[#EFF3FE] text-blu-electric' : ''
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: sheet.rows }).map((_, rIdx) => {
                const r = rIdx + 1;
                return (
                  <tr key={r} className="hover:bg-[#FAFBFD]">
                    <td className="border border-blu-border bg-blu-iceSubtle py-2 text-center font-mono text-xs text-blu-inkMuted">
                      {r}
                    </td>
                    {COLS.map((c) => {
                      const key = `${c}${r}`;
                      const isActive = activeCell === key;
                      const raw = sheet.grid[key] || '';
                      return (
                        <td
                          key={key}
                          onClick={() => setActiveCell(key)}
                          className={`border border-blu-border p-0 ${
                            isActive ? 'ring-2 ring-inset ring-blu-electric bg-[#EFF3FE]/40' : 'bg-white'
                          }`}
                        >
                          <input
                            value={isActive ? raw : computed[key] || ''}
                            onFocus={() => setActiveCell(key)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === 'ArrowDown') {
                                e.preventDefault();
                                setActiveCell(`${c}${Math.min(sheet.rows, r + 1)}`);
                              } else if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                setActiveCell(`${c}${Math.max(1, r - 1)}`);
                              }
                            }}
                            onChange={(e) => setCell(key, e.target.value)}
                            className={`w-full bg-transparent px-3 py-2.5 text-sm tabular-nums focus:outline-none ${
                              r === 1 ? 'font-extrabold text-blu-charcoal' : 'text-[#1F242D]'
                            } ${
                              raw.startsWith('=') && !isActive
                                ? 'font-bold text-blu-electric'
                                : ''
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom Sheet Tabs + Live Auto-SUM / Auto-AVG Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-blu-border bg-blu-iceSubtle px-5 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {sheets.map((s) => (
              <div
                key={s.id}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  s.id === sheet.id
                    ? 'bg-blu-charcoal text-white'
                    : 'border border-blu-border bg-white text-blu-inkSecondary hover:text-blu-charcoal'
                }`}
              >
                <button type="button" onClick={() => setActiveSheetId(s.id)}>
                  {s.name}
                </button>
                {sheets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSheet(s.id)}
                    className="opacity-60 hover:opacity-100"
                    title={tx('Delete sheet')}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addSheet}
              className="inline-flex items-center gap-1 rounded-xl border border-dashed border-blu-darkSecondary bg-white px-3 py-1.5 text-xs font-bold text-blu-electric hover:border-blu-electric"
            >
              <Plus className="h-3.5 w-3.5" />{' '}{tx('New Sheet')}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-blu-inkSecondary tabular-nums">
            <span>
              {tx('Col {0} Count:', [colStats.col])}{' '}<strong className="text-blu-charcoal">{colStats.count}</strong>
            </span>
            <span>
              {tx('Auto-SUM:')}{' '}<strong className="text-blu-electric">{colStats.sum.toLocaleString()}</strong>
            </span>
            <span>
              {tx('Auto-AVG:')}{' '}<strong className="text-blu-charcoal">{colStats.avg.toFixed(2)}</strong>
            </span>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
