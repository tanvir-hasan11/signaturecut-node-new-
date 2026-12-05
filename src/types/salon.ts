export type Language = 'en' | 'bn';
export type ThemeMode = 'light' | 'dark';
export type AppRoute = 'public' | 'admin-signin' | 'admin';
export type PublicPage = 'home' | 'services' | 'about' | 'gallery' | 'contact';

export type AdminSection =
  | 'dashboard'
  | 'appointments'
  | 'calendar'
  | 'pos'
  | 'customers'
  | 'services'
  | 'inventory'
  | 'marketing'
  | 'cms'
  | 'settings';

export type ServiceCategory =
  | 'Haircut & Styling'
  | 'Color Studio'
  | 'Scalp & Facial'
  | 'Grooming'
  | 'Packages';

export interface SalonService {
  id: string;
  name: string;
  nameBn: string;
  category: ServiceCategory;
  durationMin: number;
  price: number;
  summary: string;
  summaryBn: string;
  description: string;
  descriptionBn: string;
  badge?: string;
  badgeBn?: string;
  image?: string;
  featured: boolean;
  active: boolean;
}

export interface Stylist {
  id: string;
  name: string;
  nameBn: string;
  role: string;
  roleBn: string;
  experienceYrs: number;
  specialty: string;
  commissionPct: number;
  image: string;
  available: boolean;
  rating: number;
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
export type PaymentMethod = 'Studio' | 'bKash' | 'Nagad' | 'Card' | 'Cash';
export type PaymentStatus = 'Unpaid' | 'Partial' | 'Paid';

export interface Appointment {
  id: string;
  ref: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "02:30 PM"
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  serviceId: string;
  serviceName: string;
  stylistId: string;
  stylistName: string;
  status: AppointmentStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAmount: number;
  totalAmount: number;
  addonNames?: string[];
  promoCode?: string;
  discountAmount?: number;
  utmSource?: string;
  utmCampaign?: string;
  notes?: string;
  source: 'Public' | 'Admin';
  createdAt: string;
}

export interface PosTransaction {
  id: string;
  receiptNo: string;
  date: string;
  time: string;
  customerName: string;
  customerPhone: string;
  appointmentRef?: string;
  items: Array<{
    id: string;
    name: string;
    type: 'service' | 'product';
    qty: number;
    unitPrice: number;
  }>;
  subtotal: number;
  discount: number;
  total: number;
  paidAmount: number;
  dueAmount: number;
  method: PaymentMethod;
  staffName: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  visits: number;
  totalSpend: number;
  lastVisit: string;
  preferredStylist: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Retail' | 'Backbar';
  stock: number;
  minStock: number;
  unitCost: number;
  retailPrice?: number;
  supplier: string;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: 'Supplies' | 'Rent' | 'Commissions' | 'Utilities' | 'Marketing';
  description: string;
  amount: number;
  paidBy: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  titleBn: string;
  stylist: string;
  quote: string;
  quoteBn: string;
  image: string;
}

export interface PromoCode {
  code: string;
  label: string;
  discountType: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  active: boolean;
}

export interface CmsConfig {
  studioName: string;
  locationLabel: string;
  locationLabelBn: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  googleMapsUrl: string;
  facebookUrl: string;
  whatsappUrl: string;
  instagramUrl: string;
  ownerName?: string;
  ownerRole?: string;
  ownerMessage?: string;
  ownerMessageBn?: string;
  aboutStory?: string;
  aboutStoryBn?: string;
  telegramNotifyEnabled?: boolean;
  metaPixelId?: string;
  ga4MeasurementId?: string;
  googleAdsId?: string;
  googleReviewUrl?: string;
  promoCodes?: PromoCode[];
  logoImage?: string;
  heroImage?: string;
  lookbookImage?: string;
  galleryItems?: GalleryItem[];
  heroTitle: string;
  heroTitleBn: string;
  heroSubtitle: string;
  heroSubtitleBn: string;
  offerTag: string;
  offerTagBn: string;
  offerTitle: string;
  offerTitleBn: string;
  offerDescription: string;
  offerDescriptionBn: string;
  offerPrice: number;
  offerSavings: number;
  transformationQuote: string;
  transformationAuthor: string;
  nextOpenSlotLabel: string;
}

export interface ContactInquiry {
  id: string;
  ref: string;
  name: string;
  phone: string;
  email?: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

export type StaffAccountRole = 'Manager' | 'Receptionist' | 'Master Barber' | 'Barber';

export interface StaffAccountRecord {
  email: string;
  name: string;
  role: StaffAccountRole;
  active: boolean;
  addedByUid?: string;
}

export interface AdminUser {
  email: string;
  name: string;
  role: 'Super Admin' | StaffAccountRole | 'Salon Owner' | 'Studio Manager' | 'Front Desk';
  isSuperAdmin?: boolean;
}
