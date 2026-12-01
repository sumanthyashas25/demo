'use client';

import React from 'react';
import Image from 'next/image';

export function HeroLights() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-10 overflow-hidden select-none mix-blend-screen"
      style={{ contain: 'layout paint' }}
    >
      {/* Outer Wall Sconces (2 outer vertical tubes): Resting base + downward flowing light stream */}
      <div className="absolute inset-0 opacity-25 mix-blend-screen">
        <Image
          src="/assets/feature-wall-sconces-outer-halo.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] pointer-events-none"
        />
      </div>
      <div className="absolute inset-0 bh-sconces-flow-outer mix-blend-screen">
        <Image
          src="/assets/feature-wall-sconces-outer-halo.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] pointer-events-none"
        />
        <Image
          src="/assets/feature-wall-sconces-outer-core.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] mix-blend-screen pointer-events-none"
        />
      </div>

      {/* Inner Wall Sconces (2 inner vertical tubes): Resting base + downward flowing light stream */}
      <div className="absolute inset-0 opacity-25 mix-blend-screen">
        <Image
          src="/assets/feature-wall-sconces-inner-halo.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] pointer-events-none"
        />
      </div>
      <div className="absolute inset-0 bh-sconces-flow-inner mix-blend-screen">
        <Image
          src="/assets/feature-wall-sconces-inner-halo.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] pointer-events-none"
        />
        <Image
          src="/assets/feature-wall-sconces-inner-core.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] mix-blend-screen pointer-events-none"
        />
      </div>

      {/* Top Center Pendant Lantern: Tight warm radial halo + live tungsten filament core */}
      <div className="absolute inset-0 bh-pendant-halo mix-blend-screen will-change-[opacity]">
        <Image
          src="/assets/feature-wall-pendant-halo.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] pointer-events-none"
        />
      </div>
      <div className="absolute inset-0 bh-pendant-core mix-blend-screen will-change-[opacity]">
        <Image
          src="/assets/feature-wall-pendant-core.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-[50%_36%] pointer-events-none"
        />
      </div>
    </div>
  );
}
