'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Instagram,
  MapPin,
  Phone,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { VENUE, VENUE_IMAGES } from '@/lib/venue-data';
import { FramedPhoto } from '@/components/FramedPhoto';
import { MagneticWrap } from '@/components/MagneticWrap';

const SUBJECT_OPTIONS = [
  'General Inquiry',
  'Private Event & Celebration',
  'Birthday Party Booking',
  'Corporate / Team Outing',
  'Menu & Dietary Question',
  'Feedback',
] as const;

function SubjectQuerySync({
  onSubjectParam,
}: {
  onSubjectParam: (subject: string) => void;
}) {
  const searchParams = useSearchParams();
  const param = searchParams.get('subject')?.trim().slice(0, 100) ?? '';

  useEffect(() => {
    if (param) {
      onSubjectParam(param);
    }
  }, [param, onSubjectParam]);

  return null;
}

export function ContactForm({
  initialSubject = 'General Inquiry',
}: {
  initialSubject?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState<string>(initialSubject);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^[+\d\s()-]{7,20}$/.test(cleanPhone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (cleanMessage.length < 5 || cleanMessage.length > 1500) {
      setError('Please enter a message of at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        name: cleanName.slice(0, 80),
        email: cleanEmail.slice(0, 120),
        phone: cleanPhone.slice(0, 20),
        subject: cleanSubject.slice(0, 100),
        message: cleanMessage.slice(0, 1500),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmitted(true);
      setMessage('');
    } catch (err) {
      setError(
        'Could not send your inquiry right now. Please call us directly at +91 99450 20497.'
      );
      try {
        handleFirestoreError(err, OperationType.CREATE, 'inquiries');
      } catch {
        // Handled inline
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0b0a09] text-[#f4efe6]">
      <Suspense fallback={null}>
        <SubjectQuerySync onSubjectParam={setSubject} />
      </Suspense>
      {/* Dark Page Header with Framed Original Venue Facade Photo */}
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
                Contact Us
              </p>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.02em] leading-[1.06] text-[#f4efe6] [text-wrap:balance]">
                Find Your Way to Good Times.
              </h1>
              <p className="text-sm sm:text-base font-normal text-[#e4dbcc] leading-relaxed max-w-xl">
                Steps from Royal Meenakshi Mall on Bannerghatta Road. Write to our hospitality desk for private celebrations, corporate mixers, or dining questions.
              </p>
            </motion.div>

            <div className="lg:col-span-6">
              <FramedPhoto
                src="/assets/aistudio/unnamed__1__0abfdfe9.webp"
                alt="Barrel House Bar & Kitchen building facade on Bannerghatta Road"
                kicker="Bannerghatta Road"
                caption="53/A Pai Layout, Kalena Agrahara · Near Royal Meenakshi Mall"
                aspectClass="aspect-[16/10]"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
                variant="dark"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Warm Ivory Stage Contact Split */}
      <section className="bg-[#f4efe6] text-[#0b0a09]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Inquiry Form */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.45, ease: [0.25, 1, 0.5, 1] }}
              className="lg:col-span-6 border border-[#0b0a09]/20 bg-[#ffffff] p-5 sm:p-10"
            >
              {submitted ? (
                <div className="space-y-5">
                  <div className="flex items-start gap-4">
                    <CheckCircle2 className="h-7 w-7 text-[#8c6a2b] shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8c6a2b]">
                        Inquiry Sent
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#0b0a09]">
                        We&apos;ve received your message.
                      </h2>
                      <p className="text-sm font-normal text-[#29241e] leading-relaxed">
                        Thank you for reaching out to Barrel House Bar &amp; Kitchen. A team member will get back to you shortly.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="min-h-[44px] w-full sm:w-auto px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#0b0a09] hover:text-[#f4efe6] transition-colors cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="border-b border-[#0b0a09]/15 pb-4">
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#0b0a09]">
                      Send an Inquiry
                    </h2>
                    <p className="text-xs font-medium text-[#29241e] mt-1">
                      For private events, feedback, or general questions.
                    </p>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="border border-rose-700/40 bg-rose-50 px-4 py-3 text-xs sm:text-sm text-rose-900"
                    >
                      {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                    >
                      Your Name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] placeholder:text-[#5c4a2b]/65 focus:outline-none focus:border-[#0b0a09]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] placeholder:text-[#5c4a2b]/65 focus:outline-none focus:border-[#0b0a09]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] placeholder:text-[#5c4a2b]/65 focus:outline-none focus:border-[#0b0a09] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                    >
                      Topic *
                    </label>
                    <select
                      id="contact-subject"
                      value={
                        SUBJECT_OPTIONS.includes(
                          subject as (typeof SUBJECT_OPTIONS)[number]
                        )
                          ? subject
                          : 'Private Event & Celebration'
                      }
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] focus:outline-none focus:border-[#0b0a09]"
                    >
                      {SUBJECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      maxLength={1500}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your preferred dates, group size, or question..."
                      className="w-full p-3.5 bg-[#f4efe6]/70 border border-[#0b0a09]/25 text-sm text-[#0b0a09] placeholder:text-[#5c4a2b]/65 focus:outline-none focus:border-[#0b0a09]"
                    />
                  </div>

                  <MagneticWrap className="w-full sm:w-auto">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#0b0a09] hover:text-[#f4efe6] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </MagneticWrap>
                </form>
              )}
            </motion.div>

            {/* Right Column: Venue Info, Framed Sports Screening Photo & Framed Google Map */}
            <div className="lg:col-span-6 space-y-6">
              <div className="border border-[#c89d54]/45 bg-[#0b0a09] text-[#f4efe6] p-6 sm:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#c89d54]">
                      <Phone className="h-3.5 w-3.5" />
                      <span>Phone</span>
                    </div>
                    <a
                      href={VENUE.phoneHref}
                      className="inline-flex items-center min-h-[40px] text-base font-semibold text-[#dfb86c] hover:text-[#f4efe6] tabular-nums"
                    >
                      {VENUE.phone}
                    </a>
                    <a
                      href={VENUE.altPhoneHref}
                      className="inline-flex items-center min-h-[36px] text-xs text-[#d8cfc0] hover:text-[#f4efe6] tabular-nums"
                    >
                      {VENUE.altPhone}
                    </a>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#c89d54]">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Working Days</span>
                    </div>
                    <p className="text-base font-semibold text-[#f4efe6]">
                      {VENUE.workingDays}
                    </p>
                    <p className="text-xs text-[#d8cfc0]">{VENUE.hoursNote}</p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#c89d54]/22 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#c89d54]">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Bannerghatta Road Address</span>
                  </div>
                  <p className="text-sm text-[#f4efe6] leading-relaxed">
                    {VENUE.address}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                    <a
                      href={VENUE.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold uppercase tracking-[0.12em] text-[#dfb86c] hover:text-[#f4efe6] transition-colors"
                    >
                      <span>Open in Google Maps</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={VENUE.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-semibold uppercase tracking-[0.12em] text-[#e4dbcc] hover:text-[#dfb86c] transition-colors"
                    >
                      <Instagram className="h-3.5 w-3.5 text-[#c89d54]" />
                      <span>{VENUE.instagramHandle}</span>
                    </a>
                  </div>
                </div>
              </div>

              <FramedPhoto
                src={VENUE_IMAGES.sportsScreen}
                alt="Live match screening and spacious lounge seating at Barrel House"
                kicker="Match Nights & Group Events"
                caption="Reserved screenside & mezzanine tables for team outings and celebrations"
                aspectClass="aspect-[16/9]"
                sizes="(max-width: 1024px) 100vw, 48vw"
                variant="ivory"
              />

              {/* Framed Map Embed */}
              <div
                className="p-2 bg-[#0b0a09] border border-[#c89d54]/55 overflow-hidden"
                style={{ boxShadow: '0 14px 30px rgba(11, 10, 9, 0.16)' }}
              >
                <div className="border border-[#c89d54]/25 overflow-hidden bg-[#141210]">
                  <iframe
                    title="Barrel House Bar & Kitchen location map on Bannerghatta Road"
                    src={VENUE.mapsEmbedUrl}
                    className="w-full h-[240px] sm:h-[320px] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
