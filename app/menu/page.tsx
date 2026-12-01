import type { Metadata } from 'next';
import { MenuCatalog } from '@/components/MenuCatalog';

export const metadata: Metadata = {
  title: 'Food & Bar Menu',
  description:
    'Explore Barrel House Bar & Kitchen multi-cuisine food menu, tandoori specialities, North & South Indian dishes, and handcrafted cocktails on Bannerghatta Road, Bangalore.',
};

export default function MenuPage() {
  return <MenuCatalog />;
}
