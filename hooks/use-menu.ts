'use client';

import { useEffect, useState } from 'react';
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { DEFAULT_MENU_ITEMS, MenuItemRecord } from '@/lib/menu-defaults';

export function useMenu() {
  const [items, setItems] = useState<MenuItemRecord[]>(DEFAULT_MENU_ITEMS);
  const [isSyncedFromDb, setIsSyncedFromDb] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'menuItems'), orderBy('sortOrder', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setItems(DEFAULT_MENU_ITEMS);
          setIsSyncedFromDb(false);
        } else {
          const liveItems: MenuItemRecord[] = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: docSnap.id,
              name: String(data.name ?? ''),
              section: data.section === 'bar' ? 'bar' : 'food',
              category: String(data.category ?? ''),
              description: String(data.description ?? ''),
              price: Number(data.price ?? 0),
              dietary:
                data.dietary === 'veg' ||
                data.dietary === 'non-veg' ||
                data.dietary === 'egg' ||
                data.dietary === 'beverage'
                  ? data.dietary
                  : 'veg',
              available: Boolean(data.available ?? true),
              featured: Boolean(data.featured ?? false),
              sortOrder: Number(data.sortOrder ?? 100),
              updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
            };
          });
          setItems(liveItems);
          setIsSyncedFromDb(true);
        }
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        try {
          handleFirestoreError(error, OperationType.GET, 'menuItems');
        } catch {
          // Retain starter menu if live listener is interrupted
          setItems(DEFAULT_MENU_ITEMS);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  return { items, isSyncedFromDb, loading };
}
