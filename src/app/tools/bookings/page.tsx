'use client';

import { useEffect, useState } from 'react';
import { Calendar, Check, Clock, Copy, Plus, Trash2 } from 'lucide-react';
import { ToolShell } from '@/components/tools/ToolShell';
import { ToolAuthGate } from '@/components/tools/ToolAuthGate';

interface SlotRow {
  id: string;
  date: string;
  time: string;
  service: string;
  client: string;
  status: 'open' | 'confirmed' | 'completed';
}

const KEY = 'blu_appointments_planner_v1';

const DEFAULT_DATE = '2026-01-15';

export default function BookingsPlannerToolPage() {
  const [slots, setSlots] = useState<SlotRow[]>([
    { id: '1', date: DEFAULT_DATE, time: '09:00', service: 'AC Service & Wash', client: 'Open slot', status: 'open' },
    { id: '2', date: DEFAULT_DATE, time: '14:00', service: 'Electrical Inspection', client: 'Mr. Fernando (Colombo 05)', status: 'confirmed' },
  ]);
  const [date, setDate] = useState(DEFAULT_DATE);
  const [time, setTime] = useState('10:30');
  const [service, setService] = useState('Home Maintenance Visit');
  const [client, setClient] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setDate(today);
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved) {
        setSlots(JSON.parse(saved));
      } else {
        setSlots([
          { id: '1', date: today, time: '09:00', service: 'AC Service & Wash', client: 'Open slot', status: 'open' },
          { id: '2', date: today, time: '14:00', service: 'Electrical Inspection', client: 'Mr. Fernando (Colombo 05)', status: 'confirmed' },
        ]);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(slots));
    } catch {
      // ignore
    }
  }, [slots]);

  function addSlot(e: React.FormEvent) {
    e.preventDefault();
    setSlots((p) => [
      ...p,
      {
        id: String(Date.now()),
        date,
        time,
        service: service.trim() || 'Service Visit',
        client: client.trim() || 'Open slot',
        status: client.trim() ? 'confirmed' : 'open',
      },
    ]);
    setClient('');
  }

  function copyAvailability() {
    const open = slots.filter((s) => s.status === 'open');
    const text =
      open.length > 0
        ? `Available Blu Appointment Slots:\n${open.map((s) => `- ${s.date} at ${s.time} (${s.service})`).join('\n')}`
        : 'All listed slots are currently booked.';
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <ToolShell
      title="Blu Bookings & Appointment Slots"
      subtitle="Publish open appointment windows, track customer confirmations, and share available slots on WhatsApp."
      actions={
        <button onClick={copyAvailability} className="blu-btn-outline !py-1.5 !px-3 !text-xs">
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Slots' : 'Copy Open Slots'}
        </button>
      }
    >
      <ToolAuthGate
        toolName="Blu Bookings & Slots"
        description="Manage your private appointment slots, client confirmations, and WhatsApp availability links inside your Blu member account."
        returnPath="/tools/bookings"
        highlights={[
          'Publish weekly open appointment windows for customers',
          'Track confirmed and completed customer visits',
          'Copy formatted open slots for instant WhatsApp replies',
        ]}
      >
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={addSlot} className="blu-card p-6 space-y-4 lg:col-span-4 h-fit">
          <h2 className="text-base font-bold text-blu-charcoal">Add Time Slot</h2>
          <div>
            <label className="text-xs font-semibold text-blu-charcoal">Date</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="blu-input mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-blu-charcoal">Time</label>
            <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className="blu-input mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-blu-charcoal">Service Type</label>
            <input value={service} onChange={(e) => setService(e.target.value)} className="blu-input mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-blu-charcoal">Client Name (leave blank for Open)</label>
            <input value={client} onChange={(e) => setClient(e.target.value)} placeholder="Open slot" className="blu-input mt-1" />
          </div>
          <button type="submit" className="blu-btn-primary w-full">
            <Plus className="h-4 w-4" /> Add Slot
          </button>
        </form>

        <div className="blu-card overflow-hidden lg:col-span-8">
          <div className="border-b border-blu-border px-6 py-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-blu-charcoal">Scheduled &amp; Open Slots ({slots.length})</h2>
            <span className="text-xs text-blu-inkMuted">Auto-saved locally</span>
          </div>
          <div className="divide-y divide-blu-border">
            {slots.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div>
                  <div className="flex items-center gap-3 text-xs font-semibold text-blu-inkMuted">
                    <span className="inline-flex items-center gap-1 text-blu-charcoal">
                      <Calendar className="h-3.5 w-3.5 text-blu-electric" /> {s.date}
                    </span>
                    <span className="inline-flex items-center gap-1 text-blu-charcoal">
                      <Clock className="h-3.5 w-3.5 text-blu-electric" /> {s.time}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-blu-charcoal">{s.service}</div>
                  <div className="text-xs text-blu-inkSecondary">{s.client}</div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={s.status}
                    onChange={(e) =>
                      setSlots((p) =>
                        p.map((x) =>
                          x.id === s.id
                            ? { ...x, status: e.target.value as SlotRow['status'] }
                            : x
                        )
                      )
                    }
                    className="rounded-lg border border-blu-borderStrong bg-white px-2.5 py-1.5 text-xs font-semibold text-blu-charcoal"
                  >
                    <option value="open">Open</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button
                    onClick={() => setSlots((p) => p.filter((x) => x.id !== s.id))}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      </ToolAuthGate>
    </ToolShell>
  );
}
