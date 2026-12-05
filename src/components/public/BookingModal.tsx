import React, { useMemo, useState } from 'react';
import { CalendarCheck, Check, ChevronLeft, ChevronRight, Clock, CreditCard, ExternalLink, MapPin, Plus, Star, Tag, User, X } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { TIME_SLOTS, TODAY_ISO } from '../../data/initialData';
import { formatBDT } from '../../data/translations';
import { Appointment, PaymentMethod, PromoCode } from '../../types/salon';
import { trackMarketingEvent } from '../../utils/marketingSeo';
import { SafeImage } from '../SafeImage';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceId?: string;
  initialStylistId?: string;
  onOpenManage?: (ref: string) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialServiceId,
  initialStylistId,
  onOpenManage,
}) => {
  const {
    services,
    stylists,
    appointments,
    reservedSlots,
    createAppointment,
    firebaseUser,
    firestoreSeeded,
    signInWithGoogle,
    cms,
    language,
  } = useSalon();
  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId || activeServices[0]?.id || '',
  );
  const [selectedStylistId, setSelectedStylistId] = useState<string>(initialStylistId || 'any');
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_ISO);
  const [selectedSlot, setSelectedSlot] = useState<string>('04:00 PM');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+880 1');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Studio');
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoFeedback, setPromoFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);

  React.useEffect(() => {
    if (isOpen) {
      setStep(initialServiceId && initialStylistId ? 2 : 1);
      if (initialServiceId) setSelectedServiceId(initialServiceId);
      else if (!selectedServiceId && activeServices[0]) setSelectedServiceId(activeServices[0].id);
      if (initialStylistId) setSelectedStylistId(initialStylistId);
      if (firebaseUser?.displayName && !customerName) {
        setCustomerName(firebaseUser.displayName);
      }
      if (firebaseUser?.email && !customerEmail) {
        setCustomerEmail(firebaseUser.email);
      }
      setAddonIds([]);
      setPromoInput('');
      setAppliedPromo(null);
      setPromoFeedback('');
      setConfirmedApt(null);
      setError('');

      const targetSrv = activeServices.find((s) => s.id === (initialServiceId || selectedServiceId)) ?? activeServices[0];
      trackMarketingEvent('begin_checkout', {
        serviceName: targetSrv?.name,
        value: targetSrv?.price ?? 0,
      });
    }
  }, [isOpen, initialServiceId, initialStylistId]);

  if (!isOpen) return null;

  const selectedService = activeServices.find((s) => s.id === selectedServiceId) ?? activeServices[0];
  const recommendedAddons = activeServices
    .filter((s) => s.id !== selectedService.id && s.category !== 'Packages')
    .sort((a, b) => {
      const aPreferred = a.category === 'Grooming' || a.category === 'Scalp & Facial' ? 0 : 1;
      const bPreferred = b.category === 'Grooming' || b.category === 'Scalp & Facial' ? 0 : 1;
      return aPreferred - bPreferred || a.price - b.price;
    })
    .slice(0, 2);

  const selectedAddons = recommendedAddons.filter((s) => addonIds.includes(s.id));
  const subtotal =
    Math.round(selectedService.price) +
    selectedAddons.reduce((sum, item) => sum + Math.round(item.price), 0);

  const activePromoList = (cms.promoCodes ?? []).filter((p) => p.active);
  const validAppliedPromo =
    appliedPromo && appliedPromo.active && subtotal >= appliedPromo.minOrder ? appliedPromo : null;
  const discountAmount = validAppliedPromo
    ? validAppliedPromo.discountType === 'percent'
      ? Math.round((subtotal * Math.min(90, Math.max(0, validAppliedPromo.value))) / 100)
      : Math.min(subtotal, Math.max(0, Math.round(validAppliedPromo.value)))
    : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleApplyPromo = (codeOverride?: string) => {
    const clean = (codeOverride ?? promoInput).trim().toUpperCase();
    if (!clean) {
      setAppliedPromo(null);
      setPromoFeedback('');
      return;
    }
    const found = activePromoList.find((p) => p.code.toUpperCase() === clean);
    if (!found) {
      setAppliedPromo(null);
      setPromoFeedback(
        language === 'bn' ? 'প্রোমো কোডটি সঠিক নয় বা মেয়াদ শেষ।' : 'Invalid or inactive promo code.',
      );
      return;
    }
    if (subtotal < found.minOrder) {
      setAppliedPromo(null);
      setPromoFeedback(
        language === 'bn'
          ? `এই কোডের জন্য ন্যূনতম ${formatBDT(found.minOrder)} অর্ডার প্রয়োজন।`
          : `Minimum booking of ${formatBDT(found.minOrder)} required for ${found.code}.`,
      );
      return;
    }
    setPromoInput(found.code.toUpperCase());
    setAppliedPromo(found);
    setPromoFeedback(
      language === 'bn'
        ? `${found.code} প্রয়োগ হয়েছে!`
        : `${found.code} applied — you save ${found.discountType === 'percent' ? `${found.value}%` : formatBDT(found.value)}.`,
    );
  };

  const bookedSlotsForSelection = new Set([
    ...appointments
      .filter(
        (a) =>
          a.date === selectedDate &&
          a.status !== 'Cancelled' &&
          (selectedStylistId === 'any' ? false : a.stylistId === selectedStylistId),
      )
      .map((a) => a.timeSlot),
    ...reservedSlots
      .filter(
        (s) =>
          s.date === selectedDate &&
          (selectedStylistId === 'any' ? false : s.stylistId === selectedStylistId),
      )
      .map((s) => s.timeSlot),
  ]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setError(language === 'bn' ? 'অনুগ্রহ করে আপনার নাম লিখুন।' : 'Please enter your full name.');
      return;
    }
    if (customerPhone.replace(/\D/g, '').length < 10) {
      setError(
        language === 'bn'
          ? 'সঠিক মোবাইল নম্বর দিন (+880 1XXX-XXXXXX)।'
          : 'Please enter a valid Bangladesh mobile number.',
      );
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      if (firestoreSeeded && !firebaseUser) {
        await signInWithGoogle();
      }
      const created = await createAppointment({
        date: selectedDate,
        timeSlot: selectedSlot,
        customerName,
        customerPhone,
        customerEmail,
        serviceId: selectedService.id,
        addonServiceIds: selectedAddons.map((s) => s.id),
        promoCode: validAppliedPromo?.code,
        stylistId: selectedStylistId,
        paymentMethod,
        notes,
        source: 'Public',
      });
      setConfirmedApt(created);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[94dvh] sm:max-h-[92vh] overflow-y-auto rounded-t-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl flex flex-col">
        <div className="px-gutter-md sm:px-gutter-lg py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm sticky top-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-low z-10">
          <div className="min-w-0">
            <h2
              id="booking-modal-title"
              className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface truncate"
            >
              {step === 4
                ? language === 'bn'
                  ? 'বুকিং নিশ্চিত হয়েছে'
                  : 'Booking confirmed'
                : language === 'bn'
                  ? 'অ্যাপয়েন্টমেন্ট বুক করুন'
                  : 'Book your appointment'}
            </h2>
            {step < 4 && (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {language === 'bn'
                  ? `ধাপ ${step} / ৩ · ${cms.address}`
                  : `Step ${step} of 3 · ${cms.address}`}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-gutter-md sm:p-gutter-lg pb-[calc(1rem+env(safe-area-inset-bottom))] flex flex-col gap-gutter-md sm:gap-gutter-lg">
          {step === 1 && (
            <div className="flex flex-col gap-gutter-md">
              <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                {language === 'bn' ? 'একটি সেবা নির্বাচন করুন' : 'Select a service or package'}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm max-h-[52dvh] sm:max-h-[46vh] overflow-y-auto pr-1">
                {activeServices.map((srv) => {
                  const selected = srv.id === selectedService?.id;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setSelectedServiceId(srv.id)}
                      className={`text-left rounded-md p-3.5 sm:p-gutter-md min-h-[56px] border transition-colors flex flex-col justify-between gap-gutter-xs ${
                        selected
                          ? 'border-champagne-gold bg-light-surface-container-low dark:bg-dark-surface-container ring-1 ring-champagne-gold'
                          : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {language === 'bn' ? srv.nameBn : srv.name}
                        </span>
                        <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums shrink-0">
                          {formatBDT(srv.price)}
                        </span>
                      </div>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {srv.durationMin} min · {srv.category === 'Color Studio' ? 'Hair & Beard Color' : srv.category}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-end pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
                >
                  <span>{language === 'bn' ? 'বারবার ও সময়' : 'Barber & time'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-gutter-md sm:gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <label className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  {language === 'bn' ? 'আপনার বারবার নির্বাচন করুন' : 'Choose your barber'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => setSelectedStylistId('any')}
                    className={`rounded-md p-3 min-h-[56px] border text-left flex flex-col justify-center gap-0.5 transition-colors ${
                      selectedStylistId === 'any'
                        ? 'border-champagne-gold bg-light-surface-container-low dark:bg-dark-surface-container ring-1 ring-champagne-gold'
                        : 'border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {language === 'bn' ? 'যেকোনো উপলব্ধ' : 'Any Available'}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {language === 'bn' ? 'দ্রুততম স্লট' : 'Earliest open chair'}
                    </span>
                  </button>
                  {stylists
                    .filter((s) => s.available)
                    .map((sty) => (
                      <button
                        key={sty.id}
                        type="button"
                        onClick={() => setSelectedStylistId(sty.id)}
                        className={`rounded-md p-3 min-h-[56px] border text-left flex items-center gap-gutter-sm transition-colors ${
                          selectedStylistId === sty.id
                            ? 'border-champagne-gold bg-light-surface-container-low dark:bg-dark-surface-container ring-1 ring-champagne-gold'
                            : 'border-light-outline-variant dark:border-dark-outline-variant'
                        }`}
                      >
                        <SafeImage
                          src={sty.image}
                          alt={sty.name}
                          className="w-10 h-10 rounded object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-title text-body-md font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                            {language === 'bn' ? sty.nameBn : sty.name}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {language === 'bn' ? sty.roleBn : sty.role}
                          </p>
                        </div>
                      </button>
                    ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {language === 'bn' ? 'তারিখ' : 'Preferred date'}
                  </span>
                  <input
                    type="date"
                    min={TODAY_ISO}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="min-h-[44px] rounded px-gutter-md py-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-champagne-gold focus:outline-none"
                  />
                </label>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {language === 'bn' ? 'নির্বাচিত সেবা' : 'Selected service'}
                  </span>
                  <div className="min-h-[44px] rounded px-gutter-md py-2.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
                    <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {language === 'bn' ? selectedService.nameBn : selectedService.name}
                    </span>
                    <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums shrink-0">
                      {formatBDT(selectedService.price)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-light-secondary dark:text-dark-secondary" />
                  {language === 'bn' ? 'সময় স্লট নির্বাচন করুন' : 'Available time slots'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-gutter-xs">
                  {TIME_SLOTS.map((slot) => {
                    const isTaken = bookedSlotsForSelection.has(slot);
                    const isSelected = selectedSlot === slot && !isTaken;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isTaken}
                        onClick={() => setSelectedSlot(slot)}
                        className={`min-h-[44px] px-2 py-2 rounded font-mono text-mono-md tabular-nums whitespace-nowrap border transition-colors ${
                          isTaken
                            ? 'opacity-40 cursor-not-allowed border-light-outline-variant dark:border-dark-outline-variant line-through'
                            : isSelected
                              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                              : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-champagne-gold text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] inline-flex items-center gap-1 px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{language === 'bn' ? 'পেছনে' : 'Back'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
                >
                  <span>{language === 'bn' ? 'আপনার তথ্য দিন' : 'Your details'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <form onSubmit={handleConfirm} className="flex flex-col gap-gutter-md">
              <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {language === 'bn' ? selectedService.nameBn : selectedService.name}
                      {selectedAddons.length > 0 && (
                        <span className="font-body text-body-sm text-light-secondary dark:text-dark-secondary">
                          {' '}
                          + {selectedAddons.map((a) => (language === 'bn' ? a.nameBn : a.name)).join(' + ')}
                        </span>
                      )}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {selectedDate} · {selectedSlot} ·{' '}
                      {selectedStylistId === 'any'
                        ? 'Any Available'
                        : stylists.find((s) => s.id === selectedStylistId)?.name}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    {discountAmount > 0 && (
                      <p className="font-mono text-label-sm line-through text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {formatBDT(subtotal)}
                      </p>
                    )}
                    <span className="font-mono text-title-lg text-light-secondary dark:text-dark-secondary tabular-nums">
                      {formatBDT(finalTotal)}
                    </span>
                  </div>
                </div>

                {/* Recommended Add-ons (Upsell) */}
                {recommendedAddons.length > 0 && (
                  <div className="pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {language === 'bn' ? 'জনপ্রিয় অ্যাড-অন যোগ করুন' : 'Complete your look (optional add-ons)'}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {recommendedAddons.map((addon) => {
                        const checked = addonIds.includes(addon.id);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            onClick={() => toggleAddon(addon.id)}
                            className={`min-h-[40px] px-3 py-2 rounded border text-left flex items-center justify-between gap-2 transition-colors ${
                              checked
                                ? 'border-champagne-gold bg-light-surface-container-lowest dark:bg-dark-surface-container-low ring-1 ring-champagne-gold'
                                : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/60 dark:bg-dark-surface-container-low/50 hover:border-champagne-gold'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5 font-label text-label-sm truncate">
                              {checked ? (
                                <Check className="w-3.5 h-3.5 text-light-secondary dark:text-dark-secondary shrink-0" />
                              ) : (
                                <Plus className="w-3.5 h-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
                              )}
                              <span className="truncate">{language === 'bn' ? addon.nameBn : addon.name}</span>
                            </span>
                            <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums shrink-0">
                              +{formatBDT(addon.price)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Promo Code Input */}
                {activePromoList.length > 0 && (
                  <div className="pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1 min-w-0">
                        <Tag className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                          placeholder={language === 'bn' ? 'প্রোমো কোড (যেমন WELCOME15)' : 'Promo code (e.g. WELCOME15)'}
                          className="w-full min-h-[38px] pl-8 pr-2.5 py-1.5 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm uppercase"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="min-h-[38px] px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-sm hover:border-champagne-gold shrink-0"
                      >
                        {language === 'bn' ? 'প্রয়োগ' : 'Apply'}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {activePromoList.slice(0, 2).map((promo) => (
                          <button
                            key={promo.code}
                            type="button"
                            onClick={() => handleApplyPromo(promo.code)}
                            className="font-mono text-[11px] text-light-secondary dark:text-dark-secondary hover:underline"
                          >
                            Use {promo.code} ({promo.discountType === 'percent' ? `${promo.value}% off` : `${formatBDT(promo.value)} off`})
                          </button>
                        ))}
                      </div>
                      {promoFeedback && (
                        <span
                          className={`font-body text-label-sm ${
                            validAppliedPromo
                              ? 'text-light-success dark:text-dark-success'
                              : 'text-light-error dark:text-dark-error'
                          }`}
                        >
                          {promoFeedback}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded px-gutter-md py-2.5 bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-body text-body-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    {language === 'bn' ? 'পূর্ণ নাম *' : 'Full name *'}
                  </span>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Tanvir Rahim"
                    className="min-h-[44px] rounded px-gutter-md py-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-champagne-gold focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {language === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile number *'}
                  </span>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+880 1711-000000"
                    className="min-h-[44px] rounded px-gutter-md py-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-mono text-light-on-surface dark:text-dark-on-surface focus:border-champagne-gold focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {language === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (optional)'}
                  </span>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="min-h-[44px] rounded px-gutter-md py-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-champagne-gold focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {language === 'bn' ? 'বিশেষ অনুরোধ' : 'Styling notes (optional)'}
                  </span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Fade preference, beard style, hair serum..."
                    className="min-h-[44px] rounded px-gutter-md py-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-champagne-gold focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5" />
                  {language === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Checkout preference'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-xs">
                  {(['Studio', 'bKash', 'Nagad', 'Card'] as PaymentMethod[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`min-h-[44px] px-3 py-2 rounded border font-label text-label-md transition-colors ${
                        paymentMethod === m
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                          : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {m === 'Studio' ? (language === 'bn' ? 'স্টুডিওতে পেমেন্ট' : 'Pay at Studio') : m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[44px] inline-flex items-center gap-1 px-gutter-md py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{language === 'bn' ? 'পেছনে' : 'Back'}</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-50"
                >
                  <CalendarCheck className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {submitting
                      ? 'Confirming...'
                      : firestoreSeeded && !firebaseUser
                        ? 'Verify with Google & book'
                        : language === 'bn'
                          ? 'বুকিং নিশ্চিত করুন'
                          : 'Confirm booking'}
                  </span>
                </button>
              </div>
            </form>
          )}

          {step === 4 && confirmedApt && (
            <div className="flex flex-col items-center text-center gap-gutter-md py-gutter-sm sm:py-gutter-md">
              <div className="w-12 h-12 rounded-full bg-light-success/15 text-light-success dark:text-dark-success inline-flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <div>
                <p className="font-mono text-title-lg text-light-secondary dark:text-dark-secondary tabular-nums">
                  {confirmedApt.ref}
                </p>
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface mt-1">
                  {language === 'bn'
                    ? 'আপনার আসনটি সংরক্ষিত হয়েছে'
                    : 'Your chair is reserved'}
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {confirmedApt.serviceName} · {confirmedApt.stylistName} · {confirmedApt.date} at{' '}
                  {confirmedApt.timeSlot}
                </p>
              </div>

              <div className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md text-left grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <div>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Status
                  </span>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {confirmedApt.status} · {confirmedApt.paymentStatus}
                  </p>
                </div>
                <div className="sm:text-right">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Total
                  </span>
                  <p className="font-mono text-title-md text-light-secondary dark:text-dark-secondary tabular-nums">
                    {formatBDT(confirmedApt.totalAmount)} ({confirmedApt.paymentMethod})
                  </p>
                  {confirmedApt.promoCode && confirmedApt.discountAmount ? (
                    <p className="font-label text-label-sm text-light-success dark:text-dark-success">
                      Saved {formatBDT(confirmedApt.discountAmount)} with {confirmedApt.promoCode}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="w-full flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-gutter-sm pt-gutter-sm">
                {(cms.googleReviewUrl || cms.googleMapsUrl) && (
                  <a
                    href={cms.googleReviewUrl || cms.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-champagne-gold"
                  >
                    <Star className="w-4 h-4 text-champagne-gold shrink-0" aria-hidden="true" />
                    <span>{language === 'bn' ? 'Google রিভিউ দিন' : 'Google Review'}</span>
                  </a>
                )}
                {cms.googleMapsUrl && (
                  <a
                    href={cms.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:border-champagne-gold"
                  >
                    <MapPin className="w-4 h-4 text-light-secondary dark:text-dark-secondary" aria-hidden="true" />
                    <span>{language === 'bn' ? 'দিকনির্দেশনা' : 'Directions'}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                  </a>
                )}
                {onOpenManage && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenManage(confirmedApt.ref);
                    }}
                    className="w-full sm:w-auto min-h-[44px] px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    {language === 'bn' ? 'বুকিং পরিচালনা' : 'Manage booking'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto min-h-[44px] px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
                >
                  {language === 'bn' ? 'সম্পন্ন' : 'Done'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
