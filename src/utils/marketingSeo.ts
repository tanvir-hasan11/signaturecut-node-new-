import { CmsConfig, Language, PublicPage, SalonService } from '../types/salon';

export interface UtmAttribution {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
}

const UTM_STORAGE_KEY = 'signature_cut_utm_v1';

export function isValidMetaPixelId(id?: string): boolean {
  return Boolean(id && /^\d{10,20}$/.test(id.trim()));
}

export function isValidGa4Id(id?: string): boolean {
  return Boolean(id && /^G-[A-Z0-9]{6,16}$/i.test(id.trim()));
}

export function isValidGoogleAdsId(id?: string): boolean {
  return Boolean(id && /^AW-\d{6,16}$/i.test(id.trim()));
}

function sanitizeUtmValue(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9._\-\s]/g, '').slice(0, 60);
  return cleaned || undefined;
}

export function captureUtmFromUrl(): UtmAttribution {
  if (typeof window === 'undefined') return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const source = sanitizeUtmValue(params.get('utm_source'));
    const medium = sanitizeUtmValue(params.get('utm_medium'));
    const campaign = sanitizeUtmValue(params.get('utm_campaign'));
    const content = sanitizeUtmValue(params.get('utm_content'));

    if (source || medium || campaign || content) {
      const captured: UtmAttribution = {
        ...(source ? { source } : {}),
        ...(medium ? { medium } : {}),
        ...(campaign ? { campaign } : {}),
        ...(content ? { content } : {}),
      };
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(captured));
      return captured;
    }

    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as UtmAttribution;
    }
  } catch {
    // Ignore storage restriction errors
  }
  return {};
}

export function getCapturedUtm(): UtmAttribution {
  if (typeof window === 'undefined') return {};
  try {
    const stored = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (stored) return JSON.parse(stored) as UtmAttribution;
  } catch {
    // Ignore
  }
  return {};
}

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
    };
    _fbq?: unknown;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const initializedMetaPixels = new Set<string>();
const initializedGoogleTags = new Set<string>();

export function initMarketingPixels(config: {
  metaPixelId?: string;
  ga4MeasurementId?: string;
  googleAdsId?: string;
}): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const pixelId = config.metaPixelId?.trim();
  if (pixelId && isValidMetaPixelId(pixelId) && !initializedMetaPixels.has(pixelId)) {
    if (!window.fbq) {
      const fbqFn = function (...args: unknown[]) {
        if (fbqFn.callMethod) {
          fbqFn.callMethod(...args);
        } else {
          fbqFn.queue = fbqFn.queue || [];
          fbqFn.queue.push(args);
        }
      } as NonNullable<Window['fbq']>;
      fbqFn.queue = [];
      fbqFn.loaded = true;
      fbqFn.version = '2.0';
      window.fbq = fbqFn;
      window._fbq = fbqFn;

      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
    }

    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
    initializedMetaPixels.add(pixelId);
  }

  const googleIds = [
    config.ga4MeasurementId?.trim().toUpperCase(),
    config.googleAdsId?.trim().toUpperCase(),
  ].filter(
    (id): id is string =>
      Boolean(id && (isValidGa4Id(id) || isValidGoogleAdsId(id)) && !initializedGoogleTags.has(id)),
  );

  if (googleIds.length > 0) {
    if (!window.gtag) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function (...args: unknown[]) {
        window.dataLayer?.push(args);
      };
      window.gtag('js', new Date());

      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleIds[0])}`;
      document.head.appendChild(script);
    }

    googleIds.forEach((gid) => {
      window.gtag?.('config', gid);
      initializedGoogleTags.add(gid);
    });
  }
}

export type MarketingEventName =
  | 'page_view'
  | 'begin_checkout'
  | 'booking_confirmed'
  | 'contact_inquiry';

export function trackMarketingEvent(
  eventName: MarketingEventName,
  params: {
    pagePath?: string;
    pageTitle?: string;
    value?: number;
    currency?: string;
    serviceName?: string;
    bookingRef?: string;
    promoCode?: string;
    topic?: string;
  } = {},
): void {
  if (typeof window === 'undefined') return;
  const currency = params.currency || 'BDT';

  try {
    if (eventName === 'page_view') {
      window.fbq?.('track', 'PageView');
      window.gtag?.('event', 'page_view', {
        page_path: params.pagePath || window.location.pathname,
        page_title: params.pageTitle || document.title,
      });
      return;
    }

    if (eventName === 'begin_checkout') {
      window.fbq?.('track', 'InitiateCheckout', {
        content_name: params.serviceName || 'Salon Appointment',
        value: params.value ?? 0,
        currency,
      });
      window.gtag?.('event', 'begin_checkout', {
        currency,
        value: params.value ?? 0,
        items: params.serviceName ? [{ item_name: params.serviceName }] : undefined,
      });
      return;
    }

    if (eventName === 'booking_confirmed') {
      window.fbq?.('track', 'Schedule', {
        content_name: params.serviceName || 'Salon Appointment',
        value: params.value ?? 0,
        currency,
      });
      window.fbq?.('track', 'Purchase', {
        content_name: params.serviceName || 'Salon Appointment',
        value: params.value ?? 0,
        currency,
      });
      window.gtag?.('event', 'purchase', {
        transaction_id: params.bookingRef,
        value: params.value ?? 0,
        currency,
        coupon: params.promoCode || undefined,
        items: params.serviceName ? [{ item_name: params.serviceName, price: params.value ?? 0 }] : undefined,
      });
      return;
    }

    if (eventName === 'contact_inquiry') {
      window.fbq?.('track', 'Contact', {
        content_category: params.topic || 'Studio Inquiry',
      });
      window.gtag?.('event', 'generate_lead', {
        event_category: 'Contact',
        event_label: params.topic || 'Studio Inquiry',
      });
    }
  } catch {
    // Non-blocking analytics guard
  }
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyPageSeo(
  page: PublicPage,
  cms: CmsConfig,
  services: SalonService[],
  language: Language,
): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const brand = cms.studioName || 'Signature Cut';
  const metaMap: Record<PublicPage, { title: string; description: string; path: string }> = {
    home: {
      title:
        language === 'bn'
          ? `${brand} – চট্টগ্রামের প্রিমিয়াম জেন্টলমেন সেলুন`
          : `${brand} – Luxury Men's Salon & Grooming, Chattogram`,
      description:
        language === 'bn'
          ? 'চট্টগ্রামে প্রিমিয়াম হেয়ারকাট, বিয়ার্ড স্টাইলিং ও চারকোল ফেসিয়াল। ৬০ সেকেন্ডে অনলাইন বুকিং ও ১০০% UV জীবাণুমুক্ত সরঞ্জাম।'
          : 'Precision haircuts, royal shaves & botanical facials in Chattogram. Book online in 60 seconds with transparent BDT rates & UV-sterilized kits.',
      path: '/',
    },
    services: {
      title:
        language === 'bn'
          ? `সার্ভিস ও মূল্য তালিকা – ${brand} চট্টগ্রাম`
          : `Services & BDT Pricing – ${brand} Chattogram`,
      description:
        language === 'bn'
          ? 'হেয়ারকাট ৳১৫০ থেকে শুরু, বিয়ার্ড গ্রুমিং, হট টাওয়েল শেভ, ফেসিয়াল ও গ্রুম ওয়েডিং প্যাকেজের সম্পূর্ণ রেট লিস্ট দেখুন।'
          : 'Explore haircuts from ৳150, beard grooming, royal hot towel shaves, charcoal facials & Groom Wedding Packages with instant online booking.',
      path: '/services',
    },
    about: {
      title:
        language === 'bn'
          ? `আমাদের সম্পর্কে ও মাস্টার বারবার টিম – ${brand}`
          : `About Us & Master Barbers – ${brand} Chattogram`,
      description:
        language === 'bn'
          ? 'Signature Cut-এর অভিজ্ঞ মাস্টার বারবার, ১০০% ইউভি স্টেরিলাইজেশন ও প্রাইম-ভিআইপি লাউঞ্জের মানদণ্ড সম্পর্কে জানুন।'
          : 'Meet our master barbers, UV-sterilized hygiene protocol, and air-conditioned Prime & VIP Grooming Lounge in Chattogram.',
      path: '/about',
    },
    gallery: {
      title:
        language === 'bn'
          ? `হেয়ারকাট ও লাউঞ্জ গ্যালারি – ${brand}`
          : `Haircut Lookbook & Lounge Gallery – ${brand}`,
      description:
        language === 'bn'
          ? 'এক্সিকিউটিভ ফেড, বিয়ার্ড স্কাল্পটিং, চারকোল ফেসিয়াল এবং Signature Cut ভিআইপি লাউঞ্জের আসল কাজের ছবি দেখুন।'
          : 'Browse real executive fades, beard sculpting, hot towel shaves, and our luxury men’s grooming lounge in Chattogram.',
      path: '/gallery',
    },
    contact: {
      title:
        language === 'bn'
          ? `যোগাযোগ, লোকেশন ও সময়সূচি – ${brand}`
          : `Contact, Hours & Location – ${brand} Chattogram`,
      description:
        language === 'bn'
          ? `কল করুন ${cms.phone}। সপ্তাহের ৭ দিন সকাল ১০টা – রাত ১১টা খোলা। ফ্রি পার্কিং, ওয়াই-ফাই ও গ্রুম গ্রুপ বুকিং সহায়তা।`
          : `Reach ${brand} in Chattogram (${cms.hours}). Call ${cms.phone}, get Google Maps directions, or inquire for Groom Wedding Packages.`,
      path: '/contact',
    },
  };

  const current = metaMap[page] || metaMap.home;
  const canonicalUrl = `${window.location.origin}${current.path}`;
  const ogImage =
    cms.heroImage && !cms.heroImage.startsWith('data:')
      ? `${window.location.origin}${cms.heroImage.startsWith('/') ? cms.heroImage : `/${cms.heroImage}`}`
      : `${window.location.origin}/assets/salon/mens_salon_interior_1796428446998.jpg`;

  document.title = current.title;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', current.description);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', brand);
  upsertMeta('property', 'og:title', current.title);
  upsertMeta('property', 'og:description', current.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', ogImage);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', current.title);
  upsertMeta('name', 'twitter:description', current.description);
  upsertMeta('name', 'twitter:image', ogImage);

  const activeServices = services.filter((s) => s.active).slice(0, 12);
  const sameAs = [cms.facebookUrl, cms.instagramUrl, cms.googleMapsUrl].filter((u) =>
    Boolean(u && u.trim().startsWith('http')),
  );

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name: brand,
    description: current.description,
    url: canonicalUrl,
    image: ogImage,
    telephone: cms.phone,
    email: cms.email,
    priceRange: '৳150 - ৳6,500',
    currenciesAccepted: 'BDT',
    paymentAccepted: 'Cash, bKash, Nagad, Credit Card',
    address: {
      '@type': 'PostalAddress',
      streetAddress: cms.address,
      addressLocality: 'Chattogram',
      addressCountry: 'BD',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Saturday',
          'Sunday',
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
        ],
        opens: '10:00',
        closes: '23:00',
      },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${brand} Grooming Menu`,
      itemListElement: activeServices.map((srv) => ({
        '@type': 'Offer',
        priceCurrency: 'BDT',
        price: Math.round(srv.price),
        itemOffered: {
          '@type': 'Service',
          name: srv.name,
          description: srv.summary,
        },
      })),
    },
  };

  let scriptEl = document.getElementById('salon-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'salon-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
}
