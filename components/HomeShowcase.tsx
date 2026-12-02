'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  motion,
  AnimatePresence,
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
import { ReserveTableButton } from '@/components/ReserveTableTransition';
import {
  BarrelLiquidLeaks,
  type BarrelLeak,
  type SealedBurst,
} from '@/components/BarrelLiquidLeaks';
import { BarrelCooperAnimation } from '@/components/BarrelCooperAnimation';
import {
  playBarrelRoll,
  playSealChime,
  unlockBarrelAudio,
} from '@/lib/barrel-audio';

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
  const audioUnlockedRef = useRef(false);
  const [leaks, setLeaks] = useState<BarrelLeak[]>([]);
  const [sealedBursts, setSealedBursts] = useState<SealedBurst[]>([]);
  const [repairQueue, setRepairQueue] = useState<BarrelLeak[]>([]);
  const [barrelRock, setBarrelRock] = useState<{
    key: number;
    angle: number;
    x: number;
  }>({ key: 0, angle: 0, x: 0 });
  const isRepairing = repairQueue.length > 0;

  const [isMobile, setIsMobile] = useState(false);
  const [barrelFlash, setBarrelFlash] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(typeof window !== 'undefined' && window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const ensureAudioUnlocked = useCallback(() => {
    audioUnlockedRef.current = true;
    unlockBarrelAudio();
  }, []);

  const handleBarrelClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isRepairing) return;
    ensureAudioUnlocked();
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(35);
      } catch {}
    }
    setBarrelFlash(true);
    window.setTimeout(() => setBarrelFlash(false), 320);

    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(12, Math.min(86, ((e.clientY - rect.top) / rect.height) * 100));

    // Shoot pressurized jet outward relative to pyramid & stave curvature
    const centerAnchor = y < 48 ? 49 : x < 44 ? 32 : 66;
    const dir: 1 | -1 = x < centerAnchor ? -1 : 1;
    const pressureSpread = 13 + (y / 100) * 6;
    const lift = y < 45 ? -7.5 : y < 68 ? -4.2 : -1.8;

    setLeaks((prev) => [
      ...prev.slice(-5),
      { id: Date.now(), x, y, dir, spread: pressureSpread, lift },
    ]);
  };

  const spawnSealedBurst = useCallback((points: Array<{ x: number; y: number }>) => {
    if (points.length === 0) return;
    const now = Date.now();
    const bursts = points.map((pt, idx) => ({
      id: now + idx + Math.floor(Math.random() * 1000),
      x: pt.x,
      y: pt.y,
    }));
    setSealedBursts((prev) => [...prev, ...bursts]);
    const ids = new Set(bursts.map((b) => b.id));
    window.setTimeout(() => {
      setSealedBursts((prev) => prev.filter((b) => !ids.has(b.id)));
    }, 850);
  }, []);

  const handleSealLeak = useCallback(
    (id: number, x: number, y: number) => {
      ensureAudioUnlocked();
      setLeaks((prev) => prev.filter((item) => item.id !== id));
      spawnSealedBurst([{ x, y }]);
      playSealChime();
    },
    [ensureAudioUnlocked, spawnSealedBurst]
  );

  const handleHammerStrike = useCallback((hole: BarrelLeak) => {
    const pushDir = hole.x < 30 ? -1 : 1;
    setBarrelRock({
      key: Date.now(),
      angle: pushDir * 0.7,
      x: pushDir * 2.5,
    });
    window.setTimeout(() => {
      setBarrelRock({ key: Date.now() + 1, angle: 0, x: 0 });
    }, 150);
  }, []);

  const handleStartRepair = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isRepairing || leaks.length === 0) return;
    ensureAudioUnlocked();
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate([30, 45, 30]);
      } catch {}
    }
    // Subtle initial roll settle + barrel-rolling sound before cooper starts
    playBarrelRoll(0.55, 400);
    setBarrelRock({ key: Date.now(), angle: -1.1, x: -3 });
    window.setTimeout(() => {
      setBarrelRock({ key: Date.now() + 1, angle: 0.5, x: 1.5 });
    }, 180);
    window.setTimeout(() => {
      setBarrelRock({ key: Date.now() + 2, angle: 0, x: 0 });
    }, 380);
    setRepairQueue([...leaks]);
  };

  const handleCooperComplete = useCallback(() => {
    setLeaks([]);
    setRepairQueue([]);
    // Subtle finishing barrel roll settle + sound
    playBarrelRoll(0.75, 400);
    setBarrelRock({ key: Date.now(), angle: 1.2, x: 3.5 });
    window.setTimeout(() => {
      setBarrelRock({ key: Date.now() + 1, angle: -0.6, x: -1.5 });
    }, 220);
    window.setTimeout(() => {
      setBarrelRock({ key: Date.now() + 2, angle: 0, x: 0 });
    }, 460);
  }, []);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroAreaRef,
    offset: ['start start', 'end end'],
  });

  const { scrollYProgress: prologueProgress } = useScroll({
    target: prologueRef,
    offset: ['start 75%', 'end 65%'],
  });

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

  useEffect(() => {
    if (shouldReduceMotion) return;
    let lastVal = prologueProgress.get();
    return prologueProgress.on('change', (latest) => {
      if (!audioUnlockedRef.current) {
        lastVal = latest;
        return;
      }
      if (Math.abs(latest - lastVal) > 0.08 && latest > 0.05 && latest < 0.95) {
        lastVal = latest;
        playBarrelRoll(0.48, 2200);
      }
    });
  }, [prologueProgress, shouldReduceMotion]);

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
        <div className="h-[64svh] min-h-[420px] sm:h-[78svh] lg:h-[calc(100svh-74px)] flex items-center justify-center overflow-hidden z-10">
          <div
            className="relative w-full h-full overflow-hidden bg-[#0b0a09]"
          >
            {/* Hero Feature Wall Image */}
            <Image
              src={VENUE_IMAGES.goldenFeatureWall}
              alt="Barrel House Bar & Kitchen golden circular emblem feature wall on Bannerghatta Road"
              fill
              priority
              fetchPriority="high"
              decoding="sync"
              quality={92}
              sizes="100vw"
              referrerPolicy="no-referrer"
              className="object-cover object-[50%_38%] sm:object-[50%_36%]"
            />

            {/* Realistic Animated Glowing Lights Layer (Only the 5 marked light fixtures glow) */}
            <HeroLights />

            {/* Measured Edge Scrim keeping bottom strip readable while preserving top & emblem crispness */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(11,10,9,0.92) 0%, rgba(11,10,9,0.48) 22%, rgba(11,10,9,0) 44%, rgba(11,10,9,0) 82%, rgba(11,10,9,0.24) 100%)',
              }}
            />

            {/* Hero Overlay Content */}
            <motion.div
              style={{ opacity: heroOverlayOpacity }}
              className="relative z-10 h-full mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-4 sm:py-7 lg:py-8 flex flex-col justify-between"
            >
              <h1 className="sr-only font-extrabold">
                Barrel House Bar &amp; Kitchen — Good Food. Great Spirits. Better Company. Bannerghatta Road, Bengaluru.
              </h1>

              {/* Top Location Marker */}
              <div className="flex items-center justify-between gap-2 sm:gap-4">
                <motion.p
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.15, ease: [0.25, 1, 0.5, 1] }}
                  className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#dfb86c]"
                >
                  Bannerghatta Road · Bengaluru
                </motion.p>
                <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#f4efe6]/85 whitespace-nowrap">
                  <span className="sm:hidden">12 PM – 11:30 PM</span>
                  <span className="hidden sm:inline">Open Daily · 12 PM – 11:30 PM</span>
                </p>
              </div>

              {/* Lower Hero: Compact 3-Col Strip */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 1, 0.5, 1] }}
                className="pt-3 sm:pt-4"
              >
                <div className="grid grid-cols-3 divide-x divide-[#c89d54]/28 text-center items-center border-t border-[#c89d54]/28 pt-2.5 sm:pt-3">
                  <div className="px-1.5 sm:px-3 py-0.5">
                    <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[#dfb86c] leading-tight">
                      Courtyard &amp; Lounge
                    </p>
                    <p className="text-xs font-medium text-[#f4efe6]/85 mt-0.5 hidden sm:block">
                      Near Royal Meenakshi Mall
                    </p>
                  </div>

                  <div className="px-1.5 sm:px-3 py-0.5">
                    <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[#dfb86c] leading-tight">
                      Multi-Cuisine &amp; Bar
                    </p>
                    <p className="text-xs font-medium text-[#f4efe6]/85 mt-0.5 hidden sm:block">
                      Monday to Sunday
                    </p>
                  </div>

                  <div className="px-1.5 sm:px-3 py-0.5">
                    <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.08em] sm:tracking-[0.14em] text-[#dfb86c] leading-tight">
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
        className="relative lg:min-h-[100vh] bg-[#0b0a09] text-[#f4efe6] overflow-x-clip flex flex-col justify-between py-14 sm:py-20 lg:py-28 gap-10 lg:gap-0"
      >
        {/* Recognizable 3-Barrel Pyramid in Signature Slat Lines Style with Dynamic Cinematic Animation
            Stacked cleanly in document flow on mobile/tablet so it NEVER collides with quote text,
            and anchored left-bottom on lg+ desktop */}
        <motion.div
          aria-hidden="true"
          style={{ y: barrelY, rotate: barrelRotate, scale: barrelScale }}
          className="order-2 lg:order-none relative mx-auto mt-2 lg:mt-0 lg:mx-0 lg:absolute lg:left-12 lg:bottom-6 w-[90vw] max-w-[420px] sm:max-w-[520px] lg:max-w-[680px] aspect-square pointer-events-none will-change-transform z-10"
        >
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 35, scale: 0.92 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 1.0, ease: [0.25, 1, 0.5, 1] }}
            className="relative w-full h-full flex items-center justify-center [perspective:1000px]"
          >
            {/* Atmospheric Warm Golden Backlight behind the barrels — soft wide glow conforming naturally to the pyramid */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 85% 72% at 50% 56%, rgba(223, 184, 108, 0.20) 0%, rgba(200, 157, 84, 0.07) 48%, transparent 78%)',
              }}
            />

            {/* Interactive Barrel Stack — High-Craft Studio Oak & Retina Golden Slat Centerpiece */}
            <motion.div
              onClick={handleBarrelClick}
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: [0, -8, 0],
                      rotate: barrelRock.angle,
                      x: barrelRock.x,
                    }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: {
                        duration: 6.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      rotate: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                      x: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                    }
              }
              className="relative w-[92%] h-[92%] flex items-center justify-center cursor-pointer pointer-events-auto group will-change-transform touch-manipulation"
              title="Tap anywhere on the barrels to puncture & pour golden liquid"
            >
              {/* Sculpted Ground Contact Shadow beneath the barrel pyramid */}
              <div
                aria-hidden="true"
                className="absolute bottom-[4%] left-[12%] right-[10%] h-[12%] rounded-[50%] pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.94) 0%, rgba(11, 10, 9, 0.65) 52%, transparent 80%)',
                }}
              />

              {/* Architectural Editorial Tap/Hover Prompt (always subtly visible on mobile touch, hover-revealed on lg+) */}
              <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2 opacity-95 lg:opacity-0 lg:translate-y-1 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-300 bg-[#0b0a09]/92 backdrop-blur-sm border border-[#c89d54]/55 text-[#dfb86c] text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.16em] sm:tracking-[0.2em] px-3 sm:px-3.5 py-1.5 pointer-events-none shadow-[0_10px_28px_rgba(0,0,0,0.7)] z-30 whitespace-nowrap">
                {leaks.length > 0 ? 'Tap barrel to pour · Tap breach to seal' : 'Tap barrel to puncture & pour'}
              </div>

              <BarrelLiquidLeaks
                leaks={leaks}
                sealedBursts={sealedBursts}
                onSealLeak={handleSealLeak}
              />

              {/* Visual Feedback Color Shift / Ripple Ring on Interaction */}
              <AnimatePresence>
                {barrelFlash && (
                  <motion.div
                    initial={{ scale: 0.88, opacity: 1 }}
                    animate={{ scale: 1.06, opacity: [1, 0.75, 0] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full border-2 border-[#dfb86c] bg-[#dfb86c]/20 pointer-events-none z-40"
                  />
                )}
              </AnimatePresence>

              {isRepairing && (
                <BarrelCooperAnimation
                  queue={repairQueue}
                  onSealHole={handleSealLeak}
                  onHammerStrike={handleHammerStrike}
                  onComplete={handleCooperComplete}
                />
              )}

              {(leaks.length > 0 || isRepairing) && (
                <button
                  type="button"
                  disabled={isRepairing}
                  onClick={handleStartRepair}
                  className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 min-h-[44px] sm:min-h-[38px] bg-[#0b0a09]/95 hover:bg-[#141210] disabled:opacity-75 disabled:cursor-wait border border-[#c89d54]/70 hover:border-[#dfb86c] text-[#dfb86c] text-[11px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] px-4 sm:px-3 py-2 sm:py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.75)] pointer-events-auto z-50 transition-colors"
                >
                  {isRepairing
                    ? 'Sealing Barrel...'
                    : leaks.length > 1
                    ? 'Seal All Barrels'
                    : 'Seal Barrel'}
                </button>
              )}

              {/* Layer 1: Solid Obsidian Silhouette Backing — ensures clean pitch-black body so background glow never bleeds through */}
              <div className="absolute inset-0 pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.015]">
                <Image
                  src={VENUE_IMAGES.barrel}
                  alt="Stacked oak barrels in signature golden line design"
                  fill
                  priority
                  quality={90}
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 520px, 680px"
                  referrerPolicy="no-referrer"
                  className="object-contain object-center select-none brightness-0 opacity-100"
                />
              </div>

              {/* Layer 2: Subtle Deep Amber Oak Depth Tint — provides a faint whisper of warm wood tone between the golden lines without obscuring the line art */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.14] mix-blend-screen transition-transform duration-700 ease-out group-hover:scale-[1.015]">
                <Image
                  src={VENUE_IMAGES.barrel}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 520px, 680px"
                  referrerPolicy="no-referrer"
                  className="object-contain object-center select-none contrast-[1.25] brightness-[1.15] saturate-[1.1]"
                />
              </div>

              {/* Layer 3: Signature Golden Line Design Barrel Pyramid — Luminous vertical architectural slat lines forming the 3 barrels */}
              <div className="relative w-full h-full pointer-events-none transition-transform duration-700 ease-out group-hover:scale-[1.015]">
                <SlatCanvas
                  src={VENUE_IMAGES.barrel}
                  bgColor="#0b0a09"
                  fillColor="#f0ca7d"
                  cut={0.03}
                  cutWhite={1.05}
                  invert={true}
                  ambientShimmer={false}
                  config={{
                    xSquares: isMobile ? 116 : 144,
                    ySquares: 360,
                    blackPoint: 14,
                    whitePoint: 172,
                    gamma: 0.70,
                    minSquareWidth: 0.10,
                    maxSquareWidth: 0.78,
                    bgOpacity: 0,
                    fillOpacity: 1.0,
                  }}
                  className="w-full h-full object-contain drop-shadow-[0_8px_32px_rgba(240,202,125,0.22)]"
                />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Right-Aligned Manifesto Quote (Order 1 on mobile above barrel, right column on lg+) */}
        <div className="order-1 lg:order-none relative z-20 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-12 flex justify-end pointer-events-none">
          <div className="max-w-[680px] text-left lg:text-right space-y-5 sm:space-y-6 pointer-events-none lg:pointer-events-auto">
            <h2 className="text-[clamp(1.55rem,5.4vw,2.75rem)] font-bold uppercase leading-[1.12] tracking-[-0.015em] text-[#f4efe6]">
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
        <div className="order-3 lg:order-none relative z-10 text-center pt-2 sm:pt-6 lg:pt-16 pointer-events-none">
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
              xSquares: 80,
              ySquares: 96,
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
                  <ReserveTableButton variant="dark">
                    Reserve Table
                  </ReserveTableButton>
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
                        quality={82}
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
                      <div className="space-y-1 min-w-0 flex-1">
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
                        <h4 className="text-base sm:text-xl font-semibold text-[#0b0a09] leading-snug">
                          {item.name}
                        </h4>
                        <p className="text-sm font-normal text-[#29241e] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <span className="text-base sm:text-xl font-semibold text-[#0b0a09] tabular-nums shrink-0 pt-0.5 sm:pt-5">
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
                      <div className="space-y-1 min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#5c4a2b]">{item.category}</p>
                        <h4 className="text-base sm:text-xl font-semibold text-[#0b0a09] leading-snug">
                          {item.name}
                        </h4>
                        <p className="text-sm font-normal text-[#29241e] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <span className="text-base sm:text-xl font-semibold text-[#0b0a09] tabular-nums shrink-0 pt-0.5 sm:pt-5">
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
                  quality={82}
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

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                <MagneticWrap>
                  <ReserveTableButton variant="gold" className="w-full sm:w-auto">
                    Book a Table
                  </ReserveTableButton>
                </MagneticWrap>
                <a
                  href={VENUE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full border border-[#c89d54]/45 text-[#f4efe6] hover:border-[#f4efe6] text-xs font-bold uppercase tracking-[0.12em] transition-colors whitespace-nowrap w-full sm:w-auto"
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
