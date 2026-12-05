import React, { useMemo, useState } from 'react';
import { Check, Plus, Receipt, Search, X } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { TIME_SLOTS, TODAY_ISO } from '../../data/initialData';
import { formatBDT } from '../../data/translations';
import { Appointment, AppointmentStatus, PaymentMethod } from '../../types/salon';

export const AppointmentsModule: React.FC<{
  onSendToPos: (apt: Appointment) => void;
  onOpenNewModal: () => void;
}> = ({ onSendToPos, onOpenNewModal }) => {
  const { appointments, updateAppointmentStatus } = useSalon();
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    return appointments
      .filter((a) => (statusFilter === 'All' ? true : a.status === statusFilter))
      .filter((a) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          a.ref.toLowerCase().includes(q) ||
          a.customerName.toLowerCase().includes(q) ||
          a.customerPhone.includes(q) ||
          a.serviceName.toLowerCase().includes(q)
        );
      });
  }, [appointments, statusFilter, query]);

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 md:pb-0 md:flex-wrap">
          {(['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === st
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ref, guest, phone..."
              className="w-full min-h-[44px] sm:min-h-[40px] rounded pl-9 pr-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-champagne-gold focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={onOpenNewModal}
            className="min-h-[44px] sm:min-h-[40px] inline-flex items-center gap-1 px-3.5 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {/* Mobile Appointment Cards */}
      <div className="md:hidden flex flex-col gap-3">
        {rows.map((apt) => (
          <article
            key={apt.id}
            className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                  {apt.ref} · {apt.date} · {apt.timeSlot}
                </p>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {apt.customerName}
                </h3>
                <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {apt.customerPhone}
                </p>
              </div>
              <div className="text-right shrink-0 flex flex-col items-end gap-1">
                <span className="font-mono text-mono-md font-semibold tabular-nums">
                  {formatBDT(apt.totalAmount)}
                </span>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full font-label text-label-sm ${
                    apt.status === 'Confirmed'
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                      : apt.status === 'Completed'
                        ? 'bg-light-success/15 text-light-success dark:text-dark-success'
                        : apt.status === 'Cancelled'
                          ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  {apt.status}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <span className="truncate">{apt.serviceName} · {apt.stylistName}</span>
              <span className="font-label text-label-sm shrink-0 ml-2">{apt.source}</span>
            </div>

            {(apt.status === 'Pending' || apt.status === 'Confirmed') && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {apt.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                    className="flex-1 min-h-[42px] px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSendToPos(apt)}
                  className="flex-1 min-h-[42px] px-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md inline-flex items-center justify-center gap-1"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Checkout</span>
                </button>
                <button
                  type="button"
                  onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                  className="min-h-[42px] px-3 rounded border border-light-error/40 text-light-error dark:text-dark-error font-label text-label-md"
                >
                  Cancel
                </button>
              </div>
            )}
          </article>
        ))}
        {rows.length === 0 && (
          <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No appointments match your filter.
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Ref</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Date &amp; Time</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Customer</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Service · Stylist</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Source</th>
              <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Status</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Total</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {rows.map((apt) => (
              <tr key={apt.id}>
                <td className="px-gutter-md py-3 font-mono text-mono-md">{apt.ref}</td>
                <td className="px-gutter-md py-3 font-mono text-mono-md tabular-nums whitespace-nowrap">
                  {apt.date} · {apt.timeSlot}
                </td>
                <td className="px-gutter-md py-3">
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {apt.customerName}
                  </p>
                  <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {apt.customerPhone}
                  </p>
                </td>
                <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {apt.serviceName} · {apt.stylistName}
                </td>
                <td className="px-gutter-md py-3 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {apt.source}
                </td>
                <td className="px-gutter-md py-3">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      apt.status === 'Confirmed'
                        ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        : apt.status === 'Completed'
                          ? 'bg-light-success/15 text-light-success dark:text-dark-success'
                          : apt.status === 'Cancelled'
                            ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {apt.status}
                  </span>
                </td>
                <td className="px-gutter-md py-3 text-right font-mono text-mono-md tabular-nums">
                  {formatBDT(apt.totalAmount)}
                </td>
                <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    {apt.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                        className="px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-champagne-gold"
                      >
                        <Check className="w-3.5 h-3.5 inline mr-0.5" />
                        Confirm
                      </button>
                    )}
                    {(apt.status === 'Pending' || apt.status === 'Confirmed') && (
                      <>
                        <button
                          type="button"
                          onClick={() => onSendToPos(apt)}
                          className="px-2 py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm"
                        >
                          <Receipt className="w-3.5 h-3.5 inline mr-1" />
                          Checkout
                        </button>
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(apt.id, 'Cancelled')}
                          className="px-2 py-1 rounded border border-light-error/40 text-light-error dark:text-dark-error font-label text-label-sm"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const CalendarModule: React.FC<{
  onBookSlot: (stylistId: string, timeSlot: string, date: string) => void;
}> = ({ onBookSlot }) => {
  const { stylists, appointments } = useSalon();
  const [selectedDate, setSelectedDate] = useState(TODAY_ISO);
  const [activeStylistId, setActiveStylistId] = useState(stylists[0]?.id ?? '');

  React.useEffect(() => {
    if (!activeStylistId && stylists[0]) {
      setActiveStylistId(stylists[0].id);
    }
  }, [stylists, activeStylistId]);

  const dayApts = appointments.filter(
    (a) => a.date === selectedDate && a.status !== 'Cancelled',
  );

  const selectedStylist = stylists.find((s) => s.id === activeStylistId) ?? stylists[0];

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center justify-between sm:justify-start gap-gutter-sm">
          <label className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Studio Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="min-h-[42px] rounded px-3 py-1.5 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md"
          />
        </div>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Tap any open slot to schedule directly for that stylist
        </span>
      </div>

      {/* Mobile Single-Stylist Schedule */}
      <div className="md:hidden flex flex-col gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {stylists.map((st) => {
            const active = st.id === selectedStylist?.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveStylistId(st.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded font-label text-label-md whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                {st.name}
              </button>
            );
          })}
        </div>

        {selectedStylist && (
          <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {TIME_SLOTS.map((slot) => {
              const found = dayApts.find(
                (a) => a.timeSlot === slot && a.stylistId === selectedStylist.id,
              );
              return (
                <div key={slot} className="p-3 flex items-center gap-3">
                  <span className="w-20 shrink-0 font-mono text-mono-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {slot}
                  </span>
                  {found ? (
                    <div className="flex-1 min-w-0 rounded px-3 py-2 bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 border border-champagne-gold/50">
                      <p className="font-title text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {found.customerName}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {found.serviceName} · {found.status}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onBookSlot(selectedStylist.id, slot, selectedDate)}
                      className="flex-1 min-h-[44px] text-left rounded px-3 py-2 border border-dashed border-light-outline-variant dark:border-dark-outline-variant text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-champagne-gold hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    >
                      + Open slot
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Stylist Matrix */}
      <div className="hidden md:block rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md w-28">Time</th>
              {stylists.map((st) => (
                <th key={st.id} className="px-gutter-md py-3 font-label text-label-md">
                  {st.name}
                  <span className="block font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal">
                    {st.role}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {TIME_SLOTS.map((slot) => (
              <tr key={slot}>
                <td className="px-gutter-md py-2.5 font-mono text-mono-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {slot}
                </td>
                {stylists.map((st) => {
                  const found = dayApts.find(
                    (a) => a.timeSlot === slot && a.stylistId === st.id,
                  );
                  return (
                    <td key={st.id} className="px-gutter-sm py-2">
                      {found ? (
                        <div className="rounded px-2.5 py-1.5 bg-light-secondary-container/70 dark:bg-dark-secondary-container/60 border border-champagne-gold/50">
                          <p className="font-title text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                            {found.customerName}
                          </p>
                          <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {found.serviceName} · {found.status}
                          </p>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onBookSlot(st.id, slot, selectedDate)}
                          className="w-full text-left rounded px-2.5 py-2 border border-dashed border-light-outline-variant dark:border-dark-outline-variant text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-champagne-gold hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                        >
                          + Open
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const NewAppointmentModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  presetStylistId?: string;
  presetSlot?: string;
  presetDate?: string;
}> = ({ isOpen, onClose, presetStylistId, presetSlot, presetDate }) => {
  const { services, stylists, createAppointment } = useSalon();
  const activeServices = services.filter((s) => s.active);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+880 1');
  const [serviceId, setServiceId] = useState(activeServices[0]?.id ?? '');
  const [stylistId, setStylistId] = useState(presetStylistId || stylists[0]?.id || 'any');
  const [date, setDate] = useState(presetDate || TODAY_ISO);
  const [timeSlot, setTimeSlot] = useState(presetSlot || '03:15 PM');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Studio');
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      if (presetStylistId) setStylistId(presetStylistId);
      if (presetSlot) setTimeSlot(presetSlot);
      if (presetDate) setDate(presetDate);
    }
  }, [isOpen, presetStylistId, presetSlot, presetDate]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || submitting) return;
    setSubmitting(true);
    try {
      await createAppointment({
        date,
        timeSlot,
        customerName,
        customerPhone,
        serviceId,
        stylistId,
        paymentMethod,
        source: 'Admin',
      });
      setCustomerName('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl">
        <div className="px-gutter-md sm:px-gutter-lg py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between sticky top-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-low z-10">
          <h2 className="font-title text-title-md sm:text-title-lg">New appointment</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => { void handleSubmit(e); }} className="p-gutter-md sm:p-gutter-lg pb-[calc(1.25rem+env(safe-area-inset-bottom))] flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Customer name</span>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Tariqul Hasan"
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Mobile</span>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-mono"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Service</span>
            <select
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            >
              {activeServices.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({formatBDT(s.price)})
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Stylist</span>
              <select
                value={stylistId}
                onChange={(e) => setStylistId(e.target.value)}
                className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              >
                {stylists.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Payment</span>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              >
                <option value="Studio">Studio</option>
                <option value="bKash">bKash</option>
                <option value="Nagad">Nagad</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Time slot</span>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Create confirmed appointment'}
          </button>
        </form>
      </div>
    </div>
  );
};
