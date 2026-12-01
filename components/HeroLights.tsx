'use client';

import React from 'react';
import Image from 'next/image';

export function HeroLights() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-10 overflow-hidden select-none"
    >
      {/* Layer 1: Ambient Warm Golden Light Wash (radiates softly across the courtyard feature wall) */}
      <div className="absolute inset-0 bh-ambient-bloom will-change-[opacity,filter]">
        <Image
          src="/assets/feature-wall-ambient-bloom.png"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] mix-blend-screen pointer-events-none opacity-85"
        />
      </div>

      {/* Base Resting Sconce Layer: ensures the 4 wall sconce tubes have steady warm luminescence */}
      <div className="absolute inset-0 bh-sconces-base pointer-events-none">
        <Image
          src="/assets/feature-wall-sconces-outer.png"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] mix-blend-screen pointer-events-none"
        />
        <Image
          src="/assets/feature-wall-sconces-inner.png"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] mix-blend-screen pointer-events-none"
        />
      </div>

      {/* Layer 2: Outer Sconces - Downward flowing light stream */}
      <div className="absolute inset-0 bh-sconces-flow-outer will-change-[mask-position,filter]">
        <Image
          src="/assets/feature-wall-sconces-outer.png"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] mix-blend-screen pointer-events-none"
        />
      </div>

      {/* Layer 3: Inner Sconces - Downward flowing light stream */}
      <div className="absolute inset-0 bh-sconces-flow-inner will-change-[mask-position,filter]">
        <Image
          src="/assets/feature-wall-sconces-inner.png"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] mix-blend-screen pointer-events-none"
        />
      </div>

      {/* Layer 4: Top Center Pendant Lantern with Warm Radial Downward Corona */}
      <div className="absolute inset-0 bh-pendant-lantern will-change-[opacity,filter]">
        <Image
          src="/assets/feature-wall-pendant.png"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] mix-blend-screen pointer-events-none"
        />
      </div>
    </div>
  );
}
