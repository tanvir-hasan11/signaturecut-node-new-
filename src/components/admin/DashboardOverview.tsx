import React from 'react';
import { Check, Receipt, Tag, TrendingUp } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { TODAY_ISO } from '../../data/initialData';
import { copy, formatBDT } from '../../data/translations';
import { Appointment } from '../../types/salon';

interface DashboardOverviewProps {
  onSendToPos: (apt: Appointment) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ onSendToPos }) => {
  const {
    appointments,
    transactions,
    expenses,
    language,
    updateAppointmentStatus,
    setAdminSection,
  } = useSalon();
  const t = copy[language];

  const todayApts = appointments.filter((a) => a.date === TODAY_ISO && a.status !== 'Cancelled');
  const pendingCount = todayApts.filter((a) => a.status === 'Pending').length;
  const confirmedCount = todayApts.filter((a) => a.status === 'Confirmed').length;
  const doneCount = todayApts.filter((a) => a.status === 'Completed').length;

  const todaySalesTotal = transactions
    .filter((tx) => tx.date === TODAY_ISO)
    .reduce((acc, tx) => acc + tx.total, 0);
  const todayCollected = transactions
    .filter((tx) => tx.date === TODAY_ISO)
    .reduce((acc, tx) => acc + tx.paidAmount, 0);
  const todayDue = Math.max(0, todaySalesTotal - todayCollected);

  const monthlyExpensesTotal = expenses.reduce((acc, e) => acc + e.amount, 0);
  const monthlyRevenue = 614350 + todaySalesTotal;
  const estProfit = Math.max(0, monthlyRevenue - monthlyExpensesTotal);

  const upcomingRows = appointments
    .filter((a) => a.status === 'Confirmed' || a.status === 'Pending')
    .slice(0, 6);

  // Campaign Attribution (UTM) & Promo Performance
  const validApts = appointments.filter((a) => a.status !== 'Cancelled');
  const utmStats = validApts.reduce<
    Record<string, { label: string; bookings: number; revenue: number }>
  >((acc, apt) => {
    const key = apt.utmSource
      ? `${apt.utmSource}${apt.utmCampaign ? ` · ${apt.utmCampaign}` : ''}`
      : apt.source === 'Admin'
        ? 'Walk-in / Desk'
        : 'Direct / Organic';
    if (!acc[key]) acc[key] = { label: key, bookings: 0, revenue: 0 };
    acc[key].bookings += 1;
    acc[key].revenue += Math.round(apt.totalAmount);
    return acc;
  }, {});
  const utmRows = Object.values(utmStats)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 4);
  const promoBookings = validApts.filter((a) => Boolean(a.promoCode));
  const promoSavingsTotal = promoBookings.reduce((sum, a) => sum + (a.discountAmount ?? 0), 0);

  return (
    <div className="flex flex-col gap-gutter-md sm:gap-gutter-lg">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-gutter-md">
        <article className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 sm:p-gutter-md flex flex-col gap-1">
          <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.todaysAppointments}
          </span>
          <span className="font-headline text-title-lg sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {todayApts.length}
          </span>
          <span className="font-body text-label-sm sm:text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {pendingCount} pending · {confirmedCount} confirmed · {doneCount} done
          </span>
        </article>

        <article className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 sm:p-gutter-md flex flex-col gap-1">
          <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.todaysSales}
          </span>
          <span className="font-headline text-title-lg sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {formatBDT(todaySalesTotal)}
          </span>
          <span className="font-body text-label-sm sm:text-body-sm text-light-success dark:text-dark-success tabular-nums">
            {formatBDT(todayCollected)} collected · {formatBDT(todayDue)} due
          </span>
        </article>

        <article className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 sm:p-gutter-md flex flex-col gap-1">
          <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.monthlyRevenue}
          </span>
          <span className="font-headline text-title-lg sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {formatBDT(monthlyRevenue)}
          </span>
          <span className="font-body text-label-sm sm:text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Est. profit {formatBDT(estProfit)}
          </span>
        </article>

        <article className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 sm:p-gutter-md flex flex-col gap-1">
          <span className="font-label text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.monthlyExpenses}
          </span>
          <span className="font-headline text-title-lg sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {formatBDT(monthlyExpensesTotal)}
          </span>
          <span className="font-body text-label-sm sm:text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Supplies, rent &amp; commissions
          </span>
        </article>
      </div>

      {/* Upcoming Appointments */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-gutter-md sm:px-gutter-lg py-3 sm:py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {t.upcomingAppointments}
          </h2>
          <div className="flex items-center gap-gutter-md">
            <span className="hidden sm:inline font-label text-label-md text-light-secondary dark:text-dark-secondary">
              {t.syncedWithPublic}
            </span>
            <button
              type="button"
              onClick={() => setAdminSection('appointments')}
              className="min-h-[36px] font-label text-label-md text-light-secondary dark:text-dark-secondary hover:underline"
            >
              View all
            </button>
          </div>
        </div>

        {/* Mobile Card Stack */}
        <div className="md:hidden divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {upcomingRows.map((apt) => (
            <div key={apt.id} className="p-gutter-md flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                    <span>{apt.ref}</span>
                    <span>·</span>
                    <span>{apt.timeSlot}</span>
                  </div>
                  <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {apt.customerName}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {apt.serviceName} · {apt.stylistName}
                  </p>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end gap-1">
                  <span className="font-mono text-mono-md font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {formatBDT(apt.totalAmount)}
                  </span>
                  {apt.status === 'Confirmed' ? (
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm">
                      Confirmed
                    </span>
                  ) : (
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm">
                      {apt.status}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {apt.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                    className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-champagne-gold"
                  >
                    <Check className="w-4 h-4" />
                    <span>Confirm</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSendToPos(apt)}
                  className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Open POS</span>
                </button>
              </div>
            </div>
          ))}
          {upcomingRows.length === 0 && (
            <p className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              All upcoming appointments are cleared for today.
            </p>
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Ref
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Time
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Customer
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Service &amp; Stylist
                </th>
                <th scope="col" className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Total
                </th>
                <th scope="col" className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {upcomingRows.map((apt) => (
                <tr key={apt.id} className="hover:bg-light-surface-container-low/40 dark:hover:bg-dark-surface-container/40">
                  <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {apt.ref}
                  </td>
                  <td className="px-gutter-md py-3.5 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                    {apt.timeSlot}
                  </td>
                  <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {apt.customerName}
                  </td>
                  <td className="px-gutter-md py-3.5 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {apt.serviceName} · {apt.stylistName}
                  </td>
                  <td className="px-gutter-md py-3.5">
                    {apt.status === 'Confirmed' ? (
                      <span className="inline-flex px-2.5 py-0.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm">
                        Confirmed
                      </span>
                    ) : (
                      <span className="inline-flex px-2.5 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm">
                        {apt.status}
                      </span>
                    )}
                  </td>
                  <td className="px-gutter-md py-3.5 text-right font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                    {formatBDT(apt.totalAmount)}
                  </td>
                  <td className="px-gutter-md py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {apt.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(apt.id, 'Confirmed')}
                          title="Confirm appointment"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-champagne-gold"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Confirm</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSendToPos(apt)}
                        title="Open in POS checkout"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm hover:opacity-90"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>POS</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {upcomingRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-gutter-md py-8 text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    All upcoming appointments are cleared for today.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Marketing & Ad Campaign ROI */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-light-secondary dark:text-dark-secondary shrink-0" />
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Ad Campaign &amp; Promo Performance
              </h2>
              <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tracked automatically from UTM ad links (?utm_source &amp; ?utm_campaign) and promo redemptions.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAdminSection('marketing')}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-champagne-gold shrink-0"
          >
            <Tag className="w-3.5 h-3.5 text-light-secondary dark:text-dark-secondary" />
            <span>Open Marketing &amp; SEO</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {utmRows.map((row) => (
            <div
              key={row.label}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-3 flex flex-col gap-0.5"
            >
              <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary truncate">
                {row.label}
              </span>
              <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {formatBDT(row.revenue)}
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {row.bookings} {row.bookings === 1 ? 'booking' : 'bookings'}
              </span>
            </div>
          ))}
          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-3 flex flex-col gap-0.5">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Promo Redemptions
            </span>
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {promoBookings.length}
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {formatBDT(promoSavingsTotal)} total discounts
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
