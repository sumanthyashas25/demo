'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { SlatCanvas } from '@/components/SlatCanvas';
import type { BarrelLeak } from '@/components/BarrelLiquidLeaks';

type CooperPhase =
  | 'walk-in'
  | 'place-ladder'
  | 'climb-up'
  | 'hammer'
  | 'climb-down'
  | 'walk-out';

interface BarrelCooperAnimationProps {
  queue: BarrelLeak[];
  onSealHole: (id: number, x: number, y: number) => void;
  onComplete: () => void;
}

// Cooper container is w-[24%] aspect-square (24% x 24% of barrel box).
// At hammer strike angle (+174deg from shoulder carry), the beveled sledgehammer face lands at:
// x ~ 121.5% of box (29.16% stage width), y ~ 35.5% of box (8.52% stage height).
const COOPER_SIZE_PCT = 24;
const HAMMER_HIT_X_PCT = 1.215 * COOPER_SIZE_PCT; // 29.16%
const HAMMER_HIT_Y_PCT = 0.355 * COOPER_SIZE_PCT; // 8.52%
const FLOOR_TOP_PCT = 70.5; // Cooper boots rest cleanly at ~93.3% floor line
const LADDER_THRESHOLD_Y = 67; // Any hole above y=67% requires placing & climbing a ladder

const SPARK_VECTORS = [
  { angle: -135, dist: 16 },
  { angle: -90, dist: 19 },
  { angle: -45, dist: 16 },
  { angle: 5, dist: 14 },
  { angle: 45, dist: 15 },
];

export function BarrelCooperAnimation({
  queue,
  onSealHole,
  onComplete,
}: BarrelCooperAnimationProps) {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<CooperPhase>('walk-in');
  const [pos, setPos] = useState<{ left: number; top: number }>({
    left: -26,
    top: FLOOR_TOP_PCT,
  });
  const [facing, setFacing] = useState<1 | -1>(1);
  const [strikePulse, setStrikePulse] = useState(0);
  const [ladder, setLadder] = useState<{
    visible: boolean;
    xPct: number;
    topPct: number;
    bottomPct: number;
  }>({
    visible: false,
    xPct: 30,
    topPct: 40,
    bottomPct: 93.5,
  });

  useEffect(() => {
    if (queue.length === 0) {
      const doneEarly = window.setTimeout(() => onComplete(), 0);
      return () => window.clearTimeout(doneEarly);
    }

    const timers: number[] = [];

    if (shouldReduceMotion) {
      const first = queue[0];
      timers.push(
        window.setTimeout(() => {
          setPhase('hammer');
          setPos({
            left: first.x - HAMMER_HIT_X_PCT,
            top: first.y - HAMMER_HIT_Y_PCT,
          });
        }, 0)
      );
      timers.push(
        window.setTimeout(() => {
          queue.forEach((h) => onSealHole(h.id, h.x, h.y));
        }, 300)
      );
      timers.push(
        window.setTimeout(() => {
          onComplete();
        }, 700)
      );
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    // Order holes left-to-right so craftsman progresses cleanly across the pyramid
    const ordered = [...queue].sort((a, b) => a.x - b.x);
    let cursorMs = 20;

    ordered.forEach((hole, idx) => {
      const targetLeft = hole.x - HAMMER_HIT_X_PCT;
      const targetTop = Math.min(FLOOR_TOP_PCT, hole.y - HAMMER_HIT_Y_PCT);
      const needsLadder = hole.y < LADDER_THRESHOLD_Y;
      const ladderCenterX = targetLeft + COOPER_SIZE_PCT * 0.48;
      const ladderTopY = Math.max(8, targetTop + COOPER_SIZE_PCT * 0.14);

      if (idx === 0) {
        // Walk from off-screen left along the floor to the hole (or ladder base)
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
        const prevLeft = ordered[idx - 1].x - HAMMER_HIT_X_PCT;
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
        // Place the line-art wooden ladder cleanly from floor up to hole height
        timers.push(
          window.setTimeout(() => {
            setFacing(1);
            setPhase('place-ladder');
            setLadder({
              visible: true,
              xPct: ladderCenterX,
              topPct: ladderTopY,
              bottomPct: 94.2,
            });
          }, cursorMs)
        );
        cursorMs += 380;

        // Climb the ladder smoothly to reach the exact hole height
        timers.push(
          window.setTimeout(() => {
            setPhase('climb-up');
            setPos({ left: targetLeft, top: targetTop });
          }, cursorMs)
        );
        cursorMs += 680;
      }

      // Hammer directly at the exact hole coordinates (2 forceful sledgehammer strikes)
      timers.push(
        window.setTimeout(() => {
          setFacing(1);
          setPhase('hammer');
        }, cursorMs)
      );

      timers.push(
        window.setTimeout(() => {
          setStrikePulse((p) => p + 1);
        }, cursorMs + 220)
      );

      timers.push(
        window.setTimeout(() => {
          setStrikePulse((p) => p + 1);
          onSealHole(hole.id, hole.x, hole.y);
        }, cursorMs + 660)
      );

      cursorMs += 920;

      if (needsLadder) {
        // Climb back down the ladder to the floor and stow the ladder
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

    // Turn left and walk off-screen cleanly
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
  }, [queue, shouldReduceMotion, onSealHole, onComplete]);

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
      {/* Line-Art Ladder (rendered in Barrel House vertical golden line style) */}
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
              width: '9.5%',
              transformOrigin: 'bottom center',
            }}
            className="absolute -translate-x-1/2 pointer-events-none z-30"
          >
            <svg
              viewBox="0 0 40 160"
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)]"
            >
              <defs>
                <pattern
                  id="bh-ladder-slat"
                  width="2.2"
                  height="10"
                  patternUnits="userSpaceOnUse"
                >
                  <rect x="0" y="0" width="1.15" height="10" fill="#f0ca7d" />
                </pattern>
                <pattern
                  id="bh-ladder-slat-dim"
                  width="2.2"
                  height="10"
                  patternUnits="userSpaceOnUse"
                >
                  <rect x="0" y="0" width="0.72" height="10" fill="#c89d54" />
                </pattern>
              </defs>

              {/* Slight architectural tilt leaning toward the barrel */}
              <g transform="skewX(-5)">
                {/* Left Side Rail */}
                <rect x="6" y="0" width="4.2" height="160" fill="#0b0a09" />
                <rect
                  x="6"
                  y="0"
                  width="4.2"
                  height="160"
                  fill="url(#bh-ladder-slat)"
                  stroke="#dfb86c"
                  strokeWidth="0.6"
                />

                {/* Right Side Rail */}
                <rect x="29.8" y="0" width="4.2" height="160" fill="#0b0a09" />
                <rect
                  x="29.8"
                  y="0"
                  width="4.2"
                  height="160"
                  fill="url(#bh-ladder-slat)"
                  stroke="#dfb86c"
                  strokeWidth="0.6"
                />

                {/* Horizontal Rungs in Vertical Line-Art Fill */}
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
                        stroke="#f0ca7d"
                        strokeWidth="0.55"
                      />
                    </g>
                  );
                })}
              </g>
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Craftsman Container (exact proportions & features of shared craftsman in golden vertical line style) */}
      <motion.div
        initial={{
          left: '-26%',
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
        {/* Ground / Rung Shadow under Boots */}
        <div
          className="absolute bottom-[3%] left-[22%] right-[24%] h-[8%] rounded-[50%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.92) 0%, rgba(11, 10, 9, 0.45) 60%, transparent 85%)',
          }}
        />

        {/* Hammer Strike Sparks centered at exact hole hit point (121.5%, 35.5% inside 24% box) */}
        <AnimatePresence>
          {strikePulse > 0 && isHammering && (
            <motion.div
              key={strikePulse}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: 'easeOut' }}
              className="absolute pointer-events-none z-50"
              style={{
                left: '121.5%',
                top: '35.5%',
                width: '36px',
                height: '36px',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <motion.div
                initial={{ scale: 0.25, opacity: 0.95 }}
                animate={{ scale: 1.55, opacity: 0 }}
                transition={{ duration: 0.34, ease: 'easeOut' }}
                className="absolute inset-0 rounded-full border border-[#fff2be]"
              />
              {SPARK_VECTORS.map((sp, i) => {
                const rad = (sp.angle * Math.PI) / 180;
                const tx = Math.cos(rad) * sp.dist;
                const ty = Math.sin(rad) * sp.dist;
                return (
                  <motion.span
                    key={i}
                    initial={{ x: 16, y: 16, scale: 1, opacity: 1 }}
                    animate={{ x: 16 + tx, y: 16 + ty, scale: 0.15, opacity: 0 }}
                    transition={{ duration: 0.32, ease: 'easeOut' }}
                    className="absolute w-1.5 h-1.5 rounded-full bg-[#fff6cf] shadow-[0_0_8px_#f0ca7d]"
                  />
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Articulated Body Motion Wrapper */}
        <motion.div
          animate={{ scaleX: facing }}
          transition={{ duration: 0.14 }}
          className="relative w-full h-full"
        >
          <motion.div
            animate={
              isWalking
                ? {
                    y: [0, -3, 0, -3, 0],
                    rotate: [-2, 2.2, -2, 2.2, -2],
                  }
                : isClimbing
                ? {
                    y: [0, -4, 0, -4, 0],
                    rotate: [-4, 3, -4, 3, -4],
                  }
                : isHammering
                ? {
                    y: [0, 1.5, 0, 1.5, 0],
                    rotate: [0, -5, 4, -5, 4, 0],
                  }
                : { y: 0, rotate: 0 }
            }
            transition={
              isWalking || isClimbing
                ? { duration: 0.42, repeat: Infinity, ease: 'easeInOut' }
                : isHammering
                ? {
                    duration: 0.9,
                    times: [0, 0.18, 0.28, 0.62, 0.74, 1],
                    ease: 'easeInOut',
                  }
                : { duration: 0.2 }
            }
            style={{ transformOrigin: '50% 92%' }}
            className="relative w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.88)]"
          >
            {/* Subtle dark depth underlay matching the barrel pyramid treatment */}
            <div className="absolute inset-0 opacity-[0.18] pointer-events-none">
              <Image
                src="/assets/cooper-craftsman-body.webp"
                alt=""
                fill
                sizes="180px"
                referrerPolicy="no-referrer"
                className="object-contain object-center select-none contrast-125 brightness-90"
              />
            </div>

            {/* Exact Craftsman rendered via SlatCanvas in Barrel House Golden Vertical Line Style */}
            <div className="relative w-full h-full pointer-events-none">
              <SlatCanvas
                src="/assets/cooper-craftsman-body.webp"
                bgColor="#0b0a09"
                fillColor="#f0ca7d"
                cut={0.0}
                cutWhite={1.08}
                invert={true}
                ambientShimmer={false}
                config={{
                  xSquares: 96,
                  ySquares: 192,
                  blackPoint: 15,
                  whitePoint: 235,
                  gamma: 0.76,
                  minSquareWidth: 0.14,
                  maxSquareWidth: 0.64,
                  bgOpacity: 0,
                  fillOpacity: 1.0,
                }}
                className="w-full h-full object-contain"
              />
            </div>

            {/* Exact Heavy Beveled Maul Hammer in Matching Vertical Golden Line Style, anchored at his fist (377/512=73.6%, 137/512=26.8%) */}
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
                  <rect x="0" y="0" width="3.1" height="20" fill="#f0ca7d" />
                </pattern>
                <pattern
                  id="bh-maul-slat-mid"
                  width="5.2"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <rect x="0" y="0" width="2.2" height="20" fill="#dfb86c" />
                </pattern>
                <pattern
                  id="bh-maul-slat-dark"
                  width="5.2"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <rect x="0" y="0" width="1.4" height="20" fill="#c89d54" />
                </pattern>
              </defs>

              {/* Fist Anchor at (377, 137): rotate=0 sits on shoulder just like image_510af142.png; rotate=174 slams into barrel hole! */}
              <motion.g
                style={{ transformOrigin: '377px 137px' }}
                animate={
                  isHammering
                    ? { rotate: [0, -34, 174, -22, 174, 0] }
                    : { rotate: 0 }
                }
                transition={
                  isHammering
                    ? {
                        duration: 0.9,
                        times: [0, 0.16, 0.25, 0.56, 0.73, 1],
                        ease: [0.32, 0, 0.22, 1],
                      }
                    : { duration: 0.2 }
                }
              >
                <g transform="translate(377, 137) rotate(-72)">
                  {/* Heavy Ash Handle passing from trail end (+42) through fist up to beveled head (-240) */}
                  <rect
                    x="-7"
                    y="-228"
                    width="14"
                    height="274"
                    rx="3"
                    fill="#0b0a09"
                  />
                  <rect
                    x="-7"
                    y="-228"
                    width="14"
                    height="274"
                    rx="3"
                    fill="url(#bh-maul-slat-mid)"
                    stroke="#f0ca7d"
                    strokeWidth="2.2"
                  />
                  {/* Fist finger wrap grip highlight */}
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
                    points="-34,-264 34,-264 42,-250 42,-216 34,-202 -34,-202 -42,-216 -42,-250"
                    fill="#0b0a09"
                  />
                  <polygon
                    points="-34,-264 34,-264 42,-250 42,-216 34,-202 -34,-202 -42,-216 -42,-250"
                    fill="url(#bh-maul-slat-dark)"
                    stroke="#f0ca7d"
                    strokeWidth="2.6"
                  />
                  {/* Chamfer bevel lines matching image_510af142.png */}
                  <line
                    x1="-18"
                    y1="-264"
                    x2="-18"
                    y2="-202"
                    stroke="#f0ca7d"
                    strokeWidth="2.2"
                  />
                  <polygon
                    points="22,-264 34,-264 42,-250 42,-216 34,-202 22,-202"
                    fill="url(#bh-maul-slat-bright)"
                  />
                </g>
              </motion.g>
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
