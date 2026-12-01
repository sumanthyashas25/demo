'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles, Wine } from 'lucide-react';
import { useFirebase } from '@/components/FirebaseProvider';

export function BarrelLoader() {
  const shouldReduceMotion = useReducedMotion();
  const { menuLoading } = useFirebase();

  const [visible, setVisible] = useState(true);
  const [domReady, setDomReady] = useState(false);
  const [minBeatDone, setMinBeatDone] = useState(false);
  const [progress, setProgress] = useState(30);

  // Track initial document + font readiness without blocking on slow offscreen assets
  useEffect(() => {
    let active = true;

    const markReady = () => {
      if (active) setDomReady(true);
    };

    if (typeof document !== 'undefined') {
      const fontsWait = document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve();

      if (document.readyState === 'interactive' || document.readyState === 'complete') {
        void fontsWait.then(markReady);
      } else {
        const onReady = () => {
          void fontsWait.then(markReady);
        };
        window.addEventListener('DOMContentLoaded', onReady, { once: true });
        window.addEventListener('load', onReady, { once: true });
        const domFallback = setTimeout(markReady, 750);
        return () => {
          active = false;
          window.removeEventListener('DOMContentLoaded', onReady);
          window.removeEventListener('load', onReady);
          clearTimeout(domFallback);
        };
      }
    }

    return () => {
      active = false;
    };
  }, []);

  // Crisp minimum animation beat with fast 950ms safety exit
  useEffect(() => {
    const minMs = shouldReduceMotion ? 100 : 480;
    const minTimer = setTimeout(() => {
      setMinBeatDone(true);
    }, minMs);

    const hardCap = setTimeout(() => {
      setDomReady(true);
      setMinBeatDone(true);
    }, 950);

    return () => {
      clearTimeout(minTimer);
      clearTimeout(hardCap);
    };
  }, [shouldReduceMotion]);

  const allReady = domReady && minBeatDone && !menuLoading;
  const displayProgress = allReady ? 100 : progress;

  // Lightweight milestone steps while readiness completes
  useEffect(() => {
    if (!visible) return;

    if (allReady) {
      const exitTimer = setTimeout(() => {
        setVisible(false);
      }, shouldReduceMotion ? 40 : 200);
      return () => clearTimeout(exitTimer);
    }

    const t1 = setTimeout(() => setProgress((p) => Math.max(p, 65)), 150);
    const t2 = setTimeout(() => setProgress((p) => Math.max(p, 88)), 340);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [visible, allReady, shouldReduceMotion]);

  const statusText =
    displayProgress >= 100
      ? 'Table Ready'
      : displayProgress >= 75
      ? 'Warming Lights & Gallery...'
      : 'Tapping the Oak Cask...';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="barrel-house-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Barrel House Bar and Kitchen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.12 : 0.28, ease: [0.25, 1, 0.5, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0b0a09] px-6 select-none overflow-hidden"
        >
          {/* Ambient Golden Backlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(200, 157, 84, 0.2) 0%, rgba(200, 157, 84, 0.06) 52%, transparent 74%)',
            }}
          />

          {/* Centerpiece Animated Oak & Brass Barrel (100% GPU transform animations) */}
          <div className="relative flex flex-col items-center">
            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      rotate: [-2.6, 2.6, -2.6],
                      y: [0, -4, 0],
                    }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      duration: 1.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
              }
              className="relative flex flex-col items-center will-change-transform"
            >
              <div aria-hidden="true" className="mb-3 text-[#dfb86c]">
                <Sparkles className="h-4 w-4" />
              </div>

              {/* Oak Cask Body */}
              <div className="relative w-28 h-36 sm:w-32 sm:h-40 rounded-[46%_46%_46%_46%/22%_22%_22%_22%] border-2 border-[#c89d54] bg-[#141210] overflow-hidden shadow-[0_0_40px_rgba(200,157,84,0.2)]">
                {/* Vertical Oak Stave Ribs */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 flex justify-evenly opacity-35"
                >
                  <span className="w-[1px] h-full bg-[#c89d54]" />
                  <span className="w-[1px] h-full bg-[#c89d54]" />
                  <span className="w-[1px] h-full bg-[#c89d54]" />
                </div>

                {/* Rising Golden Amber Fill Level (GPU scaleY) */}
                <motion.div
                  aria-hidden="true"
                  initial={{ scaleY: 0.25 }}
                  animate={{ scaleY: displayProgress / 100 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="absolute inset-0 z-10 origin-bottom bg-gradient-to-t from-[#8c6a2b] via-[#c89d54] to-[#eed18a] will-change-transform"
                >
                  <div className="h-1.5 w-full bg-[#fff3c4]/75" />
                </motion.div>

                {/* Top & Bottom Brushed Brass Barrel Hoops */}
                <div
                  aria-hidden="true"
                  className="absolute top-4 inset-x-0 z-30 h-2.5 border-y border-[#fff3c4]/30 bg-gradient-to-r from-[#6d5120] via-[#dfb86c] to-[#6d5120]"
                />
                <div
                  aria-hidden="true"
                  className="absolute bottom-4 inset-x-0 z-30 h-2.5 border-y border-[#fff3c4]/30 bg-gradient-to-r from-[#6d5120] via-[#dfb86c] to-[#6d5120]"
                />

                {/* Center Bung Emblem */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full border border-[#dfb86c]/80 bg-[#0b0a09]/90 flex items-center justify-center"
                >
                  <Wine className="h-3.5 w-3.5 text-[#dfb86c]" />
                </div>
              </div>

              {/* Brass Cask Cradle */}
              <div
                aria-hidden="true"
                className="-mt-1 w-24 sm:w-28 h-2.5 rounded-b-lg border border-[#c89d54]/45 bg-[#1b1712]"
              />
            </motion.div>

            {/* Brand Wordmark & GPU Progress Bar */}
            <div className="mt-7 text-center space-y-2.5">
              <p className="text-sm sm:text-base font-bold uppercase tracking-[0.28em] text-[#f4efe6]">
                Barrel House
              </p>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#dfb86c]">
                Bar &amp; Kitchen · Bannerghatta Road
              </p>

              <div className="mx-auto pt-2 w-48 sm:w-56 space-y-2">
                <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#1f1b16] border border-[#c89d54]/20">
                  <motion.div
                    initial={{ scaleX: 0.25 }}
                    animate={{ scaleX: displayProgress / 100 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="h-full w-full origin-left bg-gradient-to-r from-[#8c6a2b] via-[#c89d54] to-[#f4efe6] will-change-transform"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#d8cfc0]/80">
                  <span>{statusText}</span>
                  <span className="tabular-nums text-[#dfb86c]">{displayProgress}%</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setVisible(false)}
              className="mt-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d8cfc0]/60 hover:text-[#dfb86c] transition-colors cursor-pointer"
            >
              Skip Intro
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
