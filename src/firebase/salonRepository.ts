import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Appointment,
  AppointmentStatus,
  CmsConfig,
  CustomerProfile,
  ExpenseRecord,
  InventoryItem,
  PosTransaction,
  SalonService,
  StaffAccountRecord,
  StaffAccountRole,
  Stylist,
} from '../types/salon';
import { db, SALON_ID } from './config';
import { handleFirestoreError, OperationType } from './errors';

/**
 * Integer monetary helpers (1 BDT = 100 Poisha) to avoid floating-point arithmetic.
 */
export function bdtToPoisha(bdt: number): number {
  return Math.round(bdt) * 100;
}

export function poishaToBdt(poisha: number): number {
  return Math.round(poisha / 100);
}

export function makeSlotKey(date: string, timeSlot: string, stylistId: string): string {
  const safeSlot = timeSlot.replace(/[^a-zA-Z0-9]/g, '');
  return `${date}_${safeSlot}_${stylistId}`;
}

export async function fetchPublicCatalogFromFirestore(): Promise<{
  seeded: boolean;
  services: SalonService[];
  stylists: Stylist[];
  cms: Partial<CmsConfig> | null;
  reservedSlots: Array<{ date: string; timeSlot: string; stylistId: string }>;
}> {
  try {
    const salonSnap = await getDoc(doc(db, 'salons', SALON_ID));
    if (!salonSnap.exists()) {
      return { seeded: false, services: [], stylists: [], cms: null, reservedSlots: [] };
    }

    const [servicesSnap, staffSnap, sectionSnap, slotsSnap] = await Promise.all([
      getDocs(query(collection(db, 'salons', SALON_ID, 'services'), limit(50))),
      getDocs(query(collection(db, 'salons', SALON_ID, 'staff'), limit(30))),
      getDoc(doc(db, 'salons', SALON_ID, 'website_sections', 'home')),
      getDocs(
        query(
          collection(db, 'salons', SALON_ID, 'public_slots'),
          where('status', '==', 'Reserved'),
          limit(100),
        ),
      ),
    ]);

    const services = servicesSnap.docs.map((d) => ({
      ...(d.data() as Omit<SalonService, 'id'>),
      id: d.id,
    }));

    const stylists = staffSnap.docs.map((d) => ({
      ...(d.data() as Omit<Stylist, 'id'>),
      id: d.id,
    }));

    const cms = sectionSnap.exists() ? (sectionSnap.data() as Partial<CmsConfig>) : null;
    const reservedSlots = slotsSnap.docs.map((d) => {
      const data = d.data();
      return {
        date: String(data.date || ''),
        timeSlot: String(data.timeSlot || ''),
        stylistId: String(data.stylistId || ''),
      };
    });

    return { seeded: true, services, stylists, cms, reservedSlots };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `salons/${SALON_ID}`);
  }
}

export async function seedInitialSalonToFirestore(params: {
  ownerUid: string;
  cms: CmsConfig;
  services: SalonService[];
  stylists: Stylist[];
  appointments: Appointment[];
  customers: CustomerProfile[];
  inventory: InventoryItem[];
  expenses: ExpenseRecord[];
}): Promise<void> {
  const { ownerUid, cms, services, stylists, appointments, customers, inventory, expenses } = params;
  const seededServices = services.slice(0, 50);
  const seededServiceIds = new Set(seededServices.map((s) => s.id));
  const fallbackService = seededServices[0];

  try {
    // Batch 1: Salon root, CMS website section, ALL services, and ALL staff.
    // Services MUST be committed before batch2 creates appointments because
    // firestore.rules verifies exists(.../services/{serviceId}) on appointment create.
    const batch1 = writeBatch(db);
    batch1.set(doc(db, 'salons', SALON_ID), {
      studioName: (cms.studioName || 'Signature Cut').slice(0, 80),
      address: (cms.address || 'Chattogram, Bangladesh').slice(0, 200),
      phone: (cms.phone || '+8801977750868').slice(0, 30),
      hours: (cms.hours || 'Sat - Friday : 10:00 AM - 11:00 PM').slice(0, 80),
      currency: 'BDT',
      ownerUid,
      updatedAt: serverTimestamp(),
    });

    batch1.set(doc(db, 'salons', SALON_ID, 'website_sections', 'home'), {
      salonId: SALON_ID,
      studioName: (cms.studioName || 'Signature Cut').slice(0, 100),
      heroTitle: (cms.heroTitle || 'Signature Cut Grooming Lounge').slice(0, 200),
      heroTitleBn: cms.heroTitleBn || '',
      heroSubtitle: (cms.heroSubtitle || 'Luxury men’s grooming in Chattogram').slice(0, 400),
      heroSubtitleBn: cms.heroSubtitleBn || '',
      locationLabel: cms.locationLabel || '',
      locationLabelBn: cms.locationLabelBn || '',
      offerTag: cms.offerTag || '',
      offerTagBn: cms.offerTagBn || '',
      offerTitle: cms.offerTitle || '',
      offerTitleBn: cms.offerTitleBn || '',
      offerDescription: cms.offerDescription || '',
      offerDescriptionBn: cms.offerDescriptionBn || '',
      offerPrice: Math.max(0, Math.round(cms.offerPrice || 0)),
      offerSavings: Math.max(0, Math.round(cms.offerSavings || 0)),
      transformationQuote: cms.transformationQuote || '',
      transformationAuthor: cms.transformationAuthor || '',
      nextOpenSlotLabel: cms.nextOpenSlotLabel || '',
      hours: (cms.hours || 'Sat - Friday : 10:00 AM - 11:00 PM').slice(0, 80),
      address: (cms.address || 'Chattogram, Bangladesh').slice(0, 200),
      phone: (cms.phone || '+8801977750868').slice(0, 30),
      email: (cms.email || 'info@signaturecut.com').slice(0, 120),
      googleMapsUrl: (cms.googleMapsUrl ?? '').slice(0, 600),
      facebookUrl: (cms.facebookUrl ?? '').slice(0, 400),
      whatsappUrl: (cms.whatsappUrl ?? '').slice(0, 400),
      instagramUrl: (cms.instagramUrl ?? '').slice(0, 400),
      ownerName: (cms.ownerName ?? 'Signature Cut Management').slice(0, 80),
      ownerRole: (cms.ownerRole ?? 'Founder & Managing Director').slice(0, 80),
      ownerMessage: (cms.ownerMessage ?? '').slice(0, 600),
      ownerMessageBn: (cms.ownerMessageBn ?? '').slice(0, 600),
      aboutStory: (cms.aboutStory ?? '').slice(0, 1200),
      aboutStoryBn: (cms.aboutStoryBn ?? '').slice(0, 1200),
      telegramNotifyEnabled: cms.telegramNotifyEnabled !== false,
      metaPixelId: (cms.metaPixelId ?? '').slice(0, 32),
      ga4MeasurementId: (cms.ga4MeasurementId ?? '').slice(0, 32),
      googleAdsId: (cms.googleAdsId ?? '').slice(0, 32),
      googleReviewUrl: (cms.googleReviewUrl ?? '').slice(0, 600),
      promoCodes: (cms.promoCodes ?? []).slice(0, 12),
      logoImage: cms.logoImage ?? '',
      heroImage: cms.heroImage ?? '',
      lookbookImage: cms.lookbookImage ?? '',
      galleryItems: (cms.galleryItems ?? []).slice(0, 12),
      published: true,
      updatedAt: serverTimestamp(),
    });

    seededServices.forEach((srv) => {
      batch1.set(doc(db, 'salons', SALON_ID, 'services', srv.id), {
        salonId: SALON_ID,
        name: (srv.name || 'Grooming Service').slice(0, 100),
        nameBn: srv.nameBn || srv.name || '',
        category: srv.category,
        durationMin: Math.max(5, Math.min(480, Math.round(srv.durationMin || 30))),
        price: Math.max(0, Math.min(500000, Math.round(srv.price || 0))),
        summary: srv.summary || '',
        summaryBn: srv.summaryBn || '',
        description: srv.description || '',
        descriptionBn: srv.descriptionBn || '',
        badge: srv.badge ?? '',
        badgeBn: srv.badgeBn ?? '',
        image: srv.image ?? '',
        featured: Boolean(srv.featured),
        active: Boolean(srv.active),
        updatedAt: serverTimestamp(),
      });
    });

    stylists.slice(0, 30).forEach((sty) => {
      batch1.set(doc(db, 'salons', SALON_ID, 'staff', sty.id), {
        salonId: SALON_ID,
        name: (sty.name || 'Barber').slice(0, 80),
        nameBn: sty.nameBn || sty.name || '',
        role: (sty.role || 'Barber').slice(0, 80),
        roleBn: sty.roleBn || sty.role || '',
        experienceYrs: Math.max(0, Math.min(60, Math.round(sty.experienceYrs || 1))),
        specialty: sty.specialty || '',
        commissionPct: Math.max(0, Math.min(100, Math.round(sty.commissionPct || 0))),
        image: sty.image || '',
        available: Boolean(sty.available),
        rating: Number(sty.rating || 4.9),
        updatedAt: serverTimestamp(),
      });
    });

    await batch1.commit();

    // Check if sample appointments already exist to avoid violating immutable createdAt on re-seed
    const existingAptsSnap = await getDocs(
      query(collection(db, 'salons', SALON_ID, 'appointments'), limit(1)),
    );

    const batch2 = writeBatch(db);
    if (existingAptsSnap.empty && fallbackService) {
      appointments.slice(0, 5).forEach((apt) => {
        const validServiceId = seededServiceIds.has(apt.serviceId)
          ? apt.serviceId
          : fallbackService.id;
        batch2.set(doc(db, 'salons', SALON_ID, 'appointments', apt.id), {
          salonId: SALON_ID,
          ref: /^SC-[0-9]+$/.test(apt.ref) ? apt.ref : `SC-${Date.now().toString().slice(-4)}`,
          createdByUid: ownerUid,
          date: /^\d{4}-\d{2}-\d{2}$/.test(apt.date)
            ? apt.date
            : new Date().toISOString().slice(0, 10),
          timeSlot: (apt.timeSlot || '03:00 PM').slice(0, 16),
          customerName: (apt.customerName || 'Salon Guest').slice(0, 80),
          customerPhone: (apt.customerPhone || '+8801977750868').slice(0, 24),
          serviceId: validServiceId,
          serviceName: (apt.serviceName || fallbackService.name).slice(0, 100),
          stylistId: apt.stylistId || 'sty-jibon',
          stylistName: (apt.stylistName || 'Jibon').slice(0, 80),
          status: apt.status,
          paymentMethod: apt.paymentMethod,
          paymentStatus: apt.paymentStatus,
          paidAmount: Math.max(0, Math.round(apt.paidAmount || 0)),
          totalAmount: Math.max(0, Math.round(apt.totalAmount || 0)),
          ...(apt.utmSource ? { utmSource: apt.utmSource.slice(0, 60) } : {}),
          ...(apt.utmCampaign ? { utmCampaign: apt.utmCampaign.slice(0, 60) } : {}),
          source: apt.source,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
    }

    customers.slice(0, 5).forEach((cus) => {
      batch2.set(doc(db, 'salons', SALON_ID, 'customers', cus.id), {
        salonId: SALON_ID,
        name: (cus.name || 'Salon Guest').slice(0, 80),
        phone: (cus.phone || '+8801977750868').slice(0, 24),
        visits: Math.max(0, Math.round(cus.visits || 0)),
        totalSpend: Math.max(0, Math.round(cus.totalSpend || 0)),
        lastVisit: cus.lastVisit || new Date().toISOString().slice(0, 10),
        preferredStylist: cus.preferredStylist || 'Jibon Sharma',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    inventory.slice(0, 5).forEach((inv) => {
      batch2.set(doc(db, 'salons', SALON_ID, 'products', inv.id), {
        salonId: SALON_ID,
        sku: (inv.sku || 'SC-ITEM').slice(0, 40),
        name: (inv.name || 'Salon Product').slice(0, 120),
        category: inv.category,
        stock: Math.max(0, Math.round(inv.stock || 0)),
        minStock: Math.max(0, Math.round(inv.minStock || 0)),
        unitCost: Math.max(0, Math.round(inv.unitCost || 0)),
        retailPrice: inv.retailPrice ? Math.max(0, Math.round(inv.retailPrice)) : 0,
        supplier: inv.supplier || 'Signature Cut Supply',
        updatedAt: serverTimestamp(),
      });
    });

    expenses.slice(0, 4).forEach((exp) => {
      batch2.set(doc(db, 'salons', SALON_ID, 'expenses', exp.id), {
        salonId: SALON_ID,
        date: exp.date || new Date().toISOString().slice(0, 10),
        category: exp.category,
        description: (exp.description || 'Salon Expense').slice(0, 200),
        amount: Math.max(0, Math.round(exp.amount || 0)),
        paidBy: exp.paidBy || 'Cash',
        createdAt: serverTimestamp(),
      });
    });

    await batch2.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `salons/${SALON_ID}`);
  }
}

export async function createFirestoreAppointment(
  apt: Appointment,
  uid: string,
): Promise<void> {
  const path = `salons/${SALON_ID}/appointments/${apt.id}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'salons', SALON_ID, 'appointments', apt.id), {
      salonId: SALON_ID,
      ref: apt.ref,
      createdByUid: uid,
      date: apt.date,
      timeSlot: apt.timeSlot,
      customerName: apt.customerName,
      customerPhone: apt.customerPhone,
      ...(apt.customerEmail ? { customerEmail: apt.customerEmail } : {}),
      serviceId: apt.serviceId,
      serviceName: apt.serviceName,
      stylistId: apt.stylistId,
      stylistName: apt.stylistName,
      status: apt.status,
      paymentMethod: apt.paymentMethod,
      paymentStatus: apt.paymentStatus,
      paidAmount: Math.round(apt.paidAmount),
      totalAmount: Math.round(apt.totalAmount),
      ...(apt.addonNames && apt.addonNames.length > 0 ? { addonNames: apt.addonNames.slice(0, 5) } : {}),
      ...(apt.promoCode ? { promoCode: apt.promoCode.slice(0, 24) } : {}),
      ...(typeof apt.discountAmount === 'number' && apt.discountAmount > 0
        ? { discountAmount: Math.round(apt.discountAmount) }
        : {}),
      ...(apt.utmSource ? { utmSource: apt.utmSource.slice(0, 60) } : {}),
      ...(apt.utmCampaign ? { utmCampaign: apt.utmCampaign.slice(0, 60) } : {}),
      ...(apt.notes ? { notes: apt.notes } : {}),
      source: apt.source,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const slotKey = makeSlotKey(apt.date, apt.timeSlot, apt.stylistId);
    batch.set(doc(db, 'salons', SALON_ID, 'public_slots', slotKey), {
      salonId: SALON_ID,
      date: apt.date,
      timeSlot: apt.timeSlot,
      stylistId: apt.stylistId,
      status: 'Reserved',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestoreAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  fallbackAppointment?: Appointment,
  fallbackUid?: string,
  fallbackService?: SalonService,
): Promise<void> {
  const path = `salons/${SALON_ID}/appointments/${id}`;
  try {
    const aptRef = doc(db, 'salons', SALON_ID, 'appointments', id);
    const snap = await getDoc(aptRef);
    if (snap.exists()) {
      await updateDoc(aptRef, {
        status,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    // If this was a local-only/unseeded demo appointment, create it cleanly in Firestore
    if (fallbackAppointment && fallbackUid) {
      const srvRef = doc(db, 'salons', SALON_ID, 'services', fallbackAppointment.serviceId);
      const srvSnap = await getDoc(srvRef);
      if (!srvSnap.exists() && fallbackService) {
        await saveFirestoreService({
          ...fallbackService,
          id: fallbackAppointment.serviceId,
        });
      }
      await createFirestoreAppointment(
        {
          ...fallbackAppointment,
          status,
        },
        fallbackUid,
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveFirestoreCms(cms: CmsConfig): Promise<void> {
  const path = `salons/${SALON_ID}/website_sections/home`;
  try {
    await setDoc(
      doc(db, 'salons', SALON_ID, 'website_sections', 'home'),
      {
        salonId: SALON_ID,
        studioName: cms.studioName,
        heroTitle: cms.heroTitle,
        heroTitleBn: cms.heroTitleBn,
        heroSubtitle: cms.heroSubtitle,
        heroSubtitleBn: cms.heroSubtitleBn,
        locationLabel: cms.locationLabel,
        locationLabelBn: cms.locationLabelBn,
        offerTag: cms.offerTag,
        offerTagBn: cms.offerTagBn,
        offerTitle: cms.offerTitle,
        offerTitleBn: cms.offerTitleBn,
        offerDescription: cms.offerDescription,
        offerDescriptionBn: cms.offerDescriptionBn,
        offerPrice: cms.offerPrice,
        offerSavings: cms.offerSavings,
        transformationQuote: cms.transformationQuote,
        transformationAuthor: cms.transformationAuthor,
        nextOpenSlotLabel: cms.nextOpenSlotLabel,
        hours: cms.hours,
        address: cms.address,
        phone: cms.phone,
        email: cms.email,
        googleMapsUrl: cms.googleMapsUrl,
        facebookUrl: cms.facebookUrl,
        whatsappUrl: cms.whatsappUrl,
        instagramUrl: cms.instagramUrl,
        ownerName: (cms.ownerName ?? 'Signature Cut Management').slice(0, 80),
        ownerRole: (cms.ownerRole ?? 'Founder & Managing Director').slice(0, 80),
        ownerMessage: (cms.ownerMessage ?? '').slice(0, 600),
        ownerMessageBn: (cms.ownerMessageBn ?? '').slice(0, 600),
        aboutStory: (cms.aboutStory ?? '').slice(0, 1200),
        aboutStoryBn: (cms.aboutStoryBn ?? '').slice(0, 1200),
        telegramNotifyEnabled: cms.telegramNotifyEnabled !== false,
        metaPixelId: (cms.metaPixelId ?? '').slice(0, 32),
        ga4MeasurementId: (cms.ga4MeasurementId ?? '').slice(0, 32),
        googleAdsId: (cms.googleAdsId ?? '').slice(0, 32),
        googleReviewUrl: (cms.googleReviewUrl ?? '').slice(0, 600),
        promoCodes: (cms.promoCodes ?? []).slice(0, 12),
        logoImage: cms.logoImage ?? '',
        heroImage: cms.heroImage ?? '',
        lookbookImage: cms.lookbookImage ?? '',
        galleryItems: (cms.galleryItems ?? []).slice(0, 12),
        published: true,
        updatedAt: serverTimestamp(),
      },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveFirestoreService(service: SalonService): Promise<void> {
  const path = `salons/${SALON_ID}/services/${service.id}`;
  try {
    await setDoc(doc(db, 'salons', SALON_ID, 'services', service.id), {
      salonId: SALON_ID,
      name: service.name,
      nameBn: service.nameBn || service.name,
      category: service.category,
      durationMin: Math.max(5, Math.min(480, Math.round(service.durationMin))),
      price: Math.max(0, Math.round(service.price)),
      summary: service.summary || '',
      summaryBn: service.summaryBn || service.summary || '',
      description: service.description || '',
      descriptionBn: service.descriptionBn || service.description || '',
      badge: service.badge ?? '',
      badgeBn: service.badgeBn ?? '',
      image: service.image ?? '',
      featured: Boolean(service.featured),
      active: Boolean(service.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFirestoreService(id: string): Promise<void> {
  const path = `salons/${SALON_ID}/services/${id}`;
  try {
    await deleteDoc(doc(db, 'salons', SALON_ID, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveFirestoreStaffMember(stylist: Stylist): Promise<void> {
  const path = `salons/${SALON_ID}/staff/${stylist.id}`;
  try {
    await setDoc(doc(db, 'salons', SALON_ID, 'staff', stylist.id), {
      salonId: SALON_ID,
      name: stylist.name,
      nameBn: stylist.nameBn || stylist.name,
      role: stylist.role,
      roleBn: stylist.roleBn || stylist.role,
      experienceYrs: Math.max(0, Math.min(60, Math.round(stylist.experienceYrs))),
      specialty: stylist.specialty || '',
      commissionPct: Math.max(0, Math.min(100, Math.round(stylist.commissionPct))),
      image: stylist.image || '',
      available: Boolean(stylist.available),
      rating: Number(stylist.rating || 4.9),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFirestoreStaffMember(id: string): Promise<void> {
  const path = `salons/${SALON_ID}/staff/${id}`;
  try {
    await deleteDoc(doc(db, 'salons', SALON_ID, 'staff', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveFirestoreSale(tx: PosTransaction): Promise<void> {
  const path = `salons/${SALON_ID}/sales/${tx.id}`;
  try {
    await setDoc(doc(db, 'salons', SALON_ID, 'sales', tx.id), {
      salonId: SALON_ID,
      receiptNo: tx.receiptNo,
      date: tx.date,
      time: tx.time,
      customerName: tx.customerName,
      customerPhone: tx.customerPhone,
      ...(tx.appointmentRef ? { appointmentRef: tx.appointmentRef } : {}),
      items: tx.items,
      subtotal: Math.round(tx.subtotal),
      discount: Math.round(tx.discount),
      total: Math.round(tx.total),
      paidAmount: Math.round(tx.paidAmount),
      dueAmount: Math.round(tx.dueAmount),
      method: tx.method,
      staffName: tx.staffName,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface AuthorizedAdminRecord {
  uid: string;
  name: string;
  role: string;
  email?: string;
}

export async function listAuthorizedStaffAdmins(): Promise<AuthorizedAdminRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'admins'));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        name: String(data.name || 'Authorized Staff'),
        role: String(data.role || 'Staff'),
        email: data.email ? String(data.email) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function grantStaffAdminAccess(record: AuthorizedAdminRecord): Promise<void> {
  const cleanUid = record.uid.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanUid)) {
    throw new Error('Invalid Firebase UID format.');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      name: record.name.trim() || 'Authorized Staff',
      role: record.role.trim() || 'Staff',
      ...(record.email?.trim() ? { email: record.email.trim() } : {}),
      salonId: SALON_ID,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function revokeStaffAdminAccess(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

const VALID_STAFF_ROLES: StaffAccountRole[] = [
  'Manager',
  'Receptionist',
  'Master Barber',
  'Barber',
];

export function normalizeStaffEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidStaffEmail(email: string): boolean {
  const clean = normalizeStaffEmail(email);
  return clean.length >= 5 && clean.length <= 128 && /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(clean);
}

export async function getStaffAccountByEmail(email: string): Promise<StaffAccountRecord | null> {
  const cleanEmail = normalizeStaffEmail(email);
  if (!isValidStaffEmail(cleanEmail)) return null;
  try {
    const snap = await getDoc(doc(db, 'staff_accounts', cleanEmail));
    if (!snap.exists()) return null;
    const data = snap.data();
    const role = VALID_STAFF_ROLES.includes(data.role) ? (data.role as StaffAccountRole) : 'Receptionist';
    return {
      email: cleanEmail,
      name: String(data.name || 'Authorized Staff'),
      role,
      active: data.active !== false,
      addedByUid: data.addedByUid ? String(data.addedByUid) : undefined,
    };
  } catch {
    return null;
  }
}

export async function listStaffAccounts(): Promise<StaffAccountRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'staff_accounts'));
    return snap.docs.map((d) => {
      const data = d.data();
      const role = VALID_STAFF_ROLES.includes(data.role)
        ? (data.role as StaffAccountRole)
        : 'Receptionist';
      return {
        email: String(data.email || d.id).toLowerCase(),
        name: String(data.name || 'Authorized Staff'),
        role,
        active: data.active !== false,
        addedByUid: data.addedByUid ? String(data.addedByUid) : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'staff_accounts');
  }
}

export async function saveStaffAccount(
  record: StaffAccountRecord,
  addedByUid: string,
): Promise<StaffAccountRecord> {
  const cleanEmail = normalizeStaffEmail(record.email);
  if (!isValidStaffEmail(cleanEmail)) {
    throw new Error('Please enter a valid Google email address (e.g. staff@gmail.com).');
  }
  const cleanName = (record.name.trim() || 'Salon Staff').slice(0, 80);
  const cleanRole: StaffAccountRole = VALID_STAFF_ROLES.includes(record.role)
    ? record.role
    : 'Receptionist';
  const path = `staff_accounts/${cleanEmail}`;
  try {
    await setDoc(doc(db, 'staff_accounts', cleanEmail), {
      email: cleanEmail,
      name: cleanName,
      role: cleanRole,
      active: Boolean(record.active),
      salonId: SALON_ID,
      addedByUid,
      updatedAt: serverTimestamp(),
    });
    return {
      email: cleanEmail,
      name: cleanName,
      role: cleanRole,
      active: Boolean(record.active),
      addedByUid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteStaffAccount(email: string): Promise<void> {
  const cleanEmail = normalizeStaffEmail(email);
  if (!isValidStaffEmail(cleanEmail)) return;
  const path = `staff_accounts/${cleanEmail}`;
  try {
    await deleteDoc(doc(db, 'staff_accounts', cleanEmail));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAdminAppointments(
  onUpdate: (items: Appointment[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = `salons/${SALON_ID}/appointments`;
  const q = query(
    collection(db, 'salons', SALON_ID, 'appointments'),
    orderBy('createdAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Appointment[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ref: String(data.ref || 'SC-0000'),
          date: String(data.date || ''),
          timeSlot: String(data.timeSlot || ''),
          customerName: String(data.customerName || ''),
          customerPhone: String(data.customerPhone || ''),
          customerEmail: data.customerEmail ? String(data.customerEmail) : undefined,
          serviceId: String(data.serviceId || ''),
          serviceName: String(data.serviceName || ''),
          stylistId: String(data.stylistId || ''),
          stylistName: String(data.stylistName || ''),
          status: (data.status as AppointmentStatus) || 'Pending',
          paymentMethod: data.paymentMethod || 'Studio',
          paymentStatus: data.paymentStatus || 'Unpaid',
          paidAmount: Number(data.paidAmount || 0),
          totalAmount: Number(data.totalAmount || 0),
          addonNames: Array.isArray(data.addonNames) ? data.addonNames.map(String) : undefined,
          promoCode: data.promoCode ? String(data.promoCode) : undefined,
          discountAmount:
            typeof data.discountAmount === 'number' ? Number(data.discountAmount) : undefined,
          utmSource: data.utmSource ? String(data.utmSource) : undefined,
          utmCampaign: data.utmCampaign ? String(data.utmCampaign) : undefined,
          notes: data.notes ? String(data.notes) : undefined,
          source: data.source || 'Public',
          createdAt: new Date().toISOString(),
        };
      });
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (e) {
        onError(e instanceof Error ? e : new Error(String(e)));
      }
    },
  );
}
