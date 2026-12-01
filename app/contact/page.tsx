import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact & Directions',
  description:
    'Visit Barrel House Bar & Kitchen at 53/A Bannerghatta Road near Royal Meenakshi Mall, Bengaluru. Call +91 99450 20497 or send a private event inquiry online.',
};

export default function ContactPage() {
  return <ContactForm />;
}
