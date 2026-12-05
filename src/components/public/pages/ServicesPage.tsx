import React, { useMemo, useState } from 'react';
import { ArrowRight, CalendarCheck, Clock, Search } from 'lucide-react';
import { useSalon } from '../../../context/SalonContext';
import { formatBDT } from '../../../data/translations';
import { ServiceCategory } from '../../../types/salon';
import { SafeImage } from '../../SafeImage';

const CATEGORIES: Array<'All' | ServiceCategory> = [
  'All',
  'Haircut & Styling',
  'Grooming',
  'Scalp & Facial',
  'Color Studio',
  'Packages',
];

const CATEGORY_BN: Record<'All' | ServiceCategory, string> = {
  All: 'সবগুলো',
  'Haircut & Styling': 'হেয়ারকাট ও স্টাইলিং',
  Grooming: 'গ্রুমিং ও বিয়ার্ড',
  'Scalp & Facial': 'স্ক্যাল্প ও ফেসিয়াল',
  'Color Studio': 'কালার স্টুডিও',
  Packages: 'প্যাকেজ',
};

interface ServicesPageProps {
  onOpenBooking: (serviceId?: string, stylistId?: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onOpenBooking }) => {
  const { services, cms, language, navigatePublicPage } = useSalon();
  const [category, setCategory] = useState<'All' | ServiceCategory>('All');
  const [query, setQuery] = useState('');

  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeServices.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.nameBn.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [activeServices, category, query]);

  return (
    <div className="flex flex-col">
      {/* Page Header */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center gap-2 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>{cms.studioName}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'bn' ? 'সার্ভিস ও মূল্য তালিকা' : 'Services & Rate Card'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {activeServices.length} {language === 'bn' ? 'টি সক্রিয় সেবা' : 'active services'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-end">
            <div className="lg:col-span-8 flex flex-col gap-gutter-sm">
              <h1 className="font-display text-display-md-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                {language === 'bn'
                  ? 'স্বচ্ছ মূল্য তালিকা এবং প্রতিটি সেবায় পেশাদার পরামর্শ'
                  : 'Precision grooming menu with transparent BDT pricing'}
              </h1>
              <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                {language === 'bn'
                  ? 'প্রতিটি সার্ভিসে ১০০% ইউভি জীবাণুমুক্ত সরঞ্জাম, নতুন সিঙ্গেল-ইউজ ব্লেড এবং আপনার চুলের ধরন অনুযায়ী ব্যক্তিগত পরামর্শ অন্তর্ভুক্ত।'
                  : 'Every service includes a dedicated style consultation, hospital-grade UV-sterilized tools, and fresh single-use blades in our Prime & VIP Lounge.'}
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'bn' ? 'স্লট বুক করুন' : 'Book appointment'}</span>
              </button>
              <button
                type="button"
                onClick={() => navigatePublicPage('gallery')}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-md hover:border-champagne-gold whitespace-nowrap shrink-0"
              >
                <span>{language === 'bn' ? 'কাজের গ্যালারি দেখুন' : 'View Lounge Gallery'}</span>
                <ArrowRight className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div
            role="tablist"
            aria-label="Service categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`min-h-[40px] px-3.5 py-2 rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {language === 'bn' ? CATEGORY_BN[cat] : cat}
                </button>
              );
            })}
          </div>

          <label className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={language === 'bn' ? 'সার্ভিস খুঁজুন...' : 'Search services...'}
              className="w-full min-h-[42px] pl-9 pr-3 py-2 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70"
            />
          </label>
        </div>

        {/* Service Cards Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-title text-title-md">
              {language === 'bn' ? 'কোনো সার্ভিস পাওয়া যায়নি' : 'No matching services found'}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setQuery('');
              }}
              className="min-h-[40px] px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
            >
              {language === 'bn' ? 'সব সার্ভিস দেখুন' : 'Reset filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {filtered.map((srv) => (
              <article
                key={srv.id}
                className="h-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {srv.image && (
                    <SafeImage
                      src={srv.image}
                      alt={language === 'bn' ? srv.nameBn : srv.name}
                      fallbackLabel={srv.name}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                    <div className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span>{language === 'bn' ? CATEGORY_BN[srv.category] : srv.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {srv.durationMin} {language === 'bn' ? 'মিনিট' : 'min'}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                        {language === 'bn' ? srv.nameBn : srv.name}
                      </h2>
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
                <footer className="px-gutter-lg py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {language === 'bn' ? srv.badgeBn || 'UV জীবাণুমুক্ত' : srv.badge || 'UV-sterilized'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(srv.id)}
                    className="min-h-[40px] inline-flex items-center px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 font-label text-label-md whitespace-nowrap shrink-0"
                  >
                    {language === 'bn' ? 'বুক করুন' : 'Book now'}
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* VIP Groom Wedding Package Banner */}
      <section className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg pb-gutter-xl sm:pb-section">
        <div className="rounded-md bg-light-primary-container text-light-on-primary p-gutter-lg sm:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
          <div className="lg:col-span-8 flex flex-col gap-gutter-sm">
            <p className="font-label text-label-md text-champagne-gold">
              {language === 'bn' ? cms.offerTagBn : cms.offerTag} ·{' '}
              <span className="font-mono tabular-nums">{formatBDT(cms.offerPrice)}</span>
            </p>
            <h2 className="font-headline text-headline-md sm:text-headline-lg text-light-on-primary">
              {language === 'bn' ? cms.offerTitleBn : cms.offerTitle}
            </h2>
            <p className="font-body text-body-md text-light-inverse-on-surface max-w-prose">
              {language === 'bn' ? cms.offerDescriptionBn : cms.offerDescription}
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-gutter-sm lg:items-end">
            <button
              type="button"
              onClick={() => onOpenBooking('srv-groom-package')}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-lg whitespace-nowrap"
            >
              <span>{language === 'bn' ? 'ওয়েডিং প্যাকেজ বুক করুন' : 'Reserve Groom Package'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigatePublicPage('contact')}
              className="min-h-[40px] inline-flex items-center justify-center px-gutter-md py-2 font-label text-label-md text-light-inverse-on-surface hover:underline whitespace-nowrap"
            >
              {language === 'bn' ? 'কাস্টম গ্রুপ বুকিংয়ের জন্য যোগাযোগ করুন' : 'Need a custom wedding group booking?'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
