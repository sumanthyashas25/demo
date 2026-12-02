'use client';

import React from 'react';

interface BarrelLineArtSvgProps {
  className?: string;
  isMobile?: boolean;
}

/**
 * Responsive SVG vector line-art overlay for the 3-barrel pyramid centerpiece.
 * Maintains pristine 1:1 aspect ratio across all mobile and desktop breakpoints,
 * rendering crisp, non-scaling vector barrel staves, rims, and hoops that never
 * blur or alias on small screens.
 */
export function BarrelLineArtSvg({
  className = '',
  isMobile = false,
}: BarrelLineArtSvgProps) {
  const strokeW = isMobile ? '1.1' : '1.3';
  const rimStrokeW = isMobile ? '1.3' : '1.6';

  return (
    <svg
      viewBox="0 0 1000 1000"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none select-none z-15 ${className}`}
    >
      <defs>
        <linearGradient id="bh-slat-gold-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#dfb86c" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#f3d488" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#a97d34" stopOpacity="0.7" />
        </linearGradient>

        <linearGradient id="bh-slat-soft-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#dfb86c" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#f3d488" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#dfb86c" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* ============================================================
          TOP BARREL — Center (496, 305), Rim radius ~162
      ============================================================ */}
      <g opacity={isMobile ? '0.78' : '0.65'}>
        {/* Barrel Head Rims */}
        <circle
          cx="496"
          cy="305"
          r="164"
          fill="none"
          stroke="url(#bh-slat-gold-grad)"
          strokeWidth={rimStrokeW}
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="496"
          cy="305"
          r="156"
          fill="none"
          stroke="#dfb86c"
          strokeWidth={strokeW}
          strokeDasharray="4 3"
          opacity="0.6"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="496"
          cy="305"
          r="142"
          fill="none"
          stroke="#c89d54"
          strokeWidth="0.8"
          opacity="0.4"
          vectorEffect="non-scaling-stroke"
        />

        {/* Top Barrel Stave Hoops & Outer Contours */}
        <path
          d="M 334 305 C 334 195 406 142 496 142 C 586 142 658 195 658 305"
          fill="none"
          stroke="#dfb86c"
          strokeWidth={strokeW}
          opacity="0.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 360 210 Q 500 178 640 210"
          fill="none"
          stroke="url(#bh-slat-gold-grad)"
          strokeWidth={strokeW}
          opacity="0.7"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 390 170 Q 500 152 610 170"
          fill="none"
          stroke="#c89d54"
          strokeWidth={strokeW}
          opacity="0.5"
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* ============================================================
          BOTTOM-LEFT BARREL — Center (282, 655), Rim radius ~162
      ============================================================ */}
      <g opacity={isMobile ? '0.78' : '0.65'}>
        {/* Barrel Head Rims */}
        <circle
          cx="282"
          cy="655"
          r="164"
          fill="none"
          stroke="url(#bh-slat-gold-grad)"
          strokeWidth={rimStrokeW}
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="282"
          cy="655"
          r="156"
          fill="none"
          stroke="#dfb86c"
          strokeWidth={strokeW}
          strokeDasharray="4 3"
          opacity="0.6"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="282"
          cy="655"
          r="142"
          fill="none"
          stroke="#c89d54"
          strokeWidth="0.8"
          opacity="0.4"
          vectorEffect="non-scaling-stroke"
        />

        {/* Bottom-Left Barrel Body Curves */}
        <path
          d="M 120 655 C 120 545 192 492 282 492 C 372 492 444 545 444 655"
          fill="none"
          stroke="#dfb86c"
          strokeWidth={strokeW}
          opacity="0.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 145 560 Q 282 528 420 560"
          fill="none"
          stroke="url(#bh-slat-gold-grad)"
          strokeWidth={strokeW}
          opacity="0.65"
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* ============================================================
          BOTTOM-RIGHT BARREL — Center (710, 655), Rim radius ~162
      ============================================================ */}
      <g opacity={isMobile ? '0.78' : '0.65'}>
        {/* Barrel Head Rims */}
        <circle
          cx="710"
          cy="655"
          r="164"
          fill="none"
          stroke="url(#bh-slat-gold-grad)"
          strokeWidth={rimStrokeW}
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="710"
          cy="655"
          r="156"
          fill="none"
          stroke="#dfb86c"
          strokeWidth={strokeW}
          strokeDasharray="4 3"
          opacity="0.6"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx="710"
          cy="655"
          r="142"
          fill="none"
          stroke="#c89d54"
          strokeWidth="0.8"
          opacity="0.4"
          vectorEffect="non-scaling-stroke"
        />

        {/* Bottom-Right Barrel Body Curves & Bilge Hoops */}
        <path
          d="M 548 655 C 548 545 620 492 710 492 C 800 492 872 545 872 655"
          fill="none"
          stroke="#dfb86c"
          strokeWidth={strokeW}
          opacity="0.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 575 560 Q 710 528 845 560"
          fill="none"
          stroke="url(#bh-slat-gold-grad)"
          strokeWidth={strokeW}
          opacity="0.65"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 710 492 C 770 515 825 570 850 655"
          fill="none"
          stroke="#c89d54"
          strokeWidth={strokeW}
          opacity="0.5"
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* Ambient Fine Line-Art Highlight Staves across the Barrel Pyramid */}
      <g stroke="url(#bh-slat-soft-grad)" strokeWidth={strokeW} opacity="0.45" vectorEffect="non-scaling-stroke">
        {/* Top barrel vertical center slats */}
        <line x1="465" y1="148" x2="465" y2="460" />
        <line x1="496" y1="142" x2="496" y2="468" />
        <line x1="527" y1="148" x2="527" y2="460" />

        {/* Bottom-left vertical slats */}
        <line x1="250" y1="498" x2="250" y2="810" />
        <line x1="282" y1="492" x2="282" y2="818" />
        <line x1="314" y1="498" x2="314" y2="810" />

        {/* Bottom-right vertical slats */}
        <line x1="678" y1="498" x2="678" y2="810" />
        <line x1="710" y1="492" x2="710" y2="818" />
        <line x1="742" y1="498" x2="742" y2="810" />
      </g>
    </svg>
  );
}
