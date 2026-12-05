import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  Receipt,
  Scissors,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { formatBDT } from '../../data/translations';
import { Appointment, PaymentMethod, PosTransaction, ServiceCategory } from '../../types/salon';
import { InvoiceModal, buildWhatsAppInvoiceUrl } from './InvoiceModal';

interface PosModuleProps {
  preloadedAppointment?: Appointment | null;
  onClearPreloaded: () => void;
}

type MobilePosTab = 'catalog' | 'checkout' | 'invoices';
type CatalogFilter = 'All' | ServiceCategory | 'Retail';

const CATALOG_FILTERS: Array<{ value: CatalogFilter; label: string }> = [
  { value: 'All', label: 'All' },
  { value: 'Haircut & Styling', label: 'Haircut & Styling' },
  { value: 'Grooming', label: 'Beard & Shave' },
  { value: 'Scalp & Facial', label: 'Facial & Scalp' },
  { value: 'Color Studio', label: 'Hair & Beard Color' },
  { value: 'Packages', label: 'Groom Packages' },
  { value: 'Retail', label: 'Grooming Retail' },
];

export const PosModule: React.FC<PosModuleProps> = ({
  preloadedAppointment,
  onClearPreloaded,
}) => {
  const { services, inventory, transactions, recordPosTransaction, adminUser, stylists, cms } =
    useSalon();
  const retailProducts = useMemo(
    () => inventory.filter((i) => i.category === 'Retail' && i.retailPrice),
    [inventory],
  );

  const [mobileTab, setMobileTab] = useState<MobilePosTab>('catalog');
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('All');
  const [catalogSearch, setCatalogSearch] = useState('');

  const [customerName, setCustomerName] = useState('Walk-in Guest');
  const [customerPhone, setCustomerPhone] = useState('+880 17');
  const [appointmentRef, setAppointmentRef] = useState<string | undefined>(undefined);
  const [staffName, setStaffName] = useState(stylists[0]?.name ?? 'Jibon Sharma');
  const [cart, setCart] = useState<PosTransaction['items']>([]);
  const [discount, setDiscount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [lastReceipt, setLastReceipt] = useState<PosTransaction | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<PosTransaction | null>(null);

  const subtotal = cart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const safeDiscount = Math.min(subtotal, Math.max(0, Math.round(discount)));
  const total = Math.max(0, subtotal - safeDiscount);
  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);
  const duePreview = Math.max(0, total - Math.max(0, Math.round(paidAmount)));

  useEffect(() => {
    if (preloadedAppointment) {
      const srv = services.find((s) => s.id === preloadedAppointment.serviceId);
      const unitPrice = Math.round(srv?.price ?? preloadedAppointment.totalAmount);
      setCustomerName(preloadedAppointment.customerName);
      setCustomerPhone(preloadedAppointment.customerPhone);
      setAppointmentRef(preloadedAppointment.ref);
      setStaffName(preloadedAppointment.stylistName);
      setCart([
        {
          id: preloadedAppointment.serviceId,
          name: preloadedAppointment.serviceName,
          type: 'service',
          qty: 1,
          unitPrice,
        },
      ]);
      setDiscount(0);
      setPaidAmount(unitPrice);
      setMobileTab('checkout');
      onClearPreloaded();
    }
  }, [preloadedAppointment, services, onClearPreloaded]);

  useEffect(() => {
    setPaidAmount(total);
  }, [total]);

  useEffect(() => {
    if (!staffName && stylists[0]?.name) {
      setStaffName(stylists[0].name);
    }
  }, [stylists, staffName]);

  const filteredServices = useMemo(() => {
    if (catalogFilter === 'Retail') return [];
    const q = catalogSearch.trim().toLowerCase();
    return services
      .filter((s) => s.active)
      .filter((s) => (catalogFilter === 'All' ? true : s.category === catalogFilter))
      .filter((s) => {
        if (!q) return true;
        return (
          s.name.toLowerCase().includes(q) ||
          s.nameBn.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
        );
      });
  }, [services, catalogFilter, catalogSearch]);

  const filteredRetail = useMemo(() => {
    if (catalogFilter !== 'All' && catalogFilter !== 'Retail') return [];
    const q = catalogSearch.trim().toLowerCase();
    return retailProducts.filter((p) => {
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    });
  }, [retailProducts, catalogFilter, catalogSearch]);

  const getCartQty = (id: string) => cart.find((i) => i.id === id)?.qty ?? 0;

  const addItem = (item: {
    id: string;
    name: string;
    type: 'service' | 'product';
    unitPrice: number;
  }) => {
    const cleanPrice = Math.max(0, Math.round(item.unitPrice));
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, unitPrice: cleanPrice, qty: 1 }];
    });
  };

  const updateItemQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const removeItem = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setDiscount(0);
    setAppointmentRef(undefined);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const cleanPaid = Math.min(total, Math.max(0, Math.round(paidAmount)));
    const tx = recordPosTransaction({
      customerName: customerName.trim() || 'Walk-in Guest',
      customerPhone: customerPhone.trim() || '+880 17',
      appointmentRef,
      items: cart,
      discount: safeDiscount,
      paidAmount: cleanPaid,
      method,
      staffName: staffName || adminUser?.name || stylists[0]?.name || 'Jibon Sharma',
    });
    setLastReceipt(tx);
    setPreviewInvoice(tx);
    setCart([]);
    setAppointmentRef(undefined);
    setDiscount(0);
    setCustomerName('Walk-in Guest');
    setCustomerPhone('+880 17');
  };

  return (
    <div className="flex flex-col gap-gutter-md min-w-0">
      {/* Mobile Quick Section Switcher — Keeps Checkout 1 Tap Away */}
      <div
        role="tablist"
        aria-label="POS mobile sections"
        className="lg:hidden sticky top-14 z-20 -mx-3 px-3 py-2 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-3 gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'catalog'}
          onClick={() => setMobileTab('catalog')}
          className={`min-h-[42px] px-2 rounded font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors ${
            mobileTab === 'catalog'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          <Scissors className="w-3.5 h-3.5 shrink-0" />
          <span>Catalog</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'checkout'}
          onClick={() => setMobileTab('checkout')}
          className={`min-h-[42px] px-2 rounded font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors ${
            mobileTab === 'checkout'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          <Receipt className="w-3.5 h-3.5 shrink-0" />
          <span>Checkout</span>
          {cartCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-champagne-gold text-neutral-900 font-mono text-[10px] leading-none tabular-nums">
              {cartCount}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'invoices'}
          onClick={() => setMobileTab('invoices')}
          className={`min-h-[42px] px-2 rounded font-label text-label-sm inline-flex items-center justify-center gap-1.5 transition-colors ${
            mobileTab === 'invoices'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span>Invoices ({transactions.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md sm:gap-gutter-lg items-start">
        {/* Left Catalog & Recent Invoices */}
        <div
          className={`lg:col-span-7 flex flex-col gap-gutter-md sm:gap-gutter-lg min-w-0 ${
            mobileTab === 'checkout' ? 'hidden lg:flex' : 'flex'
          } ${mobileTab === 'catalog' && cart.length > 0 ? 'pb-20 lg:pb-0' : ''}`}
        >
          {/* Catalog Card */}
          <div
            className={`rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex-col gap-gutter-md ${
              mobileTab === 'invoices' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-md">Gents Grooming &amp; Retail Catalog</h2>
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Tap any service or retail item to add to ticket
                </p>
              </div>
              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search cut, beard, wax..."
                  className="w-full min-h-[40px] rounded pl-9 pr-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:border-champagne-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {CATALOG_FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setCatalogFilter(f.value)}
                  className={`min-h-[36px] px-3 py-1 rounded font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                    catalogFilter === f.value
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredServices.length > 0 && (
              <div className="flex flex-col gap-2">
                <h3 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Salon Services ({filteredServices.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredServices.map((srv) => {
                    const qtyInCart = getCartQty(srv.id);
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() =>
                          addItem({
                            id: srv.id,
                            name: srv.name,
                            type: 'service',
                            unitPrice: srv.price,
                          })
                        }
                        className={`min-h-[52px] text-left rounded px-3 py-2 border transition-colors flex items-center justify-between gap-2 ${
                          qtyInCart > 0
                            ? 'border-champagne-gold bg-light-surface-container-low dark:bg-dark-surface-container'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-champagne-gold'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-body text-body-sm font-medium truncate">{srv.name}</p>
                          <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                            {srv.durationMin} min ·{' '}
                            {srv.category === 'Color Studio' ? 'Hair & Beard Color' : srv.category}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {qtyInCart > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-champagne-gold text-neutral-900 font-mono text-[11px] font-semibold tabular-nums">
                              ×{qtyInCart}
                            </span>
                          )}
                          <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums">
                            {formatBDT(srv.price)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {filteredRetail.length > 0 && (
              <div className="flex flex-col gap-2 pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <h3 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Grooming Shelf Products ({filteredRetail.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredRetail.map((prod) => {
                    const qtyInCart = getCartQty(prod.id);
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() =>
                          addItem({
                            id: prod.id,
                            name: prod.name,
                            type: 'product',
                            unitPrice: prod.retailPrice || 0,
                          })
                        }
                        className={`min-h-[52px] text-left rounded px-3 py-2 border transition-colors flex items-center justify-between gap-2 ${
                          qtyInCart > 0
                            ? 'border-champagne-gold bg-light-surface-container-low dark:bg-dark-surface-container'
                            : 'border-light-outline-variant dark:border-dark-outline-variant hover:border-champagne-gold'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-body text-body-sm font-medium truncate">{prod.name}</p>
                          <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Stock: {prod.stock}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {qtyInCart > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-champagne-gold text-neutral-900 font-mono text-[11px] font-semibold tabular-nums">
                              ×{qtyInCart}
                            </span>
                          )}
                          <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums">
                            {formatBDT(prod.retailPrice || 0)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {filteredServices.length === 0 && filteredRetail.length === 0 && (
              <p className="py-6 text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No matching services or grooming products found.
              </p>
            )}
          </div>

          {/* Recent Invoices Ledger */}
          <div
            className={`rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex-col ${
              mobileTab === 'catalog' ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="px-gutter-md py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
              <h3 className="font-title text-title-md">Recent Invoices</h3>
              <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary">
                {transactions.length} receipts
              </span>
            </div>
            {transactions.length === 0 ? (
              <p className="px-gutter-md py-6 text-center font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No invoices recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {transactions.slice(0, 12).map((tx) => (
                  <div
                    key={tx.id}
                    className="px-gutter-md py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono text-mono-md font-medium">
                          {tx.receiptNo} · {tx.customerName}
                        </span>
                        <span
                          className={`font-label text-label-sm ${
                            tx.dueAmount === 0
                              ? 'text-light-success dark:text-dark-success'
                              : 'text-light-secondary dark:text-dark-secondary'
                          }`}
                        >
                          {tx.dueAmount === 0 ? 'Paid' : `Due ${formatBDT(tx.dueAmount)}`}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {tx.date} · {tx.time} · Barber: {tx.staffName} · {tx.method}
                      </p>
                      <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {tx.items.map((i) => `${i.name} (${i.qty}x)`).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      <span className="font-mono text-mono-md font-semibold tabular-nums">
                        {formatBDT(tx.total)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewInvoice(tx)}
                          className="min-h-[38px] px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant hover:border-champagne-gold inline-flex items-center gap-1.5 font-label text-label-sm"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print</span>
                        </button>
                        <a
                          href={buildWhatsAppInvoiceUrl(tx, cms)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] px-2.5 py-1.5 rounded bg-emerald-700 text-white hover:bg-emerald-800 inline-flex items-center gap-1.5 font-label text-label-sm transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right POS Checkout Ticket (1 tap on Mobile, Sticky Right Column on Desktop) */}
        <div
          className={`lg:col-span-5 lg:sticky lg:top-20 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex-col gap-gutter-md min-w-0 ${
            mobileTab === 'checkout' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg flex items-center gap-2">
              <Receipt className="w-4 h-4 text-light-secondary dark:text-dark-secondary" />
              <span>POS Checkout</span>
            </h2>
            <div className="flex items-center gap-2 shrink-0">
              {appointmentRef && (
                <span className="font-mono text-label-sm px-2 py-0.5 rounded bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container">
                  {appointmentRef}
                </span>
              )}
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="font-label text-label-sm text-light-error dark:text-dark-error hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Customer Name
              </span>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in Guest"
                className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Mobile (WhatsApp receipt)
              </span>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+880 1..."
                className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Attending Barber
            </span>
            <select
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            >
              {stylists.map((sty) => (
                <option key={sty.id} value={sty.name}>
                  {sty.name} ({sty.role})
                </option>
              ))}
              {staffName && !stylists.some((s) => s.name === staffName) && (
                <option value={staffName}>{staffName}</option>
              )}
            </select>
          </label>

          {/* Cart Items */}
          <div className="border-y border-light-outline-variant dark:border-dark-outline-variant py-gutter-sm flex flex-col gap-2 min-h-[110px]">
            {cart.length === 0 ? (
              <div className="text-center py-5 flex flex-col items-center gap-2">
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Select services or grooming products to build an invoice.
                </p>
                <button
                  type="button"
                  onClick={() => setMobileTab('catalog')}
                  className="lg:hidden min-h-[40px] px-4 py-1.5 rounded border border-champagne-gold font-label text-label-md text-light-secondary dark:text-dark-secondary"
                >
                  Browse Catalog
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 py-1">
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-sm font-medium truncate">{item.name}</p>
                    <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatBDT(item.unitPrice)} each
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="inline-flex items-center rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
                      <button
                        type="button"
                        onClick={() => updateItemQty(item.id, -1)}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="w-8 h-8 inline-flex items-center justify-center hover:opacity-75"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center font-mono text-label-md tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateItemQty(item.id, 1)}
                        aria-label={`Increase ${item.name} quantity`}
                        className="w-8 h-8 inline-flex items-center justify-center hover:opacity-75"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-mono text-mono-md tabular-nums min-w-[60px] text-right">
                      {formatBDT(item.qty * item.unitPrice)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="w-8 h-8 inline-flex items-center justify-center rounded text-light-error dark:text-dark-error hover:bg-light-error-container/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-col gap-gutter-sm text-body-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatBDT(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Discount (BDT)</span>
              <input
                type="number"
                min={0}
                max={subtotal}
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))}
                className="w-28 min-h-[40px] text-right rounded px-2.5 py-1 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono"
              />
            </div>
            <div className="flex justify-between font-title text-title-md pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
              <span>Total Payable</span>
              <span className="font-mono text-light-secondary dark:text-dark-secondary tabular-nums">
                {formatBDT(total)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
            {(['Cash', 'bKash', 'Nagad', 'Card', 'Studio'] as PaymentMethod[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`min-h-[42px] py-1.5 px-1 rounded border font-label text-label-sm transition-colors ${
                  method === m
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 text-body-sm">
            <div>
              <span>Amount Collected</span>
              {duePreview > 0 && (
                <p className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary">
                  Balance Due: {formatBDT(duePreview)}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {total > 0 && paidAmount !== total && (
                <button
                  type="button"
                  onClick={() => setPaidAmount(total)}
                  className="min-h-[40px] px-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                >
                  Full
                </button>
              )}
              <input
                type="number"
                min={0}
                max={total}
                value={paidAmount}
                onChange={(e) => setPaidAmount(Math.max(0, Number(e.target.value) || 0))}
                className="w-28 min-h-[40px] text-right rounded px-2.5 py-1 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full min-h-[46px] py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Complete &amp; Issue Receipt</span>
          </button>

          {lastReceipt && (
            <div className="rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-champagne-gold/60 p-gutter-md flex flex-col gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <Check className="w-4 h-4 text-light-success dark:text-dark-success shrink-0" />
                <div className="min-w-0">
                  <p className="font-mono text-label-md">{lastReceipt.receiptNo} issued</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {lastReceipt.customerName} · {formatBDT(lastReceipt.paidAmount)} via{' '}
                    {lastReceipt.method}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewInvoice(lastReceipt)}
                  className="min-h-[40px] px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center gap-1.5 font-label text-label-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Invoice</span>
                </button>
                <a
                  href={buildWhatsAppInvoiceUrl(lastReceipt, cms)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3 py-1.5 rounded bg-emerald-700 text-white hover:bg-emerald-800 inline-flex items-center justify-center gap-1.5 font-label text-label-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Mobile Cart Bar — Sits Directly Above Mobile Admin Bottom Nav */}
      {mobileTab === 'catalog' && cart.length > 0 && (
        <div className="lg:hidden fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] inset-x-0 z-30 px-3 py-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-t border-champagne-gold/40 shadow-lg flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-label-sm opacity-85">
              {cartCount} {cartCount === 1 ? 'item' : 'items'} selected
            </p>
            <p className="font-mono text-title-md font-bold tabular-nums">
              {formatBDT(total)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileTab('checkout')}
            className="min-h-[42px] px-4 py-2 rounded bg-champagne-gold text-neutral-900 font-label text-label-md font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <span>Go to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <InvoiceModal
        invoice={previewInvoice}
        cms={cms}
        onClose={() => setPreviewInvoice(null)}
      />
    </div>
  );
};
