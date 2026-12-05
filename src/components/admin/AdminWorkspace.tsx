import React, { useState } from 'react';
import {
  CalendarClock,
  CalendarDays,
  Database,
  ExternalLink,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Plus,
  Receipt,
  Settings,
  Sparkles,
  Sun,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { DEFAULT_LOGO_IMAGE } from '../../data/initialData';
import { copy } from '../../data/translations';
import { AdminSection, Appointment } from '../../types/salon';
import {
  AppointmentsModule,
  CalendarModule,
  NewAppointmentModal,
} from './AppointmentsCalendarModules';
import { DashboardOverview } from './DashboardOverview';
import { MarketingModule } from './MarketingModule';
import {
  CmsModule,
  CustomersModule,
  InventoryExpensesModule,
  ServicesStaffModule,
  SettingsAuditModule,
} from './OperationsModules';
import { PosModule } from './PosModule';

export const AdminWorkspace: React.FC = () => {
  const {
    adminSection,
    setAdminSection,
    adminUser,
    isSuperAdmin,
    signOutAdmin,
    setRoute,
    appointments,
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    firestoreSeeded,
    firestoreSyncing,
    firestoreError,
    initializeFirestoreStudio,
    cms,
  } = useSalon();
  const t = copy[language];

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [newAptOpen, setNewAptOpen] = useState(false);
  const [slotPreset, setSlotPreset] = useState<{
    stylistId?: string;
    timeSlot?: string;
    date?: string;
  }>({});
  const [posPreload, setPosPreload] = useState<Appointment | null>(null);

  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;

  const allNavItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    staffAllowed?: boolean;
  }> = [
    { id: 'dashboard', label: t.dashboard, icon: <LayoutDashboard className="w-4 h-4" />, staffAllowed: true },
    {
      id: 'appointments',
      label: t.appointments,
      icon: <CalendarClock className="w-4 h-4" />,
      badge: pendingCount,
      staffAllowed: true,
    },
    { id: 'calendar', label: t.bookingCalendar, icon: <CalendarDays className="w-4 h-4" />, staffAllowed: true },
    { id: 'pos', label: t.posSales, icon: <Receipt className="w-4 h-4" />, staffAllowed: true },
    { id: 'customers', label: t.customers, icon: <Users className="w-4 h-4" />, staffAllowed: true },
    { id: 'services', label: t.servicesStaff, icon: <Sparkles className="w-4 h-4" /> },
    { id: 'inventory', label: t.inventoryExpenses, icon: <Package className="w-4 h-4" /> },
    { id: 'marketing', label: t.marketingSeo, icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'cms', label: t.websiteCms, icon: <Globe className="w-4 h-4" /> },
    { id: 'settings', label: t.settingsAudit, icon: <Settings className="w-4 h-4" />, staffAllowed: true },
  ];

  const canManageAllModules = isSuperAdmin || adminUser?.role === 'Manager';
  const navItems = canManageAllModules
    ? allNavItems
    : allNavItems.filter((item) => item.staffAllowed);

  const activeTitle = navItems.find((item) => item.id === adminSection)?.label ?? t.dashboard;

  const handleSendToPos = (apt: Appointment) => {
    setPosPreload(apt);
    setAdminSection('pos');
  };

  const SidebarBody = (
    <div className="h-full flex flex-col justify-between p-gutter-md">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between px-gutter-sm py-1">
          <div className="flex flex-col gap-0.5 min-w-0">
            <img
              src={cms.logoImage || DEFAULT_LOGO_IMAGE}
              alt="Signature Cut — Life Style Salon"
              className="h-10 w-auto object-contain self-start"
            />
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary pl-0.5 truncate">
              {cms.address || 'Chattogram Studio'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex flex-col gap-gutter-xs">
          {navItems.map((item) => {
            const active = adminSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAdminSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between px-gutter-sm py-2 rounded transition-colors ${
                  active
                    ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-medium'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <span className="flex items-center gap-gutter-sm">
                  <span className={active ? 'text-light-secondary dark:text-dark-secondary' : ''}>
                    {item.icon}
                  </span>
                  <span className={active ? 'font-label text-label-lg' : 'font-body text-body-md'}>
                    {item.label}
                  </span>
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary tabular-nums font-label text-label-sm">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => setRoute('public')}
          className="w-full flex items-center justify-between px-gutter-sm py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface font-label text-label-md"
        >
          <span>Public Website</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>

        <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between px-gutter-xs">
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
              {adminUser?.name ?? 'Super Admin'}
            </span>
            <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary truncate">
              {isSuperAdmin ? 'Super Admin' : (adminUser?.role ?? 'Staff')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            aria-label="Sign out"
            title="Sign out"
            className="p-2 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <aside className="hidden lg:block w-64 shrink-0 min-h-screen bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant">
        {SidebarBody}
      </aside>

      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/50 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileNavOpen(false);
          }}
        >
          <aside className="w-72 max-w-[85vw] h-full overflow-y-auto bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-r border-light-outline-variant dark:border-dark-outline-variant">
            {SidebarBody}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 sm:h-16 sticky top-0 z-30 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-xs border-b border-light-outline-variant dark:border-dark-outline-variant px-3 sm:px-gutter-lg flex items-center justify-between gap-2 sm:gap-gutter-md">
          <div className="flex items-center gap-2 sm:gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden w-10 h-10 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
              {activeTitle}
            </h1>
            <span className="hidden md:inline-flex px-2 py-0.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shrink-0">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {firestoreSeeded ? 'Live Firestore' : 'Firestore Ready'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="min-h-[40px] px-2.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low font-label text-label-md"
            >
              <span className="sm:hidden">{language === 'en' ? 'EN' : 'বাং'}</span>
              <span className="hidden sm:inline">EN / বাংলা</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="w-10 h-10 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setSlotPreset({});
                setNewAptOpen(true);
              }}
              aria-label={t.newAppointment}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-gutter-xs px-2.5 sm:px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline font-label text-label-md">{t.newAppointment}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-gutter-lg pb-24 lg:pb-gutter-lg flex flex-col gap-gutter-md min-w-0">
          {!firestoreSeeded && (
            <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-champagne-gold/60 p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <Database className="w-4 h-4 text-light-secondary dark:text-dark-secondary shrink-0" />
                <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                  Cloud Firestore is provisioned and empty for this studio. Initialize the studio catalog and bookings in Firestore now.
                </p>
              </div>
              <button
                type="button"
                disabled={firestoreSyncing}
                onClick={() => void initializeFirestoreStudio()}
                className="w-full sm:w-auto min-h-[42px] px-gutter-md py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-md hover:opacity-90 disabled:opacity-50"
              >
                {firestoreSyncing ? 'Initializing...' : 'Initialize Studio in Firestore'}
              </button>
            </div>
          )}

          {firestoreError && (
            <div className="rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container px-gutter-md py-2.5 font-body text-body-sm">
              {firestoreError}
            </div>
          )}

          {adminSection === 'dashboard' && <DashboardOverview onSendToPos={handleSendToPos} />}
          {adminSection === 'appointments' && (
            <AppointmentsModule
              onSendToPos={handleSendToPos}
              onOpenNewModal={() => {
                setSlotPreset({});
                setNewAptOpen(true);
              }}
            />
          )}
          {adminSection === 'calendar' && (
            <CalendarModule
              onBookSlot={(stylistId, timeSlot, date) => {
                setSlotPreset({ stylistId, timeSlot, date });
                setNewAptOpen(true);
              }}
            />
          )}
          {adminSection === 'pos' && (
            <PosModule
              preloadedAppointment={posPreload}
              onClearPreloaded={() => setPosPreload(null)}
            />
          )}
          {adminSection === 'customers' && <CustomersModule />}
          {adminSection === 'services' && <ServicesStaffModule />}
          {adminSection === 'inventory' && <InventoryExpensesModule />}
          {adminSection === 'marketing' && <MarketingModule />}
          {adminSection === 'cms' && <CmsModule />}
          {adminSection === 'settings' && <SettingsAuditModule />}
        </main>
      </div>

      {/* Mobile Bottom Admin Navigation */}
      <nav
        aria-label="Mobile admin quick navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16">
          {(
            [
              { id: 'dashboard', label: 'Home', icon: <LayoutDashboard className="w-4 h-4" /> },
              {
                id: 'appointments',
                label: 'Bookings',
                icon: <CalendarClock className="w-4 h-4" />,
                badge: pendingCount,
              },
              { id: 'calendar', label: 'Calendar', icon: <CalendarDays className="w-4 h-4" /> },
              { id: 'pos', label: 'POS', icon: <Receipt className="w-4 h-4" /> },
            ] as Array<{ id: AdminSection; label: string; icon: React.ReactNode; badge?: number }>
          ).map((item) => {
            const active = adminSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAdminSection(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] ${
                  active
                    ? 'text-light-secondary dark:text-dark-secondary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {item.icon}
                <span className="font-label text-[11px] leading-none">{item.label}</span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-mono text-[10px] leading-4 text-center tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] ${
              ['customers', 'services', 'inventory', 'cms', 'settings'].includes(adminSection)
                ? 'text-light-secondary dark:text-dark-secondary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <Menu className="w-4 h-4" />
            <span className="font-label text-[11px] leading-none">More</span>
          </button>
        </div>
      </nav>

      <NewAppointmentModal
        isOpen={newAptOpen}
        onClose={() => setNewAptOpen(false)}
        presetStylistId={slotPreset.stylistId}
        presetSlot={slotPreset.timeSlot}
        presetDate={slotPreset.date}
      />
    </div>
  );
};
