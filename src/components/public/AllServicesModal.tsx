import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { formatBDT } from '../../data/translations';
import { ServiceCategory } from '../../types/salon';

interface AllServicesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookService: (serviceId: string) => void;
}

const CATEGORIES: Array<'All' | ServiceCategory> = [
  'All',
  'Haircut & Styling',
  'Color Studio',
  'Scalp & Facial',
  'Grooming',
  'Packages',
];

export const AllServicesModal: React.FC<AllServicesModalProps> = ({
  isOpen,
  onClose,
  onBookService,
}) => {
  const { services, language } = useSalon();
  const [category, setCategory] = useState<'All' | ServiceCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    return services
      .filter((s) => s.active)
      .filter((s) => (category === 'All' ? true : s.category === category))
      .filter((s) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.nameBn.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
        );
      });
  }, [services, category, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-services-title"
    >
      <div className="w-full max-w-4xl h-[92dvh] sm:h-auto sm:max-h-[90vh] overflow-hidden rounded-t-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl flex flex-col">
        <div className="px-gutter-md sm:px-gutter-lg py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h2
              id="all-services-title"
              className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface truncate"
            >
              {language === 'bn' ? 'সম্পূর্ণ সেবা তালিকা' : 'Complete Service Menu'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {language === 'bn'
                ? 'সকল মূল্যে পরামর্শ ও শতভাগ জীবাণুমুক্ত গ্রুমিং কিট অন্তর্ভুক্ত।'
                : 'All prices in BDT include consultation, fresh blade & 100% UV-sterilized tools.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service menu"
            className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-gutter-md sm:px-gutter-lg py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row gap-3 sm:gap-gutter-md justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0 sm:flex-wrap">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] px-3 py-1.5 rounded text-label-md font-label whitespace-nowrap shrink-0 transition-colors ${
                  category === cat
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {cat === 'Color Studio' ? 'Hair & Beard Color' : cat}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-auto sm:min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={language === 'bn' ? 'সেবা খুঁজুন...' : 'Search services...'}
              className="w-full min-h-[44px] sm:min-h-[38px] rounded pl-9 pr-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface focus:border-champagne-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="p-gutter-md sm:p-gutter-lg pb-[calc(1.25rem+env(safe-area-inset-bottom))] overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {filtered.map((srv) => (
            <div
              key={srv.id}
              className="rounded-md bg-light-surface-container-low/50 dark:bg-dark-surface-container/60 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {language === 'bn' ? srv.nameBn : srv.name}
                  </h3>
                  <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums shrink-0">
                    {formatBDT(srv.price)}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {language === 'bn' ? srv.summaryBn : srv.summary}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                  {language === 'bn' ? srv.descriptionBn : srv.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-gutter-xs border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {srv.durationMin} min · {srv.category === 'Color Studio' ? 'Hair & Beard Color' : srv.category}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookService(srv.id);
                  }}
                  className="min-h-[44px] sm:min-h-[36px] px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90"
                >
                  {language === 'bn' ? 'বুক করুন' : 'Book now'}
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full text-center py-8 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {language === 'bn' ? 'কোনো সেবা পাওয়া যায়নি।' : 'No matching services found.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
