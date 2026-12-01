import type { Metadata } from 'next';
import { ExperiencesView } from '@/components/ExperiencesView';

export const metadata: Metadata = {
  title: 'Experiences, Events & Gallery',
  description:
    'Live sports screenings, music nights, outdoor courtyard dining, birthday parties, and corporate celebrations at Barrel House Bar & Kitchen, Bannerghatta Road.',
};

export default function ExperiencesPage() {
  return <ExperiencesView />;
}
