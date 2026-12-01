'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Armchair,
  Check,
  Compass,
  DoorOpen,
  Layers,
  Sparkles,
  Trees,
  Tv,
  Users,
  Wine,
} from 'lucide-react';

export const SEATING_AREAS = [
  'Indoor Lounge',
  'Mezzanine',
  'Outdoor Seating',
  'Sports Screen Zone',
  'Bar Counter',
] as const;

export type SeatingArea = (typeof SEATING_AREAS)[number];

interface ZoneMeta {
  id: SeatingArea;
  shortLabel: string;
  wing: string;
  capacityLabel: string;
  minGuests: number;
  maxRecommended: number;
  vibe: string;
  highlights: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ZONES: Record<SeatingArea, ZoneMeta> = {
  Mezzanine: {
    id: 'Mezzanine',
    shortLabel: 'Mezzanine Deck',
    wing: 'Upper Balcony · Fountain View',
    capacityLabel: '4–12 Guests',
    minGuests: 2,
    maxRecommended: 12,
    vibe: 'Elevated upper-deck dining overlooking the glowing central water feature.',
    highlights: 'Family dining · Group feasts · Elevated courtyard sightline',
    icon: Layers,
  },
  'Sports Screen Zone': {
    id: 'Sports Screen Zone',
    shortLabel: 'Sports Screen',
    wing: 'North-East Arena',
    capacityLabel: '2–10 Guests',
    minGuests: 2,
    maxRecommended: 10,
    vibe: 'Plush armchair seating angled directly toward our oversized match-day screen.',
    highlights: 'Live cricket & Premier League · High-energy audio · Direct screen view',
    icon: Tv,
  },
  'Indoor Lounge': {
    id: 'Indoor Lounge',
    shortLabel: 'Indoor Lounge',
    wing: 'West Emblem Hall · AC',
    capacityLabel: '2–8 Guests',
    minGuests: 1,
    maxRecommended: 8,
    vibe: 'Low-lit booths framed by our signature antique gold slatted emblem wall.',
    highlights: 'Climate-controlled · Intimate leather booths · Table bottle service',
    icon: Armchair,
  },
  'Outdoor Seating': {
    id: 'Outdoor Seating',
    shortLabel: 'Courtyard',
    wing: 'Skylit Atrium & Greenery',
    capacityLabel: '2–14 Guests',
    minGuests: 2,
    maxRecommended: 14,
    vibe: 'Breezy double-height courtyard surrounded by indoor greens, mural art & warm pendants.',
    highlights: 'Open-air ambience · Central fountain · Ideal for celebrations',
    icon: Trees,
  },
  'Bar Counter': {
    id: 'Bar Counter',
    shortLabel: 'Bar Counter',
    wing: 'South Timber Spine',
    capacityLabel: '1–4 Guests',
    minGuests: 1,
    maxRecommended: 4,
    vibe: 'Front-row high stools along the backlit bottle wall and ribbed timber bar.',
    highlights: 'Craft cocktails · Chilled draught taps · Bartender showcase',
    icon: Wine,
  },
};

function ZoneFurnitureGraphic({
  zone,
  active,
}: {
  zone: SeatingArea;
  active: boolean;
}) {
  const stroke = active ? 'border-[#dfb86c]/80' : 'border-[#c89d54]/35';
  const fill = active ? 'bg-[#c89d54]/22' : 'bg-[#f4efe6]/[0.04]';
  const accent = active ? 'bg-[#dfb86c]' : 'bg-[#c89d54]/45';

  if (zone === 'Mezzanine') {
    return (
      <div aria-hidden="true" className="flex items-center gap-3 pt-1">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex flex-col items-center gap-0.5">
            <div className="flex gap-1.5">
              <span className={`w-1.5 h-1 rounded-t-sm ${accent}`} />
              <span className={`w-1.5 h-1 rounded-t-sm ${accent}`} />
            </div>
            <div className={`w-7 h-3.5 rounded-[2px] border ${stroke} ${fill}`} />
            <div className="flex gap-1.5">
              <span className={`w-1.5 h-1 rounded-b-sm ${accent}`} />
              <span className={`w-1.5 h-1 rounded-b-sm ${accent}`} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (zone === 'Sports Screen Zone') {
    return (
      <div aria-hidden="true" className="flex flex-col items-end gap-1.5 pt-0.5">
        <div
          className={`w-16 h-1.5 rounded-full transition-colors ${
            active
              ? 'bg-[#dfb86c] shadow-[0_0_10px_rgba(223,184,108,0.75)]'
              : 'bg-[#c89d54]/45'
          }`}
        />
        <div className="flex items-center gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col items-center gap-0.5">
              <div className={`w-3.5 h-2.5 rounded-sm border ${stroke} ${fill}`} />
              <div className={`w-2.5 h-1 rounded-full ${accent}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (zone === 'Indoor Lounge') {
    return (
      <div aria-hidden="true" className="flex items-center gap-2.5 pt-1">
        {[0, 1].map((idx) => (
          <div key={idx} className="flex items-center gap-0.5">
            <span className={`w-1 h-4 rounded-l-sm ${accent}`} />
            <div className={`w-4 h-4 rounded-[2px] border ${stroke} ${fill}`} />
            <span className={`w-1 h-4 rounded-r-sm ${accent}`} />
          </div>
        ))}
      </div>
    );
  }

  if (zone === 'Outdoor Seating') {
    return (
      <div aria-hidden="true" className="flex items-center gap-3 pt-1">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="relative w-5 h-5 flex items-center justify-center">
            <span className={`absolute -top-0.5 w-1.5 h-1 rounded-full ${accent}`} />
            <span className={`absolute -bottom-0.5 w-1.5 h-1 rounded-full ${accent}`} />
            <span className={`absolute -left-0.5 w-1 h-1.5 rounded-full ${accent}`} />
            <span className={`absolute -right-0.5 w-1 h-1.5 rounded-full ${accent}`} />
            <div className={`w-3.5 h-3.5 rounded-full border ${stroke} ${fill}`} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="flex flex-col gap-1 pt-0.5">
      <div className={`h-2.5 w-24 rounded-sm border ${stroke} ${fill}`} />
      <div className="flex items-center justify-between px-1 w-24">
        {[0, 1, 2, 3, 4].map((s) => (
          <span key={s} className={`w-2 h-2 rounded-full ${accent}`} />
        ))}
      </div>
    </div>
  );
}

export function VenueFloorPlan({
  selectedArea,
  onSelectArea,
  partySize,
}: {
  selectedArea: SeatingArea;
  onSelectArea: (area: SeatingArea) => void;
  partySize: number;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [hoveredArea, setHoveredArea] = useState<SeatingArea | null>(null);

  const inspectedArea = hoveredArea ?? selectedArea;
  const inspected = ZONES[inspectedArea];
  const InspectedIcon = inspected.icon;
  const partyNote =
    partySize > inspected.maxRecommended
      ? `${partySize} guests fits best with adjoining tables here — or try Courtyard / Mezzanine.`
      : `${partySize} ${partySize === 1 ? 'guest fits' : 'guests fit'} comfortably in this zone.`;

  const renderZoneTile = (area: SeatingArea, className: string, extraDecor?: React.ReactNode) => {
    const zone = ZONES[area];
    const Icon = zone.icon;
    const isSelected = selectedArea === area;
    const isHovered = hoveredArea === area;

    return (
      <button
        key={area}
        type="button"
        role="radio"
        aria-checked={isSelected}
        onClick={() => onSelectArea(area)}
        onMouseEnter={() => setHoveredArea(area)}
        onMouseLeave={() => setHoveredArea(null)}
        onFocus={() => setHoveredArea(area)}
        onBlur={() => setHoveredArea(null)}
        className={`relative text-left p-3.5 sm:p-4 border transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb86c] flex flex-col justify-between gap-2.5 overflow-hidden ${
          isSelected
            ? 'border-[#dfb86c] bg-[#c89d54]/14 text-[#f4efe6]'
            : isHovered
            ? 'border-[#c89d54]/70 bg-[#1c1813] text-[#f4efe6]'
            : 'border-[#c89d54]/28 bg-[#12100d] text-[#e4dbcc] hover:border-[#c89d54]/60'
        } ${className}`}
      >
        {isSelected && (
          <motion.span
            layoutId={shouldReduceMotion ? undefined : 'floorplan-selected-glow'}
            aria-hidden="true"
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="pointer-events-none absolute inset-0 border border-[#dfb86c] bg-gradient-to-br from-[#c89d54]/14 via-transparent to-[#dfb86c]/8"
          />
        )}

        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  isSelected ? 'text-[#dfb86c]' : 'text-[#c89d54]/80'
                }`}
              />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.09em] truncate">
                {zone.shortLabel}
              </span>
            </div>
            <p className="text-[11px] text-[#d8cfc0]/75 mt-0.5 truncate">
              {zone.wing}
            </p>
          </div>

          <span
            className={`shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] border ${
              isSelected
                ? 'border-[#dfb86c] bg-[#dfb86c] text-[#0b0a09]'
                : 'border-[#c89d54]/28 text-[#d8cfc0]/80'
            }`}
          >
            {isSelected && <Check className="h-2.5 w-2.5" />}
            <span>{isSelected ? 'Selected' : zone.capacityLabel}</span>
          </span>
        </div>

        <div className="relative z-10 flex items-end justify-between gap-2">
          <ZoneFurnitureGraphic zone={area} active={isSelected || isHovered} />
          {extraDecor}
        </div>
      </button>
    );
  };

  return (
    <div className="border border-[#0b0a09]/25 bg-[#0b0a09] text-[#f4efe6] overflow-hidden">
      {/* Blueprint Header Bar */}
      <div className="px-4 py-3 border-b border-[#c89d54]/25 bg-[#141210] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#dfb86c]" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#dfb86c]">
              Interactive Venue Floor Plan
            </p>
            <p className="text-[11px] text-[#d8cfc0]/80">
              Select a dining zone below to preview sightlines &amp; capacity
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.1em] text-[#d8cfc0]/85">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-[#dfb86c] inline-block" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 border border-[#c89d54]/50 bg-[#12100d] inline-block" />
            Zone
          </span>
        </div>
      </div>

      {/* Spatial Architectural Blueprint Grid */}
      <div
        role="radiogroup"
        aria-label="Preferred dining area floor plan"
        className="relative p-3 sm:p-4 bg-[#0b0a09]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(200,157,84,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(200,157,84,0.06) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3">
          {/* Upper Level: Mezzanine (West Upper) */}
          {renderZoneTile(
            'Mezzanine',
            'sm:col-span-5 min-h-[112px] border-b-2 border-b-[#c89d54]/45',
            <span className="text-[10px] uppercase tracking-[0.1em] text-[#c89d54]/80 font-medium">
              Balcony Rail
            </span>
          )}

          {/* North-East Arena: Sports Screen Zone */}
          {renderZoneTile(
            'Sports Screen Zone',
            'sm:col-span-7 min-h-[112px]',
            <span className="text-[10px] uppercase tracking-[0.1em] text-[#dfb86c]/80 font-medium">
              16ft Screen
            </span>
          )}

          {/* West Hall: Indoor Lounge */}
          {renderZoneTile(
            'Indoor Lounge',
            'sm:col-span-5 min-h-[124px] border-l-2 border-l-[#dfb86c]/60',
            <span className="text-[10px] uppercase tracking-[0.1em] text-[#c89d54]/80 font-medium">
              Emblem Wall
            </span>
          )}

          {/* Skylit Atrium: Outdoor Seating (Courtyard) */}
          {renderZoneTile(
            'Outdoor Seating',
            'sm:col-span-7 min-h-[124px]',
            <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.1em] text-[#dfb86c]/85 font-medium">
              <Sparkles className="h-3 w-3" />
              Fountain
            </span>
          )}

          {/* South Spine: Bar Counter */}
          {renderZoneTile(
            'Bar Counter',
            'sm:col-span-8 min-h-[96px]',
            <span className="text-[10px] uppercase tracking-[0.1em] text-[#c89d54]/80 font-medium">
              Backlit Bar
            </span>
          )}

          {/* Spatial Orientation Cue: Entrance Foyer & Host Stand */}
          <div
            aria-hidden="true"
            className="sm:col-span-4 min-h-[96px] border border-dashed border-[#c89d54]/28 bg-[#0f0d0b]/90 p-3 flex flex-col justify-between text-[#d8cfc0]/75"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#c89d54]">
                Main Entry
              </span>
              <DoorOpen className="h-3.5 w-3.5 text-[#c89d54]" />
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] font-semibold text-[#f4efe6]/85">
                Host Desk &amp; Foyer
              </p>
              <p className="text-[10px] text-[#d8cfc0]/65 leading-snug">
                Bannerghatta Rd Entrance
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Live Zone Details & Party Fit Footer */}
      <div className="px-4 py-3.5 border-t border-[#c89d54]/25 bg-[#141210] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <InspectedIcon className="h-3.5 w-3.5 text-[#dfb86c] shrink-0" />
            <span className="text-xs font-bold uppercase tracking-[0.1em] text-[#f4efe6]">
              {inspected.id}
            </span>
            <span aria-hidden="true" className="text-[#c89d54]">·</span>
            <span className="text-[11px] font-medium text-[#dfb86c]">
              {inspected.capacityLabel}
            </span>
          </div>
          <p className="text-xs text-[#e4dbcc]/90 leading-snug">
            {inspected.vibe}
          </p>
          <p className="text-[11px] text-[#c89d54]/90">
            {inspected.highlights}
          </p>
        </div>

        <div className="shrink-0 sm:max-w-[220px] border border-[#c89d54]/28 bg-[#0b0a09] px-3 py-2 flex items-start gap-2">
          <Users className="h-3.5 w-3.5 text-[#dfb86c] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#e4dbcc] leading-snug">
            {partyNote}
          </p>
        </div>
      </div>
    </div>
  );
}
