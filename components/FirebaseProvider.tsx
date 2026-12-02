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
  authPending: boolean;
  authError: string | null;
  clearAuthError: () => void;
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
  authPending: false,
  authError: null,
  clearAuthError: () => {},
  isAdmin: false,
  isPrimaryAdmin: false,
  signInWithGoogle: async () => {},
  signInStaffWithGoogle: async () => {},
  signOut: async () => {},
  menuItems: DEFAULT_MENU_ITEMS,
  menuSyncedFromDb: false,
  menuLoading: true,
});

function formatAuthError(error: unknown): string | null {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  if (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request'
  ) {
    return null;
  }

  if (code === 'auth/popup-blocked') {
    return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
  }

  if (code === 'auth/unauthorized-domain') {
    const host =
      typeof window !== 'undefined' && window.location.hostname
        ? window.location.hostname
        : 'this domain';
    return `Google Sign-In is blocked because "${host}" is not listed under Firebase Authentication Authorized Domains for this project.`;
  }

  if (code === 'auth/network-request-failed') {
    return 'Network error while contacting Google Sign-In. Please check your connection and try again.';
  }

  return error instanceof Error
    ? error.message
    : 'Could not complete Google Sign-In right now. Please try again.';
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authPending, setAuthPending] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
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
      if (currentUser) {
        setAuthError(null);
      }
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

  const runGoogleSignIn = async (provider: typeof googleProvider) => {
    setAuthError(null);
    setAuthPending(true);
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      const message = formatAuthError(error);
      if (message) {
        setAuthError(message);
      }
    } finally {
      setAuthPending(false);
    }
  };

  const signInWithGoogle = async () => {
    await runGoogleSignIn(googleProvider);
  };

  const signInStaffWithGoogle = async () => {
    await runGoogleSignIn(staffGoogleProvider);
  };

  const signOut = async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        authPending,
        authError,
        clearAuthError: () => setAuthError(null),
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
