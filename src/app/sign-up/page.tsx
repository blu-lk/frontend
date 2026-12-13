'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Check, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/lib/auth';

function SignUpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = params.get('next') || '/account';
  const initialRole = params.get('role') === 'worker' ? 'worker' : 'user';
  const { register } = useAuth();

  const [role, setRole] = useState<'user' | 'worker'>(initialRole);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [doneMsg, setDoneMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const created = await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        user_type: role,
        contact_number: phone.trim() || undefined,
      });
      if (created?.api_token) {
        router.push(nextPath.startsWith('/') ? nextPath : '/account');
      } else {
        setDoneMsg('Account created. Check your email to verify, then sign in.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex-1 grid lg:grid-cols-12 bg-white">
      {/* Left 6 Cols: Clean Auth Form */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-[480px]">
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[#0F1115] sm:text-4xl">
            Create your Blu account
          </h1>
          <p className="mt-2 text-base text-[#4B5563]">
            Select whether you are joining as a Customer or a Worker.
          </p>

          {/* Integrated Sleek Customer / Worker Switcher */}
          <div className="mt-7 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F3F4F6] p-1.5">
            <button
              type="button"
              onClick={() => setRole('user')}
              className={`flex items-center justify-center gap-2.5 rounded-xl py-3 text-[15px] font-bold transition-all ${
                role === 'user'
                  ? 'bg-[#3769E8] text-white shadow-sm'
                  : 'text-[#4B5563] hover:text-[#0F1115]'
              }`}
            >
              <img
                src="/images/blu-customer-app.png"
                alt=""
                className="h-6 w-6 rounded-md object-cover"
              />
              Customer
            </button>
            <button
              type="button"
              onClick={() => setRole('worker')}
              className={`flex items-center justify-center gap-2.5 rounded-xl py-3 text-[15px] font-bold transition-all ${
                role === 'worker'
                  ? 'bg-[#0F1115] text-white shadow-sm'
                  : 'text-[#4B5563] hover:text-[#0F1115]'
              }`}
            >
              <img
                src="/images/blu-worker-app.png"
                alt=""
                className="h-6 w-6 rounded-md object-cover"
              />
              Worker
            </button>
          </div>

          {doneMsg && (
            <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0" /> {doneMsg}
            </div>
          )}
          {error && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-[#0F1115]">First name *</label>
              <input
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="blu-input mt-1.5"
                placeholder="First name"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-[#0F1115]">Last name *</label>
              <input
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="blu-input mt-1.5"
                placeholder="Last name"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-[#0F1115]">Email address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="blu-input mt-1.5"
                placeholder="you@example.com"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-[#0F1115]">Phone / WhatsApp</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+94 77 000 0000"
                className="blu-input mt-1.5"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-[#0F1115]">
                Password (minimum 8 characters) *
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="blu-input pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-[#6B7280] hover:text-[#0F1115]"
                  aria-label="Toggle password"
                >
                  {showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className={`w-full !py-4 !text-base ${
                  role === 'worker' ? 'blu-btn-dark' : 'blu-btn-primary'
                }`}
              >
                {submitting
                  ? 'Creating account...'
                  : role === 'worker'
                  ? 'Create Worker Account'
                  : 'Create Customer Account'}
              </button>
            </div>
          </form>

          <div className="mt-7 border-t border-[#E5E7EB] pt-6 text-center text-sm text-[#4B5563]">
            Already registered?{' '}
            <Link
              href={`/sign-in?role=${role}`}
              className="font-bold text-[#3769E8] hover:underline"
            >
              Sign in here
            </Link>
          </div>
        </div>
      </div>

      {/* Right 6 Cols: Full-Height Brand Photography Panel */}
      <div className="relative hidden lg:col-span-6 lg:block bg-[#0B0E14]">
        <img
          src={
            role === 'worker'
              ? '/images/editorial/indoor_lighting_installation_1.png'
              : '/images/blu-home-services-hero-v2.webp'
          }
          alt={role === 'worker' ? 'Join Blu as a Worker' : 'Book with Blu'}
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14] via-[#0B0E14]/45 to-transparent" />

        <div className="absolute inset-x-10 bottom-10 rounded-3xl border border-white/15 bg-[#0F1115]/85 p-8 text-white backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <img
              src={
                role === 'worker'
                  ? '/images/blu-worker-app.png'
                  : '/images/blu-customer-app.png'
              }
              alt=""
              className="h-14 w-14 rounded-2xl object-cover ring-1 ring-white/20"
            />
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#93B5FF]">
                {role === 'worker' ? 'Zero Monthly Listing Fee' : 'Free to Join'}
              </span>
              <h2 className="mt-0.5 text-2xl font-extrabold">
                {role === 'worker'
                  ? 'Start earning with verified local jobs.'
                  : 'Trusted pros for every room in your home.'}
              </h2>
            </div>
          </div>

          <ul className="mt-6 grid gap-2.5 text-sm text-[#E5E7EB] sm:grid-cols-2">
            {(role === 'worker'
              ? [
                  'Fast NIC & trade verification',
                  'Set your own coverage areas',
                  'Transparent PayHere payouts',
                  'Built-in Business Card & Quotes',
                ]
              : [
                  'Book AC, electrical, cleaning & more',
                  'Live availability time slots',
                  'Verified technician reviews',
                  'Sync saved Digital Tools in cloud',
                ]
            ).map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#3769E8]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="blu-container py-20 text-base text-[#6B7280]">Loading...</div>}>
      <SignUpForm />
    </Suspense>
  );
}
