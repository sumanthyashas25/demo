'use client';

import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';

export interface BarrelLeak {
  id: number;
  x: number;
  y: number;
  dir: 1 | -1;
  spread: number;
  lift: number;
}

export interface SealedBurst {
  id: number;
  x: number;
  y: number;
}

interface BarrelLiquidLeaksProps {
  leaks: BarrelLeak[];
  sealedBursts: SealedBurst[];
  onSealLeak: (id: number, x: number, y: number) => void;
}

function computeLeakArc(leak: BarrelLeak) {
  const landY = 92.2;
  const landX = Math.max(4, Math.min(96, leak.x + leak.dir * leak.spread));
  const cx = Math.max(2, Math.min(98, leak.x + leak.dir * leak.spread * 0.56));
  const cy = Math.max(3, leak.y + leak.lift);
  const path = `M ${leak.x.toFixed(2)} ${leak.y.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${landX.toFixed(2)} ${landY.toFixed(2)}`;
  const tiltDeg = leak.dir > 0 ? -18 : 18;
  return { path, landX, landY, cx, cy, tiltDeg };
}

export function BarrelLiquidLeaks({
  leaks,
  sealedBursts,
  onSealLeak,
}: BarrelLiquidLeaksProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      {/* Pressurized Parabolic Liquid Jets & Impact Splashes */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible"
      >
        <defs>
          <linearGradient id="bh-amber-stream" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff8d6" stopOpacity="0.98" />
            <stop offset="28%" stopColor="#ebc777" stopOpacity="0.94" />
            <stop offset="72%" stopColor="#c89d54" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#9c6c25" stopOpacity="0.72" />
          </linearGradient>

          <radialGradient id="bh-amber-pool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff3be" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#dfb86c" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8c6a2b" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="bh-breach-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff6cf" stopOpacity="0.95" />
            <stop offset="48%" stopColor="#dfb86c" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#dfb86c" stopOpacity="0" />
          </radialGradient>
        </defs>

        {leaks.map((leak) => {
          const { path, landX, landY, tiltDeg } = computeLeakArc(leak);

          return (
            <g key={leak.id}>
              {/* 1. Glowing stave fissure / pressure breach origin */}
              <circle
                cx={leak.x}
                cy={leak.y}
                r="2.4"
                fill="url(#bh-breach-glow)"
              />
              <line
                x1={leak.x - 0.55}
                y1={leak.y - 1.15}
                x2={leak.x + 0.55}
                y2={leak.y + 1.15}
                stroke="#0b0a09"
                strokeWidth="0.6"
                strokeLinecap="round"
                transform={`rotate(${tiltDeg} ${leak.x} ${leak.y})`}
              />
              <circle
                cx={leak.x}
                cy={leak.y}
                r="0.58"
                fill="#fff6cf"
              />

              {/* 2. Soft golden ambient stream halo */}
              <motion.path
                d={path}
                fill="none"
                stroke="#c89d54"
                strokeWidth="2.1"
                strokeLinecap="round"
                opacity={0.28}
                initial={shouldReduceMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* 3. Main pressurized amber liquid arc */}
              <motion.path
                d={path}
                fill="none"
                stroke="url(#bh-amber-stream)"
                strokeWidth="1.05"
                strokeLinecap="round"
                initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* 4. Fast-moving specular liquid shimmer streaks along the arc */}
              <motion.path
                d={path}
                fill="none"
                stroke="#fffdf2"
                strokeWidth="0.42"
                strokeLinecap="round"
                strokeDasharray="2.2 4.2 1.1 3.4"
                opacity={0.85}
                className="bh-liquid-shimmer"
                initial={shouldReduceMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              />

              {/* 5. Synchronized pressurized spray droplets along the parabola */}
              {!shouldReduceMotion &&
                [
                  { dur: '0.62s', begin: '0s', r: 0.44, op: 0.9 },
                  { dur: '0.68s', begin: '0.16s', r: 0.36, op: 0.8 },
                  { dur: '0.60s', begin: '0.32s', r: 0.48, op: 0.88 },
                  { dur: '0.74s', begin: '0.48s', r: 0.32, op: 0.72 },
                ].map((drop, idx) => (
                  <circle
                    key={idx}
                    r={drop.r}
                    fill="#fff4c4"
                    opacity={drop.op}
                  >
                    <animateMotion
                      dur={drop.dur}
                      begin={drop.begin}
                      repeatCount="indefinite"
                      path={path}
                    />
                  </circle>
                ))}

              {/* 6. Impact puddle + concentric splash ripples on landing */}
              <motion.g
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.28, duration: 0.28, ease: 'easeOut' }}
                style={{ transformOrigin: `${landX}% ${landY}%` }}
              >
                <ellipse
                  cx={landX}
                  cy={landY}
                  rx="4.6"
                  ry="1.25"
                  fill="url(#bh-amber-pool)"
                />
                <ellipse
                  cx={landX}
                  cy={landY}
                  rx="2.3"
                  ry="0.62"
                  fill="none"
                  stroke="#f6d88c"
                  strokeWidth="0.28"
                  className="bh-splash-ripple"
                />
                <ellipse
                  cx={landX}
                  cy={landY}
                  rx="2.3"
                  ry="0.62"
                  fill="none"
                  stroke="#dfb86c"
                  strokeWidth="0.22"
                  className="bh-splash-ripple-delay"
                />

                {/* Rebound splash droplets */}
                {!shouldReduceMotion && (
                  <>
                    <motion.circle
                      cx={landX}
                      cy={landY}
                      r="0.34"
                      fill="#fff4c4"
                      animate={{
                        cx: [landX, landX + leak.dir * 2.4, landX + leak.dir * 3.6],
                        cy: [landY, landY - 2.6, landY + 0.3],
                        opacity: [0.95, 0.85, 0],
                      }}
                      transition={{
                        duration: 0.75,
                        repeat: Infinity,
                        repeatDelay: 0.15,
                        ease: 'easeOut',
                      }}
                    />
                    <motion.circle
                      cx={landX}
                      cy={landY}
                      r="0.28"
                      fill="#dfb86c"
                      animate={{
                        cx: [landX, landX - leak.dir * 1.9, landX - leak.dir * 2.8],
                        cy: [landY, landY - 1.9, landY + 0.2],
                        opacity: [0.9, 0.75, 0],
                      }}
                      transition={{
                        duration: 0.68,
                        delay: 0.22,
                        repeat: Infinity,
                        repeatDelay: 0.2,
                        ease: 'easeOut',
                      }}
                    />
                  </>
                )}
              </motion.g>
            </g>
          );
        })}
      </svg>

      {/* Interactive Breach Seal Hit Targets (Tap an active leak to seal it) */}
      {leaks.map((leak) => (
        <button
          key={`seal-${leak.id}`}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSealLeak(leak.id, leak.x, leak.y);
          }}
          aria-label="Seal barrel leak"
          title="Tap to seal this leak"
          className="absolute w-14 h-14 -ml-[28px] -mt-[28px] sm:w-12 sm:h-12 sm:-ml-[24px] sm:-mt-[24px] rounded-full pointer-events-auto z-40 flex items-center justify-center group/leak cursor-pointer focus-visible:outline-2 focus-visible:outline-[#dfb86c] touch-manipulation"
          style={{ left: `${leak.x}%`, top: `${leak.y}%` }}
        >
          {/* Pulsing beacon ring to highlight tap target on mobile */}
          <span className="absolute w-7 h-7 sm:w-6 sm:h-6 rounded-full border border-[#f3d488]/70 animate-ping opacity-60 pointer-events-none" />
          <span className="relative w-3.5 h-3.5 sm:w-2.5 sm:h-2.5 rounded-full border-2 border-[#fff3be] bg-[#dfb86c]/90 shadow-[0_0_10px_#dfb86c] group-hover/leak:scale-125 group-active/leak:scale-125 group-hover/leak:border-[#fff8d6] transition-transform" />
        </button>
      ))}

      {/* Subtle Editorial "SEALED" Confirmation Micro-Badge */}
      <AnimatePresence>
        {sealedBursts.map((burst) => (
          <motion.div
            key={burst.id}
            initial={{ opacity: 0, y: 2, scale: 0.88 }}
            animate={{ opacity: 1, y: -12, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.94 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-40 px-2 py-0.5 bg-[#0b0a09]/92 border border-[#c89d54]/70 text-[#f3d488] text-[9px] font-bold uppercase tracking-[0.2em] shadow-[0_4px_14px_rgba(0,0,0,0.75)] whitespace-nowrap"
            style={{ left: `${burst.x}%`, top: `${burst.y}%` }}
          >
            Sealed
          </motion.div>
        ))}
      </AnimatePresence>
    </>
  );
}
