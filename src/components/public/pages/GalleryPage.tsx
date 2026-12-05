import React, { useState } from 'react';
import { CalendarCheck, X } from 'lucide-react';
import { useSalon } from '../../../context/SalonContext';
import { INITIAL_GALLERY } from '../../../data/initialData';
import { GalleryItem } from '../../../types/salon';
import { SafeImage } from '../../SafeImage';

interface GalleryPageProps {
  onOpenBooking: (serviceId?: string, stylistId?: string) => void;
}

export const GalleryPage: React.FC<GalleryPageProps> = ({ onOpenBooking }) => {
  const { cms, language } = useSalon();
  const [selectedLook, setSelectedLook] = useState<GalleryItem | null>(null);

  const looks =
    cms.galleryItems && cms.galleryItems.length > 0 ? cms.galleryItems : INITIAL_GALLERY;

  return (
    <div className="flex flex-col">
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>{cms.studioName}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'bn' ? 'সেলুন লাউঞ্জ ও গ্যালারি' : 'Lounge & Lookbook'}</span>
          </div>
          <h1 className="font-display text-display-md-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            {language === 'bn'
              ? 'সেলুন লাউঞ্জ এবং আমাদের সাম্প্রতিক স্টাইলিং কাজ'
              : 'Inside the studio & signature client finishes'}
          </h1>
          <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            {language === 'bn'
              ? 'যেকোনো লুকে ক্লিক করে বিস্তারিত দেখুন এবং সরাসরি একই স্টাইলের জন্য স্লট বুক করুন।'
              : 'Select any look below to inspect stylist details and reserve your own session.'}
          </p>
        </div>
      </section>

      <section className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {looks.map((item) => {
            const title = language === 'bn' ? item.titleBn || item.title : item.title;
            const quote = language === 'bn' ? item.quoteBn || item.quote : item.quote;
            return (
              <article
                key={item.id}
                className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => setSelectedLook(item)}
                  className="text-left group focus-visible:outline-2 focus-visible:outline-champagne-gold"
                >
                  <div className="overflow-hidden">
                    <SafeImage
                      src={item.image}
                      alt={title}
                      fallbackLabel={title}
                      className="w-full h-64 sm:h-72 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-gutter-lg flex flex-col gap-1.5">
                    <p className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                      {item.stylist}
                    </p>
                    <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {title}
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {quote}
                    </p>
                  </div>
                </button>
                <div className="px-gutter-lg py-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedLook(item)}
                    className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
                  >
                    {language === 'bn' ? 'বড় করে দেখুন' : 'Inspect look'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenBooking()}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 whitespace-nowrap"
                  >
                    <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'bn' ? 'এই স্টাইল বুক করুন' : 'Book this style'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selectedLook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedLook(null)}
        >
          <div
            className="w-full max-w-2xl rounded-lg overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <SafeImage
                src={selectedLook.image}
                alt={selectedLook.title}
                className="w-full max-h-[60vh] object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedLook(null)}
                aria-label="Close lightbox"
                className="absolute top-3 right-3 w-11 h-11 rounded bg-black/70 text-white inline-flex items-center justify-center hover:bg-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                  {selectedLook.stylist}
                </p>
                <h3 className="font-title text-title-lg">
                  {language === 'bn' ? selectedLook.titleBn || selectedLook.title : selectedLook.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {language === 'bn' ? selectedLook.quoteBn || selectedLook.quote : selectedLook.quote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedLook(null);
                  onOpenBooking();
                }}
                className="min-h-[44px] px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg whitespace-nowrap shrink-0"
              >
                {language === 'bn' ? 'স্লট বুক করুন' : 'Book appointment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
