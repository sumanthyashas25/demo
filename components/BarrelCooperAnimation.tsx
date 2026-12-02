'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { SlatCanvas } from '@/components/SlatCanvas';
import type { BarrelLeak } from '@/components/BarrelLiquidLeaks';
import {
  playHammerClink,
  playLadderSettle,
  playSealChime,
} from '@/lib/barrel-audio';

type CooperPhase =
  | 'walk-in'
  | 'place-ladder'
  | 'climb-up'
  | 'hammer'
  | 'climb-down'
  | 'walk-out';

interface SparkBurst {
  key: number;
  x: number;
  y: number;
  dir: 1 | -1;
}

interface BarrelCooperAnimationProps {
  queue: BarrelLeak[];
  onSealHole: (id: number, x: number, y: number) => void;
  onHammerStrike?: (hole: BarrelLeak) => void;
  onComplete: () => void;
}

// Cooper container is w-[26%] aspect-square (26% x 26% of barrel box).
// Elbow hinge in 512x512 is (333.1, 193.6) = (65.06%, 37.81%).
// Fist grip in 512x512 is (367.6, 134.6).
// When arm rotates +72deg around elbow and wrist snaps +98deg around fist (+170deg total),
// hammer strike face lands at (122.6%, 46.9%) of the 26% box.
const COOPER_SIZE_PCT = 26;
const HAMMER_HIT_X_PCT = 1.226 * COOPER_SIZE_PCT; // 31.88%
const HAMMER_HIT_Y_PCT = 0.469 * COOPER_SIZE_PCT; // 12.19%
const HAMMER_FLIP_OFFSET_PCT = (1.226 - 1.0) * COOPER_SIZE_PCT; // 5.88%
const FLOOR_TOP_PCT = 68.0; // Boots at 98% height rest cleanly at ~93.5% stage floor
const LADDER_THRESHOLD_Y = 67; // Holes higher than y=67% require placing & climbing ladder

// 12 crisp line-art spark streaks + 4 geometric star glints
const LINE_SPARKS = [
  { angle: -155, dist: 38, len: 12, drop: 7, bright: true },
  { angle: -128, dist: 44, len: 15, drop: 5, bright: true },
  { angle: -102, dist: 40, len: 13, drop: 4, bright: false },
  { angle: -75, dist: 46, len: 16, drop: 5, bright: true },
  { angle: -48, dist: 42, len: 14, drop: 6, bright: true },
  { angle: -24, dist: 36, len: 11, drop: 8, bright: false },
  { angle: 4, dist: 34, len: 12, drop: 10, bright: true },
  { angle: 28, dist: 39, len: 13, drop: 12, bright: false },
  { angle: 56, dist: 32, len: 10, drop: 14, bright: true },
  { angle: 142, dist: 28, len: 9, drop: 11, bright: false },
  { angle: 168, dist: 33, len: 11, drop: 8, bright: true },
  { angle: -178, dist: 35, len: 10, drop: 6, bright: false },
];

const STAR_GLINTS = [
  { angle: -115, dist: 27, rot: 45, size: 5.5 },
  { angle: -55, dist: 31, rot: 90, size: 6.5 },
  { angle: -12, dist: 25, rot: 35, size: 5.0 },
  { angle: 42, dist: 26, rot: 70, size: 4.5 },
];

export function BarrelCooperAnimation({
  queue,
  onSealHole,
  onHammerStrike,
  onComplete,
}: BarrelCooperAnimationProps) {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<CooperPhase>('walk-in');
  const [pos, setPos] = useState<{ left: number; top: number }>({
    left: -24,
    top: FLOOR_TOP_PCT,
  });
  const [facing, setFacing] = useState<1 | -1>(1);
  const [hammerCycle, setHammerCycle] = useState(0);
  const [sparkBursts, setSparkBursts] = useState<SparkBurst[]>([]);
  const [ladder, setLadder] = useState<{
    visible: boolean;
    xPct: number;
    topPct: number;
    bottomPct: number;
  }>({
    visible: false,
    xPct: 30,
    topPct: 40,
    bottomPct: 93.8,
  });

  useEffect(() => {
    if (queue.length === 0) {
      const doneEarly = window.setTimeout(() => onComplete(), 0);
      return () => window.clearTimeout(doneEarly);
    }

    const timers: number[] = [];

    if (shouldReduceMotion) {
      const first = queue[0];
      const strikeFacing: 1 | -1 = first.x < 30 ? -1 : 1;
      const targetLeft =
        strikeFacing === 1
          ? first.x - HAMMER_HIT_X_PCT
          : first.x + HAMMER_FLIP_OFFSET_PCT;

      timers.push(
        window.setTimeout(() => {
          setFacing(strikeFacing);
          setPhase('hammer');
          setPos({
            left: targetLeft,
            top: Math.max(2, Math.min(FLOOR_TOP_PCT, first.y - HAMMER_HIT_Y_PCT)),
          });
          playHammerClink(0.95);
        }, 0)
      );
      timers.push(
        window.setTimeout(() => {
          queue.forEach((h) => onSealHole(h.id, h.x, h.y));
          playSealChime();
        }, 320)
      );
      timers.push(
        window.setTimeout(() => {
          onComplete();
        }, 720)
      );
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    // Order holes left-to-right for smooth traversal across the barrels
    const ordered = [...queue].sort((a, b) => a.x - b.x);
    let cursorMs = 20;

    ordered.forEach((hole, idx) => {
      // Approach from the right (facing left) for far-left holes so craftsman never clips off the edge
      const strikeFacing: 1 | -1 = hole.x < 30 ? -1 : 1;
      const targetLeft =
        strikeFacing === 1
          ? hole.x - HAMMER_HIT_X_PCT
          : hole.x + HAMMER_FLIP_OFFSET_PCT;
      const targetTop = Math.max(
        2,
        Math.min(FLOOR_TOP_PCT, hole.y - HAMMER_HIT_Y_PCT)
      );
      const needsLadder = hole.y < LADDER_THRESHOLD_Y;
      const ladderCenterX = targetLeft + COOPER_SIZE_PCT * 0.48;
      const ladderTopY = Math.max(5, targetTop + COOPER_SIZE_PCT * 0.14);

      if (idx === 0) {
        const approachTop = needsLadder ? FLOOR_TOP_PCT : targetTop;
        timers.push(
          window.setTimeout(() => {
            setFacing(1);
            setPhase('walk-in');
            setPos({ left: targetLeft, top: approachTop });
          }, cursorMs)
        );
        cursorMs += 760;
      } else {
        const prevHole = ordered[idx - 1];
        const prevFacing: 1 | -1 = prevHole.x < 30 ? -1 : 1;
        const prevLeft =
          prevFacing === 1
            ? prevHole.x - HAMMER_HIT_X_PCT
            : prevHole.x + HAMMER_FLIP_OFFSET_PCT;
        const stepFacing: 1 | -1 = targetLeft >= prevLeft ? 1 : -1;
        const approachTop = needsLadder ? FLOOR_TOP_PCT : targetTop;
        timers.push(
          window.setTimeout(() => {
            setFacing(stepFacing);
            setPhase('walk-in');
            setPos({ left: targetLeft, top: approachTop });
          }, cursorMs)
        );
        cursorMs += 460;
      }

      if (needsLadder) {
        timers.push(
          window.setTimeout(() => {
            setFacing(strikeFacing);
            setPhase('place-ladder');
            setLadder({
              visible: true,
              xPct: ladderCenterX,
              topPct: ladderTopY,
              bottomPct: 94.0,
            });
            playLadderSettle();
          }, cursorMs)
        );
        cursorMs += 380;

        timers.push(
          window.setTimeout(() => {
            setFacing(strikeFacing);
            setPhase('climb-up');
            setPos({ left: targetLeft, top: targetTop });
          }, cursorMs)
        );
        cursorMs += 680;
      }

      // Start hammer swing animation (hand + arm + beveled hammer articulate cleanly)
      timers.push(
        window.setTimeout(() => {
          setFacing(strikeFacing);
          setPhase('hammer');
          setHammerCycle((c) => c + 1);
        }, cursorMs)
      );

      // Strike 1 impact (at 0.25 of 0.9s = 225ms)
      timers.push(
        window.setTimeout(() => {
          const burstKey = Date.now() + Math.floor(Math.random() * 10000);
          setSparkBursts((prev) => [
            ...prev,
            { key: burstKey, x: hole.x, y: hole.y, dir: strikeFacing },
          ]);
          playHammerClink(1.0);
          onHammerStrike?.(hole);
          timers.push(
            window.setTimeout(() => {
              setSparkBursts((prev) => prev.filter((b) => b.key !== burstKey));
            }, 560)
          );
        }, cursorMs + 225)
      );

      // Strike 2 impact + seal (at 0.72 of 0.9s = 648ms)
      timers.push(
        window.setTimeout(() => {
          const burstKey = Date.now() + 1000 + Math.floor(Math.random() * 10000);
          setSparkBursts((prev) => [
            ...prev,
            { key: burstKey, x: hole.x, y: hole.y, dir: strikeFacing },
          ]);
          playHammerClink(0.92);
          onHammerStrike?.(hole);
          onSealHole(hole.id, hole.x, hole.y);
          window.setTimeout(() => playSealChime(), 75);
          timers.push(
            window.setTimeout(() => {
              setSparkBursts((prev) => prev.filter((b) => b.key !== burstKey));
            }, 560)
          );
        }, cursorMs + 650)
      );

      cursorMs += 940;

      if (needsLadder) {
        timers.push(
          window.setTimeout(() => {
            setPhase('climb-down');
            setPos({ left: targetLeft, top: FLOOR_TOP_PCT });
          }, cursorMs)
        );
        cursorMs += 600;

        timers.push(
          window.setTimeout(() => {
            setLadder((prev) => ({ ...prev, visible: false }));
          }, cursorMs)
        );
        cursorMs += 200;
      }
    });

    // Turn left and exit smoothly off-stage
    timers.push(
      window.setTimeout(() => {
        setFacing(-1);
        setPhase('walk-out');
        setPos((prev) => ({ left: -26, top: prev.top }));
      }, cursorMs + 80)
    );

    timers.push(
      window.setTimeout(() => {
        onComplete();
      }, cursorMs + 880)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [queue, shouldReduceMotion, onSealHole, onHammerStrike, onComplete]);

  if (queue.length === 0) return null;

  const isWalking = phase === 'walk-in' || phase === 'walk-out';
  const isClimbing = phase === 'climb-up' || phase === 'climb-down';
  const isHammering = phase === 'hammer';

  const ladderHeightPct = Math.max(12, ladder.bottomPct - ladder.topPct);
  const rungCount = Math.max(4, Math.round(ladderHeightPct / 7));

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-40 overflow-visible"
    >
      {/* Stylized Line-Art Ladder (rendered in Barrel House vertical golden line style) */}
      <AnimatePresence>
        {ladder.visible && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0.15 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0.2 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            style={{
              left: `${ladder.xPct}%`,
              top: `${ladder.topPct}%`,
              height: `${ladderHeightPct}%`,
              width: '10%',
              transformOrigin: 'bottom center',
            }}
            className="absolute -translate-x-1/2 pointer-events-none z-30"
          >
            <svg
              viewBox="0 0 40 160"
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible drop-shadow-[0_8px_14px_rgba(0,0,0,0.9)]"
            >
              <defs>
                <pattern
                  id="bh-ladder-slat"
                  width="2.2"
                  height="10"
                  patternUnits="userSpaceOnUse"
                >
                  <rect x="0" y="0" width="1.15" height="10" fill="#f5d489" />
                </pattern>
                <pattern
                  id="bh-ladder-slat-dim"
                  width="2.2"
                  height="10"
                  patternUnits="userSpaceOnUse"
                >
                  <rect x="0" y="0" width="0.78" height="10" fill="#c89d54" />
                </pattern>
              </defs>

              <g transform="skewX(-5)">
                <rect x="6" y="0" width="4.4" height="160" fill="#0b0a09" />
                <rect
                  x="6"
                  y="0"
                  width="4.4"
                  height="160"
                  fill="url(#bh-ladder-slat)"
                  stroke="#f0ca7d"
                  strokeWidth="0.65"
                />

                <rect x="29.6" y="0" width="4.4" height="160" fill="#0b0a09" />
                <rect
                  x="29.6"
                  y="0"
                  width="4.4"
                  height="160"
                  fill="url(#bh-ladder-slat)"
                  stroke="#f0ca7d"
                  strokeWidth="0.65"
                />

                {Array.from({ length: rungCount }).map((_, rIdx) => {
                  const ry = 10 + (rIdx / Math.max(1, rungCount - 1)) * 138;
                  return (
                    <g key={rIdx}>
                      <rect
                        x="9.5"
                        y={ry}
                        width="21"
                        height="4.4"
                        fill="#0b0a09"
                      />
                      <rect
                        x="9.5"
                        y={ry}
                        width="21"
                        height="4.4"
                        fill="url(#bh-ladder-slat-dim)"
                        stroke="#f5d489"
                        strokeWidth="0.58"
                      />
                    </g>
                  );
                })}
              </g>
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stylized Line-Art Hammer Impact Spark & Splinter Particle Bursts at Exact Hole Coordinates */}
      <AnimatePresence>
        {sparkBursts.map((burst) => (
          <motion.div
            key={burst.key}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            style={{
              left: `${burst.x}%`,
              top: `${burst.y}%`,
              width: '96px',
              height: '96px',
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute pointer-events-none z-50 overflow-visible"
          >
            <svg
              viewBox="-48 -48 96 96"
              className="w-full h-full overflow-visible"
            >
              {/* Concentric hairline shockwave rings */}
              <motion.circle
                cx="0"
                cy="0"
                r="4"
                fill="none"
                stroke="#fff6cf"
                strokeWidth="1.2"
                initial={{ r: 2, opacity: 0.95 }}
                animate={{ r: 26, opacity: 0 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              />
              <motion.circle
                cx="0"
                cy="0"
                r="2"
                fill="none"
                stroke="#dfb86c"
                strokeWidth="0.85"
                strokeDasharray="3 3"
                initial={{ r: 1, opacity: 0.85 }}
                animate={{ r: 18, opacity: 0 }}
                transition={{ duration: 0.34, delay: 0.04, ease: 'easeOut' }}
              />

              {/* Brief crisp central flash cross */}
              <motion.g
                initial={{ scale: 0.3, opacity: 1 }}
                animate={{ scale: 1.4, opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <line
                  x1="-7"
                  y1="0"
                  x2="7"
                  y2="0"
                  stroke="#fff8dc"
                  strokeWidth="1.5"
                />
                <line
                  x1="0"
                  y1="-7"
                  x2="0"
                  y2="7"
                  stroke="#fff8dc"
                  strokeWidth="1.5"
                />
              </motion.g>

              {/* Radial stylized line-art spark streaks flying outward with gravity */}
              {LINE_SPARKS.map((sp, sIdx) => {
                const rad = (sp.angle * Math.PI) / 180;
                const ux = Math.cos(rad);
                const uy = Math.sin(rad);
                const endX = ux * sp.dist;
                const endY = uy * sp.dist + sp.drop;
                const strokeColor = sp.bright ? '#fff6cf' : '#f0ca7d';

                return (
                  <motion.line
                    key={sIdx}
                    x1={ux * 2}
                    y1={uy * 2}
                    x2={ux * (2 + sp.len)}
                    y2={uy * (2 + sp.len)}
                    stroke={strokeColor}
                    strokeWidth={sp.bright ? '1.6' : '1.15'}
                    strokeLinecap="round"
                    initial={{
                      x: 0,
                      y: 0,
                      opacity: 1,
                      scale: 1,
                    }}
                    animate={{
                      x: endX,
                      y: endY,
                      opacity: [1, 0.95, 0],
                      scale: [1, 0.85, 0.35],
                    }}
                    transition={{
                      duration: 0.44 + (sIdx % 3) * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />
                );
              })}

              {/* Geometric 4-point line-art star glints */}
              {STAR_GLINTS.map((gl, gIdx) => {
                const rad = (gl.angle * Math.PI) / 180;
                const tx = Math.cos(rad) * gl.dist;
                const ty = Math.sin(rad) * gl.dist + 4;
                const s = gl.size;
                return (
                  <motion.g
                    key={`glint-${gIdx}`}
                    initial={{ x: 0, y: 0, rotate: 0, scale: 0.6, opacity: 1 }}
                    animate={{
                      x: tx,
                      y: ty,
                      rotate: gl.rot,
                      scale: [0.6, 1.1, 0.2],
                      opacity: [1, 0.9, 0],
                    }}
                    transition={{
                      duration: 0.48,
                      delay: gIdx * 0.02,
                      ease: 'easeOut',
                    }}
                  >
                    <line
                      x1={-s}
                      y1="0"
                      x2={s}
                      y2="0"
                      stroke="#fff8d6"
                      strokeWidth="1.2"
                    />
                    <line
                      x1="0"
                      y1={-s}
                      x2="0"
                      y2={s}
                      stroke="#f0ca7d"
                      strokeWidth="1.2"
                    />
                  </motion.g>
                );
              })}
            </svg>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Craftsman Container (full stout figure, unclipped, dark occlusion mask + bright golden slats) */}
      <motion.div
        initial={{
          left: '-24%',
          top: `${FLOOR_TOP_PCT}%`,
          opacity: 0,
        }}
        animate={{
          left: `${pos.left}%`,
          top: `${pos.top}%`,
          opacity: phase === 'walk-out' ? 0 : 1,
        }}
        transition={
          phase === 'walk-in'
            ? { duration: 0.76, ease: [0.22, 1, 0.36, 1] }
            : phase === 'climb-up'
            ? { duration: 0.68, ease: [0.22, 1, 0.36, 1] }
            : phase === 'climb-down'
            ? { duration: 0.6, ease: [0.4, 0, 0.6, 1] }
            : phase === 'walk-out'
            ? { duration: 0.8, ease: [0.4, 0, 0.85, 0.7] }
            : { duration: 0.14 }
        }
        style={{ width: `${COOPER_SIZE_PCT}%` }}
        className="absolute aspect-square z-40"
      >
        {/* Ground / Rung Contact Shadow under Boots */}
        <div
          className="absolute bottom-[1%] left-[20%] right-[22%] h-[8%] rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.94) 0%, rgba(11, 10, 9, 0.5) 62%, transparent 88%)',
          }}
        />

        {/* Facing Mirror Container */}
        <motion.div
          animate={{ scaleX: facing }}
          transition={{ duration: 0.14 }}
          className="relative w-full h-full"
        >
          {/* Body Locomotion & Strike Lean Container */}
          <motion.div
            animate={
              isWalking
                ? {
                    y: [0, -3.5, 0, -3.5, 0],
                    rotate: [-2.2, 2.4, -2.2, 2.4, -2.2],
                  }
                : isClimbing
                ? {
                    y: [0, -4.5, 0, -4.5, 0],
                    rotate: [-4, 3, -4, 3, -4],
                  }
                : isHammering
                ? {
                    y: [0, 1.5, -1, 1.5, -1, 0],
                    rotate: [0, -6, 5, -5, 5, 0],
                  }
                : { y: 0, rotate: 0 }
            }
            transition={
              isWalking || isClimbing
                ? { duration: 0.42, repeat: Infinity, ease: 'easeInOut' }
                : isHammering
                ? {
                    duration: 0.9,
                    times: [0, 0.16, 0.25, 0.54, 0.72, 1],
                    ease: 'easeInOut',
                  }
                : { duration: 0.2 }
            }
            style={{ transformOrigin: '50% 92%' }}
            className="relative w-full h-full drop-shadow-[0_6px_16px_rgba(0,0,0,0.94)]"
          >
            {/* 1. Opaque Obsidian Silhouette Backing so barrel lines behind him NEVER bleed through */}
            <div className="absolute inset-0 pointer-events-none opacity-95">
              <Image
                src="/assets/cooper-craftsman-body.webp"
                alt=""
                fill
                sizes="190px"
                referrerPolicy="no-referrer"
                className="object-contain object-center select-none brightness-0 drop-shadow-[0_0_2px_rgba(240,202,125,0.48)]"
              />
            </div>

            {/* 2. Warm Tinted Form Underlay reinforcing exact clothing, apron, braids & boot detail */}
            <div className="absolute inset-0 opacity-[0.26] pointer-events-none">
              <Image
                src="/assets/cooper-craftsman-body.webp"
                alt=""
                fill
                sizes="190px"
                referrerPolicy="no-referrer"
                className="object-contain object-center select-none contrast-125 brightness-115 saturate-110"
              />
            </div>

            {/* 3. Craftsman Torso, Head, Twin Braids, Apron & Boots in Luminous Vertical Golden Slat Lines */}
            <div className="relative w-full h-full pointer-events-none">
              <SlatCanvas
                src="/assets/cooper-craftsman-body.webp"
                bgColor="#0b0a09"
                fillColor="#f5d489"
                cut={0.0}
                cutWhite={1.08}
                invert={true}
                ambientShimmer={false}
                config={{
                  xSquares: 108,
                  ySquares: 216,
                  blackPoint: 0,
                  whitePoint: 168,
                  gamma: 0.48,
                  minSquareWidth: 0.3,
                  maxSquareWidth: 0.8,
                  bgOpacity: 0,
                  fillOpacity: 1.0,
                }}
                className="w-full h-full object-contain"
              />
            </div>

            {/* 4. Articulated Forearm + Gripping Fist + Heavy Beveled Maul Hammer (pivoted cleanly at elbow 65.06% 37.81%) */}
            <motion.div
              key={`arm-swing-${hammerCycle}`}
              style={{ transformOrigin: '65.06% 37.81%' }}
              animate={
                isHammering
                  ? { rotate: [0, -28, 72, -20, 72, 0] }
                  : isWalking
                  ? { rotate: [-3, 3, -3] }
                  : isClimbing
                  ? { rotate: [-12, 6, -12] }
                  : { rotate: 0 }
              }
              transition={
                isHammering
                  ? {
                      duration: 0.9,
                      times: [0, 0.16, 0.25, 0.54, 0.72, 1],
                      ease: [0.32, 0, 0.22, 1],
                    }
                  : isWalking || isClimbing
                  ? { duration: 0.42, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.18 }
              }
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
            >
              {/* Forearm + Fist dark occlusion backing */}
              <div className="absolute inset-0 pointer-events-none opacity-95">
                <Image
                  src="/assets/cooper-craftsman-arm.webp"
                  alt=""
                  fill
                  sizes="190px"
                  referrerPolicy="no-referrer"
                  className="object-contain object-center select-none brightness-0 drop-shadow-[0_0_1.5px_rgba(240,202,125,0.45)]"
                />
              </div>

              {/* Forearm + Fist warm tinted detail underlay */}
              <div className="absolute inset-0 opacity-[0.28] pointer-events-none">
                <Image
                  src="/assets/cooper-craftsman-arm.webp"
                  alt=""
                  fill
                  sizes="190px"
                  referrerPolicy="no-referrer"
                  className="object-contain object-center select-none contrast-125 brightness-115"
                />
              </div>

              {/* Forearm + Fist in matching Luminous Vertical Golden Slat Lines */}
              <div className="relative w-full h-full pointer-events-none">
                <SlatCanvas
                  src="/assets/cooper-craftsman-arm.webp"
                  bgColor="#0b0a09"
                  fillColor="#f5d489"
                  cut={0.0}
                  cutWhite={1.08}
                  invert={true}
                  ambientShimmer={false}
                  config={{
                    xSquares: 108,
                    ySquares: 216,
                    blackPoint: 0,
                    whitePoint: 168,
                    gamma: 0.48,
                    minSquareWidth: 0.3,
                    maxSquareWidth: 0.8,
                    bgOpacity: 0,
                    fillOpacity: 1.0,
                  }}
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Heavy Beveled Sledgehammer Maul anchored cleanly at his moving Fist (367.6, 134.6) */}
              <svg
                viewBox="0 0 512 512"
                className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
              >
                <defs>
                  <pattern
                    id="bh-maul-slat-bright"
                    width="5.2"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect x="0" y="0" width="3.2" height="20" fill="#f8db96" />
                  </pattern>
                  <pattern
                    id="bh-maul-slat-mid"
                    width="5.2"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect x="0" y="0" width="2.3" height="20" fill="#e5be72" />
                  </pattern>
                  <pattern
                    id="bh-maul-slat-dark"
                    width="5.2"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect x="0" y="0" width="1.6" height="20" fill="#c89d54" />
                  </pattern>
                </defs>

                {/* Explicit translate(367.6, 134.6) so motion.g rotates reliably around local (0,0) = fist */}
                <g transform="translate(367.6, 134.6)">
                  <motion.g
                    animate={
                      isHammering
                        ? { rotate: [0, -18, 98, -14, 98, 0] }
                        : { rotate: 0 }
                    }
                    transition={
                      isHammering
                        ? {
                            duration: 0.9,
                            times: [0, 0.16, 0.25, 0.54, 0.72, 1],
                            ease: [0.32, 0, 0.22, 1],
                          }
                        : { duration: 0.18 }
                    }
                  >
                    <g transform="rotate(-72)">
                      {/* Heavy Ash Handle passing through fist up to beveled head */}
                      <rect
                        x="-7"
                        y="-226"
                        width="14"
                        height="270"
                        rx="3"
                        fill="#0b0a09"
                      />
                      <rect
                        x="-7"
                        y="-226"
                        width="14"
                        height="270"
                        rx="3"
                        fill="url(#bh-maul-slat-mid)"
                        stroke="#f5d489"
                        strokeWidth="2.2"
                      />
                      {/* Fist grip wrap highlight */}
                      <rect
                        x="-8"
                        y="-12"
                        width="16"
                        height="24"
                        rx="4"
                        fill="url(#bh-maul-slat-bright)"
                        stroke="#0b0a09"
                        strokeWidth="2"
                      />

                      {/* Heavy Beveled Iron & Brass Sledgehammer Maul Head */}
                      <polygon
                        points="-34,-262 34,-262 42,-248 42,-214 34,-200 -34,-200 -42,-214 -42,-248"
                        fill="#0b0a09"
                      />
                      <polygon
                        points="-34,-262 34,-262 42,-248 42,-214 34,-200 -34,-200 -42,-214 -42,-248"
                        fill="url(#bh-maul-slat-dark)"
                        stroke="#f5d489"
                        strokeWidth="2.6"
                      />
                      <line
                        x1="-18"
                        y1="-262"
                        x2="-18"
                        y2="-200"
                        stroke="#f5d489"
                        strokeWidth="2.2"
                      />
                      <polygon
                        points="22,-262 34,-262 42,-248 42,-214 34,-200 22,-200"
                        fill="url(#bh-maul-slat-bright)"
                      />
                    </g>
                  </motion.g>
                </g>
              </svg>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
