'use client';

import { useEffect, useState } from 'react';
import { CheckSquare, Plus, Printer, Square, Trash2 } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { CloudSaveButton } from '@/components/tools/CloudSaveButton';
import { ToolAuthGate } from '@/components/tools/ToolAuthGate';

interface HomeAsset {
  id: string;
  name: string;
  category: string;
  lastServiced: string;
  nextDue: string;
  warrantyUntil: string;
}

interface CheckItem {
  id: string;
  label: string;
  done: boolean;
}

const ASSETS_KEY = 'blu_home_assets_v1';
const CHECK_KEY = 'blu_home_checklist_v1';

export default function HomeTrackerToolPage() {
  const [assets, setAssets] = useState<HomeAsset[]>([
    { id: 'a1', name: 'Master Bedroom Inverter AC (12,000 BTU)', category: 'AC & Cooling', lastServiced: '2026-06-10', nextDue: '2026-12-10', warrantyUntil: '2028-06-10' },
    { id: 'a2', name: 'Overhead 1000L Water Tank', category: 'Plumbing', lastServiced: '2026-05-01', nextDue: '2026-11-01', warrantyUntil: '2030-01-01' },
  ]);
  const [checklist, setChecklist] = useState<CheckItem[]>([
    { id: 'c1', label: 'Test main RCCB / Trip Switch button', done: true },
    { id: 'c2', label: 'Clean AC indoor unit filters', done: false },
    { id: 'c3', label: 'Inspect roof gutters before monsoon rain', done: false },
    { id: 'c4', label: 'Check bathroom silicone seals & water pressure', done: false },
  ]);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('AC & Cooling');
  const [lastServiced, setLastServiced] = useState('');
  const [nextDue, setNextDue] = useState('');
  const [warrantyUntil, setWarrantyUntil] = useState('');
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    try {
      const a = window.localStorage.getItem(ASSETS_KEY);
      const c = window.localStorage.getItem(CHECK_KEY);
      if (a) setAssets(JSON.parse(a));
      if (c) setChecklist(JSON.parse(c));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(ASSETS_KEY, JSON.stringify(assets));
      window.localStorage.setItem(CHECK_KEY, JSON.stringify(checklist));
    } catch {
      // ignore
    }
  }, [assets, checklist]);

  function addAsset(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setAssets((p) => [
      ...p,
      { id: String(Date.now()), name: name.trim(), category, lastServiced, nextDue, warrantyUntil },
    ]);
    setName('');
    setLastServiced('');
    setNextDue('');
    setWarrantyUntil('');
  }

  function addCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;
    setChecklist((p) => [...p, { id: String(Date.now()), label: newTask.trim(), done: false }]);
    setNewTask('');
  }

  return (
    <ToolShell
      title="Blu Home Maintenance & Warranty Tracker"
      subtitle="Keep private records of home appliances, warranty expiry dates, servicing intervals, and inspection checklists."
      actions={
        <>
          <CloudSaveButton kind="home" title="My Home Maintenance Log" payload={{ assets, checklist }} />
          <button onClick={() => window.print()} className="blu-btn-outline !py-1.5 !px-3 !text-xs">
            <Printer className="h-3.5 w-3.5" /> Print Log
          </button>
        </>
      }
    >
      <ToolAuthGate
        toolName="Blu Home Tracker"
        description="Your private appliance warranties, AC servicing schedules, and home inspection logs are tied to your Blu account so they stay safe and synced."
        returnPath="/tools/home"
        highlights={[
          'Store home appliance models & warranty expiry dates privately',
          'Track AC, water-tank, and electrical service due dates',
          'Sync your seasonal inspection checklist across devices',
        ]}
      >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Assets & Warranties */}
        <div className="space-y-6 lg:col-span-7">
          <form onSubmit={addAsset} className="blu-card p-6 grid gap-3 sm:grid-cols-2 print:hidden">
            <h2 className="sm:col-span-2 text-base font-bold text-blu-charcoal">Log Home Asset or Appliance</h2>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Solar Inverter 5kW, Washing Machine"
              className="blu-input sm:col-span-2"
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="blu-input">
              <option>AC &amp; Cooling</option>
              <option>Electrical &amp; Solar</option>
              <option>Plumbing &amp; Water</option>
              <option>Kitchen Appliances</option>
              <option>Roof &amp; Exterior</option>
            </select>
            <input type="date" value={nextDue} onChange={(e) => setNextDue(e.target.value)} className="blu-input" title="Next service due" />
            <input type="date" value={lastServiced} onChange={(e) => setLastServiced(e.target.value)} className="blu-input" title="Last serviced" />
            <input type="date" value={warrantyUntil} onChange={(e) => setWarrantyUntil(e.target.value)} className="blu-input" title="Warranty expiry" />
            <button type="submit" className="blu-btn-primary sm:col-span-2">
              <Plus className="h-4 w-4" /> Add to Home Log
            </button>
          </form>

          <div className="blu-card overflow-hidden">
            <div className="border-b border-blu-border px-6 py-4 text-base font-bold text-blu-charcoal">
              Tracked Assets ({assets.length})
            </div>
            <div className="divide-y divide-blu-border">
              {assets.map((a) => (
                <div key={a.id} className="flex items-start justify-between gap-4 px-6 py-4">
                  <div>
                    <span className="rounded bg-blu-iceSubtle px-2 py-0.5 text-[11px] font-semibold text-blu-inkSecondary">
                      {a.category}
                    </span>
                    <div className="mt-1.5 text-sm font-bold text-blu-charcoal">{a.name}</div>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-blu-inkMuted tabular-nums">
                      {a.lastServiced && <span>Last: {a.lastServiced}</span>}
                      {a.nextDue && <span className="font-semibold text-blu-electric">Next due: {a.nextDue}</span>}
                      {a.warrantyUntil && <span>Warranty: {a.warrantyUntil}</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => setAssets((p) => p.filter((x) => x.id !== a.id))}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg print:hidden"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Inspection Checklist */}
        <div className="blu-card p-6 lg:col-span-5 h-fit">
          <h2 className="text-base font-bold text-blu-charcoal">Seasonal Inspection Checklist</h2>
          <form onSubmit={addCheck} className="mt-4 flex gap-2 print:hidden">
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add inspection task..."
              className="blu-input flex-1 !py-2 text-xs"
            />
            <button type="submit" className="blu-btn-dark !px-3.5 !py-2 !text-xs">
              Add
            </button>
          </form>

          <div className="mt-4 divide-y divide-blu-border">
            {checklist.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                <button
                  type="button"
                  onClick={() =>
                    setChecklist((p) =>
                      p.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x))
                    )
                  }
                  className="flex items-center gap-2.5 text-left text-sm"
                >
                  {item.done ? (
                    <CheckSquare className="h-4 w-4 shrink-0 text-blu-electric" />
                  ) : (
                    <Square className="h-4 w-4 shrink-0 text-blu-darkMuted" />
                  )}
                  <span className={item.done ? 'line-through text-blu-darkMuted' : 'text-blu-charcoal font-medium'}>
                    {item.label}
                  </span>
                </button>
                <button
                  onClick={() => setChecklist((p) => p.filter((x) => x.id !== item.id))}
                  className="text-blu-darkMuted hover:text-rose-600 print:hidden"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
      </ToolAuthGate>
    </ToolShell>
  );
}
