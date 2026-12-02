'use client';

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  addDoc,
  collection,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Clock,
  Phone,
  Users,
  MapPin,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { useFirebase } from '@/components/FirebaseProvider';
import { VENUE, VENUE_IMAGES } from '@/lib/venue-data';
import { FramedPhoto } from '@/components/FramedPhoto';
import { MagneticWrap } from '@/components/MagneticWrap';
import {
  VenueFloorPlan,
  type SeatingArea,
} from '@/components/VenueFloorPlan';

const TIME_SLOTS = [
  '12:30 PM',
  '1:30 PM',
  '3:00 PM',
  '5:30 PM',
  '7:00 PM',
  '8:00 PM',
  '9:00 PM',
  '10:00 PM',
] as const;

const OCCASIONS = [
  'Casual Dining',
  'Birthday Party',
  'Anniversary Celebration',
  'Corporate / Team Outing',
  'Weekend Gathering',
  'After-Work Drinks',
] as const;

interface ConfirmedBooking {
  bookingRef: string;
  guestName: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seatingArea: string;
}

interface UserReservationItem {
  id: string;
  bookingRef: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seatingArea: string;
  status: string;
}

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function generateBookingRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `BH-${suffix}`;
}

export function ReservationForm() {
  const shouldReduceMotion = useReducedMotion();
  const { user, authPending, authError, signInWithGoogle } = useFirebase();
  const [guestNameOverride, setGuestNameOverride] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [emailOverride, setEmailOverride] = useState<string | null>(null);
  const [date, setDate] = useState(getTodayDateString);
  const [timeSlot, setTimeSlot] = useState<string>('7:00 PM');
  const [partySize, setPartySize] = useState<number>(4);
  const [seatingArea, setSeatingArea] = useState<SeatingArea>('Indoor Lounge');
  const [occasion, setOccasion] = useState<string>('Casual Dining');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const [myBookings, setMyBookings] = useState<UserReservationItem[]>([]);

  const guestName = guestNameOverride ?? user?.displayName ?? '';
  const email = emailOverride ?? user?.email ?? '';
  const visibleBookings = user ? myBookings : [];

  useEffect(() => {
    if (!user) {
      return;
    }

    const q = query(
      collection(db, 'reservations'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs
          .map((d) => {
            const data = d.data();
            const ts = data.createdAt?.toMillis ? data.createdAt.toMillis() : 0;
            return {
              id: d.id,
              bookingRef: String(data.bookingRef ?? ''),
              date: String(data.date ?? ''),
              timeSlot: String(data.timeSlot ?? ''),
              partySize: Number(data.partySize ?? 2),
              seatingArea: String(data.seatingArea ?? ''),
              status: String(data.status ?? 'pending'),
              createdAtMs: ts,
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs)
          .map(({ createdAtMs: _unused, ...rest }) => {
            void _unused;
            return rest;
          });
        setMyBookings(rows);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'reservations');
        } catch {
          setMyBookings([]);
        }
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = guestName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanNotes = notes.trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      setFormError('Please enter your name (2 to 80 characters).');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(cleanPhone)) {
      setFormError('Please enter a valid phone number (7 to 20 digits).');
      return;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setFormError('Please choose a valid reservation date.');
      return;
    }
    if (partySize < 1 || partySize > 50) {
      setFormError('Party size must be between 1 and 50 guests.');
      return;
    }

    setSubmitting(true);
    const bookingRef = generateBookingRef();

    try {
      await addDoc(collection(db, 'reservations'), {
        bookingRef,
        guestName: cleanName.slice(0, 80),
        phone: cleanPhone.slice(0, 20),
        email: cleanEmail.slice(0, 120),
        date,
        timeSlot,
        partySize: Number(partySize),
        seatingArea,
        occasion: occasion.slice(0, 60),
        notes: cleanNotes.slice(0, 400),
        status: 'pending',
        userId: user ? user.uid : 'guest',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setConfirmed({
        bookingRef,
        guestName: cleanName,
        date,
        timeSlot,
        partySize,
        seatingArea,
      });
      setNotes('');
    } catch (error) {
      setFormError(
        'Could not submit your reservation right now. Please try again or call +91 99450 20497.'
      );
      try {
        handleFirestoreError(error, OperationType.CREATE, 'reservations');
      } catch {
        // Displayed inline via formError
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0b0a09] text-[#f4efe6]">
      {/* Dark Page Header with Framed Original Mezzanine Lounge Photo */}
      <section className="bg-[#0b0a09] border-b border-[#c89d54]/25">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.25, 1, 0.5, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#dfb86c]">
                Table Reservations
              </p>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.02em] leading-[1.06] text-[#f4efe6] [text-wrap:balance]">
                Your Next Great Evening Starts Here.
              </h1>
              <p className="text-sm sm:text-base font-normal text-[#e4dbcc] leading-relaxed max-w-xl">
                Choose your preferred seating zone—indoor lounge, mezzanine deck, outdoor courtyard, bar counter, or match-day screen—and reserve in seconds.
              </p>
            </motion.div>

            <div className="lg:col-span-6">
              <FramedPhoto
                src={VENUE_IMAGES.mezzanine}
                alt="Mezzanine lounge and central fountain seating at Barrel House Bar & Kitchen"
                kicker="Mezzanine & Lounge"
                caption="Elevated deck & courtyard views · Open daily 12:00 PM – 11:30 PM"
                aspectClass="aspect-[16/10]"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                variant="dark"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Warm Ivory Stage Booking Split */}
      <section className="bg-[#f4efe6] text-[#0b0a09]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Booking Form / Confirmation */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
              className="lg:col-span-7 border border-[#0b0a09]/20 bg-[#ffffff] p-5 sm:p-10"
            >
              {confirmed ? (
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="h-7 w-7 text-[#8c6a2b] shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8c6a2b]">
                        Request Received
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#0b0a09]">
                        Thank you, {confirmed.guestName}.
                      </h2>
                      <p className="text-sm font-normal text-[#29241e] leading-relaxed">
                        Your table request has been logged with our host desk. We will confirm your seating shortly via phone or SMS.
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-b border-[#0b0a09]/15 py-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-xs font-medium text-[#5c4a2b] mb-1">Reference</p>
                      <p className="text-lg font-semibold text-[#8c6a2b] tabular-nums">
                        {confirmed.bookingRef}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#5c4a2b] mb-1">Date &amp; Time</p>
                      <p className="font-medium text-[#0b0a09] tabular-nums">
                        {confirmed.date}
                      </p>
                      <p className="text-xs font-medium text-[#29241e]">{confirmed.timeSlot}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#5c4a2b] mb-1">Guests</p>
                      <p className="font-medium text-[#0b0a09] tabular-nums">
                        {confirmed.partySize}{' '}
                        {confirmed.partySize === 1 ? 'Guest' : 'Guests'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-[#5c4a2b] mb-1">Zone</p>
                      <p className="font-medium text-[#0b0a09]">
                        {confirmed.seatingArea}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setConfirmed(null)}
                      className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#0b0a09] hover:text-[#f4efe6] transition-colors cursor-pointer"
                    >
                      Book Another Table
                    </button>
                    <a
                      href={VENUE.phoneHref}
                      className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] border border-[#0b0a09]/30 text-[#0b0a09] hover:border-[#0b0a09] transition-colors"
                    >
                      Call {VENUE.phone}
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  <div className="border-b border-[#0b0a09]/15 pb-4">
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#0b0a09]">
                      Reserve Your Table
                    </h2>
                    <p className="text-xs font-medium text-[#29241e] mt-1">
                      Instant submission to our Bannerghatta Road host stand.
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="border border-rose-700/40 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-900"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label
                        htmlFor="res-name"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Guest Name *
                      </label>
                      <input
                        id="res-name"
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestNameOverride(e.target.value)}
                        placeholder="Your full name"
                        className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] placeholder:text-[#5c4a2b]/65 focus:outline-none focus:border-[#0b0a09]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="res-phone"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="res-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] placeholder:text-[#5c4a2b]/65 focus:outline-none focus:border-[#0b0a09] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="space-y-2 min-w-0">
                      <label
                        htmlFor="res-date"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Date *
                      </label>
                      <input
                        id="res-date"
                        type="date"
                        required
                        suppressHydrationWarning
                        min={getTodayDateString()}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full min-w-0 max-w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] focus:outline-none focus:border-[#0b0a09] tabular-nums appearance-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="res-time"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Time Slot *
                      </label>
                      <select
                        id="res-time"
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] focus:outline-none focus:border-[#0b0a09]"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="res-guests"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Party Size *
                      </label>
                      <input
                        id="res-guests"
                        type="number"
                        min={1}
                        max={50}
                        required
                        value={partySize}
                        onChange={(e) =>
                          setPartySize(
                            Math.max(1, Math.min(50, Number(e.target.value) || 1))
                          )
                        }
                        className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] focus:outline-none focus:border-[#0b0a09] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]">
                        Preferred Dining Area *
                      </span>
                      <span className="text-xs font-medium text-[#5c4a2b]">
                        Selected: <strong className="text-[#0b0a09]">{seatingArea}</strong>
                      </span>
                    </div>
                    <VenueFloorPlan
                      selectedArea={seatingArea}
                      onSelectArea={setSeatingArea}
                      partySize={partySize}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label
                        htmlFor="res-email"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Email (Optional)
                      </label>
                      <input
                        id="res-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmailOverride(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] placeholder:text-[#5c4a2b]/65 focus:outline-none focus:border-[#0b0a09]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="res-occasion"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Occasion
                      </label>
                      <select
                        id="res-occasion"
                        value={occasion}
                        onChange={(e) => setOccasion(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] focus:outline-none focus:border-[#0b0a09]"
                      >
                        {OCCASIONS.map((occ) => (
                          <option key={occ} value={occ}>
                            {occ}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="res-notes"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                    >
                      Special Requests or Dietary Notes
                    </label>
                    <textarea
                      id="res-notes"
                      rows={3}
                      maxLength={400}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="High chair, birthday cake arrangement, live match table view..."
                      className="w-full p-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] placeholder:text-[#5c4a2b]/65 focus:outline-none focus:border-[#0b0a09]"
                    />
                  </div>

                  <MagneticWrap className="w-full sm:w-auto">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#0b0a09] hover:text-[#f4efe6] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Submitting Request...' : 'Confirm Table Request'}
                    </button>
                  </MagneticWrap>
                </form>
              )}
            </motion.div>

            {/* Right Column: Framed Lounge Photo, Venue Details & Signed-In Bookings */}
            <div className="lg:col-span-5 space-y-6">
              <FramedPhoto
                src={VENUE_IMAGES.goldWallSquare}
                alt="Barrel House illuminated emblem lounge seating"
                kicker="Signature Lounge"
                caption="Golden emblem booths & attentive table service"
                aspectClass="aspect-[16/10]"
                sizes="(max-width: 1024px) 100vw, 42vw"
                variant="ivory"
              />

              <div className="border border-[#c89d54]/35 bg-[#0b0a09] text-[#f4efe6] p-6 space-y-5">
                <h3 className="text-xl font-semibold text-[#f4efe6]">
                  Direct Host Desk
                </h3>
                <div className="space-y-4 text-sm text-[#e4dbcc]">
                  <div className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-[#c89d54] shrink-0 mt-1" />
                    <div>
                      <p className="text-xs font-medium text-[#d8cfc0]">
                        For groups of 12+ or same-hour tables
                      </p>
                      <a
                        href={VENUE.phoneHref}
                        className="text-base font-medium text-[#dfb86c] hover:text-[#f4efe6] tabular-nums"
                      >
                        {VENUE.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-[#c89d54] shrink-0 mt-1" />
                    <div>
                      <p className="font-medium text-[#f4efe6]">
                        {VENUE.workingDays}
                      </p>
                      <p className="text-xs font-medium text-[#d8cfc0]">{VENUE.hoursNote}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-[#c89d54] shrink-0 mt-1" />
                    <p className="text-xs font-normal leading-relaxed text-[#e4dbcc]">
                      {VENUE.address}
                    </p>
                  </div>
                </div>
              </div>

              {/* Guest My Bookings Tracker */}
              <div className="border border-[#0b0a09]/20 bg-[#ffffff] p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-xl font-semibold text-[#0b0a09]">
                    Reservation Status
                  </h3>
                  {!user && (
                    <button
                      type="button"
                      disabled={authPending}
                      onClick={() => void signInWithGoogle()}
                      className="min-h-[44px] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.1em] bg-[#0b0a09] text-[#f4efe6] hover:bg-[#c89d54] hover:text-[#0b0a09] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {authPending ? 'Signing In...' : 'Sign In'}
                    </button>
                  )}
                </div>

                {authError && !user && (
                  <div
                    role="alert"
                    className="border border-rose-700/40 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900 leading-relaxed"
                  >
                    {authError}
                  </div>
                )}

                {!user ? (
                  <p className="text-xs font-normal text-[#29241e] leading-relaxed">
                    Sign in with Google before booking to track confirmation updates directly on this page.
                  </p>
                ) : visibleBookings.length === 0 ? (
                  <p className="text-xs text-[#29241e]">
                    No bookings linked to {user.email} yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#0b0a09]/12">
                    {visibleBookings.slice(0, 5).map((b) => (
                      <div
                        key={b.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-xs"
                      >
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <p className="font-semibold text-[#0b0a09] tabular-nums">
                            {b.bookingRef} · {b.date} at {b.timeSlot}
                          </p>
                          <p className="text-[#29241e] flex items-center gap-2">
                            <Users className="h-3 w-3 shrink-0" />
                            <span>
                              {b.partySize} guests · {b.seatingArea}
                            </span>
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold uppercase tracking-[0.08em] shrink-0 ${
                            b.status === 'confirmed'
                              ? 'text-emerald-800'
                              : b.status === 'cancelled'
                              ? 'text-rose-800'
                              : 'text-[#8c6a2b]'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
