'use client';

import { useState } from 'react';
import Link from 'next/link';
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

export default function ContactPage() {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_no: '',
    subject: 'Professional Profile & Verification',
    user_message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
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
        subject: 'Professional Profile & Verification',
        user_message: '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white py-12 lg:py-16">
      <div className="blu-container">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#3769E8]">
            Contact Blu Sri Lanka
          </p>
          <h1 className="mt-2.5 text-4xl font-extrabold tracking-[-0.03em] text-[#0F1115] sm:text-5xl">
            How can we help you today?
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
            Reach out to our Colombo team for professional profile support, NVQ and identity
            verification queries, employer partnerships, or PDPA privacy requests.
          </p>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Direct Contact Channels */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3769E8]/10 text-[#3769E8]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Phone &amp; Helpline
                  </div>
                  <a
                    href="tel:+94777934540"
                    className="mt-1 block text-base font-bold text-[#0F1115] hover:text-[#3769E8]"
                  >
                    +94 777 934 540
                  </a>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    Direct support for skilled professionals, employers, and verification inquiries.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    WhatsApp Support
                  </div>
                  <a
                    href="https://wa.me/94777934540"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-base font-bold text-[#0F1115] hover:text-[#3769E8]"
                  >
                    Chat on WhatsApp
                  </a>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    Fastest option for onboarding help, verification questions, and employer inquiries.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FB] p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F1115] text-white">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                    Email Support
                  </div>
                  <a
                    href="mailto:support@blu.lk"
                    className="mt-1 block text-base font-bold text-[#0F1115] hover:text-[#3769E8]"
                  >
                    support@blu.lk
                  </a>
                  <p className="mt-0.5 text-xs text-[#6B7280]">
                    Typical response time: under 4 business hours.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-sm text-[#0F1115]">
                <Clock className="h-4 w-4 text-[#3769E8]" />
                <span>
                  <strong>Hours:</strong> Mon to Sun, 8:00 AM to 8:00 PM (IST)
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[#0F1115]">
                <MapPin className="h-4 w-4 text-[#3769E8]" />
                <span>
                  <strong>Coverage:</strong> Colombo, Gampaha, Kandy, Galle &amp; Islandwide
                </span>
              </div>
              <div className="border-t border-[#E5E7EB] pt-3 text-xs text-[#6B7280]">
                Hiring skilled technicians for your company?{' '}
                <Link href="/employers" className="font-semibold text-[#0055FF] hover:underline">
                  Register Employer Interest
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#E5E7EB] bg-white p-8 shadow-blu-soft">
              <h2 className="text-xl font-extrabold text-[#0F1115]">Send us a message</h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Include your Blu profile URL or account email so our team can assist quickly.
              </p>

              {done && (
                <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  Message sent successfully. Our team will reply shortly.
                </div>
              )}
              {error && (
                <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-[#0F1115]">First Name *</label>
                  <input
                    required
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder="First name"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#0F1115]">Last Name *</label>
                  <input
                    required
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder="Last name"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#0F1115]">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder="you@domain.com"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#0F1115]">Phone / WhatsApp</label>
                  <input
                    value={form.phone_no}
                    onChange={(e) => setForm({ ...form, phone_no: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder="+94 77 000 0000"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#0F1115]">Topic *</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="blu-input mt-1.5"
                  >
                    <option>Professional Profile &amp; Verification</option>
                    <option>Employer Partnership &amp; Hiring</option>
                    <option>Trade Toolkit Feedback</option>
                    <option>Privacy &amp; Data Request (PDPA)</option>
                    <option>Legacy Account Inquiry</option>
                    <option>General Inquiry</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#0F1115]">Message *</label>
                  <textarea
                    required
                    rows={5}
                    value={form.user_message}
                    onChange={(e) => setForm({ ...form, user_message: e.target.value })}
                    className="blu-input mt-1.5"
                    placeholder="Tell us how we can help..."
                  />
                </div>
                <div className="sm:col-span-2 pt-1">
                  <button type="submit" disabled={submitting} className="blu-btn-primary w-full !py-3.5">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Sending Message...' : 'Send Message'}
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
