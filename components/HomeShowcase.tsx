'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  MotionValue,
} from 'motion/react';
import { ArrowRight, ArrowUpRight, MapPin, Phone, Clock } from 'lucide-react';
import { VENUE, VENUE_IMAGES } from '@/lib/venue-data';
import { useMenu } from '@/hooks/use-menu';
import { SlatCanvas } from '@/components/SlatCanvas';
import { MagneticWrap } from '@/components/MagneticWrap';
import { HeroLights } from '@/components/HeroLights';

const PROLOGUE_PHRASES = [
  'WHERE GOOD FOOD',
  'MEETS GREAT SPIRITS',
  'AND THE EVENING GATHERS',
  'NEW STORIES, BARREL HOUSE',
  'OPENS A TABLE THAT NEVER CLOSES',
];

function ProloguePhrase({
  phrase,
  index,
  total,
  progress,
}: {
  phrase: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = (index / total) * 0.72;
  const end = Math.min(1, start + 0.25);
  const opacity = useTransform(progress, [start, end], [0.28, 1]);

  return (
    <motion.span style={{ opacity }} className="inline mr-[0.26em]">
      {phrase}
    </motion.span>
  );
}

const SHOWCASE_CARDS = [
  {
    title: 'Multi-Cuisine & Bar',
    subtitle: '11 food chapters & craft cocktails',
    href: '/menu',
    image: VENUE_IMAGES.goldWallPortrait,
    alt: 'Illuminated golden Barrel House logo feature wall and lounge booth',
    offsetClass: 'lg:mt-0',
  },
  {
    title: 'Live Sports & Ambience',
    subtitle: 'Big-screen matches & courtyard vibe',
    href: '/experiences',
    image: VENUE_IMAGES.sportsScreen,
    alt: 'Live cricket sports screening inside Barrel House Bar & Kitchen',
    offsetClass: 'lg:mt-14',
  },
  {
    title: 'Mezzanine & Celebrations',
    subtitle: 'Birthdays, reunions & corporate mixers',
    href: '/reservations',
    image: VENUE_IMAGES.mezzanine,
    alt: 'Double-height mezzanine seating overlooking the central fountain',
    offsetClass: 'lg:mt-4',
  },
];

export function HomeShowcase() {
  const shouldReduceMotion = useReducedMotion();
  const { items } = useMenu();

  const heroAreaRef = useRef<HTMLDivElement | null>(null);
  const prologueRef = useRef<HTMLElement | null>(null);
  const [leaks, setLeaks] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const handleBarrelClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLeaks((prev) => [...prev, { id: Date.now(), x, y }]);
  };

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroAreaRef,
    offset: ['start start', 'end end'],
  });

  const { scrollYProgress: prologueProgress } = useScroll({
    target: prologueRef,
    offset: ['start 75%', 'end 65%'],
  });

  const heroScale = useTransform(
    heroProgress,
    [0.15, 0.95],
    [1, 1]
  );
  const heroOverlayOpacity = useTransform(
    heroProgress,
    [0.25, 0.75],
    shouldReduceMotion ? [1, 1] : [1, 0.2]
  );

  const barrelY = useTransform(
    prologueProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [44, -26]
  );
  const barrelRotate = useTransform(
    prologueProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-2.4, 1.4]
  );
  const barrelScale = useTransform(
    prologueProgress,
    [0, 0.5, 1],
    shouldReduceMotion ? [1, 1, 1] : [0.95, 1.03, 1]
  );

  const featuredFood = items
    .filter((i) => i.section === 'food' && i.available && i.featured)
    .slice(0, 4);
  const featuredBar = items
    .filter((i) => i.section === 'bar' && i.available && i.featured)
    .slice(0, 4);

  return (
    <div id="top" className="bg-[#0b0a09] text-[#f4efe6]">
      {/* ============================================================
          ACT 1: HERO (Black + Antique Gold + Warm Ivory)
      ============================================================ */}
      <section
        ref={heroAreaRef}
        className="relative bg-[#141210]"
      >


        {/* Responsive Hero Frame: adapts across Mobile, Tablet, and PC */}
        <div className="h-[72svh] min-h-[500px] sm:h-[78svh] lg:h-[calc(100svh-74px)] flex items-center justify-center overflow-hidden z-10">
          <div
            className="relative w-full h-full overflow-hidden bg-[#0b0a09]"
          >
            {/* Hero Feature Wall Image */}
            <Image
              src={VENUE_IMAGES.goldenFeatureWall}
              alt="Barrel House Bar & Kitchen golden circular emblem feature wall on Bannerghatta Road"
              fill
              priority
              quality={85}
              sizes="100vw"
              referrerPolicy="no-referrer"
              className="object-cover object-[50%_36%]"
            />

            {/* Realistic Animated Glowing Lights Layer (Only the 5 marked light fixtures glow) */}
            <HeroLights />

            {/* Measured Edge Scrim keeping ambient glow and bottom strip balanced */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(11,10,9,0.92) 0%, rgba(11,10,9,0.48) 22%, rgba(11,10,9,0.02) 52%, rgba(11,10,9,0.36) 100%)',
              }}
            />

            {/* Hero Overlay Content */}
            <motion.div
              style={{ opacity: heroOverlayOpacity }}
              className="relative z-10 h-full mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-5 sm:py-7 lg:py-8 flex flex-col justify-between"
            >
              <h1 className="sr-only font-extrabold">
                Barrel House Bar &amp; Kitchen — Good Food. Great Spirits. Better Company. Bannerghatta Road, Bengaluru.
              </h1>

              {/* Top Location Marker */}
              <div className="flex items-center justify-between gap-4">
                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.15, ease: [0.25, 1, 0.5, 1] }}
                  className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em] text-[#dfb86c]"
                >
                  Bannerghatta Road · Bengaluru
                </motion.p>
                <p className="hidden sm:block text-xs font-medium uppercase tracking-[0.16em] text-[#f4efe6]/85">
                  Open Daily · 12 PM – 11:30 PM
                </p>
              </div>

              {/* Lower Hero: 3-Col Strip */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 1, 0.5, 1] }}
                className="pt-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-0 text-center items-center border-t border-[#c89d54]/28 pt-3">
                  <div className="px-3 py-0.5">
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#dfb86c]">
                      Courtyard &amp; Lounge
                    </p>
                    <p className="text-xs font-medium text-[#f4efe6]/85 mt-0.5 hidden sm:block">
                      Near Royal Meenakshi Mall
                    </p>
                  </div>

                  <div className="px-3 py-0.5 sm:border-l sm:border-[#c89d54]/35">
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#dfb86c]">
                      Multi-Cuisine &amp; Bar
                    </p>
                    <p className="text-xs font-medium text-[#f4efe6]/85 mt-0.5 hidden sm:block">
                      Monday to Sunday
                    </p>
                  </div>

                  <div className="px-3 py-0.5 sm:border-l sm:border-[#c89d54]/35">
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#dfb86c]">
                      Sports &amp; Celebrations
                    </p>
                    <p className="text-xs font-medium text-[#f4efe6]/85 mt-0.5 hidden sm:block">
                      Live Screening &amp; Music
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============================================================
          ACT 2: PROLOGUE (Obsidian Black + Slat Oak Barrel + Ivory Quote)
      ============================================================ */}
      <section
        id="prologue"
        ref={prologueRef}
        className="relative min-h-[72vh] sm:min-h-[84vh] lg:min-h-[100vh] bg-[#0b0a09] text-[#f4efe6] overflow-hidden flex flex-col justify-between py-16 sm:py-24 lg:py-28"
      >
        {/* Recognizable 3-Barrel Pyramid in Signature Slat Lines Style with Dynamic Cinematic Animation */}
        <motion.div
          aria-hidden="true"
          style={{ y: barrelY, rotate: barrelRotate, scale: barrelScale }}
          className="absolute left-0 sm:left-4 lg:left-10 bottom-2 sm:bottom-4 lg:bottom-6 w-[88vw] max-w-[500px] sm:max-w-[580px] lg:max-w-[680px] aspect-square pointer-events-none will-change-transform z-0"
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 35, scale: 0.92 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 1.0, ease: [0.25, 1, 0.5, 1] }}
            className="relative w-full h-full flex items-center justify-center [perspective:1000px]"
          >
            {/* Atmospheric Warm Golden Backlight Radial Aura behind the barrels */}
            <div
              className="absolute inset-2 sm:inset-6 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 55%, rgba(223, 184, 108, 0.28) 0%, rgba(200, 157, 84, 0.12) 42%, rgba(200, 157, 84, 0.02) 70%, transparent 85%)',
              }}
            />

            {/* Dynamic 3D Floating, Tilt & Shimmer Wave Animation with Puncture & Liquid Flow Interaction */}
            <motion.div
              onClick={handleBarrelClick}
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: [0, -16, 0],
                      rotateZ: [-1, 1.4, -1],
                      rotateY: [-4, 4, -4],
                      scale: [1, 1.025, 1],
                    }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      duration: 7,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
              }
              className="relative w-[92%] h-[92%] flex items-center justify-center cursor-pointer pointer-events-auto group"
              style={{
                filter:
                  'drop-shadow(0 20px 35px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 32px rgba(223, 184, 108, 0.26))',
              }}
              title="Click anywhere on the barrels to puncture & pour golden liquid"
            >
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#141210]/95 border border-[#c89d54]/60 text-[#dfb86c] text-[10px] uppercase tracking-widest px-3 py-1 rounded-full pointer-events-none shadow-xl z-30 whitespace-nowrap">
                Tap barrel to puncture &amp; pour liquid
              </div>

              {leaks.map((leak) => (
                <div key={leak.id} className="absolute inset-0 pointer-events-none z-30">
                  {/* Puncture hole / dent */}
                  <div
                    className="absolute w-4 h-4 -ml-2 -mt-2 rounded-full bg-[#0b0a09] border-2 border-[#ffd700] shadow-[0_0_12px_#ffd700]"
                    style={{ left: `${leak.x}%`, top: `${leak.y}%` }}
                  />
                  {/* Flowing liquid stream */}
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: `${Math.max(20, 100 - leak.y)}%`, opacity: [0.4, 1, 0.85] }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="absolute w-2.5 -ml-1.25 bg-gradient-to-b from-[#fff1a8] via-[#ffd700] to-[#c89d54] rounded-full shadow-[0_0_16px_#ffd700]"
                    style={{ left: `${leak.x}%`, top: `${leak.y}%` }}
                  />
                  {/* Liquid splash / pool at base */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: [0.4, 1.4, 1], opacity: [0, 1, 0.75] }}
                    transition={{ duration: 0.7, repeat: Infinity, repeatType: 'reverse' }}
                    className="absolute w-8 h-2.5 -ml-4 bg-[#ffd700] rounded-full blur-[1px] shadow-[0_0_10px_#ffd700]"
                    style={{ left: `${leak.x}%`, top: '91%' }}
                  />
                </div>
              ))}

              {leaks.length > 0 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setLeaks([]);
                  }}
                  className="absolute bottom-2 right-2 bg-[#141210]/90 hover:bg-[#141210] border border-[#c89d54]/60 text-[#dfb86c] text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-lg pointer-events-auto z-40 transition-colors"
                >
                  Reset Barrels
                </button>
              )}

              {/* Layer 1: Recognizable warm photographic underlay providing rich stave, hoop & woodgrain depth */}
              <div className="absolute inset-0 opacity-40 mix-blend-screen pointer-events-none">
                <Image
                  src={VENUE_IMAGES.barrel}
                  alt="Stacked oak barrels at Barrel House Bar & Kitchen"
                  fill
                  quality={95}
                  sizes="(max-width: 640px) 88vw, (max-width: 1024px) 540px, 680px"
                  referrerPolicy="no-referrer"
                  className="object-contain object-bottom-left select-none contrast-125 brightness-95 sepia-[0.3]"
                />
              </div>

              {/* Layer 2: Signature Golden Slat Lines Canvas with dynamic wave shimmer */}
              <div className="relative w-full h-full pointer-events-none">
                <SlatCanvas
                  src={VENUE_IMAGES.barrel}
                  bgColor="#0b0a09"
                  fillColor="#dfb86c"
                  cut={0.0}
                  cutWhite={1.1}
                  invert={true}
                  ambientShimmer={true}
                  config={{
                    xSquares: 170,
                    ySquares: 170,
                    blackPoint: 15,
                    whitePoint: 240,
                    minSquareWidth: 0.06,
                    maxSquareWidth: 1.0,
                    bgOpacity: 0,
                    fillOpacity: 0.95,
                  }}
                  className="w-full h-full object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Right-Aligned Manifesto Quote */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-12 flex justify-end">
          <div className="max-w-[680px] text-left lg:text-right space-y-6">
            <h2 className="text-[clamp(1.65rem,3.9vw,2.75rem)] font-bold uppercase leading-[1.12] tracking-[-0.015em] text-[#f4efe6]">
              {shouldReduceMotion
                ? PROLOGUE_PHRASES.join(' ')
                : PROLOGUE_PHRASES.map((phrase, idx) => (
                    <ProloguePhrase
                      key={phrase}
                      phrase={phrase}
                      index={idx}
                      total={PROLOGUE_PHRASES.length}
                      progress={prologueProgress}
                    />
                  ))}
            </h2>
            <p className="text-sm sm:text-base font-normal text-[#e4dbcc] leading-relaxed max-w-md lg:ml-auto">
              From relaxed afternoon lunches to lively weekend evenings on Bannerghatta Road, Barrel House brings together diverse flavours, refreshing pours, and warm hospitality.
            </p>
          </div>
        </div>

        {/* Centered · · · PROLOGUE · · · */}
        <div className="relative z-10 text-center pt-12 sm:pt-16">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#c89d54]">
            <span aria-hidden="true" className="mr-3 opacity-70">• • •</span>
            Prologue
            <span aria-hidden="true" className="ml-3 opacity-70">• • •</span>
          </p>
        </div>
      </section>

      {/* WAVY SLAT BAND TRANSITION (#0b0a09 Black -> #f4efe6 Warm Ivory) */}
      <div aria-hidden="true" className="bg-[#0b0a09] leading-none">
        <SlatCanvas
          mode="band"
          bgColor="#0b0a09"
          fillColor="#f4efe6"
          cut={0.01}
          config={{
            xSquares: 150,
            ySquares: 40,
            blackPoint: 205,
            whitePoint: 20,
            bgOpacity: 1,
          }}
          className="w-full h-[12vh] sm:h-[18vh] lg:h-[22vh] block"
        />
      </div>

      {/* ============================================================
          ACT 3: WHY BARREL HOUSE CAPTIVATES (Warm Ivory #f4efe6 Stage)
      ============================================================ */}
      <section
        id="why"
        className="relative bg-[#f4efe6] text-[#0b0a09] overflow-hidden py-14 sm:py-20 lg:py-28"
      >
        {/* Decorative Slat Accent in Black on Warm Ivory */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute right-0 top-6 w-[280px] h-[380px] pointer-events-none opacity-24"
        >
          <SlatCanvas
            src={VENUE_IMAGES.goldWallPortrait}
            bgColor="#f4efe6"
            fillColor="#0b0a09"
            flipX
            cut={0.03}
            config={{
              xSquares: 120,
              ySquares: 140,
              blackPoint: 30,
              whitePoint: 230,
              gamma: 0.7,
              bgOpacity: 0,
            }}
            className="w-full h-full block"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-16 sm:space-y-20 lg:space-y-28">
          {/* Monumental Title + 3 Responsive Architectural Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.25, 1, 0.5, 1] }}
              className="lg:col-span-6 space-y-6 lg:pt-8"
            >
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8c6a2b]">
                <span aria-hidden="true" className="mr-3 opacity-60">• • •</span>
                Uniqueness
                <span aria-hidden="true" className="ml-3 opacity-60">• • •</span>
              </p>

              <h2 className="text-[clamp(2.25rem,5.2vw,4.35rem)] font-bold leading-[0.95] tracking-[-0.025em] text-[#0b0a09]">
                <span className="block">Why Barrel</span>
                <span className="block">House</span>
                <span className="block lg:pl-14">Captivates</span>
              </h2>

              <p className="text-sm sm:text-base font-normal text-[#29241e] leading-relaxed max-w-md pt-1">
                Come for the food, stay for the atmosphere, and leave with memories worth sharing across our skylit courtyard, glowing bar, and mezzanine deck.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <MagneticWrap>
                  <Link
                    href="/reservations"
                    className="inline-flex items-center justify-center min-h-[44px] px-7 py-2.5 rounded-full bg-[#0b0a09] text-[#f4efe6] hover:bg-[#c89d54] hover:text-[#0b0a09] text-xs font-bold uppercase tracking-[0.12em] transition-colors whitespace-nowrap"
                  >
                    Reserve Table
                  </Link>
                </MagneticWrap>
                <Link
                  href="/experiences"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09] hover:text-[#8c6a2b] transition-colors py-2 whitespace-nowrap"
                >
                  <span>Explore Spaces</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>

            {/* 3 Staggered Architectural Photo Cards */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 items-start">
              {SHOWCASE_CARDS.map((card, i) => (
                <motion.div
                  key={card.title}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, y: 24 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.55,
                    delay: i * 0.08,
                    ease: [0.25, 1, 0.5, 1],
                  }}
                  className={`${card.offsetClass} ${
                    i === 2 ? 'sm:col-span-2 lg:max-w-[82%] lg:ml-auto w-full' : ''
                  }`}
                >
                  <Link
                    href={card.href}
                    aria-label={card.title}
                    className="group block p-2 bg-[#141210] border border-[#c89d54]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b0a09] transition-colors hover:border-[#c89d54]"
                    style={{
                      boxShadow: '0 14px 34px rgba(11, 10, 9, 0.18)',
                    }}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#0b0a09] border border-[#c89d54]/25">
                      <Image
                        src={card.image}
                        alt={card.alt}
                        fill
                        quality={85}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 35vw"
                        referrerPolicy="no-referrer"
                        className="object-cover card-zoom"
                      />
                    </div>
                    <div className="px-2 pt-3 pb-1.5 flex items-end justify-between gap-3 text-[#f4efe6]">
                      <div>
                        <p className="text-xs text-[#dfb86c] font-medium mb-0.5">
                          {card.subtitle}
                        </p>
                        <h3 className="text-base sm:text-lg font-semibold tracking-tight leading-snug">
                          {card.title}
                        </h3>
                      </div>
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#c89d54] text-[#dfb86c] shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Warm Ivory Culinary & Bar Highlights */}
          <div className="pt-12 sm:pt-14 border-t border-[#0b0a09]/20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#8c6a2b]">
                  Kitchen &amp; Bar Highlights
                </p>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.02em] text-[#0b0a09] leading-tight">
                  Flavours Without Boundaries
                </h2>
              </div>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0b0a09] hover:text-[#8c6a2b] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Complete Menu</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
              {/* Kitchen */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#0b0a09]/25">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#0b0a09]">
                    From the Kitchen
                  </h3>
                  <span className="text-xs font-medium text-[#8c6a2b]">Chef&apos;s Selection</span>
                </div>
                <div className="divide-y divide-[#0b0a09]/15">
                  {featuredFood.map((item) => (
                    <div
                      key={item.id}
                      className="py-4 flex items-start justify-between gap-4 sm:gap-6"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5c4a2b]">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#0b0a09]">
                            {item.dietary === 'veg'
                              ? 'Veg'
                              : item.dietary === 'egg'
                              ? 'Egg'
                              : 'Non-Veg'}
                          </span>
                        </div>
                        <h4 className="text-lg sm:text-xl font-semibold text-[#0b0a09] leading-snug">
                          {item.name}
                        </h4>
                        <p className="text-sm font-normal text-[#29241e] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <span className="text-lg sm:text-xl font-semibold text-[#0b0a09] tabular-nums shrink-0 pt-5">
                        ₹{item.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bar */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#0b0a09]/25">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#0b0a09]">
                    Raise the Bar
                  </h3>
                  <span className="text-xs font-medium text-[#8c6a2b]">Cocktails &amp; Pours</span>
                </div>
                <div className="divide-y divide-[#0b0a09]/15">
                  {featuredBar.map((item) => (
                    <div
                      key={item.id}
                      className="py-4 flex items-start justify-between gap-4 sm:gap-6"
                    >
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-[#5c4a2b]">{item.category}</p>
                        <h4 className="text-lg sm:text-xl font-semibold text-[#0b0a09] leading-snug">
                          {item.name}
                        </h4>
                        <p className="text-sm font-normal text-[#29241e] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <span className="text-lg sm:text-xl font-semibold text-[#0b0a09] tabular-nums shrink-0 pt-5">
                        ₹{item.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bannerghatta Road Visit Band (Black & Antique Gold Card on Warm Ivory Stage) */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.55, ease: [0.25, 1, 0.5, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 items-stretch border border-[#c89d54]/50 bg-[#0b0a09] text-[#f4efe6]"
            style={{ boxShadow: '0 16px 36px rgba(11, 10, 9, 0.16)' }}
          >
            <div className="lg:col-span-5 p-2.5 bg-[#141210] border-b lg:border-b-0 lg:border-r border-[#c89d54]/30 flex">
              <div className="relative w-full min-h-[240px] sm:min-h-[300px] lg:min-h-[360px] overflow-hidden border border-[#c89d54]/25">
                <Image
                  src={VENUE_IMAGES.exterior}
                  alt="Barrel House Bar & Kitchen building on Bannerghatta Road"
                  fill
                  quality={85}
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between space-y-8">
              <div className="space-y-3">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#c89d54]">
                  Plan Your Visit
                </p>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold leading-[1.12] tracking-[-0.015em] text-[#f4efe6] [text-wrap:balance]">
                  Your Next Great Evening Starts Here.
                </h2>
                <p className="text-sm sm:text-base font-normal text-[#dcd2c2] leading-relaxed max-w-xl">
                  Planning a relaxed dinner, match-day meetup, or celebration? Reserve your table online or speak with our Bannerghatta Road host desk.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5 border-t border-[#c89d54]/22 text-sm">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#c89d54]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Location</span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#f4efe6] leading-relaxed">
                    {VENUE.shortAddress}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#c89d54]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Open Daily</span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#f4efe6]">
                    {VENUE.workingDays}
                  </p>
                  <p className="text-xs font-medium text-[#d8cfc0]">12:00 PM – 11:30 PM</p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#c89d54]">
                    <Phone className="h-3.5 w-3.5" />
                    <span>Reservations</span>
                  </div>
                  <a
                    href={VENUE.phoneHref}
                    className="block text-sm font-medium text-[#f4efe6] hover:text-[#dfb86c] tabular-nums"
                  >
                    {VENUE.phone}
                  </a>
                  <a
                    href={VENUE.altPhoneHref}
                    className="block text-xs font-medium text-[#d8cfc0] hover:text-[#f4efe6] tabular-nums"
                  >
                    {VENUE.altPhone}
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <MagneticWrap>
                  <Link
                    href="/reservations"
                    className="inline-flex items-center justify-center min-h-[44px] px-7 py-2.5 rounded-full bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] text-xs font-bold uppercase tracking-[0.12em] transition-colors whitespace-nowrap"
                  >
                    Book a Table
                  </Link>
                </MagneticWrap>
                <a
                  href={VENUE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full border border-[#c89d54]/45 text-[#f4efe6] hover:border-[#f4efe6] text-xs font-bold uppercase tracking-[0.12em] transition-colors whitespace-nowrap"
                >
                  <span>Get Directions</span>
                  <ArrowUpRight className="h-4 w-4 text-[#c89d54]" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
