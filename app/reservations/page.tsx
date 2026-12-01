import type { Metadata } from 'next';
import { ReservationForm } from '@/components/ReservationForm';

export const metadata: Metadata = {
  title: 'Table Reservations',
  description:
    'Book a table at Barrel House Bar & Kitchen on Bannerghatta Road near Royal Meenakshi Mall, Bengaluru. Choose indoor lounge, mezzanine, outdoor, or sports screening seating.',
};

export default function ReservationsPage() {
  return <ReservationForm />;
}
