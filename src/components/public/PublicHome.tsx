import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  ExternalLink,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import {
  ASSET_IMAGES,
  DEFAULT_LOGO_IMAGE,
  sortStylistsOwnerFirst,
} from '../../data/initialData';
import { copy, formatBDT } from '../../data/translations';
import { PublicPage } from '../../types/salon';
import { SafeImage } from '../SafeImage';
import { BookingModal } from './BookingModal';
import { ManageBookingModal } from './ManageBookingModal';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { GalleryPage } from './pages/GalleryPage';
import { ServicesPage } from './pages/ServicesPage';

function buildSafeWhatsAppHref(rawUrl: string, phone: string, language: 'en' | 'bn'): string {
  const trimmed = rawUrl.trim();
  const digits = phone.replace(/\D/g, '');
  const fallbackPhone =
    digits.startsWith('880')
      ? digits
      : digits.startsWith('01') && digits.length === 11
        ? `88${digits}`
        : '8801977750868';
  const baseUrl =
    trimmed.startsWith('https://') || trimmed.startsWith('http://')
      ? trimmed
      : `https://wa.me/${fallbackPhone}`;
  const greeting =
    language === 'bn'
      ? 'আসসালামু আলাইকুম, Signature Cut-এ অ্যাপয়েন্টমেন্ট/সার্ভিস সম্পর্কে জানতে চাই।'
      : 'Hello Signature Cut, I would like to inquire about grooming services or booking an appointment.';
  const sep = baseUrl.includes('?') ? '&' : '?';
  return baseUrl.includes('text=') ? baseUrl : `${baseUrl}${sep}text=${encodeURIComponent(greeting)}`;
}

export const PublicHome: React.FC = () => {
  const {
    language,
    toggleLanguage,
    services,
    stylists,
    cms,
    adminUser,
    setRoute,
    publicPage,
    navigatePublicPage,
  } = useSalon();

  const t = copy[language];
  const featuredServices = services.filter((s) => s.active && s.featured).slice(0, 3);
  const orderedStylists = sortStylistsOwnerFirst(stylists.filter((s) => s.available));
  const leadStylist = orderedStylists[0];
  const otherStylists = orderedStylists.slice(1, 4);
  const floatingWhatsappHref = buildSafeWhatsAppHref(cms.whatsappUrl, cms.phone, language);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingServiceId, setBookingServiceId] = useState<string | undefined>(undefined);
  const [bookingStylistId, setBookingStylistId] = useState<string | undefined>(undefined);
  const [manageOpen, setManageOpen] = useState(false);
  const [manageQuery, setManageQuery] = useState('');

  const openBooking = (serviceId?: string, stylistId?: string) => {
    setBookingServiceId(serviceId);
    setBookingStylistId(stylistId);
    setBookingOpen(true);
  };

  const openManage = (ref?: string) => {
    if (ref) setManageQuery(ref);
    setManageOpen(true);
  };

  const handleNav = (page: PublicPage) => {
    setMobileMenuOpen(false);
    navigatePublicPage(page);
  };

  const primaryNavItems: Array<{ page: PublicPage; label: string; href: string }> = [
    { page: 'home', label: t.navHome, href: '/' },
    { page: 'services', label: t.navServices, href: '/services' },
    { page: 'about', label: t.navAbout, href: '/about' },
    { page: 'gallery', label: t.navGallery, href: '/gallery' },
    { page: 'contact', label: t.navContact, href: '/contact' },
  ];

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col overflow-x-hidden bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface"
    >
      {/* Top Navigation (3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg h-14 sm:h-16 flex items-center justify-between gap-gutter-md lg:gap-8">
          {/* Zone 1: Brand Wordmark / Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('home');
            }}
            className="flex items-center shrink-0 whitespace-nowrap"
            aria-label={t.brand}
          >
            <img
              src={cms.logoImage || DEFAULT_LOGO_IMAGE}
              alt="Signature Cut — Life Style Salon"
              className="h-9 sm:h-11 w-auto object-contain shrink-0"
            />
          </a>

          {/* Zone 2: 5 Clean Single-Line Navigation Links */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            {primaryNavItems.map((item) => {
              const active = publicPage === item.page;
              return (
                <a
                  key={item.page}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.page);
                  }}
                  className={`font-label text-label-lg whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'border-champagne-gold text-light-on-surface dark:text-dark-on-surface'
                      : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Language Switch + Primary CTA */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Switch language"
              className="min-h-[40px] sm:min-h-[36px] px-3 sm:px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline font-label text-label-md">EN / বাংলা</span>
              <span className="sm:hidden font-label text-label-sm">
                {language === 'en' ? 'বাং' : 'EN'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => openBooking()}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-md lg:px-gutter-lg py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-lg">{t.bookAppointment}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden min-w-[44px] min-h-[44px] w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-[85vw] max-w-xs h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-l border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                <img
                  src={cms.logoImage || DEFAULT_LOGO_IMAGE}
                  alt="Signature Cut — Life Style Salon"
                  className="h-9 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {primaryNavItems.map((item) => {
                  const active = publicPage === item.page;
                  return (
                    <a
                      key={item.page}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNav(item.page);
                      }}
                      className={`min-h-[44px] flex items-center px-3 rounded font-label text-label-lg ${
                        active
                          ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary'
                          : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openManage();
                  }}
                  className="min-h-[44px] flex items-center px-3 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left font-label text-label-lg"
                >
                  {t.navManage}
                </button>
              </nav>
            </div>
            <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openBooking();
                }}
                className="w-full min-h-[44px] py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
              >
                {t.bookAppointment}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Routed Public Page Content */}
      <main className="flex-1">
        {publicPage === 'services' && <ServicesPage onOpenBooking={openBooking} />}
        {publicPage === 'about' && <AboutPage onOpenBooking={openBooking} />}
        {publicPage === 'gallery' && <GalleryPage onOpenBooking={openBooking} />}
        {publicPage === 'contact' && <ContactPage />}

        {publicPage === 'home' && (
          <>
            {/* Hero Section */}
            <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg lg:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-stretch">
                <div className="lg:col-span-6 lg:order-2">
                  <div className="h-full rounded-md lg:rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
                    <SafeImage
                      src={cms.heroImage || ASSET_IMAGES.heroInterior}
                      alt="Signature Cut — Life Style Salon interior in Chattogram"
                      className="w-full h-56 sm:h-72 lg:h-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 lg:order-1 flex flex-col justify-between gap-gutter-md sm:gap-gutter-lg">
                  <div className="flex flex-col gap-gutter-md">
                    {cms.googleMapsUrl ? (
                      <a
                        href={cms.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 self-start font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-secondary dark:hover:text-dark-secondary transition-colors"
                      >
                        <MapPin className="w-4 h-4 text-champagne-gold shrink-0" aria-hidden="true" />
                        <span>{language === 'bn' ? cms.locationLabelBn : cms.locationLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {language === 'bn' ? cms.locationLabelBn : cms.locationLabel}
                      </p>
                    )}

                    <h1 className="font-display text-[28px] leading-[34px] tracking-[-0.6px] font-semibold sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                      {language === 'bn' ? cms.heroTitleBn : cms.heroTitle}
                    </h1>

                    <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
                      {language === 'bn' ? cms.heroSubtitleBn : cms.heroSubtitle}
                    </p>

                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-gutter-sm sm:gap-gutter-md pt-gutter-xs">
                      <button
                        type="button"
                        onClick={() => openBooking()}
                        className="min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity whitespace-nowrap"
                      >
                        <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                        <span className="font-label text-label-lg">{t.bookAppointment}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleNav('services')}
                        className="min-h-[48px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-champagne-gold transition-colors whitespace-nowrap"
                      >
                        <span className="font-label text-label-lg">{t.exploreServices}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openManage()}
                        className="sm:hidden w-full min-h-[44px] inline-flex items-center justify-center py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-lg"
                      >
                        {t.manageMyBooking}
                      </button>
                    </div>
                  </div>

                  <div className="hidden sm:grid pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant grid-cols-3 gap-gutter-md">
                    <div>
                      <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {language === 'bn' ? '৫,০০০+' : '5,000+'}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {t.verifiedVisits}
                      </p>
                    </div>
                    <div>
                      <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {language === 'bn' ? '১০০%' : '100%'}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {t.seniorStylistsCount}
                      </p>
                    </div>
                    <div>
                      <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {language === 'bn' ? 'প্রাইম · ভিআইপি' : 'Prime · VIP'}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {t.instantDigitalCheckout}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Services */}
            <section className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section flex flex-col gap-gutter-md sm:gap-gutter-xl">
              <div className="flex items-end justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <h2 className="font-headline text-headline-md sm:font-display sm:text-display-md text-light-on-surface dark:text-dark-on-surface">
                    {t.featuredServices}
                  </h2>
                  <p className="hidden sm:block font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {t.featuredSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNav('services')}
                  className="min-h-[40px] px-1 font-label text-label-md sm:text-label-lg text-light-secondary dark:text-dark-secondary inline-flex items-center gap-gutter-xs hover:underline whitespace-nowrap shrink-0"
                >
                  <span className="hidden sm:inline">
                    {language === 'bn'
                      ? `সব ${services.filter((s) => s.active).length}টি সেবা দেখুন`
                      : `View all ${services.filter((s) => s.active).length} services`}
                  </span>
                  <span className="sm:hidden">{t.seeAll}</span>
                  <ArrowRight className="w-4 h-4 hidden sm:inline" aria-hidden="true" />
                </button>
              </div>

              {/* Mobile compact list */}
              <div className="flex flex-col gap-gutter-sm sm:hidden">
                {featuredServices.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => openBooking(srv.id)}
                    className="w-full text-left rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center gap-gutter-md active:scale-[0.99] transition-transform"
                  >
                    <SafeImage
                      src={srv.image}
                      alt={srv.name}
                      className="w-20 h-20 rounded object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                      <div className="flex items-start justify-between gap-gutter-xs">
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {language === 'bn' ? srv.nameBn : srv.name}
                        </h3>
                        <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums shrink-0">
                          {formatBDT(srv.price)}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {language === 'bn' ? srv.summaryBn : srv.summary}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Desktop / Tablet 3-column featured cards */}
              <div className="hidden sm:grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
                {featuredServices.map((srv) => (
                  <article
                    key={srv.id}
                    className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <SafeImage
                        src={srv.image}
                        alt={srv.name}
                        className="w-full h-52 object-cover"
                      />
                      <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                        <div className="flex items-start justify-between gap-gutter-sm">
                          <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                            {language === 'bn' ? srv.nameBn : srv.name}
                          </h3>
                          <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums shrink-0">
                            {formatBDT(srv.price)}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {language === 'bn' ? srv.summaryBn : srv.summary}
                        </p>
                        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {language === 'bn' ? srv.descriptionBn : srv.description}
                        </p>
                      </div>
                    </div>
                    <footer className="px-gutter-lg py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {language === 'bn' ? srv.badgeBn || srv.category : srv.badge || srv.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => openBooking(srv.id)}
                        className="inline-flex items-center px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity"
                      >
                        <span className="font-label text-label-md">{t.bookNow}</span>
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            </section>

            {/* Master Barbers & VIP Offer / Lookbook */}
            <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-y border-light-outline-variant dark:border-dark-outline-variant">
              <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
                <div className="lg:col-span-8 flex flex-col gap-gutter-md sm:gap-gutter-lg">
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                        {t.meetSeniorStylists}
                      </h2>
                      <p className="hidden sm:block font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {t.stylistsSubtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNav('about')}
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
                    >
                      <span>{language === 'bn' ? 'আমাদের সম্পর্কে জানুন' : 'About our studio'}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  {/* Lead Owner & Master Barber — Always on Top */}
                  {leadStylist && (
                    <button
                      type="button"
                      onClick={() => openBooking(undefined, leadStylist.id)}
                      className="w-full text-left rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-champagne-gold/70 p-gutter-md hover:border-champagne-gold transition-colors flex flex-col sm:flex-row items-start sm:items-center gap-gutter-md"
                    >
                      <SafeImage
                        src={leadStylist.image}
                        alt={`${leadStylist.name} — Master Barber & Owner, ${cms.studioName}`}
                        fallbackLabel={leadStylist.name}
                        className="w-full h-56 sm:w-36 sm:h-36 object-cover object-top rounded shrink-0"
                      />
                      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                        <p className="font-label text-label-sm uppercase tracking-wider text-light-secondary dark:text-dark-secondary">
                          {language === 'bn'
                            ? `${leadStylist.roleBn || 'মাস্টার বারবার ও কর্ণধার'} · ${cms.studioName}`
                            : `${leadStylist.role || 'Master Barber & Owner'} · ${cms.studioName}`}
                        </p>
                        <h3 className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface dark:text-dark-on-surface">
                          {language === 'bn' ? leadStylist.nameBn : leadStylist.name}
                        </h3>
                        <p className="font-body text-body-sm sm:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {leadStylist.specialty} ·{' '}
                          <span className="tabular-nums">
                            {leadStylist.experienceYrs} {language === 'bn' ? 'বছরের অভিজ্ঞতা' : 'yrs experience'}
                          </span>
                        </p>
                        <span className="pt-1 inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary dark:text-dark-secondary">
                          <span>{language === 'bn' ? 'জীবন শর্মার স্লট বুক করুন' : `Book with ${leadStylist.name}`}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </span>
                      </div>
                    </button>
                  )}

                  {/* Team Barbers */}
                  {otherStylists.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm sm:gap-gutter-md">
                      {otherStylists.map((sty, idx) => (
                        <button
                          key={sty.id}
                          type="button"
                          onClick={() => openBooking(undefined, sty.id)}
                          className={`text-left rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm sm:p-gutter-md hover:border-champagne-gold transition-colors ${
                            idx === 2 && otherStylists.length === 3
                              ? 'col-span-2 sm:col-span-1 flex flex-row sm:flex-col items-center sm:items-stretch gap-gutter-md sm:gap-gutter-sm'
                              : 'flex flex-col gap-gutter-xs sm:gap-gutter-sm'
                          }`}
                        >
                          <SafeImage
                            src={sty.image}
                            alt={sty.name}
                            fallbackLabel={sty.name}
                            className={
                              idx === 2 && otherStylists.length === 3
                                ? 'w-16 h-16 sm:w-full sm:aspect-square object-cover object-top rounded shrink-0'
                                : 'w-full aspect-square object-cover object-top rounded'
                            }
                          />
                          <div className="min-w-0 flex flex-col gap-0.5">
                            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {language === 'bn' ? sty.nameBn : sty.name}
                            </h3>
                            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {language === 'bn' ? sty.roleBn : sty.role} · {sty.experienceYrs} yrs
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Offer & Lookbook */}
                <div className="lg:col-span-4 flex flex-col gap-gutter-md">
                  <div className="rounded-md bg-light-primary-container text-light-on-primary p-gutter-lg flex flex-col gap-gutter-md">
                    <p className="font-label text-label-sm text-champagne-gold">
                      {language === 'bn' ? cms.offerTagBn : cms.offerTag} ·{' '}
                      <span className="font-mono tabular-nums">{formatBDT(cms.offerPrice)}</span>
                    </p>
                    <h3 className="font-headline text-headline-md text-light-on-primary">
                      {language === 'bn' ? cms.offerTitleBn : cms.offerTitle}
                    </h3>
                    <p className="font-body text-body-md text-light-inverse-on-surface">
                      {language === 'bn' ? cms.offerDescriptionBn : cms.offerDescription}
                    </p>
                    <button
                      type="button"
                      onClick={() => openBooking('srv-groom-package')}
                      className="min-h-[44px] inline-flex items-center justify-center px-gutter-md py-2.5 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 transition-opacity"
                    >
                      <span className="font-label text-label-lg">{t.bookWeekdayOffer}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleNav('gallery')}
                    className="text-left rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden hover:border-champagne-gold transition-colors"
                  >
                    <SafeImage
                      src={cms.lookbookImage || ASSET_IMAGES.beforeAfter}
                      alt="Signature Cut grooming lookbook"
                      fallbackLabel="Client Lookbook"
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-gutter-md">
                      <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {t.clientTransformations}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {cms.transformationQuote} — {cms.transformationAuthor}
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </section>

            {/* Prime & VIP Lounge Hospitality Strip */}
            <section className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section">
              <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg sm:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
                <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
                  <p className="font-label text-label-md text-light-secondary dark:text-dark-secondary">
                    {language === 'bn'
                      ? 'প্রাইম ও ভিআইপি লাউঞ্জ · ফ্রি পার্কিং · ফ্রি ওয়াই-ফাই'
                      : 'Prime & VIP Lounge · Free Parking · Complimentary Refreshments'}
                  </p>
                  <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                    {language === 'bn'
                      ? 'দীর্ঘ অপেক্ষা ছাড়াই আপনার পছন্দের সময় বুক করুন'
                      : 'Experience unhurried grooming in our Chattogram lounge.'}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                    {language === 'bn'
                      ? `${cms.hours} — প্রতিদিন খোলা। অনলাইনে স্লট রিজার্ভ করুন অথবা আপনার SC-XXXX কোড দিয়ে বুকিং ট্র্যাক করুন।`
                      : `Open 7 days (${cms.hours}). Book your chair online in seconds or reach our front desk for wedding & VIP group bookings.`}
                  </p>
                </div>
                <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 whitespace-nowrap"
                  >
                    <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                    <span>{t.bookAppointment}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('contact')}
                    className="min-h-[44px] inline-flex items-center justify-center px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-champagne-gold whitespace-nowrap"
                  >
                    {t.navContact}
                  </button>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Shared Multi-Page Footer */}
      <footer className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant pb-36 sm:pb-24">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg pt-gutter-xl grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter-lg">
          <div className="sm:col-span-2 flex flex-col items-start gap-gutter-sm">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNav('home');
              }}
            >
              <img
                src={cms.logoImage || DEFAULT_LOGO_IMAGE}
                alt="Signature Cut — Life Style Salon"
                className="h-12 w-auto object-contain"
              />
            </a>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
              {cms.studioName} · {cms.address} · {cms.phone} · {cms.email} · {cms.hours}
            </p>
            <div className="flex flex-wrap items-center gap-gutter-md pt-0.5">
              {cms.googleMapsUrl && (
                <a
                  href={cms.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{language === 'bn' ? 'গুগল ম্যাপ' : 'Google Maps'}</span>
                </a>
              )}
              {cms.facebookUrl.trim() && (
                <a
                  href={
                    cms.facebookUrl.startsWith('http')
                      ? cms.facebookUrl.trim()
                      : `https://${cms.facebookUrl.trim()}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{language === 'bn' ? 'ফেসবুক পেজ' : 'Facebook'}</span>
                </a>
              )}
              {cms.whatsappUrl.trim() && (
                <a
                  href={cms.whatsappUrl.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              )}
              {cms.phone && (
                <a
                  href={`tel:${cms.phone.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-1 font-mono text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{cms.phone}</span>
                </a>
              )}
              {cms.email.trim() && (
                <a
                  href={`mailto:${cms.email.trim()}`}
                  className="inline-flex items-center gap-1 font-mono text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{cms.email}</span>
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs items-start">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              {t.explore}
            </span>
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="py-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              {t.navHome}
            </button>
            <button
              type="button"
              onClick={() => handleNav('services')}
              className="py-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              {t.servicesPricing}
            </button>
            <button
              type="button"
              onClick={() => handleNav('about')}
              className="py-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              {t.navAbout}
            </button>
            <button
              type="button"
              onClick={() => handleNav('gallery')}
              className="py-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              {t.navGallery}
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs items-start">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              {t.studio}
            </span>
            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="py-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              {t.navContact} &amp; FAQ
            </button>
            <button
              type="button"
              onClick={() => openManage()}
              className="py-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              {t.manageMyBooking}
            </button>
            <button
              type="button"
              onClick={() => openBooking()}
              className="py-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
            >
              {t.bookAppointment}
            </button>
            {adminUser && (
              <button
                type="button"
                onClick={() => setRoute('admin')}
                className="py-1 font-body text-body-sm text-light-secondary dark:text-dark-secondary hover:underline"
              >
                Admin Workspace
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Floating Quick-Chat Button */}
      <a
        href={floatingWhatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={language === 'bn' ? 'হোয়াটসঅ্যাপে যোগাযোগ করুন' : 'Chat on WhatsApp'}
        className="fixed bottom-[4.75rem] sm:bottom-6 right-4 sm:right-6 z-30 inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white shadow-lg border border-emerald-500/40 transition-transform active:scale-95"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="font-label text-label-md font-semibold">
          {language === 'bn' ? 'হোয়াটসঅ্যাপ' : 'WhatsApp'}
        </span>
      </a>

      {/* Bottom Sticky Mobile Bar */}
      <nav
        aria-label="Mobile quick actions"
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-2.5 flex items-center justify-between gap-gutter-md"
      >
        <div className="min-w-0">
          <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
            {t.nextOpenSlot}
          </p>
          <p className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums truncate">
            {cms.nextOpenSlotLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openBooking()}
          className="min-h-[44px] px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg whitespace-nowrap shrink-0"
        >
          {t.bookNow}
        </button>
      </nav>

      {/* Modals */}
      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialServiceId={bookingServiceId}
        initialStylistId={bookingStylistId}
        onOpenManage={(ref) => openManage(ref)}
      />
      <ManageBookingModal
        isOpen={manageOpen}
        onClose={() => setManageOpen(false)}
        initialQuery={manageQuery}
      />
    </div>
  );
};
