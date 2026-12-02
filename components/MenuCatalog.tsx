'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { Search, SlidersHorizontal, ArrowUpRight, X } from 'lucide-react';
import { useMenu } from '@/hooks/use-menu';
import { BAR_CATEGORIES, FOOD_CATEGORIES } from '@/lib/menu-defaults';
import { VENUE_IMAGES } from '@/lib/venue-data';
import { FramedPhoto } from '@/components/FramedPhoto';
import { MagneticWrap } from '@/components/MagneticWrap';
import { ReserveTableButton } from '@/components/ReserveTableTransition';

type SectionFilter = 'all' | 'food' | 'bar';
type DietaryFilter = 'all' | 'veg' | 'non-veg';

function MenuCatalogSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading menu selections" className="space-y-12 sm:space-y-16">
      {[0, 1].map((groupIdx) => (
        <div key={groupIdx} className="space-y-5">
          <div className="flex items-baseline justify-between gap-4 border-b border-[#c89d54]/25 pb-3">
            <div className="h-8 sm:h-9 w-48 sm:w-64 rounded bh-skeleton" />
            <div className="h-4 w-24 rounded bh-skeleton" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {Array.from({ length: 4 }).map((_, cardIdx) => (
              <div
                key={cardIdx}
                className="border border-[#c89d54]/20 bg-[#141210] p-5 sm:p-6 flex items-start justify-between gap-4 sm:gap-6"
              >
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="h-3.5 w-12 rounded bh-skeleton" />
                    <div className="h-3.5 w-20 rounded bh-skeleton" />
                  </div>
                  <div className="h-5 sm:h-6 w-3/4 rounded bh-skeleton" />
                  <div className="space-y-1.5 pt-0.5">
                    <div className="h-3.5 w-full rounded bh-skeleton" />
                    <div className="h-3.5 w-5/6 rounded bh-skeleton" />
                  </div>
                </div>
                <div className="shrink-0 pt-1">
                  <div className="h-6 w-14 rounded bh-skeleton" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function MenuCatalog() {
  const shouldReduceMotion = useReducedMotion();
  const { items, isSyncedFromDb, loading } = useMenu();
  const [section, setSection] = useState<SectionFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const availableCategories = useMemo(() => {
    const baseCategories =
      section === 'food'
        ? [...FOOD_CATEGORIES]
        : section === 'bar'
        ? [...BAR_CATEGORIES]
        : [...FOOD_CATEGORIES, ...BAR_CATEGORIES];

    const dynamicSet = new Set(
      items
        .filter((item) => section === 'all' || item.section === section)
        .map((item) => item.category)
    );

    const ordered = baseCategories.filter((cat) => dynamicSet.has(cat));
    const extras = Array.from(dynamicSet).filter(
      (cat) => !ordered.includes(cat as never)
    );
    return ['All', ...ordered, ...extras];
  }, [items, section]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (section !== 'all' && item.section !== section) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (dietaryFilter === 'veg' && item.dietary !== 'veg') return false;
      if (
        dietaryFilter === 'non-veg' &&
        item.dietary !== 'non-veg' &&
        item.dietary !== 'egg'
      ) {
        return false;
      }
      if (featuredOnly && !item.featured) return false;
      if (q) {
        const match =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [items, section, selectedCategory, dietaryFilter, featuredOnly, searchQuery]);

  const groupedByCategory = useMemo(() => {
    const groups = new Map<string, typeof filteredItems>();
    for (const item of filteredItems) {
      const existing = groups.get(item.category) ?? [];
      existing.push(item);
      groups.set(item.category, existing);
    }
    return Array.from(groups.entries());
  }, [filteredItems]);

  const handleSectionChange = (next: SectionFilter) => {
    setSection(next);
    setSelectedCategory('All');
    if (next === 'bar') {
      setDietaryFilter('all');
    }
  };

  return (
    <div className="bg-[#0b0a09] text-[#f4efe6]">
      {/* Black & Antique Gold Menu Hero with Original Framed Bar Photo */}
      <section className="bg-[#0b0a09] border-b border-[#c89d54]/25">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.25, 1, 0.5, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#dfb86c]">
                Kitchen &amp; Bar
              </p>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.02em] leading-[1.06] text-[#f4efe6] [text-wrap:balance]">
                Flavours Without Boundaries.
              </h1>
              <p className="text-sm sm:text-base font-normal text-[#e4dbcc] leading-relaxed max-w-xl">
                Tandoor-roasted starters, coastal South Indian plates, comfort Continental mains, and chilled cocktails poured fresh at our Bannerghatta Road bar.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs">
                <span className="font-medium uppercase tracking-[0.14em] text-[#f4efe6]">
                  {isSyncedFromDb ? 'Live Kitchen Menu' : 'Curated Menu'}
                </span>
                <span aria-hidden="true" className="text-[#c89d54]">·</span>
                <span className="font-medium text-[#d8cfc0] tabular-nums">
                  {items.length} Selections
                </span>
                <span aria-hidden="true" className="text-[#c89d54]">·</span>
                <Link
                  href="/staff"
                  className="inline-flex items-center gap-1 font-semibold uppercase tracking-[0.14em] text-[#dfb86c] hover:text-[#f4efe6] transition-colors"
                >
                  <span>Staff Menu Manager</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>

            <div className="lg:col-span-6">
              <FramedPhoto
                src={VENUE_IMAGES.barCounter}
                alt="Illuminated bar counter and bottle display inside Barrel House Bar & Kitchen"
                kicker="The Bar Counter"
                caption="Craft cocktails, chilled draughts & classic pours served daily till 11:30 PM"
                aspectClass="aspect-[16/10]"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                variant="dark"
              />
            </div>
          </div>
        </div>
      </section>

      {/* High-Contrast Filter Toolbar (scrolls naturally on mobile, sticky on tablet/PC) */}
      <section className="md:sticky md:top-[74px] z-30 border-b border-[#c89d54]/25 bg-[#141210]/98">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-4 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
            {/* Segmented Section Control */}
            <div
              role="tablist"
              aria-label="Menu sections"
              className="grid grid-cols-3 sm:inline-flex items-center p-1 bg-[#0b0a09] border border-[#c89d54]/30 w-full sm:w-auto sm:self-start"
            >
              {(
                [
                  { id: 'all', label: 'All Menu' },
                  { id: 'food', label: 'Food Kitchen' },
                  { id: 'bar', label: 'Bar & Drinks' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={section === tab.id}
                  type="button"
                  onClick={() => handleSectionChange(tab.id)}
                  className={`min-h-[44px] px-2 sm:px-4 py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] sm:tracking-[0.1em] whitespace-nowrap text-center transition-colors cursor-pointer ${
                    section === tab.id
                      ? 'bg-[#c89d54] text-[#0b0a09]'
                      : 'text-[#f4efe6] hover:text-[#dfb86c]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search & Secondary Filters */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="relative w-full sm:w-64 sm:flex-1 min-w-0">
                <Search className="h-4 w-4 text-[#c89d54] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dishes or drinks..."
                  aria-label="Search dishes or drinks"
                  className="w-full h-11 pl-9 pr-11 bg-[#0b0a09] border border-[#c89d54]/35 text-sm text-[#f4efe6] placeholder:text-[#d8cfc0]/65 focus:outline-none focus:border-[#dfb86c]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#f4efe6] hover:text-[#dfb86c] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                {section !== 'bar' && (
                  <div className="inline-flex items-center p-1 bg-[#0b0a09] border border-[#c89d54]/30">
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'veg', label: 'Veg' },
                        { id: 'non-veg', label: 'Non-Veg' },
                      ] as const
                    ).map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDietaryFilter(d.id)}
                        className={`min-h-[36px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          dietaryFilter === d.id
                            ? 'bg-[#f4efe6] text-[#0b0a09]'
                            : 'text-[#f4efe6] hover:text-[#dfb86c]'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setFeaturedOnly((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] h-11 px-4 text-xs font-semibold uppercase tracking-[0.08em] border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    featuredOnly
                      ? 'border-[#c89d54] bg-[#c89d54] text-[#0b0a09]'
                      : 'border-[#c89d54]/35 bg-[#0b0a09] text-[#f4efe6] hover:border-[#dfb86c]'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>House Picks</span>
                </button>
              </div>
            </div>
          </div>

          {/* Category Horizontal Rail */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar touch-pan-x">
            {loading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className="h-[44px] w-24 sm:w-28 shrink-0 border border-[#c89d54]/20 bh-skeleton"
                />
              ))
            ) : (
              availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] px-3.5 py-2 text-xs whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'border-[#c89d54] bg-[#f4efe6] text-[#0b0a09] font-semibold'
                      : 'border-[#c89d54]/28 bg-[#0b0a09] text-[#f4efe6] font-medium hover:border-[#c89d54]'
                  }`}
                >
                  {cat}
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      {/* High-Contrast Menu Listings */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-16">
        {loading ? (
          <MenuCatalogSkeleton />
        ) : groupedByCategory.length === 0 ? (
          <div className="border border-[#c89d54]/35 bg-[#141210] p-8 sm:p-12 text-center space-y-4">
            <p className="text-2xl sm:text-3xl font-semibold text-[#f4efe6]">
              No matching dishes or beverages found
            </p>
            <p className="text-sm font-normal text-[#e4dbcc]">
              Try clearing your search filter or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSection('all');
                setSelectedCategory('All');
                setDietaryFilter('all');
                setFeaturedOnly(false);
                setSearchQuery('');
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12 sm:space-y-16">
            {groupedByCategory.map(([categoryName, categoryItems]) => (
              <div key={categoryName} className="space-y-5">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#c89d54]/35 pb-3">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] text-[#f4efe6]">
                    {categoryName}
                  </h2>
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#dfb86c] tabular-nums shrink-0">
                    {categoryItems.length}{' '}
                    {categoryItems.length === 1 ? 'selection' : 'selections'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  {categoryItems.map((item) => (
                    <article
                      key={item.id}
                      className={`border border-[#c89d54]/25 hover:border-[#c89d54]/55 transition-colors bg-[#141210] p-4 sm:p-6 flex items-start justify-between gap-3.5 sm:gap-6 ${
                        !item.available ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                          <span className="text-[#f4efe6]">
                            {item.dietary === 'veg'
                              ? 'Veg'
                              : item.dietary === 'non-veg'
                              ? 'Non-Veg'
                              : item.dietary === 'egg'
                              ? 'Contains Egg'
                              : 'Bar'}
                          </span>
                          {item.featured && (
                            <>
                              <span aria-hidden="true" className="text-[#c89d54]">·</span>
                              <span className="text-[#dfb86c]">
                                House Pick
                              </span>
                            </>
                          )}
                          {!item.available && (
                            <>
                              <span aria-hidden="true" className="text-[#c89d54]">·</span>
                              <span className="text-rose-300">
                                Sold Out Today
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="text-lg sm:text-xl font-semibold text-[#f4efe6] leading-snug">
                          {item.name}
                        </h3>

                        {item.description && (
                          <p className="text-sm font-normal text-[#e4dbcc] leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="shrink-0 pt-1 text-right">
                        <span className="text-lg sm:text-xl font-semibold text-[#dfb86c] tabular-nums">
                          ₹{item.price}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Framed Dining Spaces Strip */}
        <div className="mt-14 sm:mt-16 pt-10 border-t border-[#c89d54]/25 grid grid-cols-1 md:grid-cols-2 gap-6">
          <FramedPhoto
            src={VENUE_IMAGES.muralCourtyard}
            alt="Skylit mural courtyard dining area at Barrel House"
            kicker="Courtyard Dining"
            caption="Double-height skylit hall ideal for lunch groups & dinner gatherings"
            aspectClass="aspect-[16/10]"
            sizes="(max-width: 768px) 100vw, 50vw"
            variant="dark"
          />
          <FramedPhoto
            src={VENUE_IMAGES.goldWallPortrait}
            alt="Warm booth seating beside the illuminated golden Barrel House wall"
            kicker="Lounge & Booths"
            caption="Intimate evening seating for cocktails, small plates & late conversations"
            aspectClass="aspect-[16/10]"
            sizes="(max-width: 768px) 100vw, 50vw"
            variant="dark"
            delay={0.08}
          />
        </div>

        {/* Menu Advisory & Reservation CTA */}
        <div className="mt-10 sm:mt-12 pt-8 border-t border-[#c89d54]/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <p className="text-xs sm:text-sm font-normal text-[#e4dbcc] max-w-xl leading-relaxed">
            Menu items, seasonal pours, and prices are updated directly by the Barrel House floor team and are subject to daily availability and applicable taxes.
          </p>
          <MagneticWrap className="w-full sm:w-auto">
            <ReserveTableButton variant="gold" className="w-full sm:w-auto">
              Reserve Your Table
            </ReserveTableButton>
          </MagneticWrap>
        </div>
      </section>
    </div>
  );
}
