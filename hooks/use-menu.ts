'use client';

import { useFirebase } from '@/components/FirebaseProvider';

export function useMenu() {
  const { menuItems, menuSyncedFromDb, menuLoading } = useFirebase();
  return {
    items: menuItems,
    isSyncedFromDb: menuSyncedFromDb,
    loading: menuLoading,
  };
}
