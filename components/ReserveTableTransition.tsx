'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Armchair, Sparkles, Utensils, Wine } from 'lucide-react';

interface ReserveTransitionContextValue {
  triggerReserve: (href?: string) => void;
  isTransitioning: boolean;
}

const ReserveTransitionContext = createContext<ReserveTransitionContextValue>({
  triggerReserve: () => {},
  isTransitioning: false,
});

export function useReserveTransition() {
  return useContext(ReserveTransitionContext);
}

const CHAIR_TRANSITION = {
  type: 'spring' as const,
  stiffness: 230,
  damping: 20,
};

export function ReserveTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);
  const [targetHref, setTargetHref] = useState<string>('/reservations');
  const [navTriggered, setNavTriggered] = useState(false);

  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (navTimerRef.current) {
      clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    router.prefetch('/reservations');
    return () => clearTimers();
  }, [router, clearTimers]);

  // Close the overlay once both minimum animation beat and navigation complete
  const minAnimationDoneRef = useRef(false);
  const normalizeRoute = (p: string) =>
    p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p;

  useEffect(() => {
    if (
      isOpen &&
      navTriggered &&
      minAnimationDoneRef.current &&
      normalizeRoute(pathname) === normalizeRoute(targetHref)
    ) {
      const t = setTimeout(() => {
        setIsOpen(false);
        setNavTriggered(false);
      }, 60);
      return () => clearTimeout(t);
    }
  }, [isOpen, navTriggered, pathname, targetHref]);

  const triggerReserve = useCallback(
    (href = '/reservations') => {
      if (isOpen) return;
      const onTargetRoute = normalizeRoute(pathname) === normalizeRoute(href);

      if (shouldReduceMotion) {
        if (!onTargetRoute) {
          router.push(href);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      clearTimers();
      setTargetHref(href);
      setNavTriggered(false);
      minAnimationDoneRef.current = false;
      setIsOpen(true);
      router.prefetch(href);

      // Start route transition in parallel with the chair & table animation
      navTimerRef.current = setTimeout(() => {
        setNavTriggered(true);
        if (!onTargetRoute) {
          router.push(href);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 180);

      // Finish chair & table beat cleanly at 620ms
      closeTimerRef.current = setTimeout(() => {
        minAnimationDoneRef.current = true;
        setIsOpen(false);
        setNavTriggered(false);
      }, 620);
    },
    [isOpen, shouldReduceMotion, pathname, router, clearTimers]
  );

  const handleSkip = useCallback(() => {
    clearTimers();
    setIsOpen(false);
    setNavTriggered(false);
    if (pathname !== targetHref) {
      router.push(targetHref);
    }
  }, [clearTimers, pathname, router, targetHref]);

  return (
    <ReserveTransitionContext.Provider
      value={{ triggerReserve, isTransitioning: isOpen }}
    >
      {children}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="reserve-table-overlay"
            role="status"
            aria-live="polite"
            aria-label="Setting your table and opening reservations"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.25, 1, 0.5, 1] }}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#0b0a09]/92 backdrop-blur-md px-4 select-none"
          >
            {/* Subtle Radial Ambient Light */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-[360px] h-[360px] rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(200, 157, 84, 0.22) 0%, rgba(200, 157, 84, 0.05) 55%, transparent 75%)',
              }}
            />

            {/* Top-Down Architectural Table & 4 Sliding Chairs Stage */}
            <div className="relative w-[270px] h-[270px] sm:w-[300px] sm:h-[300px] flex items-center justify-center">
              {/* Subtle Floor Ring */}
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
                className="absolute inset-4 rounded-full border border-[#c89d54]/20"
              />

              {/* TOP CHAIR sliding down to the table */}
              <motion.div
                aria-hidden="true"
                initial={{ y: -40, opacity: 0, scale: 0.86 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ ...CHAIR_TRANSITION, delay: 0.06 }}
                className="absolute top-3 left-1/2 -translate-x-1/2 flex flex-col items-center"
              >
                {/* Curved Backrest */}
                <div className="w-12 h-2.5 rounded-t-full bg-[#c89d54] shadow-[0_0_12px_rgba(200,157,84,0.45)]" />
                {/* Cushioned Seat */}
                <div className="w-10 h-6 rounded-b-lg bg-[#1d1915] border border-[#c89d54]/65 -mt-0.5 shadow-lg" />
              </motion.div>

              {/* BOTTOM CHAIR sliding up to the table */}
              <motion.div
                aria-hidden="true"
                initial={{ y: 40, opacity: 0, scale: 0.86 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ ...CHAIR_TRANSITION, delay: 0.1 }}
                className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center"
              >
                {/* Cushioned Seat */}
                <div className="w-10 h-6 rounded-t-lg bg-[#1d1915] border border-[#c89d54]/65 -mb-0.5 shadow-lg" />
                {/* Curved Backrest */}
                <div className="w-12 h-2.5 rounded-b-full bg-[#c89d54] shadow-[0_0_12px_rgba(200,157,84,0.45)]" />
              </motion.div>

              {/* LEFT CHAIR sliding right to the table */}
              <motion.div
                aria-hidden="true"
                initial={{ x: -40, opacity: 0, scale: 0.86 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                transition={{ ...CHAIR_TRANSITION, delay: 0.08 }}
                className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center"
              >
                {/* Curved Backrest */}
                <div className="h-12 w-2.5 rounded-l-full bg-[#c89d54] shadow-[0_0_12px_rgba(200,157,84,0.45)]" />
                {/* Cushioned Seat */}
                <div className="h-10 w-6 rounded-r-lg bg-[#1d1915] border border-[#c89d54]/65 -ml-0.5 shadow-lg" />
              </motion.div>

              {/* RIGHT CHAIR sliding left to the table */}
              <motion.div
                aria-hidden="true"
                initial={{ x: 40, opacity: 0, scale: 0.86 }}
                animate={{ x: 0, opacity: 1, scale: 1 }}
                transition={{ ...CHAIR_TRANSITION, delay: 0.12 }}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center"
              >
                {/* Cushioned Seat */}
                <div className="h-10 w-6 rounded-l-lg bg-[#1d1915] border border-[#c89d54]/65 -mr-0.5 shadow-lg" />
                {/* Curved Backrest */}
                <div className="h-12 w-2.5 rounded-r-full bg-[#c89d54] shadow-[0_0_12px_rgba(200,157,84,0.45)]" />
              </motion.div>

              {/* CENTER DINING TABLE */}
              <motion.div
                initial={{ scale: 0.6, opacity: 0, rotate: -6 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 320,
                  damping: 20,
                  delay: 0,
                }}
                className="relative z-10 w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-[#261f18] via-[#17130e] to-[#0d0b09] border-2 border-[#c89d54] shadow-[0_0_40px_rgba(200,157,84,0.3)] flex items-center justify-center"
              >
                {/* Inner Oak & Brass Inlay Ring */}
                <div className="absolute inset-2.5 rounded-full border border-[#c89d54]/30 pointer-events-none" />

                {/* Place Settings: Utensils & Wine Glass */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.16, delay: 0.18 }}
                  className="absolute top-5 left-1/2 -translate-x-1/2 text-[#dfb86c]/90"
                >
                  <Utensils className="h-4 w-4" />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.16, delay: 0.22 }}
                  className="absolute bottom-5 left-1/2 -translate-x-1/2 text-[#dfb86c]/90"
                >
                  <Wine className="h-4 w-4" />
                </motion.div>

                {/* Centerpiece Candle Glow + Reserved Badge */}
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 360,
                    damping: 18,
                    delay: 0.24,
                  }}
                  className="flex flex-col items-center gap-1"
                >
                  <div className="w-7 h-7 rounded-full bg-[#c89d54]/20 border border-[#dfb86c]/70 flex items-center justify-center shadow-[0_0_18px_rgba(223,184,108,0.55)]">
                    <Sparkles className="h-3.5 w-3.5 text-[#dfb86c]" />
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#c89d54] text-[#0b0a09] text-[9px] font-bold uppercase tracking-[0.16em] shadow">
                    Reserved
                  </span>
                </motion.div>
              </motion.div>
            </div>

            {/* Status Text */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.32 }}
              className="mt-4 text-center space-y-1.5"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#dfb86c]">
                Setting Your Table
              </p>
              <p className="text-sm font-medium text-[#f4efe6]/90">
                Opening Barrel House Reservations...
              </p>
            </motion.div>

            {/* Quick Skip Action */}
            <button
              type="button"
              onClick={handleSkip}
              className="mt-4 min-h-[44px] px-5 inline-flex items-center justify-center text-[11px] font-medium uppercase tracking-[0.16em] text-[#d8cfc0]/75 hover:text-[#dfb86c] transition-colors cursor-pointer"
            >
              Skip
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </ReserveTransitionContext.Provider>
  );
}

type ReserveButtonVariant = 'gold' | 'dark' | 'outline' | 'header';

interface ReserveTableButtonProps {
  children: React.ReactNode;
  href?: string;
  variant?: ReserveButtonVariant;
  className?: string;
  onBeforeTrigger?: () => void;
  showIcon?: boolean;
}

export function ReserveTableButton({
  children,
  href = '/reservations',
  variant = 'gold',
  className = '',
  onBeforeTrigger,
  showIcon = true,
}: ReserveTableButtonProps) {
  const router = useRouter();
  const { triggerReserve, isTransitioning } = useReserveTransition();
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const variantClasses: Record<ReserveButtonVariant, string> = {
    header:
      'inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 sm:px-6 py-2 rounded-full bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] sm:tracking-[0.1em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4efe6]',
    gold:
      'inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-2.5 rounded-full bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] text-xs font-bold uppercase tracking-[0.12em] transition-colors whitespace-nowrap',
    dark:
      'inline-flex items-center justify-center gap-2 min-h-[44px] px-7 py-2.5 rounded-full bg-[#0b0a09] text-[#f4efe6] hover:bg-[#c89d54] hover:text-[#0b0a09] text-xs font-bold uppercase tracking-[0.12em] transition-colors whitespace-nowrap',
    outline:
      'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] border border-[#0b0a09]/30 text-[#0b0a09] hover:border-[#0b0a09] transition-colors whitespace-nowrap',
  };

  const handleClick = () => {
    if (onBeforeTrigger) {
      onBeforeTrigger();
    }
    triggerReserve(href);
  };

  return (
    <motion.button
      type="button"
      disabled={isTransitioning}
      onClick={handleClick}
      onHoverStart={() => {
        setHovered(true);
        router.prefetch(href);
      }}
      onHoverEnd={() => setHovered(false)}
      onFocus={() => router.prefetch(href)}
      whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`relative overflow-hidden cursor-pointer ${variantClasses[variant]} ${className}`}
    >
      {/* Animated Golden Sheen Sweep on Hover */}
      {!shouldReduceMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ x: '-120%' }}
          animate={{ x: hovered ? '140%' : '-120%' }}
          transition={{ duration: 0.55, ease: [0.25, 1, 0.5, 1] }}
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
        />
      )}

      {showIcon && (
        <motion.span
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? undefined
              : hovered
              ? { rotate: [-4, 6, 0], x: [0, 2, 0] }
              : { rotate: 0, x: 0 }
          }
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative z-10 inline-flex items-center"
        >
          <Armchair className="h-3.5 w-3.5" />
        </motion.span>
      )}

      <span className="relative z-10 inline-flex items-center gap-1.5">
        {children}
      </span>
    </motion.button>
  );
}
