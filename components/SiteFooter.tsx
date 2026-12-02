import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Phone, MapPin, Instagram, ArrowUpRight, Clock } from 'lucide-react';
import { VENUE, VENUE_IMAGES } from '@/lib/venue-data';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#c89d54]/22 bg-[#0b0a09] text-[#f4efe6]">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-12 pb-16 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c89d54]">
              <Image
                src={VENUE_IMAGES.logoWhite}
                alt="Barrel House Bar & Kitchen"
                width={720}
                height={424}
                quality={82}
                sizes="(max-width: 640px) 180px, 240px"
                referrerPolicy="no-referrer"
                className="h-14 sm:h-20 w-auto object-contain select-none"
              />
            </Link>

            <p className="text-sm sm:text-base font-normal text-[#e8dfd1] leading-relaxed max-w-sm">
              {VENUE.tagline} Multi-cuisine dining, handcrafted cocktails, live sports screenings, and private celebrations on Bannerghatta Road.
            </p>

            <div className="flex items-center gap-4 pt-1">
              <a
                href={VENUE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] text-xs font-medium uppercase tracking-[0.12em] text-[#f4efe6] hover:text-[#dfb86c] transition-colors"
              >
                <Instagram className="h-4 w-4 text-[#c89d54]" />
                <span>{VENUE.instagramHandle}</span>
              </a>
            </div>
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c89d54]">
              Navigate
            </h3>
            <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-1 text-sm font-semibold text-[#e8dfd1]">
              <li>
                <Link href="/" className="inline-flex items-center min-h-[40px] hover:text-[#dfb86c] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="inline-flex items-center min-h-[40px] hover:text-[#dfb86c] transition-colors">
                  Food &amp; Bar Menu
                </Link>
              </li>
              <li>
                <Link href="/experiences" className="inline-flex items-center min-h-[40px] hover:text-[#dfb86c] transition-colors">
                  Experiences &amp; Gallery
                </Link>
              </li>
              <li>
                <Link href="/reservations" className="inline-flex items-center min-h-[40px] hover:text-[#dfb86c] transition-colors">
                  Table Reservations
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-flex items-center min-h-[40px] hover:text-[#dfb86c] transition-colors">
                  Contact &amp; Directions
                </Link>
              </li>
              <li>
                <Link href="/staff" className="inline-flex items-center min-h-[40px] hover:text-[#dfb86c] transition-colors">
                  Staff Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c89d54]">
              Reservations &amp; Hours
            </h3>
            <div className="space-y-3 text-sm text-[#e8dfd1]">
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-[#c89d54] shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-[#f4efe6]">{VENUE.workingDays}</p>
                  <p className="text-xs font-medium text-[#d8cfc0] mt-0.5">{VENUE.hoursNote}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-[#c89d54] shrink-0 mt-2.5" />
                <div className="space-y-0.5">
                  <a
                    href={VENUE.phoneHref}
                    className="inline-flex items-center min-h-[40px] font-medium text-[#f4efe6] hover:text-[#dfb86c] transition-colors tabular-nums"
                  >
                    {VENUE.phone}
                  </a>
                  <a
                    href={VENUE.altPhoneHref}
                    className="flex items-center min-h-[36px] text-xs font-medium text-[#d8cfc0] hover:text-[#f4efe6] transition-colors tabular-nums"
                  >
                    {VENUE.altPhone}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="sm:col-span-2 lg:col-span-3 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c89d54]">
              Visit Us
            </h3>
            <div className="flex items-start gap-2.5 text-sm font-normal text-[#e8dfd1]">
              <MapPin className="h-4 w-4 text-[#c89d54] shrink-0 mt-1" />
              <p className="leading-relaxed">{VENUE.address}</p>
            </div>
            <a
              href={VENUE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-bold uppercase tracking-[0.12em] text-[#c89d54] hover:text-[#f4efe6] transition-colors"
            >
              <span>Get Directions</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-[#c89d54]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 text-xs font-medium text-[#d8cfc0]/75 pr-10 sm:pr-0">
          <p>© 2026 Barrel House Bar &amp; Kitchen. All rights reserved.</p>
          <p>Designed &amp; Developed by x.max</p>
        </div>
      </div>
    </footer>
  );
}
