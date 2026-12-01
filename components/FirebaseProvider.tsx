'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  staffGoogleProvider,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  testConnection,
} from '@/lib/firebase';
import { DEFAULT_MENU_ITEMS, MenuItemRecord } from '@/lib/menu-defaults';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isPrimaryAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signInStaffWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  menuItems: MenuItemRecord[];
  menuSyncedFromDb: boolean;
  menuLoading: boolean;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  isAdmin: false,
  isPrimaryAdmin: false,
  signInWithGoogle: async () => {},
  signInStaffWithGoogle: async () => {},
  signOut: async () => {},
  menuItems: DEFAULT_MENU_ITEMS,
  menuSyncedFromDb: false,
  menuLoading: true,
});

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPrimaryAdmin, setIsPrimaryAdmin] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>(DEFAULT_MENU_ITEMS);
  const [menuSyncedFromDb, setMenuSyncedFromDb] = useState(false);
  const [menuLoading, setMenuLoading] = useState(true);

  useEffect(() => {
    const connTimer = setTimeout(() => {
      void testConnection();
    }, 1200);

    const menuFailsafeTimer = setTimeout(() => {
      setMenuLoading(false);
    }, 850);

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser || !currentUser.email || !currentUser.emailVerified) {
        setIsAdmin(false);
        setIsPrimaryAdmin(false);
        setAuthReady(true);
        return;
      }

      const normalizedEmail = currentUser.email.toLowerCase();
      const primary = normalizedEmail === PRIMARY_ADMIN_EMAIL.toLowerCase();
      setIsPrimaryAdmin(primary);

      if (primary) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const staffDoc = await getDoc(doc(db, 'staffAdmins', normalizedEmail));
        setIsAdmin(staffDoc.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    const menuQuery = query(
      collection(db, 'menuItems'),
      orderBy('sortOrder', 'asc')
    );
    const unsubscribeMenu = onSnapshot(
      menuQuery,
      (snapshot) => {
        clearTimeout(menuFailsafeTimer);
        if (snapshot.empty) {
          setMenuItems(DEFAULT_MENU_ITEMS);
          setMenuSyncedFromDb(false);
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
          setMenuItems(liveItems);
          setMenuSyncedFromDb(true);
        }
        setMenuLoading(false);
      },
      (error) => {
        clearTimeout(menuFailsafeTimer);
        setMenuLoading(false);
        try {
          handleFirestoreError(error, OperationType.GET, 'menuItems');
        } catch {
          setMenuItems(DEFAULT_MENU_ITEMS);
        }
      }
    );

    return () => {
      clearTimeout(connTimer);
      clearTimeout(menuFailsafeTimer);
      unsubscribeAuth();
      unsubscribeMenu();
    };
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signInStaffWithGoogle = async () => {
    await signInWithPopup(auth, staffGoogleProvider);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isPrimaryAdmin,
        signInWithGoogle,
        signInStaffWithGoogle,
        signOut,
        menuItems,
        menuSyncedFromDb,
        menuLoading,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  return useContext(FirebaseContext);
}
