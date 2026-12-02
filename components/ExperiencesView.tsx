'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  CELEBRATION_TYPES,
  EXPERIENCES_LIST,
  GALLERY_ITEMS,
  VENUE_IMAGES,
} from '@/lib/venue-data';
import { FramedPhoto } from '@/components/FramedPhoto';
import { MagneticWrap } from '@/components/MagneticWrap';
import { ReserveTableButton } from '@/components/ReserveTableTransition';

const GALLERY_CATEGORIES = [
  'All',
  'Interiors',
  'Ambience',
  'Sports & Events',
  'Beverages & Bar',
  'Outdoor & Facade',
] as const;

function GalleryGridSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading venue gallery"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="p-2 sm:p-2.5 bg-[#0b0a09] border border-[#c89d54]/40"
        >
          <div className="aspect-[4/3] w-full bh-skeleton border border-[#c89d54]/20" />
          <div className="px-2 pt-3 pb-1.5 flex items-end justify-between gap-3">
            <div className="space-y-2 flex-1">
              <div className="h-3 w-20 rounded bh-skeleton" />
              <div className="h-5 w-3/4 rounded bh-skeleton" />
            </div>
            <div className="h-8 w-8 rounded-full bh-skeleton shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ExperiencesView() {
  const shouldReduceMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [loadedPhotos, setLoadedPhotos] = useState<Record<string, boolean>>({});
  const [galleryReady, setGalleryReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setGalleryReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const filteredGallery = useMemo(() => {
    if (activeCategory === 'All') return [...GALLERY_ITEMS];
    return GALLERY_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredGallery.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredGallery.length) % filteredGallery.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredGallery.length]);

  const activePhoto =
    lightboxIndex !== null ? filteredGallery[lightboxIndex] : null;

  return (
    <div className="bg-[#0b0a09] text-[#f4efe6]">
      {/* Hero with Original Framed Courtyard Photo */}
      <section className="bg-[#0b0a09] border-b border-[#c89d54]/25">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-16 border-b border-[#c89d54]/18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.25, 1, 0.5, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#dfb86c]">
                Experiences &amp; Celebrations
              </p>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.02em] leading-[1.06] text-[#f4efe6] [text-wrap:balance]">
                More Than a Meal. It&apos;s a Mood.
              </h1>
              <p className="text-sm sm:text-base font-normal text-[#e4dbcc] leading-relaxed max-w-xl">
                Match-day screenings under our skylit mural courtyard, intimate anniversary dinners, and lively corporate mixers across three distinct seating zones.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 pt-1">
                <MagneticWrap className="w-full sm:w-auto">
                  <ReserveTableButton variant="gold" className="w-full sm:w-auto">
                    Reserve Table
                  </ReserveTableButton>
                </MagneticWrap>
                <Link
                  href="/contact?subject=Private%20Event%20Inquiry"
                  className="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[44px] px-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#dfb86c] hover:text-[#f4efe6] transition-colors py-2 whitespace-nowrap"
                >
                  <span>Plan a Private Event</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <FramedPhoto
                src={VENUE_IMAGES.muralCourtyard}
                alt="Barrel House Bar & Kitchen cosmic mural courtyard and dining hall"
                kicker="Central Courtyard"
                caption="Skylit double-height hall, lush indoor greenery & vibrant mural backdrop"
                aspectClass="aspect-[16/10]"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                variant="dark"
              />
            </div>
          </div>
        </div>

        {/* Numbered Experiences Grid */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-10 sm:gap-y-12">
            {EXPERIENCES_LIST.map((exp) => (
              <div
                key={exp.number}
                className="border-t border-[#c89d54]/35 pt-6 space-y-3"
              >
                <span className="text-2xl sm:text-3xl font-bold text-[#dfb86c] tabular-nums block">
                  {exp.number}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.015em] text-[#f4efe6]">
                  {exp.title}
                </h2>
                <p className="text-sm font-normal text-[#e4dbcc] leading-relaxed">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Warm Ivory Stage: Celebrations & Gallery (#f4efe6) */}
      <div className="bg-[#f4efe6] text-[#0b0a09]">
        {/* Celebrations & Private Events */}
        <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 border-b border-[#0b0a09]/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
              className="lg:col-span-5 space-y-5"
            >
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8c6a2b]">
                Events &amp; Private Gatherings
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.08] tracking-[-0.02em] text-[#0b0a09] [text-wrap:balance]">
                Every Occasion Deserves a Celebration.
              </h2>
              <p className="text-sm sm:text-base font-normal text-[#29241e] leading-relaxed">
                Bring your people. We&apos;ll bring the food, drinks, and atmosphere. Our mezzanine deck and courtyard tables accommodate everything from intimate family milestones to full corporate team outings.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 pt-2">
                <MagneticWrap className="w-full sm:w-auto">
                  <Link
                    href="/contact?subject=Private%20Event%20Inquiry"
                    className="inline-flex items-center justify-center w-full sm:w-auto min-h-[44px] px-7 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#0b0a09] text-[#f4efe6] hover:bg-[#c89d54] hover:text-[#0b0a09] transition-colors whitespace-nowrap"
                  >
                    Plan an Event
                  </Link>
                </MagneticWrap>
                <ReserveTableButton variant="outline" className="w-full sm:w-auto">
                  <span>Reserve Group Table</span>
                  <ArrowUpRight className="h-4 w-4" />
                </ReserveTableButton>
              </div>
            </motion.div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CELEBRATION_TYPES.map((type, i) => (
                <Link
                  key={type}
                  href={`/contact?subject=${encodeURIComponent(type)}`}
                  aria-label={`Inquire about ${type}`}
                  className="group border border-[#0b0a09]/18 bg-[#ffffff]/70 hover:border-[#8c6a2b] transition-colors p-5 min-h-[76px] flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#8c6a2b] tabular-nums block mb-1">
                      0{i + 1}
                    </span>
                    <h3 className="text-lg sm:text-xl font-semibold text-[#0b0a09]">
                      {type}
                    </h3>
                  </div>
                  <span
                    aria-hidden="true"
                    className="text-[#0b0a09] group-hover:text-[#8c6a2b] transition-colors p-2 shrink-0"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery — Original Photos in Proper Matting Board & Gold Frame */}
        <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-10">
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8c6a2b]">
                Gallery
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.02em] text-[#0b0a09]">
                A Little Taste of the Good Life.
              </h2>
            </div>

            <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 touch-pan-x">
              {GALLERY_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`px-3.5 py-2 min-h-[44px] text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCategory === category
                      ? 'border-[#0b0a09] bg-[#0b0a09] text-[#f4efe6]'
                      : 'border-[#0b0a09]/25 bg-[#ffffff]/70 text-[#0b0a09] hover:border-[#0b0a09]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {!galleryReady ? (
            <GalleryGridSkeleton />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGallery.map((photo, index) => {
                const isPhotoLoaded = Boolean(loadedPhotos[photo.id]);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className="group p-2 sm:p-2.5 bg-[#0b0a09] border border-[#c89d54]/55 hover:border-[#c89d54] text-left cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0a09]"
                    style={{
                      boxShadow: '0 14px 30px rgba(11, 10, 9, 0.16)',
                    }}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141210] border border-[#c89d54]/30">
                      {!isPhotoLoaded && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bh-skeleton"
                        />
                      )}
                      <Image
                        src={photo.src}
                        alt={photo.title}
                        fill
                        quality={82}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        referrerPolicy="no-referrer"
                        onLoad={() =>
                          setLoadedPhotos((prev) =>
                            prev[photo.id] ? prev : { ...prev, [photo.id]: true }
                          )
                        }
                        className={`object-cover card-zoom transition-opacity duration-300 ${
                          isPhotoLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    </div>

                    <div className="px-2 pt-3 pb-1.5 flex items-end justify-between gap-3 text-[#f4efe6]">
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#dfb86c] mb-0.5">
                          {photo.category}
                        </p>
                        <h3 className="text-base sm:text-lg font-semibold leading-snug">
                          {photo.title}
                        </h3>
                      </div>
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#c89d54] text-[#dfb86c] shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          initial={shouldReduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#0b0a09]/95 flex items-center justify-center p-3 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
            className="relative max-w-5xl w-full max-h-[92svh] overflow-y-auto border border-[#c89d54]/55 bg-[#141210] p-2 sm:p-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-[#c89d54]/25">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.14em] text-[#dfb86c]">
                  {activePhoto.category}
                </p>
                <h3 className="text-base sm:text-lg font-semibold text-[#f4efe6] truncate">
                  {activePhoto.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightboxIndex(null)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0 text-[#f4efe6] hover:text-[#dfb86c] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-[#0b0a09] border-x border-[#c89d54]/20">
              <Image
                src={activePhoto.src}
                alt={activePhoto.title}
                fill
                priority
                quality={85}
                sizes="95vw"
                referrerPolicy="no-referrer"
                className="object-contain"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3 sm:px-4 py-3 border-t border-[#c89d54]/25 text-xs text-[#e4dbcc]">
              <p className="leading-relaxed">{activePhoto.caption}</p>
              <div className="flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filteredGallery.length) %
                        filteredGallery.length
                    )
                  }
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#c89d54]/30 hover:border-[#dfb86c] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)
                  }
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#c89d54]/30 hover:border-[#dfb86c] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
