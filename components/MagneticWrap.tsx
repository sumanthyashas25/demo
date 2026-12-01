'use client';

import React, { useRef } from 'react';

export function MagneticWrap({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / Math.max(rect.width / 2, 1);
    const tx = (e.clientX - cx) * 0.35;
    const ty = (e.clientY - cy) * 0.35;
    const rot = dx * 4;
    ref.current.style.transition = 'transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)';
    ref.current.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.transition = 'transform 0.9s cubic-bezier(0.22, 1.4, 0.36, 1)';
    ref.current.style.transform = 'translate3d(0,0,0) rotate(0deg)';
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transform: 'translate3d(0,0,0) rotate(0deg)',
        transition: 'transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)',
      }}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}
