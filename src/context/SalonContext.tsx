import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_AUDIT,
  INITIAL_CMS,
  INITIAL_CUSTOMERS,
  INITIAL_EXPENSES,
  INITIAL_INVENTORY,
  INITIAL_SERVICES,
  INITIAL_STYLISTS,
  INITIAL_TRANSACTIONS,
  isOwnerStylist,
  sortStylistsOwnerFirst,
  TODAY_ISO,
} from '../data/initialData';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  isBootstrappedAdminEmail,
} from '../firebase/config';
import {
  createFirestoreAppointment,
  deleteFirestoreService,
  deleteFirestoreStaffMember,
  fetchPublicCatalogFromFirestore,
  getStaffAccountByEmail,
  saveFirestoreCms,
  saveFirestoreSale,
  saveFirestoreService,
  saveFirestoreStaffMember,
  seedInitialSalonToFirestore,
  subscribeAdminAppointments,
  updateFirestoreAppointmentStatus,
} from '../firebase/salonRepository';
import {
  AdminSection,
  AdminUser,
  AppRoute,
  Appointment,
  AppointmentStatus,
  AuditEntry,
  CmsConfig,
  ContactInquiry,
  CustomerProfile,
  ExpenseRecord,
  InventoryItem,
  Language,
  PaymentMethod,
  PosTransaction,
  PublicPage,
  SalonService,
  Stylist,
  ThemeMode,
} from '../types/salon';
import {
  applyPageSeo,
  captureUtmFromUrl,
  getCapturedUtm,
  initMarketingPixels,
  trackMarketingEvent,
} from '../utils/marketingSeo';
import {
  notifyTelegramNewBooking,
  notifyTelegramNewInquiry,
} from '../utils/telegramNotify';

interface SalonContextValue {
  route: AppRoute;
  setRoute: (r: AppRoute) => void;
  publicPage: PublicPage;
  navigatePublicPage: (page: PublicPage) => void;
  adminSection: AdminSection;
  setAdminSection: (s: AdminSection) => void;
  language: Language;
  toggleLanguage: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  authReady: boolean;
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  isSuperAdmin: boolean;
  firestoreSeeded: boolean;
  firestoreSyncing: boolean;
  firestoreError: string | null;
  adminUser: AdminUser | null;
  signInWithGoogle: () => Promise<User | null>;
  signInStaffWithGoogle: () => Promise<User | null>;
  signOutAdmin: () => Promise<void>;
  initializeFirestoreStudio: () => Promise<void>;
  reservedSlots: Array<{ date: string; timeSlot: string; stylistId: string }>;
  services: SalonService[];
  addService: (service: Omit<SalonService, 'id'>) => void;
  updateService: (id: string, patch: Partial<SalonService>) => void;
  deleteService: (id: string) => void;
  stylists: Stylist[];
  addStylist: (stylist: Omit<Stylist, 'id'>) => void;
  updateStylist: (id: string, patch: Partial<Stylist>) => void;
  deleteStylist: (id: string) => void;
  appointments: Appointment[];
  createAppointment: (input: {
    date: string;
    timeSlot: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    serviceId: string;
    addonServiceIds?: string[];
    promoCode?: string;
    stylistId: string;
    paymentMethod: PaymentMethod;
    notes?: string;
    source: 'Public' | 'Admin';
  }) => Promise<Appointment>;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  rescheduleAppointment: (id: string, date: string, timeSlot: string) => void;
  transactions: PosTransaction[];
  recordPosTransaction: (input: {
    customerName: string;
    customerPhone: string;
    appointmentRef?: string;
    items: PosTransaction['items'];
    discount: number;
    paidAmount: number;
    method: PaymentMethod;
    staffName: string;
  }) => PosTransaction;
  customers: CustomerProfile[];
  addCustomer: (customer: Omit<CustomerProfile, 'id'>) => void;
  inventory: InventoryItem[];
  adjustInventoryStock: (id: string, delta: number) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  expenses: ExpenseRecord[];
  addExpense: (expense: Omit<ExpenseRecord, 'id'>) => void;
  cms: CmsConfig;
  updateCms: (patch: Partial<CmsConfig>) => void;
  inquiries: ContactInquiry[];
  submitInquiry: (input: {
    name: string;
    phone: string;
    email?: string;
    topic: string;
    message: string;
  }) => ContactInquiry;
  auditLog: AuditEntry[];
  resetDemoData: () => void;
}

const STORAGE_KEY = 'signature_cut_state_v3';

function isLegacyStockImage(url?: string): boolean {
  if (!url) return true;
  return (
    url.includes('/src/assets/images/') ||
    url.includes('lh3.googleusercontent.com/aida/') ||
    url.includes('/assets/aistudio/image_46132df4.png')
  );
}

function upgradeImage(url: string | undefined, fallback: string): string {
  return isLegacyStockImage(url) ? fallback : url!;
}

interface PersistedState {
  services: SalonService[];
  stylists: Stylist[];
  appointments: Appointment[];
  transactions: PosTransaction[];
  customers: CustomerProfile[];
  inventory: InventoryItem[];
  expenses: ExpenseRecord[];
  cms: CmsConfig;
  inquiries?: ContactInquiry[];
  auditLog: AuditEntry[];
  language: Language;
  theme: ThemeMode;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const savedCms = parsed.cms;
      const isLegacyPlaceholderAddress =
        savedCms?.address === 'House 42, Road 71, Gulshan 2, Dhaka 1212';
      const mergedCms: CmsConfig = {
        ...INITIAL_CMS,
        ...(savedCms ?? {}),
        ...(isLegacyPlaceholderAddress
          ? {
              locationLabel: INITIAL_CMS.locationLabel,
              locationLabelBn: INITIAL_CMS.locationLabelBn,
              address: INITIAL_CMS.address,
              phone: INITIAL_CMS.phone,
              hours: INITIAL_CMS.hours,
              heroSubtitle: INITIAL_CMS.heroSubtitle,
              heroSubtitleBn: INITIAL_CMS.heroSubtitleBn,
              transformationQuote: INITIAL_CMS.transformationQuote,
            }
          : {}),
        googleMapsUrl: savedCms?.googleMapsUrl || INITIAL_CMS.googleMapsUrl,
        facebookUrl: savedCms?.facebookUrl || INITIAL_CMS.facebookUrl,
        whatsappUrl: savedCms?.whatsappUrl || INITIAL_CMS.whatsappUrl,
        instagramUrl: savedCms?.instagramUrl || INITIAL_CMS.instagramUrl,
        ownerName:
          !savedCms?.ownerName || savedCms.ownerName === 'Signature Cut Management'
            ? INITIAL_CMS.ownerName
            : savedCms.ownerName,
        ownerRole:
          !savedCms?.ownerRole || savedCms.ownerRole === 'Founder & Managing Director'
            ? INITIAL_CMS.ownerRole
            : savedCms.ownerRole,
        ownerMessage: savedCms?.ownerMessage || INITIAL_CMS.ownerMessage,
        ownerMessageBn: savedCms?.ownerMessageBn || INITIAL_CMS.ownerMessageBn,
        aboutStory: savedCms?.aboutStory || INITIAL_CMS.aboutStory,
        aboutStoryBn: savedCms?.aboutStoryBn || INITIAL_CMS.aboutStoryBn,
        telegramNotifyEnabled:
          savedCms?.telegramNotifyEnabled !== undefined
            ? savedCms.telegramNotifyEnabled
            : INITIAL_CMS.telegramNotifyEnabled,
        metaPixelId: savedCms?.metaPixelId ?? INITIAL_CMS.metaPixelId,
        ga4MeasurementId: savedCms?.ga4MeasurementId ?? INITIAL_CMS.ga4MeasurementId,
        googleAdsId: savedCms?.googleAdsId ?? INITIAL_CMS.googleAdsId,
        googleReviewUrl: savedCms?.googleReviewUrl || INITIAL_CMS.googleReviewUrl,
        promoCodes:
          Array.isArray(savedCms?.promoCodes) && savedCms.promoCodes.length > 0
            ? savedCms.promoCodes
            : INITIAL_CMS.promoCodes,
        email: savedCms?.email || INITIAL_CMS.email,
        logoImage: upgradeImage(savedCms?.logoImage, INITIAL_CMS.logoImage || ''),
        heroImage: upgradeImage(savedCms?.heroImage, INITIAL_CMS.heroImage || ''),
        lookbookImage: upgradeImage(savedCms?.lookbookImage, INITIAL_CMS.lookbookImage || ''),
        galleryItems:
          Array.isArray(savedCms?.galleryItems) && savedCms.galleryItems.length > 0
            ? savedCms.galleryItems
            : INITIAL_CMS.galleryItems,
      };
      const normalizedStylists = sortStylistsOwnerFirst(
        (parsed.stylists ?? INITIAL_STYLISTS).map((sty) =>
          isOwnerStylist(sty) && sty.role === 'Master Barber'
            ? {
                ...sty,
                role: 'Master Barber & Owner',
                roleBn: 'মাস্টার বারবার ও কর্ণধার',
              }
            : sty,
        ),
      );
      return {
        services: parsed.services ?? INITIAL_SERVICES,
        stylists: normalizedStylists,
        appointments: parsed.appointments ?? INITIAL_APPOINTMENTS,
        transactions: parsed.transactions ?? INITIAL_TRANSACTIONS,
        customers: parsed.customers ?? INITIAL_CUSTOMERS,
        inventory: parsed.inventory ?? INITIAL_INVENTORY,
        expenses: parsed.expenses ?? INITIAL_EXPENSES,
        cms: mergedCms,
        auditLog: parsed.auditLog ?? INITIAL_AUDIT,
        language: parsed.language ?? 'en',
        theme: parsed.theme ?? 'light',
      };
    }
  } catch {
    // ignore corrupted local storage
  }
  return {
    services: INITIAL_SERVICES,
    stylists: INITIAL_STYLISTS,
    appointments: INITIAL_APPOINTMENTS,
    transactions: INITIAL_TRANSACTIONS,
    customers: INITIAL_CUSTOMERS,
    inventory: INITIAL_INVENTORY,
    expenses: INITIAL_EXPENSES,
    cms: INITIAL_CMS,
    auditLog: INITIAL_AUDIT,
    language: 'en',
    theme: 'light',
  };
}

function detectRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') return 'public';
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const portal = params.get('portal')?.toLowerCase();
  if (
    path === '/staff' ||
    path === '/admin' ||
    path === '/staff-login' ||
    hash === '#staff' ||
    hash === '#admin' ||
    hash === '#staff-login' ||
    hash === '#login' ||
    portal === 'staff' ||
    portal === 'admin'
  ) {
    return 'admin-signin';
  }
  return 'public';
}

function detectPublicPageFromLocation(): PublicPage {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase().replace(/^#\/?/, '');
  const key = path && path !== '' ? path : `/${hash}`;
  if (key === '/services' || key === '/pricing') return 'services';
  if (key === '/about' || key === '/team') return 'about';
  if (key === '/gallery' || key === '/lookbook') return 'gallery';
  if (key === '/contact' || key === '/faq') return 'contact';
  return 'home';
}

function publicPageToPath(page: PublicPage): string {
  switch (page) {
    case 'services':
      return '/services';
    case 'about':
      return '/about';
    case 'gallery':
      return '/gallery';
    case 'contact':
      return '/contact';
    default:
      return '/';
  }
}

const SalonContext = createContext<SalonContextValue | null>(null);

export const SalonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [route, setRouteState] = useState<AppRoute>(() => detectRouteFromLocation());
  const [publicPage, setPublicPageState] = useState<PublicPage>(() =>
    detectPublicPageFromLocation(),
  );
  const [adminSection, setAdminSection] = useState<AdminSection>('dashboard');
  const [language, setLanguage] = useState<Language>(initial.language);
  const [theme, setTheme] = useState<ThemeMode>(initial.theme);

  const setRoute = (next: AppRoute) => {
    setRouteState(next);
    if (typeof window === 'undefined') return;
    if (next === 'public') {
      const targetPath = publicPageToPath(publicPage);
      window.history.replaceState(null, '', targetPath);
    } else if (next === 'admin-signin') {
      if (!['#staff', '#admin'].includes(window.location.hash.toLowerCase())) {
        window.history.replaceState(null, '', '/#staff');
      }
    } else if (next === 'admin') {
      if (window.location.hash.toLowerCase() !== '#admin') {
        window.history.replaceState(null, '', '/#admin');
      }
    }
  };

  const navigatePublicPage = (page: PublicPage) => {
    setRouteState('public');
    setPublicPageState(page);
    if (typeof window !== 'undefined') {
      const nextPath = publicPageToPath(page);
      if (window.location.pathname !== nextPath || window.location.hash) {
        window.history.pushState({ publicPage: page }, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [staffProfile, setStaffProfile] = useState<{
    name: string;
    role: AdminUser['role'];
  } | null>(null);
  const [firestoreSeeded, setFirestoreSeeded] = useState(false);
  const [firestoreSyncing, setFirestoreSyncing] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [reservedSlots, setReservedSlots] = useState<
    Array<{ date: string; timeSlot: string; stylistId: string }>
  >([]);

  const [services, setServices] = useState<SalonService[]>(initial.services);
  const [stylists, setStylists] = useState<Stylist[]>(sortStylistsOwnerFirst(initial.stylists));
  const [appointments, setAppointments] = useState<Appointment[]>(initial.appointments);
  const [transactions, setTransactions] = useState<PosTransaction[]>(initial.transactions);
  const [customers, setCustomers] = useState<CustomerProfile[]>(initial.customers);
  const [inventory, setInventory] = useState<InventoryItem[]>(initial.inventory);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(initial.expenses);
  const [cms, setCms] = useState<CmsConfig>(initial.cms);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(initial.inquiries ?? []);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(initial.auditLog);

  const adminUser: AdminUser | null =
    firebaseUser && isFirebaseAdmin
      ? {
          email: firebaseUser.email ?? BOOTSTRAPPED_ADMIN_EMAIL,
          name: isSuperAdmin
            ? firebaseUser.displayName ?? cms.ownerName ?? 'Signature Cut Super Admin'
            : staffProfile?.name ?? firebaseUser.displayName ?? 'Salon Staff',
          role: isSuperAdmin ? 'Super Admin' : (staffProfile?.role ?? 'Receptionist'),
          isSuperAdmin,
        }
      : null;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Capture UTM campaign parameters on first visit
  useEffect(() => {
    captureUtmFromUrl();
  }, []);

  // Initialize validated Meta Pixel, GA4 & Google Ads tags configured in Admin CMS
  useEffect(() => {
    initMarketingPixels({
      metaPixelId: cms.metaPixelId,
      ga4MeasurementId: cms.ga4MeasurementId,
      googleAdsId: cms.googleAdsId,
    });
  }, [cms.metaPixelId, cms.ga4MeasurementId, cms.googleAdsId]);

  // Update per-page SEO title, meta tags, canonical URL, HairSalon JSON-LD & PageView tracking
  useEffect(() => {
    if (route !== 'public') return;
    applyPageSeo(publicPage, cms, services, language);
    trackMarketingEvent('page_view', {
      pagePath: publicPageToPath(publicPage),
      pageTitle: document.title,
    });
  }, [route, publicPage, cms, services, language]);

  // Listen to URL hash/history navigation for multi-page public routes and private staff portal
  useEffect(() => {
    const syncFromLocation = () => {
      const detected = detectRouteFromLocation();
      if (detected !== 'public') {
        setRouteState(firebaseUser && isFirebaseAdmin ? 'admin' : 'admin-signin');
      } else {
        setRouteState('public');
        setPublicPageState(detectPublicPageFromLocation());
      }
    };
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [firebaseUser, isFirebaseAdmin]);

  // Auto-open admin workspace when landing on #staff/#admin while already verified as staff
  useEffect(() => {
    if (authReady && firebaseUser && isFirebaseAdmin && route === 'admin-signin') {
      setRoute('admin');
    }
  }, [authReady, firebaseUser, isFirebaseAdmin, route]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user && user.emailVerified) {
        if (isBootstrappedAdminEmail(user.email)) {
          setIsSuperAdmin(true);
          setIsFirebaseAdmin(true);
          setStaffProfile({ name: user.displayName ?? 'Super Admin', role: 'Super Admin' });
        } else {
          setIsSuperAdmin(false);
          let authorized = false;
          if (user.email) {
            const staffAcc = await getStaffAccountByEmail(user.email);
            if (staffAcc && staffAcc.active) {
              authorized = true;
              setStaffProfile({ name: staffAcc.name, role: staffAcc.role });
            }
          }
          if (!authorized) {
            try {
              const adminSnap = await getDoc(doc(db, 'admins', user.uid));
              if (adminSnap.exists()) {
                const data = adminSnap.data();
                authorized = true;
                setStaffProfile({
                  name: String(data.name || user.displayName || 'Authorized Staff'),
                  role: (data.role as AdminUser['role']) || 'Receptionist',
                });
              }
            } catch {
              authorized = false;
            }
          }
          if (!authorized) {
            setStaffProfile(null);
          }
          setIsFirebaseAdmin(authorized);
        }
      } else {
        setIsSuperAdmin(false);
        setIsFirebaseAdmin(false);
        setStaffProfile(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load Public Catalog from Firestore on boot
  useEffect(() => {
    let mounted = true;
    fetchPublicCatalogFromFirestore()
      .then((res) => {
        if (!mounted) return;
        setFirestoreSeeded(res.seeded);
        if (res.seeded) {
          if (res.services.length > 0) {
            setServices(
              res.services.map((srv) => {
                const defaultMatch = INITIAL_SERVICES.find((d) => d.id === srv.id);
                return {
                  ...srv,
                  image: upgradeImage(
                    srv.image,
                    defaultMatch?.image || INITIAL_SERVICES[0]?.image || '',
                  ),
                };
              }),
            );
          }
          if (res.stylists.length > 0) {
            setStylists(
              sortStylistsOwnerFirst(
                res.stylists.map((sty, idx) => {
                  const defaultMatch =
                    INITIAL_STYLISTS.find(
                      (d) => d.id === sty.id || d.name.toLowerCase() === sty.name.toLowerCase(),
                    ) || INITIAL_STYLISTS[idx % INITIAL_STYLISTS.length];
                  const isJibonOwner = isOwnerStylist(sty);
                  return {
                    ...sty,
                    role:
                      isJibonOwner && sty.role === 'Master Barber'
                        ? 'Master Barber & Owner'
                        : sty.role,
                    roleBn:
                      isJibonOwner && (!sty.roleBn || sty.roleBn === 'মাস্টার বারবার')
                        ? 'মাস্টার বারবার ও কর্ণধার'
                        : sty.roleBn,
                    image: upgradeImage(sty.image, defaultMatch.image),
                  };
                }),
              ),
            );
          }
          if (res.cms) {
            setCms((prev) => ({
              ...prev,
              ...res.cms,
              googleMapsUrl: res.cms?.googleMapsUrl || prev.googleMapsUrl,
              facebookUrl: res.cms?.facebookUrl || prev.facebookUrl,
              whatsappUrl: res.cms?.whatsappUrl || prev.whatsappUrl,
              instagramUrl: res.cms?.instagramUrl || prev.instagramUrl,
              ownerName:
                !res.cms?.ownerName || res.cms.ownerName === 'Signature Cut Management'
                  ? INITIAL_CMS.ownerName
                  : res.cms.ownerName,
              ownerRole:
                !res.cms?.ownerRole || res.cms.ownerRole === 'Founder & Managing Director'
                  ? INITIAL_CMS.ownerRole
                  : res.cms.ownerRole,
              ownerMessage: res.cms?.ownerMessage || prev.ownerMessage,
              ownerMessageBn: res.cms?.ownerMessageBn || prev.ownerMessageBn,
              aboutStory: res.cms?.aboutStory || prev.aboutStory,
              aboutStoryBn: res.cms?.aboutStoryBn || prev.aboutStoryBn,
              telegramNotifyEnabled:
                res.cms?.telegramNotifyEnabled !== undefined
                  ? res.cms.telegramNotifyEnabled
                  : prev.telegramNotifyEnabled,
              email: res.cms?.email || prev.email,
              logoImage: upgradeImage(res.cms?.logoImage, prev.logoImage || INITIAL_CMS.logoImage || ''),
              heroImage: upgradeImage(res.cms?.heroImage, prev.heroImage || INITIAL_CMS.heroImage || ''),
              lookbookImage: upgradeImage(
                res.cms?.lookbookImage,
                prev.lookbookImage || INITIAL_CMS.lookbookImage || '',
              ),
              galleryItems:
                Array.isArray(res.cms?.galleryItems) && res.cms.galleryItems.length > 0
                  ? res.cms.galleryItems.map((g, i) => ({
                      ...g,
                      image: upgradeImage(
                        g.image,
                        (INITIAL_CMS.galleryItems?.[i % (INITIAL_CMS.galleryItems?.length || 1)]?.image) ||
                          INITIAL_CMS.heroImage ||
                          '',
                      ),
                    }))
                  : prev.galleryItems,
            }));
          }
          setReservedSlots(res.reservedSlots);
        }
      })
      .catch((err) => {
        if (!mounted) return;
        setFirestoreError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Live Firestore Appointments Sync for verified Admin
  useEffect(() => {
    if (!authReady || !firebaseUser || !isFirebaseAdmin || !firestoreSeeded) return;
    const unsubscribe = subscribeAdminAppointments(
      (liveList) => {
        if (liveList.length > 0) {
          setAppointments(liveList);
        }
      },
      (err) => {
        setFirestoreError(err.message);
      },
    );
    return unsubscribe;
  }, [authReady, firebaseUser, isFirebaseAdmin, firestoreSeeded]);

  useEffect(() => {
    try {
      const state: PersistedState = {
        services,
        stylists,
        appointments,
        transactions,
        customers,
        inventory,
        expenses,
        cms,
        inquiries,
        auditLog,
        language,
        theme,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [
    services,
    stylists,
    appointments,
    transactions,
    customers,
    inventory,
    expenses,
    cms,
    inquiries,
    auditLog,
    language,
    theme,
  ]);

  const appendAudit = (actor: string, action: string, details: string) => {
    const now = new Date();
    const timestamp = now.toTimeString().slice(0, 5);
    setAuditLog((prev) => [
      { id: `aud-${Date.now()}`, timestamp, actor, action, details },
      ...prev.slice(0, 49),
    ]);
  };

  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'bn' : 'en'));
  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const signInWithGoogle = async (): Promise<User | null> => {
    setFirestoreError(null);
    const cred = await signInWithPopup(auth, googleProvider);
    const user = cred.user;
    if (user.emailVerified && isBootstrappedAdminEmail(user.email)) {
      setIsFirebaseAdmin(true);
      appendAudit(user.displayName ?? 'Admin', 'Google Sign In', 'Authorized owner signed in');
    }
    return user;
  };

  const signInStaffWithGoogle = async (): Promise<User | null> => {
    setFirestoreError(null);
    if (auth.currentUser && !isFirebaseAdmin) {
      await signOut(auth);
    }
    const cred = await signInWithPopup(auth, googleProvider);
    const user = cred.user;
    let authorized = false;
    let superAdminFlag = false;
    let resolvedProfile: { name: string; role: AdminUser['role'] } | null = null;

    if (user.emailVerified) {
      if (isBootstrappedAdminEmail(user.email)) {
        authorized = true;
        superAdminFlag = true;
        resolvedProfile = { name: user.displayName ?? 'Super Admin', role: 'Super Admin' };
      } else {
        if (user.email) {
          const staffAcc = await getStaffAccountByEmail(user.email);
          if (staffAcc && staffAcc.active) {
            authorized = true;
            resolvedProfile = { name: staffAcc.name, role: staffAcc.role };
          }
        }
        if (!authorized) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', user.uid));
            if (adminSnap.exists()) {
              const data = adminSnap.data();
              authorized = true;
              resolvedProfile = {
                name: String(data.name || user.displayName || 'Authorized Staff'),
                role: (data.role as AdminUser['role']) || 'Receptionist',
              };
            }
          } catch {
            authorized = false;
          }
        }
      }
    }

    if (!authorized) {
      await signOut(auth);
      setIsSuperAdmin(false);
      setIsFirebaseAdmin(false);
      setStaffProfile(null);
      throw new Error(
        'Access denied. Ask the Super Admin to add your Google email under Staff Accounts.',
      );
    }

    setIsSuperAdmin(superAdminFlag);
    setStaffProfile(resolvedProfile);
    setIsFirebaseAdmin(true);
    setRoute('admin');
    appendAudit(
      resolvedProfile?.name ?? user.displayName ?? 'Staff',
      superAdminFlag ? 'Super Admin Sign In' : 'Staff Sign In',
      `${resolvedProfile?.role ?? 'Staff'} session verified`,
    );
    return user;
  };

  const signOutAdmin = async () => {
    await signOut(auth);
    setIsSuperAdmin(false);
    setIsFirebaseAdmin(false);
    setStaffProfile(null);
    setRoute('admin-signin');
  };

  const initializeFirestoreStudio = async () => {
    if (!firebaseUser || !isFirebaseAdmin) return;
    setFirestoreSyncing(true);
    setFirestoreError(null);
    try {
      await seedInitialSalonToFirestore({
        ownerUid: firebaseUser.uid,
        cms,
        services,
        stylists,
        appointments,
        customers,
        inventory,
        expenses,
      });
      setFirestoreSeeded(true);
      appendAudit(
        adminUser?.name ?? 'Admin',
        'Firestore Initialized',
        'Seeded salon profile, services, staff, appointments, inventory, and expenses',
      );
    } catch (err) {
      setFirestoreError(err instanceof Error ? err.message : String(err));
    } finally {
      setFirestoreSyncing(false);
    }
  };

  const addService = (input: Omit<SalonService, 'id'>) => {
    const created: SalonService = { ...input, id: `srv-${Date.now()}` };
    setServices((prev) => [created, ...prev]);
    if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
      void saveFirestoreService(created).catch((err) => {
        setFirestoreError(err instanceof Error ? err.message : String(err));
      });
    }
    appendAudit(adminUser?.name ?? 'Admin', 'Service Added', `${created.name} (৳${created.price})`);
  };

  const updateService = (id: string, patch: Partial<SalonService>) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const updated = { ...s, ...patch };
        if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
          void saveFirestoreService(updated).catch((err) => {
            setFirestoreError(err instanceof Error ? err.message : String(err));
          });
        }
        return updated;
      }),
    );
    const target = services.find((s) => s.id === id);
    appendAudit(adminUser?.name ?? 'Admin', 'Service Updated', `Updated ${target?.name ?? id}`);
  };

  const deleteService = (id: string) => {
    const target = services.find((s) => s.id === id);
    setServices((prev) => prev.filter((s) => s.id !== id));
    if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
      void deleteFirestoreService(id).catch((err) => {
        setFirestoreError(err instanceof Error ? err.message : String(err));
      });
    }
    appendAudit(adminUser?.name ?? 'Admin', 'Service Removed', `Removed ${target?.name ?? id}`);
  };

  const addStylist = (input: Omit<Stylist, 'id'>) => {
    const created: Stylist = { ...input, id: `sty-${Date.now()}` };
    setStylists((prev) => [...prev, created]);
    if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
      void saveFirestoreStaffMember(created).catch((err) => {
        setFirestoreError(err instanceof Error ? err.message : String(err));
      });
    }
    appendAudit(adminUser?.name ?? 'Admin', 'Staff Added', `${created.name} (${created.role})`);
  };

  const updateStylist = (id: string, patch: Partial<Stylist>) => {
    setStylists((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const updated = { ...s, ...patch };
        if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
          void saveFirestoreStaffMember(updated).catch((err) => {
            setFirestoreError(err instanceof Error ? err.message : String(err));
          });
        }
        return updated;
      }),
    );
    const target = stylists.find((s) => s.id === id);
    appendAudit(
      adminUser?.name ?? 'Admin',
      'Staff Updated',
      `Updated ${target?.name ?? id}`,
    );
  };

  const deleteStylist = (id: string) => {
    const target = stylists.find((s) => s.id === id);
    setStylists((prev) => prev.filter((s) => s.id !== id));
    if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
      void deleteFirestoreStaffMember(id).catch((err) => {
        setFirestoreError(err instanceof Error ? err.message : String(err));
      });
    }
    appendAudit(
      adminUser?.name ?? 'Admin',
      'Staff Removed',
      `Removed ${target?.name ?? id}`,
    );
  };

  const createAppointment: SalonContextValue['createAppointment'] = async (input) => {
    const service = services.find((s) => s.id === input.serviceId) ?? services[0];
    const addonServices = (input.addonServiceIds ?? [])
      .filter((id) => id !== service.id)
      .map((id) => services.find((s) => s.id === id && s.active))
      .filter((s): s is SalonService => Boolean(s))
      .slice(0, 3);

    const resolvedStylist =
      input.stylistId === 'any'
        ? stylists.find((st) => st.available) ?? stylists[0]
        : stylists.find((st) => st.id === input.stylistId) ?? stylists[0];

    const subtotal =
      Math.round(service.price) +
      addonServices.reduce((sum, item) => sum + Math.round(item.price), 0);

    let appliedPromoCode: string | undefined;
    let discountAmount = 0;
    const rawCode = input.promoCode?.trim().toUpperCase();
    if (rawCode) {
      const matchedPromo = (cms.promoCodes ?? []).find(
        (p) => p.active && p.code.toUpperCase() === rawCode && subtotal >= p.minOrder,
      );
      if (matchedPromo) {
        appliedPromoCode = matchedPromo.code.toUpperCase();
        discountAmount =
          matchedPromo.discountType === 'percent'
            ? Math.round((subtotal * Math.min(90, Math.max(0, matchedPromo.value))) / 100)
            : Math.min(subtotal, Math.max(0, Math.round(matchedPromo.value)));
      }
    }

    const finalTotal = Math.max(0, subtotal - discountAmount);
    const addonNames = addonServices.map((s) => s.name);
    const combinedServiceName =
      addonNames.length > 0
        ? `${service.name} + ${addonNames.join(' + ')}`.slice(0, 100)
        : service.name;

    const utm = input.source === 'Public' ? getCapturedUtm() : {};

    const nextNum = 2050 + appointments.length + 1;
    const ref = `SC-${nextNum}`;
    const isInstantPaid =
      input.paymentMethod === 'bKash' ||
      input.paymentMethod === 'Nagad' ||
      input.paymentMethod === 'Card';
    const created: Appointment = {
      id: `apt-${Date.now()}`,
      ref,
      date: input.date,
      timeSlot: input.timeSlot,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerEmail: input.customerEmail?.trim(),
      serviceId: service.id,
      serviceName: combinedServiceName,
      stylistId: resolvedStylist.id,
      stylistName: resolvedStylist.name.split(' ')[0],
      status: input.source === 'Admin' ? 'Confirmed' : 'Pending',
      paymentMethod: input.paymentMethod,
      paymentStatus: isInstantPaid ? 'Paid' : 'Unpaid',
      paidAmount: isInstantPaid ? finalTotal : 0,
      totalAmount: finalTotal,
      ...(addonNames.length > 0 ? { addonNames } : {}),
      ...(appliedPromoCode ? { promoCode: appliedPromoCode, discountAmount } : {}),
      ...(utm.source ? { utmSource: utm.source } : {}),
      ...(utm.campaign ? { utmCampaign: utm.campaign } : {}),
      notes: input.notes?.trim(),
      source: input.source,
      createdAt: new Date().toISOString(),
    };

    if (firebaseUser && firebaseUser.emailVerified && firestoreSeeded) {
      await createFirestoreAppointment(created, firebaseUser.uid);
    }

    setAppointments((prev) => [created, ...prev]);
    setReservedSlots((prev) => [
      ...prev,
      { date: created.date, timeSlot: created.timeSlot, stylistId: created.stylistId },
    ]);

    setCustomers((prev) => {
      const existing = prev.find((c) => c.phone === created.customerPhone);
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                visits: c.visits + 1,
                totalSpend: c.totalSpend + (isInstantPaid ? finalTotal : 0),
                lastVisit: created.date,
                preferredStylist: resolvedStylist.name,
              }
            : c,
        );
      }
      return [
        {
          id: `cus-${Date.now()}`,
          name: created.customerName,
          phone: created.customerPhone,
          email: created.customerEmail,
          visits: 1,
          totalSpend: isInstantPaid ? finalTotal : 0,
          lastVisit: created.date,
          preferredStylist: resolvedStylist.name,
          notes: created.notes,
        },
        ...prev,
      ];
    });

    appendAudit(
      input.source === 'Public' ? 'Public Booking' : adminUser?.name ?? 'Admin',
      'New Appointment Created',
      `${ref} · ${created.customerName} (${combinedServiceName} at ${created.timeSlot}${appliedPromoCode ? ` · Promo ${appliedPromoCode}` : ''})`,
    );

    if (input.source === 'Public') {
      trackMarketingEvent('booking_confirmed', {
        value: created.totalAmount,
        serviceName: created.serviceName,
        bookingRef: created.ref,
        promoCode: created.promoCode,
      });
    }

    if (cms.telegramNotifyEnabled !== false) {
      void notifyTelegramNewBooking(created).then((res) => {
        if (res.ok) {
          appendAudit(
            'Telegram Alert',
            'Booking Notification Sent',
            `${ref} dispatched to salon Telegram chat`,
          );
        }
      });
    }

    return created;
  };

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    const apt = appointments.find((a) => a.id === id);
    const srv = services.find((s) => s.id === apt?.serviceId) ?? services[0];
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
      setFirestoreError(null);
      void updateFirestoreAppointmentStatus(id, status, apt, firebaseUser.uid, srv).catch((err) => {
        setFirestoreError(err instanceof Error ? err.message : String(err));
      });
    }
    if (apt) {
      appendAudit(
        adminUser?.name ?? 'Guest',
        `Appointment ${status}`,
        `${apt.ref} · ${apt.customerName}`,
      );
    }
  };

  const rescheduleAppointment = (id: string, date: string, timeSlot: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, date, timeSlot, status: 'Confirmed' } : a)),
    );
    const apt = appointments.find((a) => a.id === id);
    if (apt) {
      appendAudit(
        adminUser?.name ?? 'Guest',
        'Appointment Rescheduled',
        `${apt.ref} moved to ${date} ${timeSlot}`,
      );
    }
  };

  const recordPosTransaction: SalonContextValue['recordPosTransaction'] = (input) => {
    // Integer BDT calculations (avoiding float arithmetic)
    const subtotal = input.items.reduce(
      (acc, item) => acc + Math.round(item.unitPrice) * Math.round(item.qty),
      0,
    );
    const total = Math.max(0, subtotal - Math.round(input.discount));
    const paidAmount = Math.min(total, Math.max(0, Math.round(input.paidAmount)));
    const dueAmount = Math.max(0, total - paidAmount);
    const tx: PosTransaction = {
      id: `tx-${Date.now()}`,
      receiptNo: `INV-${8817 + transactions.length}`,
      date: TODAY_ISO,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      appointmentRef: input.appointmentRef,
      items: input.items,
      subtotal,
      discount: Math.round(input.discount),
      total,
      paidAmount,
      dueAmount,
      method: input.method,
      staffName: input.staffName,
    };

    setTransactions((prev) => [tx, ...prev]);

    if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
      void saveFirestoreSale(tx).catch((err) => {
        setFirestoreError(err instanceof Error ? err.message : String(err));
      });
    }

    if (input.appointmentRef) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.ref === input.appointmentRef
            ? {
                ...a,
                status: 'Completed',
                paymentMethod: input.method,
                paidAmount,
                paymentStatus: dueAmount === 0 ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Unpaid',
              }
            : a,
        ),
      );
    }

    const productItems = input.items.filter((i) => i.type === 'product');
    if (productItems.length > 0) {
      setInventory((prev) =>
        prev.map((inv) => {
          const sold = productItems.find((p) => p.id === inv.id);
          return sold ? { ...inv, stock: Math.max(0, inv.stock - sold.qty) } : inv;
        }),
      );
    }

    appendAudit(
      adminUser?.name ?? 'POS',
      'POS Receipt Issued',
      `${tx.receiptNo} · ${tx.customerName} (৳${tx.total} via ${tx.method})`,
    );
    return tx;
  };

  const addCustomer = (customer: Omit<CustomerProfile, 'id'>) => {
    const created = { ...customer, id: `cus-${Date.now()}` };
    setCustomers((prev) => [created, ...prev]);
    appendAudit(adminUser?.name ?? 'Admin', 'Customer Added', `${created.name} (${created.phone})`);
  };

  const adjustInventoryStock = (id: string, delta: number) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stock: Math.max(0, item.stock + delta) } : item)),
    );
    appendAudit(
      adminUser?.name ?? 'Admin',
      'Inventory Adjusted',
      `Adjusted stock by ${delta > 0 ? `+${delta}` : delta}`,
    );
  };

  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    const created = { ...item, id: `inv-${Date.now()}` };
    setInventory((prev) => [created, ...prev]);
    appendAudit(adminUser?.name ?? 'Admin', 'Inventory Item Added', `${created.name} (${created.sku})`);
  };

  const addExpense = (expense: Omit<ExpenseRecord, 'id'>) => {
    const created = { ...expense, id: `exp-${Date.now()}` };
    setExpenses((prev) => [created, ...prev]);
    appendAudit(adminUser?.name ?? 'Admin', 'Expense Logged', `${created.category}: ৳${created.amount}`);
  };

  const updateCms = (patch: Partial<CmsConfig>) => {
    setCms((prev) => {
      const next = { ...prev, ...patch };
      if (firebaseUser && isFirebaseAdmin && firestoreSeeded) {
        void saveFirestoreCms(next).catch((err) => {
          setFirestoreError(err instanceof Error ? err.message : String(err));
        });
      }
      return next;
    });
    appendAudit(adminUser?.name ?? 'Admin', 'Website CMS Updated', 'Updated public storefront content');
  };

  const submitInquiry = (input: {
    name: string;
    phone: string;
    email?: string;
    topic: string;
    message: string;
  }): ContactInquiry => {
    const num = Math.floor(1000 + Math.random() * 9000);
    const created: ContactInquiry = {
      id: `inq-${Date.now()}`,
      ref: `INQ-${num}`,
      name: input.name.trim(),
      phone: input.phone.trim(),
      email: input.email?.trim() || undefined,
      topic: input.topic.trim(),
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
    };
    setInquiries((prev) => [created, ...prev.slice(0, 49)]);
    appendAudit('Public Contact', 'Inquiry Submitted', `${created.ref} · ${created.name} (${created.topic})`);
    trackMarketingEvent('contact_inquiry', { topic: created.topic });

    if (cms.telegramNotifyEnabled !== false) {
      void notifyTelegramNewInquiry(created).then((res) => {
        if (res.ok) {
          appendAudit('Telegram Alert', 'Inquiry Notification Sent', `${created.ref} dispatched to owner Telegram`);
        }
      });
    }

    return created;
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setServices(INITIAL_SERVICES);
    setStylists(INITIAL_STYLISTS);
    setAppointments(INITIAL_APPOINTMENTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setCustomers(INITIAL_CUSTOMERS);
    setInventory(INITIAL_INVENTORY);
    setExpenses(INITIAL_EXPENSES);
    setCms(INITIAL_CMS);
    setInquiries([]);
    setAuditLog(INITIAL_AUDIT);
  };

  return (
    <SalonContext.Provider
      value={{
        route,
        setRoute,
        publicPage,
        navigatePublicPage,
        adminSection,
        setAdminSection,
        language,
        toggleLanguage,
        theme,
        toggleTheme,
        authReady,
        firebaseUser,
        isFirebaseAdmin,
        isSuperAdmin,
        firestoreSeeded,
        firestoreSyncing,
        firestoreError,
        adminUser,
        signInWithGoogle,
        signInStaffWithGoogle,
        signOutAdmin,
        initializeFirestoreStudio,
        reservedSlots,
        services,
        addService,
        updateService,
        deleteService,
        stylists,
        addStylist,
        updateStylist,
        deleteStylist,
        appointments,
        createAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        transactions,
        recordPosTransaction,
        customers,
        addCustomer,
        inventory,
        adjustInventoryStock,
        addInventoryItem,
        expenses,
        addExpense,
        cms,
        updateCms,
        inquiries,
        submitInquiry,
        auditLog,
        resetDemoData,
      }}
    >
      {children}
    </SalonContext.Provider>
  );
};

export function useSalon(): SalonContextValue {
  const ctx = useContext(SalonContext);
  if (!ctx) throw new Error('useSalon must be used inside SalonProvider');
  return ctx;
}
