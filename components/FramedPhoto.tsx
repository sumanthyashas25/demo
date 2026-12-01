'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';

interface FramedPhotoProps {
  src: string;
  alt: string;
  caption?: string;
  kicker?: string;
  aspectClass?: string;
  sizes?: string;
  priority?: boolean;
  variant?: 'dark' | 'ivory';
  objectPositionClass?: string;
  delay?: number;
  className?: string;
}

export function FramedPhoto({
  src,
  alt,
  caption,
  kicker,
  aspectClass = 'aspect-[16/10]',
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  variant = 'dark',
  objectPositionClass = 'object-center',
  delay = 0,
  className = '',
}: FramedPhotoProps) {
  const shouldReduceMotion = useReducedMotion();

  const outerFrame =
    variant === 'dark'
      ? 'bg-[#141210] border border-[#c89d54]/55'
      : 'bg-[#0b0a09] border border-[#c89d54]/60';

  const innerBorder =
    variant === 'dark'
      ? 'border border-[#c89d54]/28'
      : 'border border-[#c89d54]/30';

  return (
    <motion.figure
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.25, 1, 0.5, 1],
      }}
      className={`group p-2 sm:p-2.5 rounded-xl ${outerFrame} ${className}`}
      style={{
        boxShadow:
          variant === 'dark'
            ? '0 14px 36px rgba(0, 0, 0, 0.45)'
            : '0 14px 34px rgba(11, 10, 9, 0.18)',
      }}
    >
      <div className={`relative w-full ${aspectClass} overflow-hidden rounded-lg bg-[#0b0a09] ${innerBorder}`}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          quality={85}
          referrerPolicy="no-referrer"
          className={`object-cover ${objectPositionClass} card-zoom`}
        />
      </div>

      {(kicker || caption) && (
        <figcaption className="px-2 pt-3 pb-1.5 flex flex-wrap items-baseline justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            {kicker && (
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#dfb86c]">
                {kicker}
              </p>
            )}
            {caption && (
              <p className="text-xs sm:text-sm font-semibold text-[#f4efe6] leading-snug">
                {caption}
              </p>
            )}
          </div>
        </figcaption>
      )}
    </motion.figure>
  );
}
