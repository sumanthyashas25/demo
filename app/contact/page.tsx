import type { Metadata } from 'next';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact & Directions',
  description:
    'Visit Barrel House Bar & Kitchen at 53/A Bannerghatta Road near Royal Meenakshi Mall, Bengaluru. Call +91 99450 20497 or send a private event inquiry online.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const params = await searchParams;
  const initialSubject =
    typeof params.subject === 'string' && params.subject.trim()
      ? params.subject.trim().slice(0, 100)
      : 'General Inquiry';

  return <ContactForm initialSubject={initialSubject} />;
}
