import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact & Directions',
  description:
    'Visit Barrel House Bar & Kitchen at 53/A Bannerghatta Road near Royal Meenakshi Mall, Bengaluru. Call +91 99450 20497 or send a private event inquiry online.',
};

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#0b0a09]" />}>
      <ContactForm />
    </Suspense>
  );
}
