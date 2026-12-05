import React from 'react';
import { ExternalLink, MapPin, MessageCircle, X } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { INITIAL_GALLERY } from '../../data/initialData';
import { SafeImage } from '../SafeImage';

export const GalleryModal: React.FC<{ isOpen: boolean; onClose: () => void; onBook: () => void }> = ({
  isOpen,
  onClose,
  onBook,
}) => {
  const { language, cms } = useSalon();
  if (!isOpen) return null;

  const looks =
    cms.galleryItems && cms.galleryItems.length > 0 ? cms.galleryItems : INITIAL_GALLERY;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-modal-title"
    >
      <div className="w-full max-w-4xl max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl">
        <div className="px-gutter-md sm:px-gutter-lg py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 sticky top-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-low z-10">
          <h2 id="gallery-modal-title" className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
            {language === 'bn' ? 'সেলুন গ্যালারি ও লাউঞ্জ দৃশ্য' : 'Salon Lounge & Grooming Gallery'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close gallery"
            className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-gutter-md sm:p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          {looks.map((item) => {
            const title = language === 'bn' ? item.titleBn || item.title : item.title;
            const quote = language === 'bn' ? item.quoteBn || item.quote : item.quote;
            return (
              <article
                key={item.id}
                className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container"
              >
                <SafeImage
                  src={item.image}
                  alt={title}
                  fallbackLabel={title}
                  className="w-full h-48 sm:h-52 object-cover"
                />
                <div className="p-gutter-md flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {title}
                  </h3>
                  <p className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                    {item.stylist}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {quote}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="px-gutter-md sm:px-gutter-lg py-gutter-md pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end">
          <button
            type="button"
            onClick={() => {
              onClose();
              onBook();
            }}
            className="w-full sm:w-auto min-h-[44px] px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
          >
            {language === 'bn' ? 'অ্যাপয়েন্টমেন্ট বুক করুন' : 'Book your grooming slot'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const FaqModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { cms } = useSalon();
  if (!isOpen) return null;

  const faqs = [
    {
      q: 'What hygiene & sterilization standards do you follow?',
      a: 'Signature Cut guarantees a fresh single-use blade, sanitized towels, and UV-sterilized grooming tools for 100% of appointments.',
    },
    {
      q: 'What is your cancellation and rescheduling policy?',
      a: 'You may reschedule or cancel free of charge before your slot using your SC-XXXX reference and mobile number in Track / Manage Booking.',
    },
    {
      q: 'Which payment methods are accepted?',
      a: 'You can pay at the salon reception (Cash or bKash) or select bKash, Nagad, or Card when booking online.',
    },
    {
      q: 'Where is Signature Cut located and what are your hours?',
      a: `${cms.address} (${cms.hours}). Call ${cms.phone} or email ${cms.email}.`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="faq-modal-title"
    >
      <div className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-t-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl">
        <div className="px-gutter-md sm:px-gutter-lg py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 sticky top-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-low z-10">
          <h2 id="faq-modal-title" className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
            FAQ &amp; Studio Policies
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close FAQ"
            className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-gutter-md sm:p-gutter-lg pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col gap-gutter-md">
          {faqs.map((item) => (
            <div
              key={item.q}
              className="pb-gutter-md border-b last:border-b-0 last:pb-0 border-light-outline-variant dark:border-dark-outline-variant"
            >
              <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                {item.q}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                {item.a}
              </p>
            </div>
          ))}
          <div className="flex flex-col sm:flex-row gap-2">
            {cms.googleMapsUrl && (
              <a
                href={cms.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-champagne-gold"
              >
                <MapPin className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                <span>Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
              </a>
            )}
            {cms.whatsappUrl && (
              <a
                href={cms.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-champagne-gold"
              >
                <MessageCircle className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                <span>WhatsApp Support</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
