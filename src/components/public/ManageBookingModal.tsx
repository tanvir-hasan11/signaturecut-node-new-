import React, { useState } from 'react';
import { CalendarDays, Search, X } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { TIME_SLOTS, TODAY_ISO } from '../../data/initialData';
import { formatBDT } from '../../data/translations';

interface ManageBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export const ManageBookingModal: React.FC<ManageBookingModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
}) => {
  const { appointments, rescheduleAppointment, updateAppointmentStatus, language } = useSalon();
  const [lookup, setLookup] = useState(initialQuery || 'SC-2048');
  const [rescheduleDate, setRescheduleDate] = useState(TODAY_ISO);
  const [rescheduleSlot, setRescheduleSlot] = useState('04:00 PM');
  const [showReschedule, setShowReschedule] = useState(false);

  React.useEffect(() => {
    if (isOpen && initialQuery) {
      setLookup(initialQuery);
      setShowReschedule(false);
    }
  }, [isOpen, initialQuery]);

  if (!isOpen) return null;

  const clean = lookup.trim().toLowerCase();
  const matched = appointments.find(
    (a) =>
      a.ref.toLowerCase() === clean ||
      a.customerPhone.replace(/\D/g, '').endsWith(clean.replace(/\D/g, '') || '---'),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-booking-title"
    >
      <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl flex flex-col">
        <div className="px-gutter-md sm:px-gutter-lg py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 sticky top-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-low z-10">
          <h2
            id="manage-booking-title"
            className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface truncate"
          >
            {language === 'bn' ? 'বুকিং পরিচালনা করুন' : 'Manage my booking'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close manage booking"
            className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-gutter-md sm:p-gutter-lg pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              {language === 'bn'
                ? 'বুকিং রেফারেন্স বা মোবাইল নম্বর লিখুন'
                : 'Booking reference or mobile number'}
            </label>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 absolute left-3 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
              <input
                type="text"
                value={lookup}
                onChange={(e) => {
                  setLookup(e.target.value);
                  setShowReschedule(false);
                }}
                placeholder="SC-2048 or +880 1712..."
                className="w-full min-h-[44px] rounded pl-9 pr-3 py-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-mono text-light-on-surface dark:text-dark-on-surface focus:border-champagne-gold focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {appointments.slice(0, 3).map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setLookup(sample.ref);
                    setShowReschedule(false);
                  }}
                  className="min-h-[36px] px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm text-light-secondary dark:text-dark-secondary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                >
                  {sample.ref} ({sample.customerName.split(' ')[0]})
                </button>
              ))}
            </div>
          </div>

          {matched ? (
            <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="min-w-0">
                  <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary">
                    {matched.ref}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {matched.customerName}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {matched.serviceName} · {matched.stylistName}
                  </p>
                </div>
                <span className="font-label text-label-md px-2.5 py-1 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container shrink-0">
                  {matched.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant text-body-sm">
                <div>
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Schedule
                  </span>
                  <p className="font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {matched.date} · {matched.timeSlot}
                  </p>
                </div>
                <div className="sm:text-right">
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Total
                  </span>
                  <p className="font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {formatBDT(matched.totalAmount)} ({matched.paymentStatus})
                  </p>
                </div>
              </div>

              {showReschedule && matched.status !== 'Cancelled' && matched.status !== 'Completed' && (
                <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <input
                      type="date"
                      min={TODAY_ISO}
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface dark:text-dark-on-surface"
                    />
                    <select
                      value={rescheduleSlot}
                      onChange={(e) => setRescheduleSlot(e.target.value)}
                      className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono text-light-on-surface dark:text-dark-on-surface"
                    >
                      {TIME_SLOTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      rescheduleAppointment(matched.id, rescheduleDate, rescheduleSlot);
                      setShowReschedule(false);
                    }}
                    className="w-full min-h-[44px] py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
                  >
                    Save new time
                  </button>
                </div>
              )}

              {matched.status !== 'Cancelled' && matched.status !== 'Completed' && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setShowReschedule((v) => !v)}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    <CalendarDays className="w-4 h-4" />
                    <span>{language === 'bn' ? 'সময় পরিবর্তন' : 'Reschedule'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAppointmentStatus(matched.id, 'Cancelled')}
                    className="min-h-[44px] px-gutter-md py-2 rounded border border-light-error/40 text-light-error dark:text-dark-error font-label text-label-md hover:bg-light-error-container/40"
                  >
                    {language === 'bn' ? 'বাতিল' : 'Cancel'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-4 text-center">
              {language === 'bn'
                ? 'এই রেফারেন্স বা নম্বরে কোনো বুকিং পাওয়া যায়নি।'
                : 'No appointment found for that reference or phone number.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
