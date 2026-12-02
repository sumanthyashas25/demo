'use client';

import React, { useState } from 'react';

const DELAYS = ['-0.3s', '-0.6s', '-0.15s', '-0.45s', '-0.2s'];

export function AmbientBars() {
  const [paused, setPaused] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setPaused((prev) => !prev)}
      aria-label={paused ? 'Resume ambient visual bars' : 'Pause ambient visual bars'}
      aria-pressed={paused}
      title={paused ? 'Ambient equalizer paused' : 'Ambient equalizer active'}
      className={`fixed bottom-2 right-2 sm:bottom-3 sm:right-3 lg:right-auto lg:left-4 z-40 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer transition-opacity hover:opacity-100 opacity-85 ${
        paused ? 'eq-paused' : ''
      }`}
    >
      <span className="flex items-end gap-[3px] h-5 px-2 py-1 bg-[#0b0a09]/90 border border-[#c89d54]/35">
        {DELAYS.map((delay, idx) => (
          <span
            key={idx}
            style={{ animationDelay: delay }}
            className="eq-bar-anim block w-[2px] h-full bg-[#c89d54]"
          />
        ))}
      </span>
    </button>
  );
}
