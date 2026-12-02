'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, Phone, MapPin } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { usePathname, useRouter } from 'next/navigation';
import { VENUE, VENUE_IMAGES } from '@/lib/venue-data';
import { MagneticWrap } from '@/components/MagneticWrap';
import { ReserveTableButton } from '@/components/ReserveTableTransition';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/experiences', label: 'Experiences' },
  { href: '/contact', label: 'Contact' },
  { href: '/staff', label: 'Staff' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const mobileOpen = openOnPath === pathname;
  const lastPrefetchedAtRef = useRef<Record<string, number>>({});

  const prefetchDestination = useCallback(
    (href: string) => {
      const cleanPath =
        pathname.length > 1 && pathname.endsWith('/')
          ? pathname.slice(0, -1)
          : pathname;
      const cleanHref =
        href.length > 1 && href.endsWith('/') ? href.slice(0, -1) : href;
      if (cleanPath === cleanHref) return;
      const now = Date.now();
      const prev = lastPrefetchedAtRef.current[cleanHref] ?? 0;
      if (now - prev < 8000) return;
      lastPrefetchedAtRef.current[cleanHref] = now;
      router.prefetch(href);
    },
    [pathname, router]
  );

  useEffect(() => {
    for (const link of NAV_LINKS) {
      router.prefetch(link.href);
    }
    router.prefetch('/reservations');
  }, [router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenOnPath(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#c89d54]/25 bg-[#0b0a09]/96 backdrop-blur-sm">
      <div className="mx-auto flex h-16 md:h-[74px] max-w-[1440px] items-center justify-between gap-3 sm:gap-6 lg:gap-8 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Menu Trigger (Mobile/Tablet) + Transparent White Barrel House Logo */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setOpenOnPath(mobileOpen ? null : pathname)}
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] -ml-2 text-[#f4efe6] hover:text-[#dfb86c] transition-colors cursor-pointer shrink-0"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <span
                aria-hidden="true"
                className="block w-6 h-[11px] border-t-[1.5px] border-b-[1.5px] border-current"
              />
            )}
          </button>

          <Link
            href="/"
            prefetch={true}
            onMouseEnter={() => prefetchDestination('/')}
            onFocus={() => prefetchDestination('/')}
            onTouchStart={() => prefetchDestination('/')}
            aria-label="Barrel House Bar & Kitchen home"
            className="inline-flex items-center shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c89d54] transition-opacity duration-200 hover:opacity-90"
          >
            <Image
              src={VENUE_IMAGES.logoWhite}
              alt="Barrel House Bar & Kitchen"
              width={720}
              height={424}
              priority
              quality={95}
              sizes="(max-width: 640px) 150px, 240px"
              referrerPolicy="no-referrer"
              className="h-10 sm:h-12 md:h-[54px] w-auto object-contain select-none"
            />
          </Link>
        </div>

        {/* Zone 2: High-Legibility Navigation Links (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 xl:gap-9"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={true}
                onMouseEnter={() => prefetchDestination(link.href)}
                onFocus={() => prefetchDestination(link.href)}
                onTouchStart={() => prefetchDestination(link.href)}
                className={`relative py-2 text-xs xl:text-[13px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c89d54] ${
                  active
                    ? 'text-[#dfb86c]'
                    : 'text-[#f4efe6] hover:text-[#dfb86c]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#c89d54]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Antique Gold Primary CTA */}
        <div
          className="flex items-center shrink-0"
          onMouseEnter={() => prefetchDestination('/reservations')}
          onFocus={() => prefetchDestination('/reservations')}
          onTouchStart={() => prefetchDestination('/reservations')}
        >
          <MagneticWrap>
            <ReserveTableButton variant="header">
              <span className="sm:hidden">Reserve</span>
              <span className="hidden sm:inline">Reserve Table</span>
            </ReserveTableButton>
          </MagneticWrap>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
            className="lg:hidden border-t border-[#c89d54]/22 bg-[#0b0a09] px-4 sm:px-6 py-6 space-y-6 max-h-[calc(100svh-4rem)] overflow-y-auto"
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col divide-y divide-[#c89d54]/14"
            >
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    prefetch={true}
                    onMouseEnter={() => prefetchDestination(link.href)}
                    onFocus={() => prefetchDestination(link.href)}
                    onTouchStart={() => prefetchDestination(link.href)}
                    onClick={() => setOpenOnPath(null)}
                    className={`flex items-center justify-between min-h-[48px] text-sm font-semibold uppercase tracking-[0.14em] transition-colors ${
                      active ? 'text-[#dfb86c]' : 'text-[#f4efe6]'
                    }`}
                  >
                    <span>{link.label}</span>
                    <span className="text-xs text-[#c89d54]/70">/</span>
                  </Link>
                );
              })}
            </nav>

            <div
              onMouseEnter={() => prefetchDestination('/reservations')}
              onTouchStart={() => prefetchDestination('/reservations')}
            >
              <ReserveTableButton
                variant="gold"
                onBeforeTrigger={() => setOpenOnPath(null)}
                className="min-h-[46px] w-full"
              >
                Reserve a Table
              </ReserveTableButton>
            </div>

            <div className="pt-3 border-t border-[#c89d54]/15 space-y-2 text-xs font-medium text-[#d8cfc0]">
              <a
                href={VENUE.phoneHref}
                className="flex items-center gap-2.5 min-h-[44px] text-[#f4efe6] font-medium"
              >
                <Phone className="h-4 w-4 text-[#c89d54]" />
                <span className="tabular-nums">{VENUE.phone}</span>
              </a>
              <div className="flex items-start gap-2.5 py-1">
                <MapPin className="h-4 w-4 text-[#c89d54] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{VENUE.shortAddress}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
