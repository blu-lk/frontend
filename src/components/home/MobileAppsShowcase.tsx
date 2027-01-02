'use client';

import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';

interface AppLinks {
  customer_android: string;
  customer_ios: string;
  provider_android: string;
  provider_ios: string;
}

function handlePointerMove(e: React.MouseEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export function MobileAppsShowcase({ appLinks }: { appLinks: AppLinks }) {
  return (
    <section
      id="mobile-apps"
      data-gsap-reveal
      className="bg-blu-charcoal py-24 text-white lg:py-32"
    >
      <div className="blu-container">
        <div className="grid gap-8 border-b border-blu-charcoal3 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-blu-sky">
              Blu Mobile Applications
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl">
              Two purpose-built apps. One calm platform.
            </h2>
          </div>
          <p className="text-base leading-relaxed text-blu-darkMuted lg:col-span-5">
            Download the Blu Customer App to book verified care for your home, or install the Blu
            Worker App to run your trade schedule on Apple iOS and Android.
          </p>
        </div>

        {/* Equal 50/50 Architectural Side-by-Side Showcase */}
        <div data-gsap-stagger className="mt-14 grid gap-8 lg:grid-cols-2">
          {/* LEFT 50%: BLU CUSTOMER APP */}
          <div
            onMouseMove={handlePointerMove}
            className="flex flex-col justify-between rounded-2xl border border-white/15 bg-blu-charcoal2 p-9 sm:p-12"
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4">
                <img
                  src="/images/blu-customer-app.png"
                  alt="Blu Customer App icon"
                  className="h-20 w-20 rounded-2xl object-cover shadow-2xl ring-1 ring-white/15"
                />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blu-sky">
                  01 / Customer App
                </span>
              </div>

              <h3 className="mt-8 font-display text-3xl font-semibold tracking-[-0.03em] text-white">
                Blu Customer App
              </h3>

              <p className="mt-4 text-[15.5px] leading-relaxed text-blu-darkSecondary">
                Designed for Sri Lankan households across Colombo, Gampaha, Kandy, and Galle.
                Discover verified specialists, inspect upfront LKR pricing, schedule home visits,
                and keep every receipt organized in one place.
              </p>

              <ul className="mt-7 space-y-3 border-t border-white/10 pt-6 text-sm text-blu-border">
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 shrink-0 text-blu-sky" />
                  Plumbing, electrical, AC servicing, cleaning &amp; home care
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 shrink-0 text-blu-sky" />
                  Verified technician profiles with clear rates
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 shrink-0 text-blu-sky" />
                  Built natively for Apple iOS and Google Android
                </li>
              </ul>
            </div>

            <div className="relative z-10 mt-10 border-t border-white/10 pt-8">
              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href={appLinks.customer_ios}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-xl border border-white/20 bg-black px-4 py-2.5 transition hover:border-white/60"
                >
                  <img
                    src="/images/appstore.webp"
                    alt="Download Blu Customer App on the Apple App Store"
                    className="h-8 w-auto"
                  />
                </a>
                <a
                  href={appLinks.customer_android}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-xl border border-white/20 bg-black px-4 py-2.5 transition hover:border-white/60"
                >
                  <img
                    src="/images/googleplay.webp"
                    alt="Get Blu Customer App on Google Play"
                    className="h-8 w-auto"
                  />
                </a>
              </div>
              <div className="mt-5">
                <Link
                  href="/sign-up?role=user"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blu-sky transition hover:text-white"
                >
                  Or create a Customer account on Web <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT 50%: BLU WORKER APP */}
          <div
            onMouseMove={handlePointerMove}
            className="flex flex-col justify-between rounded-2xl border border-white/15 bg-blu-charcoal2 p-9 sm:p-12"
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4">
                <img
                  src="/images/blu-worker-app.png"
                  alt="Blu Worker App icon"
                  className="h-20 w-20 rounded-2xl object-cover shadow-2xl ring-1 ring-white/15"
                />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-blu-darkMuted">
                  02 / Worker App
                </span>
              </div>

              <h3 className="mt-8 font-display text-3xl font-semibold tracking-[-0.03em] text-white">
                Blu Worker App
              </h3>

              <p className="mt-4 text-[15.5px] leading-relaxed text-blu-darkSecondary">
                Built for skilled independent technicians and organized service crews across Sri
                Lanka. Accept scheduled jobs in your preferred areas, control weekly availability,
                verify your credentials, and track earnings cleanly.
              </p>

              <ul className="mt-7 space-y-3 border-t border-white/10 pt-6 text-sm text-blu-border">
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 shrink-0 text-blu-sky" />
                  Direct local job bookings with zero listing fees
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 shrink-0 text-blu-sky" />
                  Schedule management, KYC verification &amp; customer reviews
                </li>
                <li className="flex items-center gap-3">
                  <Check className="h-4 w-4 shrink-0 text-blu-sky" />
                  Built natively for Apple iOS and Google Android
                </li>
              </ul>
            </div>

            <div className="relative z-10 mt-10 border-t border-white/10 pt-8">
              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href={appLinks.provider_ios}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-xl border border-white/20 bg-black px-4 py-2.5 transition hover:border-white/60"
                >
                  <img
                    src="/images/appstore.webp"
                    alt="Download Blu Worker App on the Apple App Store"
                    className="h-8 w-auto"
                  />
                </a>
                <a
                  href={appLinks.provider_android}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-xl border border-white/20 bg-black px-4 py-2.5 transition hover:border-white/60"
                >
                  <img
                    src="/images/googleplay.webp"
                    alt="Get Blu Worker App on Google Play"
                    className="h-8 w-auto"
                  />
                </a>
              </div>
              <div className="mt-5">
                <Link
                  href="/sign-up?role=worker"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition hover:text-blu-sky"
                >
                  Or register as a Professional on Web <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
