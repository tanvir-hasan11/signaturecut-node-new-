import React from 'react';
import { createPortal } from 'react-dom';
import { MessageCircle, Printer, X } from 'lucide-react';
import { DEFAULT_LOGO_IMAGE } from '../../data/initialData';
import { formatBDT } from '../../data/translations';
import { CmsConfig, PosTransaction } from '../../types/salon';

export function normalizeBdPhoneForWhatsApp(phone?: string): string | null {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits || digits.length < 10) return null;
  if (digits.startsWith('880') && digits.length >= 13) return digits;
  if (digits.startsWith('01') && digits.length === 11) return `88${digits}`;
  if (digits.startsWith('1') && digits.length === 10) return `880${digits}`;
  return digits.length >= 11 ? digits : null;
}

export function buildWhatsAppInvoiceUrl(tx: PosTransaction, cms: CmsConfig): string {
  const lines = [
    `*${cms.studioName} — Gentlemen's Grooming Lounge*`,
    `Receipt: *${tx.receiptNo}*`,
    `Date: ${tx.date} · ${tx.time}`,
    `Customer: ${tx.customerName}`,
    `Barber: ${tx.staffName}`,
    ...(tx.appointmentRef ? [`Booking Ref: ${tx.appointmentRef}`] : []),
    `----------------------------`,
    ...tx.items.map(
      (item) =>
        `• ${item.name} (${item.qty}x) — ${formatBDT(item.unitPrice * item.qty)}`,
    ),
    `----------------------------`,
    `Subtotal: ${formatBDT(tx.subtotal)}`,
    ...(tx.discount > 0 ? [`Discount: -${formatBDT(tx.discount)}`] : []),
    `*Total: ${formatBDT(tx.total)}*`,
    `Paid (${tx.method}): ${formatBDT(tx.paidAmount)}`,
    ...(tx.dueAmount > 0 ? [`Balance Due: ${formatBDT(tx.dueAmount)}`] : [`Status: PAID`]),
    ``,
    `${cms.address} · ${cms.phone}`,
    ...(cms.googleReviewUrl || cms.googleMapsUrl
      ? [`Loved your cut? Leave a 5-star Google review: ${cms.googleReviewUrl || cms.googleMapsUrl}`]
      : []),
    `Thank you for grooming with ${cms.studioName}!`,
  ];

  const encoded = encodeURIComponent(lines.join('\n'));
  const waPhone = normalizeBdPhoneForWhatsApp(tx.customerPhone);
  return waPhone ? `https://wa.me/${waPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

interface InvoiceModalProps {
  invoice: PosTransaction | null;
  cms: CmsConfig;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ invoice, cms, onClose }) => {
  if (!invoice) return null;

  const whatsappHref = buildWhatsAppInvoiceUrl(invoice, cms);
  const hasCustomerWhatsApp = Boolean(normalizeBdPhoneForWhatsApp(invoice.customerPhone));

  const modalContent = (
    <div
      className="invoice-print-portal fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-gutter-md bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="invoice-print-dialog w-full max-w-md max-h-[94dvh] sm:max-h-[92vh] overflow-y-auto rounded-t-xl sm:rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl flex flex-col">
        {/* Top Modal Header (hidden on print) */}
        <div className="no-print px-gutter-md py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 sticky top-0 bg-light-surface-container-lowest dark:bg-dark-surface-container-low z-10">
          <div className="min-w-0">
            <h2 id="invoice-modal-title" className="font-title text-title-md truncate">
              Invoice Preview · {invoice.receiptNo}
            </h2>
            <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              Print receipt or send directly via WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice preview"
            className="w-10 h-10 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Crisp White Printable Invoice Sheet */}
        <div className="p-gutter-md bg-neutral-100/70 dark:bg-dark-surface-container/60">
          <div
            id="printable-invoice-sheet"
            className="mx-auto max-w-sm rounded-md bg-white text-neutral-900 border border-neutral-200 p-5 shadow-xs flex flex-col gap-3.5"
          >
            {/* Brand Header */}
            <div className="flex flex-col items-center text-center gap-1 pb-3 border-b border-dashed border-neutral-300">
              <img
                src={cms.logoImage || DEFAULT_LOGO_IMAGE}
                alt={cms.studioName}
                className="h-11 w-auto object-contain mb-0.5"
              />
              <p className="font-title text-base font-bold tracking-tight text-neutral-900">
                {cms.studioName}
              </p>
              <p className="font-label text-[11px] uppercase tracking-wider text-amber-800">
                Gentlemen&apos;s Grooming &amp; Lifestyle Salon
              </p>
              <p className="font-body text-xs text-neutral-600">{cms.address}</p>
              <p className="font-mono text-xs text-neutral-700">
                {cms.phone} · {cms.email}
              </p>
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 gap-y-1.5 text-xs pb-3 border-b border-dashed border-neutral-300">
              <div>
                <span className="text-neutral-500 block">Receipt No</span>
                <span className="font-mono font-semibold text-neutral-900">
                  {invoice.receiptNo}
                </span>
              </div>
              <div className="text-right">
                <span className="text-neutral-500 block">Date &amp; Time</span>
                <span className="font-mono text-neutral-900">
                  {invoice.date} · {invoice.time}
                </span>
              </div>
              <div>
                <span className="text-neutral-500 block">Customer</span>
                <span className="font-semibold text-neutral-900">{invoice.customerName}</span>
                {invoice.customerPhone && (
                  <span className="font-mono text-[11px] text-neutral-600 block">
                    {invoice.customerPhone}
                  </span>
                )}
              </div>
              <div className="text-right">
                <span className="text-neutral-500 block">Barber</span>
                <span className="font-medium text-neutral-900">{invoice.staffName}</span>
                {invoice.appointmentRef && (
                  <span className="font-mono text-[11px] text-amber-800 block">
                    Ref: {invoice.appointmentRef}
                  </span>
                )}
              </div>
            </div>

            {/* Items Table */}
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-neutral-300 text-neutral-500">
                  <th className="py-1.5 text-left font-medium">Service / Item</th>
                  <th className="py-1.5 text-center font-medium">Qty</th>
                  <th className="py-1.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {invoice.items.map((item) => (
                  <tr key={`${item.type}-${item.id}`}>
                    <td className="py-2 pr-2">
                      <p className="font-medium text-neutral-900">{item.name}</p>
                      <p className="font-mono text-[11px] text-neutral-500">
                        {formatBDT(item.unitPrice)} each
                      </p>
                    </td>
                    <td className="py-2 text-center font-mono tabular-nums text-neutral-800">
                      {item.qty}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums font-medium text-neutral-900">
                      {formatBDT(item.unitPrice * item.qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals Breakdown */}
            <div className="pt-2.5 border-t border-dashed border-neutral-300 flex flex-col gap-1 text-xs">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatBDT(invoice.subtotal)}</span>
              </div>
              {invoice.discount > 0 && (
                <div className="flex justify-between text-neutral-600">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">-{formatBDT(invoice.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-neutral-900 pt-1.5 border-t border-neutral-300">
                <span>Total Payable</span>
                <span className="font-mono tabular-nums">{formatBDT(invoice.total)}</span>
              </div>
              <div className="flex justify-between text-neutral-700 pt-0.5">
                <span>Paid ({invoice.method})</span>
                <span className="font-mono tabular-nums font-medium">
                  {formatBDT(invoice.paidAmount)}
                </span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Status</span>
                <span
                  className={`font-mono ${
                    invoice.dueAmount === 0 ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {invoice.dueAmount === 0 ? 'PAID IN FULL' : `DUE ${formatBDT(invoice.dueAmount)}`}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-dashed border-neutral-300 text-center flex flex-col gap-0.5">
              <p className="text-[11px] font-medium text-neutral-700">
                100% UV-Sterilized Kit · Fresh Blade Guarantee
              </p>
              <p className="text-[11px] text-neutral-500">
                Thank you for grooming with {cms.studioName}.
              </p>
              {(cms.googleReviewUrl || cms.googleMapsUrl) && (
                <p className="text-[10px] text-amber-800 pt-0.5">
                  Loved your visit? Rate us 5 stars on Google Maps!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons (hidden on print) */}
        <div className="no-print px-gutter-md py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row gap-2 bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-emerald-700 text-white font-label text-label-md hover:bg-emerald-800 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{hasCustomerWhatsApp ? 'Send on WhatsApp' : 'Share via WhatsApp'}</span>
          </a>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
