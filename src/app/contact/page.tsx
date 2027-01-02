'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useLocale, useT } from '@/lib/i18n';
import { getSriLankanPhoneError } from '@/lib/phone';

const TOPIC_MAP: Record<string, string> = {
  'hardware-partner': 'Hardware Store / Trade Supplier Listing',
  employer: 'Employer Partnership & Hiring',
  verification: 'Professional Profile & Verification',
  toolkit: 'Trade Toolkit Feedback',
  privacy: 'Privacy & Data Request (PDPA)',
};

function ContactInner() {
  const tx = useT();
  const searchParams = useSearchParams();
  const { dict } = useLocale();
  const topicParam = searchParams.get('topic') || '';
  const initialSubject = TOPIC_MAP[topicParam] || 'Professional Profile & Verification';

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_no: '',
    subject: initialSubject,
    user_message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (topicParam && TOPIC_MAP[topicParam]) {
      setForm((prev) => ({ ...prev, subject: TOPIC_MAP[topicParam] }));
    }
  }, [topicParam]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const phoneErr = getSriLankanPhoneError(form.phone_no);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    setSubmitting(true);
    setError('');
    setDone(false);
    try {
      await apiFetch('/api/contact-us', {
        method: 'POST',
        token: null,
        body: JSON.stringify(form),
      });
      setDone(true);
      setForm({
        first_name: '',
        last_name: '',
        email: '',
        phone_no: '',
        subject: initialSubject,
        user_message: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : tx('Unable to send message right now.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white py-12 lg:py-16">
      <div className="blu-container">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blu-electric">
            {dict.pages?.contactEyebrow || 'Contact Blu Sri Lanka'}
          </p>
          <h1 className="mt-2.5 text-4xl font-extrabold tracking-[-0.03em] text-blu-ink sm:text-5xl">
            {dict.pages?.contactTitle || 'How can we help you today?'}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-blu-inkSecondary">
            {dict.pages?.contactSubtitle ||
              'Reach out to our Colombo team for professional profile support, NVQ and identity verification queries, hardware supplier listings, employer partnerships, or PDPA privacy requests.'}
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Direct Contact Channels */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-blu-border bg-blu-warm p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blu-electric/10 text-blu-electric">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blu-inkMuted">
                    {tx('Phone & Helpline')}
                  </div>
                  <a
                    href="tel:+94777934540"
                    className="mt-1 block text-base font-bold text-blu-ink hover:text-blu-electric"
                  >
                    +94 777 934 540
                  </a>
                  <p className="mt-0.5 text-xs text-blu-inkSecondary">
                    {tx('Direct support for skilled professionals, employers, and verification inquiries.')}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blu-border bg-blu-warm p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blu-inkMuted">
                    {tx('WhatsApp Support')}
                  </div>
                  <a
                    href="https://wa.me/94777934540"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-base font-bold text-blu-ink hover:text-blu-electric"
                  >
                    {tx('Chat on WhatsApp')}
                  </a>
                  <p className="mt-0.5 text-xs text-blu-inkSecondary">
                    {tx('Fastest option for onboarding help, verification questions, and employer inquiries.')}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blu-border bg-blu-warm p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blu-charcoal text-white">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blu-inkMuted">
                    {tx('Email Support')}
                  </div>
                  <a
                    href="mailto:support@blu.lk"
                    className="mt-1 block text-base font-bold text-blu-ink hover:text-blu-electric"
                  >
                    {tx('support@blu.lk')}
                  </a>
                  <p className="mt-0.5 text-xs text-blu-inkSecondary">
                    {tx('Typical response time: under 4 business hours.')}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-blu-border bg-white p-6">
              <div className="flex items-center gap-2.5 text-sm text-blu-ink">
                <Clock className="h-4 w-4 text-blu-electric" />
                <span>
                  <strong>{tx('Hours:')}</strong>{' '}{tx('Mon to Sun, 8:00 AM to 8:00 PM (IST)')}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-blu-ink">
                <MapPin className="h-4 w-4 text-blu-electric" />
                <span>
                  <strong>{tx('Coverage:')}</strong>{' '}{tx('Colombo, Gampaha, Kandy, Galle & Islandwide')}
                </span>
              </div>
              <div className="border-t border-blu-border pt-3 text-xs text-blu-inkSecondary">
                {tx('Hiring skilled technicians for your company?')}{' '}
                <Link href="/employers" className="font-semibold text-blu-electric hover:underline">
                  {tx('Register Employer Interest')}
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-blu-border bg-white p-8 shadow-blu-soft">
              <h2 className="text-xl font-extrabold text-blu-ink">{tx('Send us a message')}</h2>
              <p className="mt-1 text-xs text-blu-inkSecondary">
                {tx('Include your Blu profile URL, store location, or account email so our team can assist quickly.')}
              </p>

              {done && (
                <div role="status" aria-live="polite" className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {tx('Message sent successfully. Our team will reply shortly.')}
                </div>
              )}
              {error && (
                <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-first-name" className="text-xs font-bold text-blu-ink">
                    {tx('First Name *')}
                  </label>
                  <input
                    id="contact-first-name"
                    name="first_name"
                    autoComplete="given-name"
                    required
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder={tx('First name')}
                  />
                </div>
                <div>
                  <label htmlFor="contact-last-name" className="text-xs font-bold text-blu-ink">
                    {tx('Last Name *')}
                  </label>
                  <input
                    id="contact-last-name"
                    name="last_name"
                    autoComplete="family-name"
                    required
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder={tx('Last name')}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="text-xs font-bold text-blu-ink">
                    {tx('Email *')}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder="you@domain.com"
                  />
                </div>
                <div>
                  <label htmlFor="contact-phone" className="text-xs font-bold text-blu-ink">
                    {tx('Phone / WhatsApp')}
                  </label>
                  <input
                    id="contact-phone"
                    name="phone_no"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={form.phone_no}
                    onChange={(e) => setForm({ ...form, phone_no: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder="+94 77 000 0000"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="contact-topic" className="text-xs font-bold text-blu-ink">
                    {tx('Topic *')}
                  </label>
                  <select
                    id="contact-topic"
                    name="subject"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="blu-input mt-1.5"
                  >
                    <option>{tx('Professional Profile & Verification')}</option>
                    <option>{tx('Employer Partnership & Hiring')}</option>
                    <option>{tx('Hardware Store / Trade Supplier Listing')}</option>
                    <option>{tx('Trade Toolkit Feedback')}</option>
                    <option>{tx('Privacy & Data Request (PDPA)')}</option>
                    <option>{tx('Legacy Account Inquiry')}</option>
                    <option>{tx('General Inquiry')}</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="contact-message" className="text-xs font-bold text-blu-ink">
                    {tx('Message *')}
                  </label>
                  <textarea
                    id="contact-message"
                    name="user_message"
                    required
                    rows={5}
                    value={form.user_message}
                    onChange={(e) => setForm({ ...form, user_message: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder={tx('Tell us how we can help…')}
                  />
                </div>
                <div className="pt-1 sm:col-span-2">
                  <button type="submit" disabled={submitting} className="blu-btn-primary w-full !py-3.5">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {submitting ? tx('Sending Message…') : tx('Send Message')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-white" />}>
      <ContactInner />
    </Suspense>
  );
}
