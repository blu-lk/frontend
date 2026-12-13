'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function GsapHomeStage({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    // Choreographed Hero Entrance (never alters scroll position or traps scroll momentum)
    const heroEls = root.querySelectorAll<HTMLElement>('.gsap-hero');
    if (heroEls.length > 0) {
      gsap.fromTo(
        heroEls,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }

    // Native IntersectionObserver + GSAP reveals: zero ScrollTrigger scrub lag or stuck opacity
    if (typeof IntersectionObserver === 'undefined') return;

    const revealTargets = Array.from(root.querySelectorAll<HTMLElement>('[data-gsap-reveal]'));
    const staggerTargets = Array.from(root.querySelectorAll<HTMLElement>('[data-gsap-stagger]'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          observer.unobserve(el);

          if (el.hasAttribute('data-gsap-stagger')) {
            const kids = el.querySelectorAll<HTMLElement>(':scope > *');
            gsap.fromTo(
              kids,
              { y: 18, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.05,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              }
            );
          } else {
            gsap.fromTo(
              el,
              { y: 22, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                ease: 'power2.out',
                clearProps: 'transform,opacity',
              }
            );
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.04 }
    );

    [...revealTargets, ...staggerTargets].forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.96) {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
