'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface AppLinks {
  customer_android: string;
  customer_ios: string;
  provider_android: string;
  provider_ios: string;
}

export function AppleAppsStage({ appLinks }: { appLinks: AppLinks }) {
  return (
    <section id="mobile-apps" className="bg-black py-28 text-white sm:py-36">
      <div className="blu-container">
        {/* Monumental Obsidian Apple Headline */}
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-white sm:text-6xl lg:text-[68px]">
            Two dedicated apps.
            <br />
            <span className="text-blu-inkMuted">Designed for calm.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-blu-darkMuted">
            Download the Blu Customer App to book verified home care, or get the Blu Worker App to
            run your trade business on Apple iOS and Google Android.
          </p>
        </div>

        {/* Pure Equal 50/50 Showcase with Prominent Store & Web Buttons */}
        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          {/* LEFT 50%: BLU CUSTOMER APP */}
          <div className="flex flex-col justify-between rounded-[32px] border border-white/[0.08] bg-[#111215] p-9 sm:p-12">
            <div>
              <div className="flex items-center gap-5">
                <img
                  src="/images/blu-customer-app.png"
                  alt="Blu Customer App"
                  className="h-20 w-20 rounded-[22px] object-cover shadow-2xl ring-1 ring-white/15"
                />
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2997FF]">
                    Customer App
                  </span>
                  <h3 className="mt-1 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                    Blu Customer App
                  </h3>
                </div>
              </div>

              <p className="mt-6 text-base leading-relaxed text-blu-darkMuted sm:text-[17px]">
                Book ID-verified technicians, inspect upfront Sri Lankan Rupee pricing, schedule
                visits across Colombo, Gampaha, Kandy, and Galle, and manage every receipt from one
                calm mobile experience.
              </p>
            </div>

            {/* Big, Commanding Apple App Store & Google Play Buttons */}
            <div className="mt-10 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <a
                  href={appLinks.customer_ios}
                  target="_blank"
                  rel="noreferrer"
                  className="blu-hover-lift group flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-blu-charcoal px-6 py-6 transition-[border-color,background-color] duration-150 hover:border-white/55 hover:bg-blu-charcoal2"
                >
                  <img
                    src="/images/appstore.webp"
                    alt="Download Blu Customer App on the App Store"
                    className="h-11 w-auto transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                  <span className="text-xs font-medium text-blu-darkMuted group-hover:text-white">
                    Apple iOS · iPhone &amp; iPad
                  </span>
                </a>

                <a
                  href={appLinks.customer_android}
                  target="_blank"
                  rel="noreferrer"
                  className="blu-hover-lift group flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-blu-charcoal px-6 py-6 transition-[border-color,background-color] duration-150 hover:border-white/55 hover:bg-blu-charcoal2"
                >
                  <img
                    src="/images/googleplay.webp"
                    alt="Get Blu Customer App on Google Play"
                    className="h-11 w-auto transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                  <span className="text-xs font-medium text-blu-darkMuted group-hover:text-white">
                    Google Android
                  </span>
                </a>
              </div>

              <Link
                href="/sign-up?role=user"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-blu-electric px-6 py-4 text-[15px] font-semibold text-white transition hover:bg-blu-electricHover"
              >
                Create a Customer Account on Web <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* RIGHT 50%: BLU WORKER APP */}
          <div className="flex flex-col justify-between rounded-[32px] border border-white/[0.08] bg-[#111215] p-9 sm:p-12">
            <div>
              <div className="flex items-center gap-5">
                <img
                  src="/images/blu-worker-app.png"
                  alt="Blu Worker App"
                  className="h-20 w-20 rounded-[22px] object-cover shadow-2xl ring-1 ring-white/15"
                />
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-blu-darkMuted">
                    Worker App
                  </span>
                  <h3 className="mt-1 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">
                    Blu Worker App
                  </h3>
                </div>
              </div>

              <p className="mt-6 text-base leading-relaxed text-blu-darkMuted sm:text-[17px]">
                Built for skilled independent technicians and service teams across Sri Lanka. Accept
                scheduled bookings in your service zones, organize weekly availability, verify your
                credentials, and track earnings cleanly.
              </p>
            </div>

            {/* Big, Commanding Apple App Store & Google Play Buttons */}
            <div className="mt-10 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <a
                  href={appLinks.provider_ios}
                  target="_blank"
                  rel="noreferrer"
                  className="blu-hover-lift group flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-blu-charcoal px-6 py-6 transition-[border-color,background-color] duration-150 hover:border-white/55 hover:bg-blu-charcoal2"
                >
                  <img
                    src="/images/appstore.webp"
                    alt="Download Blu Worker App on the App Store"
                    className="h-11 w-auto transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                  <span className="text-xs font-medium text-blu-darkMuted group-hover:text-white">
                    Apple iOS · iPhone &amp; iPad
                  </span>
                </a>

                <a
                  href={appLinks.provider_android}
                  target="_blank"
                  rel="noreferrer"
                  className="blu-hover-lift group flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-blu-charcoal px-6 py-6 transition-[border-color,background-color] duration-150 hover:border-white/55 hover:bg-blu-charcoal2"
                >
                  <img
                    src="/images/googleplay.webp"
                    alt="Get Blu Worker App on Google Play"
                    className="h-11 w-auto transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                  <span className="text-xs font-medium text-blu-darkMuted group-hover:text-white">
                    Google Android
                  </span>
                </a>
              </div>

              <Link
                href="/sign-up?role=worker"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-[15px] font-semibold text-blu-ink transition hover:bg-blu-iceSubtle"
              >
                Register as a Professional on Web <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
