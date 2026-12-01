import type { Metadata } from 'next';
import { StaffPortal } from '@/components/StaffPortal';

export const metadata: Metadata = {
  title: 'Staff Portal',
  description:
    'Barrel House Bar & Kitchen staff workbench for daily menu updates, reservation management, and customer inquiries.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function StaffPage() {
  return <StaffPortal />;
}
