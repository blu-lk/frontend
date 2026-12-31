'use client';

import { useEffect, useState } from 'react';
import { useT } from '@/lib/i18n';
import { CheckCircle2, ClipboardCheck, Copy, MessageCircle, Plus, Printer, Trash2 } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { Button } from '@/components/ui/Button';

type TradePresetId = 'electrical' | 'hvac' | 'solar' | 'plumbing' | 'masonry' | 'welding';

interface CheckItem {
  id: string;
  label: string;
  status: 'pass' | 'na' | 'pending';
  reading: string;
  placeholder: string;
}

const PRESET_CHECKLISTS: Record<
  TradePresetId,
  { label: string; items: { label: string; placeholder: string }[] }
> = {
  electrical: {
    label: 'Electrical & 3-Phase DB',
    items: [
      { label: 'Earth loop impedance & earthing rod continuity tested', placeholder: 'e.g. 1.4 Ω' },
      { label: 'Insulation resistance (L-N, L-E, N-E @ 500V DC)', placeholder: 'e.g. > 100 MΩ' },
      { label: '30mA RCD / RCCB trip time verified', placeholder: 'e.g. 18 ms' },
      { label: 'Phase rotation & load balance verified across R/Y/B', placeholder: 'e.g. Balanced' },
      { label: 'Circuit directory printed & fixed inside DB door', placeholder: 'e.g. Labeled' },
    ],
  },
  hvac: {
    label: 'HVAC & Inverter AC',
    items: [
      { label: 'Nitrogen pressure leak test completed (30 min hold)', placeholder: 'e.g. 400 PSI' },
      { label: 'Deep vacuum pulled before refrigerant release', placeholder: 'e.g. 450 microns' },
      { label: 'Condensate drain gravity flow & leak test passed', placeholder: 'e.g. Clear flow' },
      { label: 'Supply vs return air delta-T verified at indoor unit', placeholder: 'e.g. 11°C ΔT' },
      { label: 'Running current & outdoor isolator verified', placeholder: 'e.g. 5.4 A' },
    ],
  },
  solar: {
    label: 'Solar PV Commissioning',
    items: [
      { label: 'String Open-Circuit Voltage (Voc) & polarity verified', placeholder: 'e.g. 385V DC' },
      { label: 'DC & AC Type 2 Surge Protection (SPD) installed', placeholder: 'e.g. Verified' },
      { label: 'Array frame & inverter dedicated earth pit tested', placeholder: 'e.g. 2.8 Ω' },
      { label: 'Anti-islanding & grid sync test completed', placeholder: 'e.g. Passed' },
      { label: 'Monitoring app paired & homeowner briefed on isolators', placeholder: 'e.g. Handed over' },
    ],
  },
  plumbing: {
    label: 'Plumbing & MEP Pressure',
    items: [
      { label: 'Hydrostatic pressure test on PPR / CPVC supply lines', placeholder: 'e.g. 6 Bar / 30 min' },
      { label: 'Booster pump pressure switch cut-in / cut-out calibrated', placeholder: 'e.g. 1.8 - 3.0 Bar' },
      { label: 'All angle valves, mixers & trap seals checked for drips', placeholder: 'e.g. Zero leaks' },
      { label: 'Hot water solar/geyser safety relief valve tested', placeholder: 'e.g. Verified' },
    ],
  },
  masonry: {
    label: 'Masonry, Tiling & Waterproofing',
    items: [
      { label: 'Bathroom / terrace ponding waterproof test completed (48 hrs)', placeholder: 'e.g. Zero seepage' },
      { label: 'Tile hollow-sound tap check & joint grout alignment verified', placeholder: 'e.g. Solid bond' },
      { label: 'Floor slope to gully / floor trap verified with spirit level', placeholder: 'e.g. 1:80 fall' },
      { label: 'Plaster plumb, corners & curing period confirmed with client', placeholder: 'e.g. 7 days curing' },
    ],
  },
  welding: {
    label: 'Welding, Gates & Steel Roof',
    items: [
      { label: 'All structural weld beads deslagged, ground smooth & inspected', placeholder: 'e.g. Full penetration' },
      { label: 'Anti-corrosive red-oxide / zinc primer & topcoat applied', placeholder: 'e.g. 2 coats' },
      { label: 'Sliding gate track level, stopper & motor limit switches tested', placeholder: 'e.g. Smooth travel' },
      { label: 'Roof purlin spacing & anchor bolt torque checked', placeholder: 'e.g. Verified' },
    ],
  },
};

function makePresetItems(id: TradePresetId): CheckItem[] {
  return PRESET_CHECKLISTS[id].items.map((it, i) => ({
    id: `${id}-${i}`,
    label: it.label,
    status: 'pending',
    reading: '',
    placeholder: it.placeholder,
  }));
}

export default function SiteHandoverToolPage() {
  const tx = useT();
  const [tradePreset, setTradePreset] = useState<TradePresetId>('electrical');
  const [projectTitle, setProjectTitle] = useState('Commercial Distribution Board & Earthing Upgrade');
  const [siteLocation, setSiteLocation] = useState('Colombo 03, Western Province');
  const [techName, setTechName] = useState('Lead Technician Name (NVQ L4)');
  const [clientName, setClientName] = useState('Site Engineer / Property Owner');
  const [handoverDate, setHandoverDate] = useState('');
  const [notes, setNotes] = useState(
    'All safety isolators demonstrated to client. Recommended annual preventive inspection.'
  );
  const [items, setItems] = useState<CheckItem[]>(() => makePresetItems('electrical'));
  const [newItemLabel, setNewItemLabel] = useState('');
  const [copied, setCopied] = useState(false);

  // Hydrate client local date after mount to prevent SSR/client hydration mismatch (#418)
  useEffect(() => {
    setHandoverDate((prev) => prev || new Date().toISOString().slice(0, 10));
  }, []);

  function loadPreset(id: TradePresetId) {
    setTradePreset(id);
    setItems(makePresetItems(id));
  }

  function addItem() {
    if (!newItemLabel.trim()) return;
    setItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: newItemLabel.trim(),
        status: 'pending',
        reading: '',
        placeholder: 'Measured reading...',
      },
    ]);
    setNewItemLabel('');
  }

  const handoverSummaryText = [
    `BLU SITE COMMISSIONING & HANDOVER SUMMARY`,
    tx('Project: {0}', [projectTitle]),
    tx('Location: {0} | Date: {1}', [siteLocation, handoverDate || tx('Pending')]),
    tx('Technician: {0} | Client: {1}', [techName, clientName]),
    tx('Checks Passed: {0}/{1}', [items.filter((i) => i.status === 'pass').length, items.length]),
    ...items.map(
      (it) => `• [${it.status.toUpperCase()}] ${tx(it.label)}${it.reading ? ` (${it.reading})` : ''}`
    ),
    notes ? `Notes: ${notes}` : '',
    `Generated with BLU Trade Toolkit (blu.lk/tools/handover)`,
  ]
    .filter(Boolean)
    .join('\n');

  function copyWhatsAppSummary() {
    navigator.clipboard?.writeText(handoverSummaryText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <ToolShell
      title={tx('Site Inspection & Handover Checklist')}
      subtitle={tx('Pre-built Sri Lankan commissioning checklists for Electrical, HVAC, Solar PV, Plumbing, Masonry, and Welding with A4 sign-off.')}
      actions={
        <>
          <Button variant="outline" size="sm" onClick={copyWhatsAppSummary}>
            <Copy className="h-4 w-4" />
            {copied ? tx('Copied Summary') : tx('Copy Summary')}
          </Button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(handoverSummaryText)}`}
            target="_blank"
            rel="noreferrer"
            className="blu-btn-outline !py-1.5 !px-3 !text-xs"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            {tx('Send on WhatsApp')}
          </a>
          <Button variant="primary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            {tx('Print / Save A4 PDF')}
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Interactive Builder (hidden in print) */}
        <div className="space-y-5 rounded-panel border border-blu-border bg-blu-surface p-6 lg:col-span-5 print:hidden">
          <div>
            <p className="mb-2 text-sm font-semibold text-blu-ink">{tx('Load Trade Checklist Preset')}</p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.entries(PRESET_CHECKLISTS) as [TradePresetId, { label: string }][]).map(
                ([id, info]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => loadPreset(id)}
                    className={`min-h-[42px] rounded-control border px-3 py-2 text-xs font-semibold transition ${
                      tradePreset === id
                        ? 'border-blu-charcoal bg-blu-charcoal text-white'
                        : 'border-blu-border bg-blu-warm text-blu-inkSecondary hover:text-blu-ink'
                    }`}
                  >
                    {tx(info.label)}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="ho-project-title" className="mb-1 block text-xs font-semibold text-blu-ink">
                {tx('Project / Job Title')}
              </label>
              <input
                id="ho-project-title"
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="blu-input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ho-site-location" className="mb-1 block text-xs font-semibold text-blu-ink">
                  {tx('Site District / Area')}
                </label>
                <input
                  id="ho-site-location"
                  type="text"
                  value={siteLocation}
                  onChange={(e) => setSiteLocation(e.target.value)}
                  className="blu-input"
                />
              </div>
              <div>
                <label htmlFor="ho-date" className="mb-1 block text-xs font-semibold text-blu-ink">
                  {tx('Handover Date')}
                </label>
                <input
                  id="ho-date"
                  type="date"
                  value={handoverDate}
                  onChange={(e) => setHandoverDate(e.target.value)}
                  className="blu-input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ho-tech-name" className="mb-1 block text-xs font-semibold text-blu-ink">
                  {tx('Lead Technician')}
                </label>
                <input
                  id="ho-tech-name"
                  type="text"
                  value={techName}
                  onChange={(e) => setTechName(e.target.value)}
                  className="blu-input"
                />
              </div>
              <div>
                <label htmlFor="ho-client-name" className="mb-1 block text-xs font-semibold text-blu-ink">
                  {tx('Client / Representative')}
                </label>
                <input
                  id="ho-client-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="blu-input"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-blu-border pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-blu-inkMuted">
                {tx('Inspection & Test Points')}
              </p>
              <span className="text-[11px] text-blu-inkMuted">{tx('Record actual site readings')}</span>
            </div>
            {items.map((item) => (
              <div
                key={item.id}
                className="space-y-2 rounded-control border border-blu-border bg-blu-warm/60 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-blu-ink">{tx(item.label)}</p>
                  <button
                    type="button"
                    aria-label={tx('Remove check item: {0}', [tx(item.label)])}
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="text-blu-inkMuted hover:text-blu-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {(['pass', 'na', 'pending'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setItems((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, status: st } : x))
                        )
                      }
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                        item.status === st
                          ? st === 'pass'
                            ? 'bg-emerald-600 text-white'
                            : st === 'na'
                              ? 'bg-blu-charcoal text-white'
                              : 'bg-amber-500 text-white'
                          : 'border border-blu-border bg-white text-blu-inkSecondary'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <input
                    type="text"
                    aria-label={tx('Test reading for {0}', [tx(item.label)])}
                    value={item.reading}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x) => (x.id === item.id ? { ...x, reading: e.target.value } : x))
                      )
                    }
                    placeholder={item.placeholder}
                    className="min-w-0 flex-1 rounded-lg border border-blu-border bg-white px-2.5 py-1 text-xs text-blu-ink"
                  />
                </div>
              </div>
            ))}

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                aria-label={tx('Add custom check item')}
                value={newItemLabel}
                onChange={(e) => setNewItemLabel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addItem()}
                placeholder={tx('Add custom check item...')}
                className="blu-input flex-1"
              />
              <Button
                variant="charcoal"
                size="md"
                onClick={addItem}
                aria-label={tx('Add custom check item')}
                className="rounded-control px-4"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            <label htmlFor="ho-notes" className="mb-1 block text-xs font-semibold text-blu-ink">
              {tx('Commissioning Remarks & Maintenance Guidance')}
            </label>
            <textarea
              id="ho-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="blu-input min-h-[72px]"
            />
          </div>
        </div>

        {/* Right Live A4 Handover Sign-Off Document */}
        <div className="lg:col-span-7">
          <div className="rounded-panel border border-blu-border bg-white p-7 shadow-blu-soft sm:p-10 print:border-none print:p-0 print:shadow-none">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-blu-charcoal pb-5">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-blu-electric">
                  <ClipboardCheck className="h-4 w-4" />
                  {tx('Blu Site Commissioning & Handover Record')}
                </p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-blu-ink">
                  {projectTitle || tx('Technical Installation Handover')}
                </h2>
              </div>
              <div className="text-right font-mono text-xs text-blu-inkSecondary">
                <p className="font-bold text-blu-ink">{handoverDate || tx('Date pending')}</p>
                <p>{siteLocation}</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 rounded-control bg-blu-warm p-4 text-sm">
              <div>
                <p className="font-mono text-[11px] uppercase text-blu-inkMuted">{tx('Lead Technician')}</p>
                <p className="mt-0.5 font-bold text-blu-ink">{techName}</p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase text-blu-inkMuted">{tx('Client / Site Rep')}</p>
                <p className="mt-0.5 font-bold text-blu-ink">{clientName}</p>
              </div>
            </div>

            <table className="mt-6 w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-blu-border font-mono text-[11px] uppercase text-blu-inkMuted">
                  <th className="py-2.5 pr-3">{tx('Inspection / Test Point')}</th>
                  <th className="py-2.5 px-3">{tx('Reading / Value')}</th>
                  <th className="py-2.5 pl-3 text-right">{tx('Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blu-border/70">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-3 font-medium text-blu-ink">{tx(item.label)}</td>
                    <td className="py-3 px-3 font-mono text-xs text-blu-inkSecondary">
                      {item.reading || '-'}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          item.status === 'pass'
                            ? 'bg-blu-verifiedTint text-emerald-800'
                            : item.status === 'na'
                              ? 'bg-blu-warm text-blu-inkSecondary'
                              : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {item.status === 'pass' && <CheckCircle2 className="h-3 w-3" />}
                        {tx(item.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {notes && (
              <div className="mt-6 rounded-control border border-blu-border bg-blu-warm/50 p-4 text-xs leading-relaxed text-blu-inkSecondary">
                <p className="font-bold uppercase tracking-wider text-blu-ink">{tx('Remarks')}</p>
                <p className="mt-1">{notes}</p>
              </div>
            )}

            <div className="mt-10 grid grid-cols-2 gap-8 border-t border-blu-border pt-8 text-xs text-blu-inkSecondary">
              <div>
                <div className="h-12 border-b border-dashed border-blu-borderStrong" />
                <p className="mt-2 font-bold text-blu-ink">{techName}</p>
                <p>{tx('Lead Technician Signature & Date')}</p>
              </div>
              <div>
                <div className="h-12 border-b border-dashed border-blu-borderStrong" />
                <p className="mt-2 font-bold text-blu-ink">{clientName}</p>
                <p>{tx('Client Acceptance Signature & Date')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
