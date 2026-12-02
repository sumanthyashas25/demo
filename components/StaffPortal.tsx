'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  Edit3,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from '@/lib/firebase';
import { useFirebase } from '@/components/FirebaseProvider';
import { useMenu } from '@/hooks/use-menu';
import {
  BAR_CATEGORIES,
  DEFAULT_MENU_ITEMS,
  DietaryType,
  FOOD_CATEGORIES,
  MenuItemRecord,
  MenuSection,
} from '@/lib/menu-defaults';

type StaffTab = 'menu' | 'reservations' | 'inquiries' | 'team';

interface ReservationRecord {
  id: string;
  bookingRef: string;
  guestName: string;
  phone: string;
  email: string;
  date: string;
  timeSlot: string;
  partySize: number;
  seatingArea: string;
  occasion: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'seated' | 'cancelled';
}

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'archived';
}

interface StaffAdminRecord {
  id: string;
  email: string;
  role: 'manager' | 'staff';
  addedBy: string;
}

function makeMenuDocId(name: string) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  const rand = Math.random().toString(36).slice(2, 7);
  return `item_${slug || 'dish'}_${rand}`;
}

export function StaffPortal() {
  const {
    user,
    authReady,
    authPending,
    authError,
    isAdmin,
    isPrimaryAdmin,
    signInStaffWithGoogle,
    signOut,
  } = useFirebase();
  const { items: menuItems, isSyncedFromDb } = useMenu();

  const [activeTab, setActiveTab] = useState<StaffTab>('menu');
  const [menuSearch, setMenuSearch] = useState('');
  const [menuSectionFilter, setMenuSectionFilter] = useState<'all' | 'food' | 'bar'>('all');
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formSection, setFormSection] = useState<MenuSection>('food');
  const [formCategory, setFormCategory] = useState<string>(FOOD_CATEGORIES[0]);
  const [formPrice, setFormPrice] = useState<string>('345');
  const [formDietary, setFormDietary] = useState<DietaryType>('veg');
  const [formDescription, setFormDescription] = useState('');
  const [formSortOrder, setFormSortOrder] = useState<string>('100');
  const [formAvailable, setFormAvailable] = useState(true);
  const [formFeatured, setFormFeatured] = useState(false);
  const [savingItem, setSavingItem] = useState(false);
  const [editorError, setEditorError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [resFilter, setResFilter] = useState<string>('all');
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [staffTeam, setStaffTeam] = useState<StaffAdminRecord[]>([]);
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'manager' | 'staff'>('staff');
  const [addingStaff, setAddingStaff] = useState(false);

  useEffect(() => {
    if (!authReady || !isAdmin) return;

    const resQuery = query(
      collection(db, 'reservations'),
      orderBy('createdAt', 'desc')
    );
    const unsubRes = onSnapshot(
      resQuery,
      (snap) => {
        setReservations(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              bookingRef: String(data.bookingRef ?? ''),
              guestName: String(data.guestName ?? ''),
              phone: String(data.phone ?? ''),
              email: String(data.email ?? ''),
              date: String(data.date ?? ''),
              timeSlot: String(data.timeSlot ?? ''),
              partySize: Number(data.partySize ?? 2),
              seatingArea: String(data.seatingArea ?? ''),
              occasion: String(data.occasion ?? ''),
              notes: String(data.notes ?? ''),
              status:
                data.status === 'confirmed' ||
                data.status === 'seated' ||
                data.status === 'cancelled'
                  ? data.status
                  : 'pending',
            };
          })
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'reservations');
        } catch {
          // handled
        }
      }
    );

    const inqQuery = query(
      collection(db, 'inquiries'),
      orderBy('createdAt', 'desc')
    );
    const unsubInq = onSnapshot(
      inqQuery,
      (snap) => {
        setInquiries(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name ?? ''),
              email: String(data.email ?? ''),
              phone: String(data.phone ?? ''),
              subject: String(data.subject ?? ''),
              message: String(data.message ?? ''),
              status:
                data.status === 'replied' || data.status === 'archived'
                  ? data.status
                  : 'new',
            };
          })
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'inquiries');
        } catch {
          // handled
        }
      }
    );

    return () => {
      unsubRes();
      unsubInq();
    };
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!authReady || !isPrimaryAdmin) return;
    const unsubTeam = onSnapshot(
      collection(db, 'staffAdmins'),
      (snap) => {
        setStaffTeam(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              email: String(data.email ?? d.id),
              role: data.role === 'manager' ? 'manager' : 'staff',
              addedBy: String(data.addedBy ?? ''),
            };
          })
        );
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'staffAdmins');
        } catch {
          // handled
        }
      }
    );
    return () => unsubTeam();
  }, [authReady, isPrimaryAdmin]);

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (menuSectionFilter !== 'all' && item.section !== menuSectionFilter) {
        return false;
      }
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [menuItems, menuSearch, menuSectionFilter]);

  const filteredReservations = useMemo(() => {
    if (resFilter === 'all') return reservations;
    return reservations.filter((r) => r.status === resFilter);
  }, [reservations, resFilter]);

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 4000);
  };

  const handleSeedStarterMenu = async () => {
    if (!user?.email) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_MENU_ITEMS) {
        const ref = doc(db, 'menuItems', item.id);
        batch.set(ref, {
          name: item.name,
          section: item.section,
          category: item.category,
          description: item.description,
          price: item.price,
          dietary: item.dietary,
          available: item.available,
          featured: item.featured,
          sortOrder: item.sortOrder,
          updatedBy: user.email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      notify('Starter menu loaded into live database. You can now edit any dish or drink.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'menuItems');
    } finally {
      setSeeding(false);
    }
  };

  const openCreateModal = () => {
    setEditingItemId(null);
    setFormName('');
    setFormSection('food');
    setFormCategory(FOOD_CATEGORIES[0]);
    setFormPrice('345');
    setFormDietary('veg');
    setFormDescription('');
    setFormSortOrder('100');
    setFormAvailable(true);
    setFormFeatured(false);
    setEditorError('');
    setEditorOpen(true);
  };

  const openEditModal = (item: MenuItemRecord) => {
    setEditingItemId(item.id);
    setFormName(item.name);
    setFormSection(item.section);
    setFormCategory(item.category);
    setFormPrice(String(item.price));
    setFormDietary(item.dietary);
    setFormDescription(item.description);
    setFormSortOrder(String(item.sortOrder));
    setFormAvailable(item.available);
    setFormFeatured(item.featured);
    setEditorError('');
    setEditorOpen(true);
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setEditorError('');

    const cleanName = formName.trim();
    const cleanCategory = formCategory.trim();
    const cleanDescription = formDescription.trim();
    const priceNum = Number(formPrice);
    const sortNum = Number(formSortOrder) || 100;

    if (cleanName.length < 2 || cleanName.length > 100) {
      setEditorError('Dish or drink name must be between 2 and 100 characters.');
      return;
    }
    if (cleanCategory.length < 2 || cleanCategory.length > 60) {
      setEditorError('Please choose a valid category.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < 0 || priceNum > 100000) {
      setEditorError('Price must be a valid amount between 0 and 100000.');
      return;
    }

    setSavingItem(true);
    try {
      if (!isSyncedFromDb && editingItemId) {
        const batch = writeBatch(db);
        for (const base of DEFAULT_MENU_ITEMS) {
          if (base.id === editingItemId) continue;
          batch.set(doc(db, 'menuItems', base.id), {
            name: base.name,
            section: base.section,
            category: base.category,
            description: base.description,
            price: base.price,
            dietary: base.dietary,
            available: base.available,
            featured: base.featured,
            sortOrder: base.sortOrder,
            updatedBy: user.email,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }

      if (editingItemId && isSyncedFromDb) {
        await updateDoc(doc(db, 'menuItems', editingItemId), {
          name: cleanName,
          section: formSection,
          category: cleanCategory,
          description: cleanDescription.slice(0, 350),
          price: priceNum,
          dietary: formDietary,
          available: formAvailable,
          featured: formFeatured,
          sortOrder: sortNum,
          updatedBy: user.email,
          updatedAt: serverTimestamp(),
        });
        notify(`Updated "${cleanName}" on the live menu.`);
      } else {
        const docId = editingItemId || makeMenuDocId(cleanName);
        await setDoc(doc(db, 'menuItems', docId), {
          name: cleanName,
          section: formSection,
          category: cleanCategory,
          description: cleanDescription.slice(0, 350),
          price: priceNum,
          dietary: formDietary,
          available: formAvailable,
          featured: formFeatured,
          sortOrder: sortNum,
          updatedBy: user.email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        notify(`Saved "${cleanName}" to the live menu.`);
      }
      setEditorOpen(false);
    } catch (err) {
      setEditorError('Could not save item. Please verify your staff access.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'menuItems');
      } catch {
        // handled
      }
    } finally {
      setSavingItem(false);
    }
  };

  const handleQuickToggle = async (
    item: MenuItemRecord,
    field: 'available' | 'featured'
  ) => {
    if (!user?.email) return;
    if (!isSyncedFromDb) {
      notify('Load the starter menu into the live database first to toggle items.');
      return;
    }
    try {
      await updateDoc(doc(db, 'menuItems', item.id), {
        [field]: !item[field],
        updatedBy: user.email,
        updatedAt: serverTimestamp(),
      });
      notify(
        `${item.name} marked as ${
          field === 'available'
            ? !item.available
              ? 'Available'
              : 'Sold Out'
            : !item.featured
            ? 'House Pick'
            : 'Standard Item'
        }.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `menuItems/${item.id}`);
    }
  };

  const handleDeleteMenuItem = async (id: string, name: string) => {
    if (!isSyncedFromDb) return;
    try {
      await deleteDoc(doc(db, 'menuItems', id));
      setConfirmDeleteId(null);
      notify(`Removed "${name}" from the menu.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `menuItems/${id}`);
    }
  };

  const handleUpdateReservationStatus = async (
    id: string,
    nextStatus: ReservationRecord['status']
  ) => {
    try {
      await updateDoc(doc(db, 'reservations', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      notify(`Reservation marked as ${nextStatus}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `reservations/${id}`);
    }
  };

  const handleUpdateInquiryStatus = async (
    id: string,
    nextStatus: InquiryRecord['status']
  ) => {
    try {
      await updateDoc(doc(db, 'inquiries', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      notify(`Inquiry marked as ${nextStatus}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !isPrimaryAdmin) return;
    const cleanEmail = newStaffEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      notify('Please enter a valid Google email address.');
      return;
    }
    setAddingStaff(true);
    try {
      await setDoc(doc(db, 'staffAdmins', cleanEmail), {
        email: cleanEmail,
        role: newStaffRole,
        addedBy: user.email,
        createdAt: serverTimestamp(),
      });
      setNewStaffEmail('');
      notify(`Granted ${newStaffRole} access to ${cleanEmail}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `staffAdmins/${cleanEmail}`);
    } finally {
      setAddingStaff(false);
    }
  };

  const handleRemoveStaff = async (emailKey: string) => {
    if (!isPrimaryAdmin) return;
    try {
      await deleteDoc(doc(db, 'staffAdmins', emailKey));
      notify(`Removed staff access for ${emailKey}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `staffAdmins/${emailKey}`);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#0b0a09] text-[#f4efe6] px-6">
        <p className="text-sm text-[#e4dbcc]">Verifying staff session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#0b0a09] text-[#f4efe6] px-4 py-16">
        <div className="max-w-md w-full border border-[#c89d54]/30 bg-[#141210] p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#dfb86c]">
              Staff Portal
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#f4efe6]">
              Daily Menu &amp; Operations
            </h1>
            <p className="text-sm font-normal text-[#e4dbcc] leading-relaxed">
              Sign in with your authorized Barrel House Google account to update daily food and bar items, confirm table bookings, and reply to guest inquiries.
            </p>
            <p className="text-xs text-[#dfb86c]/90">
              Default staff sign-in: <span className="font-semibold text-[#f4efe6]">{PRIMARY_ADMIN_EMAIL}</span>
            </p>
          </div>
          {authError && (
            <div
              role="alert"
              className="border border-rose-400/45 bg-rose-950/40 px-4 py-3 text-xs text-rose-200 leading-relaxed"
            >
              {authError}
            </div>
          )}
          <button
            type="button"
            disabled={authPending}
            onClick={() => void signInStaffWithGoogle()}
            className="w-full min-h-[46px] px-6 py-3 rounded-full text-xs font-bold uppercase tracking-[0.14em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {authPending
              ? 'Opening Google Sign-In...'
              : `Sign In as ${PRIMARY_ADMIN_EMAIL}`}
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#0b0a09] text-[#f4efe6] px-4 py-16">
        <div className="max-w-lg w-full border border-[#c89d54]/30 bg-[#141210] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 text-[#dfb86c]">
            <ShieldCheck className="h-6 w-6" />
            <p className="text-xs font-medium uppercase tracking-[0.14em]">
              Staff Authorization Required
            </p>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#f4efe6]">
            This account does not have staff privileges yet.
          </h1>
          <p className="text-sm font-normal text-[#e4dbcc] leading-relaxed">
            You are signed in as <span className="text-[#f4efe6] font-medium">{user.email}</span>. Ask the Barrel House owner to add your email inside the Team Access tab, or sign in with the primary owner account.
          </p>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.14em] border border-[#c89d54]/45 text-[#f4efe6] hover:border-[#f4efe6] cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Switch Account</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0b0a09] text-[#f4efe6] min-h-[80vh]">
      {/* Top Staff Workbench Header */}
      <section className="border-b border-[#c89d54]/20 bg-[#141210]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#dfb86c]">
              Barrel House Staff Workbench
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#f4efe6]">
              Daily Menu, Bookings &amp; Inquiries
            </h1>
            <p className="text-xs font-medium text-[#d8cfc0]">
              Signed in as {user.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add Dish / Drink</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full text-xs font-bold uppercase tracking-[0.12em] border border-[#c89d54]/35 text-[#f4efe6] hover:border-[#f4efe6] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar touch-pan-x border-t border-[#f4efe6]/10">
          {(
            [
              { id: 'menu', label: `Menu Items (${menuItems.length})` },
              { id: 'reservations', label: `Reservations (${reservations.length})` },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
              ...(isPrimaryAdmin
                ? [{ id: 'team', label: `Staff Access (${staffTeam.length + 1})` }]
                : []),
            ] as { id: StaffTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[48px] px-3.5 sm:px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer tabular-nums ${
                activeTab === tab.id
                  ? 'border-[#c89d54] text-[#dfb86c]'
                  : 'border-transparent text-[#d8cfc0] hover:text-[#f4efe6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 space-y-6">
        {statusMessage && (
          <div
            role="status"
            className="border border-[#c89d54]/60 bg-[#141210] px-4 py-3 text-xs sm:text-sm text-[#f4efe6] flex items-center justify-between gap-4"
          >
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              className="text-[#d8cfc0] hover:text-[#f4efe6] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* TAB 1: MENU MANAGER */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            {!isSyncedFromDb && (
              <div className="border border-[#c89d54]/45 bg-[#141210] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold tracking-tight text-[#f4efe6]">
                    Initialize Live Menu in Database
                  </h2>
                  <p className="text-xs sm:text-sm font-normal text-[#e4dbcc]">
                    Load all 34 starter food and beverage items into Firestore so staff can edit prices, mark items sold out, and add daily specials instantly.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedStarterMenu()}
                  className="inline-flex items-center gap-2 min-h-[42px] px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  <span>{seeding ? 'Loading...' : 'Load Starter Menu'}</span>
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
              <div className="grid grid-cols-3 sm:inline-flex p-1 bg-[#141210] border border-[#c89d54]/25 w-full sm:w-auto sm:self-start">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'food', label: 'Food Kitchen' },
                    { id: 'bar', label: 'Bar & Drinks' },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setMenuSectionFilter(s.id)}
                    className={`min-h-[38px] px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-center cursor-pointer ${
                      menuSectionFilter === s.id
                        ? 'bg-[#c89d54] text-[#0b0a09]'
                        : 'text-[#d8cfc0] hover:text-[#f4efe6]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-[#c89d54] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Filter menu items..."
                  className="w-full h-11 pl-9 pr-3 bg-[#141210] border border-[#c89d54]/25 text-sm text-[#f4efe6] placeholder:text-[#d8cfc0]/60 focus:outline-none focus:border-[#c89d54]"
                />
              </div>
            </div>

            <div className="border border-[#c89d54]/25 bg-[#141210] divide-y divide-[#f4efe6]/10">
              {filteredMenu.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#d8cfc0]">
                      <span className="uppercase tracking-wider text-[#dfb86c]">
                        {item.section === 'food' ? 'Food' : 'Bar'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase">{item.dietary}</span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-semibold text-[#f4efe6]">
                      {item.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-normal text-[#e4dbcc] line-clamp-2 max-w-2xl">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="text-lg sm:text-xl font-semibold text-[#dfb86c] tabular-nums mr-1.5">
                      ₹{item.price}
                    </span>

                    <button
                      type="button"
                      onClick={() => void handleQuickToggle(item, 'available')}
                      className={`min-h-[40px] px-3 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                        item.available
                          ? 'border-emerald-500/45 text-emerald-300 bg-emerald-950/30'
                          : 'border-rose-400/45 text-rose-300 bg-rose-950/30'
                      }`}
                    >
                      {item.available ? 'Available' : 'Sold Out'}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleQuickToggle(item, 'featured')}
                      className={`min-h-[40px] px-3 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                        item.featured
                          ? 'border-[#c89d54] text-[#dfb86c] bg-[#c89d54]/15'
                          : 'border-[#f4efe6]/20 text-[#d8cfc0] hover:text-[#f4efe6]'
                      }`}
                    >
                      {item.featured ? 'House Pick' : 'Standard'}
                    </button>

                    <button
                      type="button"
                      aria-label={`Edit ${item.name}`}
                      onClick={() => openEditModal(item)}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center p-2 border border-[#f4efe6]/20 text-[#f4efe6] hover:border-[#c89d54] hover:text-[#dfb86c] cursor-pointer"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>

                    {isSyncedFromDb && (
                      confirmDeleteId === item.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDeleteMenuItem(item.id, item.name)}
                            className="min-h-[40px] px-3 py-1.5 text-xs bg-rose-600 text-white cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[40px] px-3 py-1.5 text-xs border border-[#f4efe6]/25 text-[#f4efe6] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center p-2 border border-[#f4efe6]/20 text-[#d8cfc0] hover:border-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: RESERVATIONS */}
        {activeTab === 'reservations' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {['all', 'pending', 'confirmed', 'seated', 'cancelled'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setResFilter(st)}
                  className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] border cursor-pointer ${
                    resFilter === st
                      ? 'border-[#c89d54] bg-[#c89d54] text-[#0b0a09]'
                      : 'border-[#f4efe6]/20 bg-[#141210] text-[#e4dbcc] hover:border-[#c89d54]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {filteredReservations.length === 0 ? (
              <div className="border border-[#c89d54]/25 bg-[#141210] p-10 text-center text-sm text-[#d8cfc0]">
                No reservations in this view yet.
              </div>
            ) : (
              <div className="border border-[#c89d54]/25 bg-[#141210] divide-y divide-[#f4efe6]/10">
                {filteredReservations.map((res) => (
                  <div
                    key={res.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#d8cfc0] tabular-nums">
                        <span className="text-[#dfb86c]">
                          {res.bookingRef}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {res.date} at {res.timeSlot}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{res.partySize} guests</span>
                        <span aria-hidden="true">·</span>
                        <span>{res.seatingArea}</span>
                      </div>

                      <h3 className="text-xl font-semibold text-[#f4efe6]">
                        {res.guestName}
                      </h3>

                      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#e4dbcc] min-w-0">
                        <a
                          href={`tel:${res.phone}`}
                          className="text-[#dfb86c] hover:underline tabular-nums"
                        >
                          {res.phone}
                        </a>
                        {res.email && <span className="break-all sm:break-words">{res.email}</span>}
                        {res.occasion && <span>· {res.occasion}</span>}
                      </div>

                      {res.notes && (
                        <p className="text-xs font-normal text-[#d8cfc0] pt-1">
                          Note: {res.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className="text-xs font-medium uppercase tracking-[0.12em] mr-1.5 text-[#dfb86c]">
                        {res.status}
                      </span>
                      {(['confirmed', 'seated', 'cancelled'] as const).map(
                        (nextStatus) => (
                          <button
                            key={nextStatus}
                            type="button"
                            disabled={res.status === nextStatus}
                            onClick={() =>
                              void handleUpdateReservationStatus(
                                res.id,
                                nextStatus
                              )
                            }
                            className="min-h-[40px] px-3.5 py-1.5 text-xs uppercase tracking-wider border border-[#f4efe6]/25 text-[#f4efe6] hover:border-[#c89d54] disabled:opacity-35 cursor-pointer"
                          >
                            {nextStatus === 'confirmed'
                              ? 'Confirm'
                              : nextStatus === 'seated'
                              ? 'Seat'
                              : 'Cancel'}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="border border-[#c89d54]/25 bg-[#141210] p-10 text-center text-sm text-[#d8cfc0]">
                No customer inquiries received yet.
              </div>
            ) : (
              <div className="border border-[#c89d54]/25 bg-[#141210] divide-y divide-[#f4efe6]/10">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 sm:gap-5"
                  >
                    <div className="space-y-2 max-w-2xl min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#dfb86c]">
                        <span className="uppercase tracking-[0.12em]">
                          {inq.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{inq.subject}</span>
                      </div>
                      <h3 className="text-xl font-semibold text-[#f4efe6]">
                        {inq.name}
                      </h3>
                      <p className="text-xs font-medium text-[#d8cfc0] tabular-nums break-words">
                        {inq.email} · {inq.phone}
                      </p>
                      <p className="text-sm font-normal text-[#e4dbcc] leading-relaxed pt-1">
                        {inq.message}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {(['new', 'replied', 'archived'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={inq.status === st}
                          onClick={() =>
                            void handleUpdateInquiryStatus(inq.id, st)
                          }
                          className="min-h-[40px] px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider border border-[#f4efe6]/25 text-[#f4efe6] hover:border-[#c89d54] disabled:opacity-35 cursor-pointer"
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: TEAM ACCESS (PRIMARY OWNER ONLY) */}
        {activeTab === 'team' && isPrimaryAdmin && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleAddStaff}
              className="lg:col-span-5 border border-[#c89d54]/25 bg-[#141210] p-6 space-y-4"
            >
              <h2 className="text-2xl font-bold tracking-tight text-[#f4efe6]">
                Authorize Staff Member
              </h2>
              <p className="text-xs sm:text-sm font-normal text-[#e4dbcc] leading-relaxed">
                Add a manager or floor captain&apos;s Google email so they can update the daily menu and manage bookings.
              </p>

              <div className="space-y-2">
                <label
                  htmlFor="staff-email"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]"
                >
                  Staff Google Email
                </label>
                <input
                  id="staff-email"
                  type="email"
                  required
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  placeholder="manager@gmail.com"
                  className="w-full h-10 px-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] focus:outline-none focus:border-[#c89d54]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="staff-role"
                  className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]"
                >
                  Role
                </label>
                <select
                  id="staff-role"
                  value={newStaffRole}
                  onChange={(e) =>
                    setNewStaffRole(e.target.value as 'manager' | 'staff')
                  }
                  className="w-full h-10 px-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] focus:outline-none focus:border-[#c89d54]"
                >
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={addingStaff}
                className="w-full min-h-[42px] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] cursor-pointer"
              >
                {addingStaff ? 'Adding...' : 'Grant Access'}
              </button>
            </form>

            <div className="lg:col-span-7 border border-[#c89d54]/25 bg-[#141210] divide-y divide-[#f4efe6]/10">
              <div className="p-4 sm:px-6 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#f4efe6] break-all sm:break-words">
                    {user.email}
                  </p>
                  <p className="text-xs text-[#dfb86c]">Primary Owner</p>
                </div>
                <Check className="h-4 w-4 text-[#c89d54] shrink-0" />
              </div>

              {staffTeam.map((member) => (
                <div
                  key={member.id}
                  className="p-4 sm:px-6 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#f4efe6] break-all sm:break-words">
                      {member.email}
                    </p>
                    <p className="text-xs text-[#d8cfc0] capitalize break-words">
                      {member.role} · Added by {member.addedBy}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveStaff(member.id)}
                    className="min-h-[40px] px-3.5 py-1.5 text-xs border border-rose-400/40 text-rose-300 hover:bg-rose-950/30 shrink-0 cursor-pointer"
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MENU ITEM EDITOR MODAL */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingItemId ? 'Edit menu item' : 'Add menu item'}
          className="fixed inset-0 z-50 bg-[#0b0a09]/92 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
          onClick={() => setEditorOpen(false)}
        >
          <div
            className="max-w-xl w-full max-h-[92svh] overflow-y-auto border border-[#c89d54]/35 bg-[#141210] p-5 sm:p-8 space-y-5 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#f4efe6]/12 pb-3">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#f4efe6]">
                {editingItemId ? 'Edit Menu Item' : 'Add New Menu Item'}
              </h2>
              <button
                type="button"
                aria-label="Close editor"
                onClick={() => setEditorOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#d8cfc0] hover:text-[#f4efe6] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {editorError && (
              <div className="border border-rose-400/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                {editorError}
              </div>
            )}

            <form onSubmit={handleSaveMenuItem} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g., Smoked Chicken Tikka"
                  className="w-full h-10 px-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] focus:outline-none focus:border-[#c89d54]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]">
                    Menu Section
                  </label>
                  <select
                    value={formSection}
                    onChange={(e) => {
                      const nextSec = e.target.value as MenuSection;
                      setFormSection(nextSec);
                      setFormCategory(
                        nextSec === 'food'
                          ? FOOD_CATEGORIES[0]
                          : BAR_CATEGORIES[0]
                      );
                      setFormDietary(nextSec === 'bar' ? 'beverage' : 'veg');
                    }}
                    className="w-full h-10 px-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] focus:outline-none focus:border-[#c89d54]"
                  >
                    <option value="food">Food Kitchen</option>
                    <option value="bar">Bar &amp; Beverages</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full h-10 px-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] focus:outline-none focus:border-[#c89d54]"
                  >
                    {(formSection === 'food'
                      ? FOOD_CATEGORIES
                      : BAR_CATEGORIES
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full h-10 px-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] tabular-nums focus:outline-none focus:border-[#c89d54]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]">
                    Dietary Tag
                  </label>
                  <select
                    value={formDietary}
                    onChange={(e) =>
                      setFormDietary(e.target.value as DietaryType)
                    }
                    className="w-full h-10 px-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] focus:outline-none focus:border-[#c89d54]"
                  >
                    <option value="veg">Veg</option>
                    <option value="non-veg">Non-Veg</option>
                    <option value="egg">Contains Egg</option>
                    <option value="beverage">Beverage / Bar</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={formSortOrder}
                    onChange={(e) => setFormSortOrder(e.target.value)}
                    className="w-full h-10 px-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] tabular-nums focus:outline-none focus:border-[#c89d54]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-[0.12em] text-[#e4dbcc]">
                  Description
                </label>
                <textarea
                  rows={3}
                  maxLength={350}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Key ingredients, preparation style, or tasting notes..."
                  className="w-full p-3 bg-[#0b0a09] border border-[#c89d54]/30 text-sm text-[#f4efe6] focus:outline-none focus:border-[#c89d54]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm font-normal text-[#e4dbcc]">
                <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formAvailable}
                    onChange={(e) => setFormAvailable(e.target.checked)}
                    className="accent-[#c89d54] h-4 w-4"
                  />
                  <span>Available Today</span>
                </label>

                <label className="inline-flex items-center gap-2.5 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formFeatured}
                    onChange={(e) => setFormFeatured(e.target.checked)}
                    className="accent-[#c89d54] h-4 w-4"
                  />
                  <span>Highlight as House Pick</span>
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3 border-t border-[#f4efe6]/12">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="min-h-[44px] px-5 py-2.5 rounded-full text-xs font-medium uppercase tracking-[0.12em] border border-[#f4efe6]/25 text-[#e4dbcc] hover:text-[#f4efe6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="min-h-[44px] px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] bg-[#c89d54] text-[#0b0a09] hover:bg-[#f4efe6] disabled:opacity-60 cursor-pointer"
                >
                  {savingItem ? 'Saving...' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
