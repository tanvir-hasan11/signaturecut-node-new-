import React, { useEffect, useState } from 'react';
import { Bell, Check, Copy, Lock, Pencil, Plus, Search, Send, ShieldCheck, Trash2 } from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import {
  ASSET_IMAGES,
  DEFAULT_LOGO_IMAGE,
  INITIAL_GALLERY,
  TODAY_ISO,
} from '../../data/initialData';
import { formatBDT } from '../../data/translations';
import {
  deleteStaffAccount,
  listStaffAccounts,
  saveStaffAccount,
} from '../../firebase/salonRepository';
import {
  ExpenseRecord,
  GalleryItem,
  SalonService,
  ServiceCategory,
  StaffAccountRecord,
  StaffAccountRole,
  Stylist,
} from '../../types/salon';
import { sendTelegramTestAlert } from '../../utils/telegramNotify';
import { SafeImage } from '../SafeImage';
import { ImageUploadField } from './ImageUploadField';

export const CustomersModule: React.FC = () => {
  const { customers, addCustomer, stylists } = useSalon();
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+880 1');
  const [preferredStylist, setPreferredStylist] = useState(stylists[0]?.name ?? 'Jibon Sharma');
  const [notes, setNotes] = useState('');

  const filtered = customers.filter((c) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return c.name.toLowerCase().includes(q) || c.phone.includes(q);
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCustomer({
      name: name.trim(),
      phone: phone.trim(),
      visits: 0,
      totalSpend: 0,
      lastVisit: TODAY_ISO,
      preferredStylist,
      notes: notes.trim() || undefined,
    });
    setName('');
    setNotes('');
    setShowAdd(false);
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers by name or mobile..."
            className="w-full min-h-[44px] sm:min-h-[40px] rounded pl-9 pr-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add customer</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm items-end"
        >
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Full name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Phone</span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Preferred stylist</span>
            <select
              value={preferredStylist}
              onChange={(e) => setPreferredStylist(e.target.value)}
              className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            >
              {stylists.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="min-h-[44px] sm:min-h-[38px] py-2 px-4 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
          >
            Save profile
          </button>
        </form>
      )}

      {/* Mobile Customer Cards */}
      <div className="md:hidden flex flex-col gap-2.5">
        {filtered.map((c) => (
          <div
            key={c.id}
            className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                {c.name}
              </p>
              <p className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary">
                {c.phone}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                Stylist: {c.preferredStylist}
              </p>
              {c.notes && (
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {c.notes}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="font-mono text-mono-md font-semibold tabular-nums">
                {formatBDT(c.totalSpend)}
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {c.visits} visits
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
            <tr>
              <th className="px-gutter-md py-3 font-label text-label-md">Client</th>
              <th className="px-gutter-md py-3 font-label text-label-md">Mobile</th>
              <th className="px-gutter-md py-3 font-label text-label-md">Preferred Stylist</th>
              <th className="px-gutter-md py-3 font-label text-label-md">Visits</th>
              <th className="px-gutter-md py-3 text-right font-label text-label-md">Total Spend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {filtered.map((c) => (
              <tr key={c.id}>
                <td className="px-gutter-md py-3">
                  <p className="font-title text-body-md font-semibold">{c.name}</p>
                  {c.notes && (
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {c.notes}
                    </p>
                  )}
                </td>
                <td className="px-gutter-md py-3 font-mono text-mono-md">{c.phone}</td>
                <td className="px-gutter-md py-3 font-body text-body-md">{c.preferredStylist}</td>
                <td className="px-gutter-md py-3 font-mono text-mono-md tabular-nums">{c.visits}</td>
                <td className="px-gutter-md py-3 text-right font-mono text-mono-md tabular-nums">
                  {formatBDT(c.totalSpend)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ServicesStaffModule: React.FC = () => {
  const {
    services,
    addService,
    updateService,
    deleteService,
    stylists,
    addStylist,
    updateStylist,
    deleteStylist,
  } = useSalon();
  const [tab, setTab] = useState<'services' | 'staff'>('services');

  // Service form state (supports Add + Edit + Photo Upload + Delete)
  const [serviceFormOpen, setServiceFormOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [confirmDeleteServiceId, setConfirmDeleteServiceId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('Haircut & Styling');
  const [price, setPrice] = useState(200);
  const [durationMin, setDurationMin] = useState(45);
  const [serviceSummary, setServiceSummary] = useState('');
  const [serviceImage, setServiceImage] = useState<string>(ASSET_IMAGES.precisionCut);

  // Staff form state (supports Add + Edit + DP Upload + Delete)
  const [staffFormOpen, setStaffFormOpen] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffNameBn, setStaffNameBn] = useState('');
  const [staffRole, setStaffRole] = useState('Barber');
  const [staffRoleBn, setStaffRoleBn] = useState('বারবার');
  const [staffExp, setStaffExp] = useState(3);
  const [staffCommission, setStaffCommission] = useState(30);
  const [staffSpecialty, setStaffSpecialty] = useState('');
  const [staffImage, setStaffImage] = useState<string>(ASSET_IMAGES.arafat);

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setName('');
    setNameBn('');
    setCategory('Haircut & Styling');
    setPrice(200);
    setDurationMin(45);
    setServiceSummary('');
    setServiceImage(ASSET_IMAGES.precisionCut);
    setServiceFormOpen(false);
  };

  const startEditService = (srv: SalonService) => {
    setEditingServiceId(srv.id);
    setName(srv.name);
    setNameBn(srv.nameBn);
    setCategory(srv.category);
    setPrice(srv.price);
    setDurationMin(srv.durationMin);
    setServiceSummary(srv.summary);
    setServiceImage(srv.image || ASSET_IMAGES.precisionCut);
    setServiceFormOpen(true);
    setConfirmDeleteServiceId(null);
  };

  const handleServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    const cleanPrice = Math.max(0, Math.round(price));
    const cleanDuration = Math.max(5, Math.min(480, Math.round(durationMin)));
    const resolvedSummary =
      serviceSummary.trim() || `${cleanDuration} min · Studio service`;
    const resolvedImage = serviceImage.trim() || ASSET_IMAGES.precisionCut;

    if (editingServiceId) {
      updateService(editingServiceId, {
        name: name.trim(),
        nameBn: nameBn.trim() || name.trim(),
        category,
        durationMin: cleanDuration,
        price: cleanPrice,
        summary: resolvedSummary,
        image: resolvedImage,
      });
    } else {
      addService({
        name: name.trim(),
        nameBn: nameBn.trim() || name.trim(),
        category,
        durationMin: cleanDuration,
        price: cleanPrice,
        summary: resolvedSummary,
        summaryBn: `${cleanDuration} মিনিট · স্টুডিও সেবা`,
        description: 'Added via Signature Cut Admin Studio.',
        descriptionBn: 'স্টুডিও অ্যাডমিন থেকে যুক্ত সেবা।',
        image: resolvedImage,
        featured: false,
        active: true,
      });
    }
    resetServiceForm();
  };

  const resetStaffForm = () => {
    setEditingStaffId(null);
    setStaffName('');
    setStaffNameBn('');
    setStaffRole('Barber');
    setStaffRoleBn('বারবার');
    setStaffExp(3);
    setStaffCommission(30);
    setStaffSpecialty('');
    setStaffImage(ASSET_IMAGES.arafat);
    setStaffFormOpen(false);
  };

  const startEditStaff = (sty: Stylist) => {
    setEditingStaffId(sty.id);
    setStaffName(sty.name);
    setStaffNameBn(sty.nameBn);
    setStaffRole(sty.role);
    setStaffRoleBn(sty.roleBn);
    setStaffExp(sty.experienceYrs);
    setStaffCommission(sty.commissionPct);
    setStaffSpecialty(sty.specialty);
    setStaffImage(sty.image || ASSET_IMAGES.arafat);
    setStaffFormOpen(true);
    setConfirmDeleteId(null);
  };

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (staffName.trim().length < 2 || staffRole.trim().length < 2) return;
    const payload = {
      name: staffName.trim(),
      nameBn: staffNameBn.trim() || staffName.trim(),
      role: staffRole.trim(),
      roleBn: staffRoleBn.trim() || staffRole.trim(),
      experienceYrs: Math.max(0, Math.min(60, Math.round(staffExp))),
      commissionPct: Math.max(0, Math.min(100, Math.round(staffCommission))),
      specialty: staffSpecialty.trim() || 'Precision Haircut & Grooming',
      image: staffImage.trim() || ASSET_IMAGES.arafat,
      available: true,
      rating: 4.9,
    };

    if (editingStaffId) {
      updateStylist(editingStaffId, payload);
    } else {
      addStylist(payload);
    }
    resetStaffForm();
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setTab('services')}
          className={`min-h-[42px] px-4 py-2 rounded font-label text-label-md whitespace-nowrap shrink-0 ${
            tab === 'services'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          Services ({services.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('staff')}
          className={`min-h-[42px] px-4 py-2 rounded font-label text-label-md whitespace-nowrap shrink-0 ${
            tab === 'staff'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          Barbers &amp; Staff ({stylists.length})
        </button>
      </div>

      {tab === 'services' ? (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Add new services, upload service thumbnails, update pricing, or toggle storefront visibility.
            </p>
            <button
              type="button"
              onClick={() => {
                if (serviceFormOpen && !editingServiceId) {
                  resetServiceForm();
                } else {
                  setEditingServiceId(null);
                  setName('');
                  setNameBn('');
                  setCategory('Haircut & Styling');
                  setPrice(200);
                  setDurationMin(45);
                  setServiceSummary('');
                  setServiceImage(ASSET_IMAGES.precisionCut);
                  setServiceFormOpen(true);
                }
              }}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{serviceFormOpen && !editingServiceId ? 'Close form' : 'Add service'}</span>
            </button>
          </div>

          {serviceFormOpen && (
            <form
              onSubmit={handleServiceSubmit}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
            >
              <h3 className="font-title text-title-md">
                {editingServiceId ? 'Edit service' : 'Add new service'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Service title *</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Executive Fade & Wash"
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Title (বাংলা)</span>
                  <input
                    type="text"
                    maxLength={120}
                    value={nameBn}
                    onChange={(e) => setNameBn(e.target.value)}
                    placeholder="e.g. হেয়ার কাট (প্রিমিয়াম)"
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Category</span>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ServiceCategory)}
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  >
                    <option value="Haircut & Styling">Haircut &amp; Styling</option>
                    <option value="Color Studio">Hair &amp; Beard Color</option>
                    <option value="Scalp & Facial">Scalp &amp; Facial</option>
                    <option value="Grooming">Grooming</option>
                    <option value="Packages">Packages</option>
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">Price (BDT)</span>
                    <input
                      type="number"
                      min={0}
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value) || 0)}
                      className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm">Duration (m)</span>
                    <input
                      type="number"
                      min={5}
                      max={480}
                      value={durationMin}
                      onChange={(e) => setDurationMin(Number(e.target.value) || 15)}
                      className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                    />
                  </label>
                </div>
                <label className="sm:col-span-2 lg:col-span-4 flex flex-col gap-1">
                  <span className="font-label text-label-sm">Short summary</span>
                  <input
                    type="text"
                    maxLength={160}
                    value={serviceSummary}
                    onChange={(e) => setServiceSummary(e.target.value)}
                    placeholder="e.g. 45 min · Executive fade, wash & textured styling"
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  />
                </label>
              </div>

              <ImageUploadField
                label="Service Photo"
                value={serviceImage}
                onChange={setServiceImage}
                defaultValue={ASSET_IMAGES.precisionCut}
                previewAlt={name || 'Service photo'}
                previewClassName="w-20 h-16 rounded object-cover shrink-0"
                maxDimension={720}
              />

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetServiceForm}
                  className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
                >
                  {editingServiceId ? 'Save service' : 'Add service'}
                </button>
              </div>
            </form>
          )}

          {/* Mobile Service Cards */}
          <div className="md:hidden flex flex-col gap-2.5">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SafeImage
                      src={srv.image}
                      alt={srv.name}
                      fallbackLabel={srv.name}
                      className="w-14 h-14 rounded object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {srv.name}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {srv.category} · {srv.durationMin}m
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-mono-md font-semibold text-light-secondary dark:text-dark-secondary tabular-nums shrink-0">
                    {formatBDT(srv.price)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  <button
                    type="button"
                    onClick={() => updateService(srv.id, { featured: !srv.featured })}
                    className={`min-h-[40px] px-3 rounded font-label text-label-sm ${
                      srv.featured
                        ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {srv.featured ? 'Featured' : 'Standard'}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateService(srv.id, { active: !srv.active })}
                    className={`min-h-[40px] px-3 rounded font-label text-label-sm ${
                      srv.active
                        ? 'bg-light-success/15 text-light-success dark:text-dark-success'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {srv.active ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditService(srv)}
                    className="min-h-[40px] inline-flex items-center gap-1 px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit / Photo</span>
                  </button>
                  {confirmDeleteServiceId === srv.id ? (
                    <div className="flex items-center gap-1 ml-auto">
                      <button
                        type="button"
                        onClick={() => {
                          deleteService(srv.id);
                          setConfirmDeleteServiceId(null);
                        }}
                        className="min-h-[40px] px-2.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteServiceId(null)}
                        className="min-h-[40px] px-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteServiceId(srv.id)}
                      className="min-h-[40px] ml-auto inline-flex items-center gap-1 px-3 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Service Table */}
          <div className="hidden md:block rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-gutter-md py-3 font-label text-label-md">Service</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Category</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Duration</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Price</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Featured</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Active</th>
                  <th className="px-gutter-md py-3 text-right font-label text-label-md">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {services.map((srv) => (
                  <tr key={srv.id}>
                    <td className="px-gutter-md py-3">
                      <div className="flex items-center gap-2.5">
                        <SafeImage
                          src={srv.image}
                          alt={srv.name}
                          fallbackLabel={srv.name}
                          className="w-10 h-10 rounded object-cover shrink-0"
                        />
                        <span className="font-title text-body-md font-semibold">{srv.name}</span>
                      </div>
                    </td>
                    <td className="px-gutter-md py-3 font-body text-body-sm">{srv.category}</td>
                    <td className="px-gutter-md py-3 font-mono text-mono-md tabular-nums">
                      {srv.durationMin}m
                    </td>
                    <td className="px-gutter-md py-3 font-mono text-mono-md tabular-nums">
                      {formatBDT(srv.price)}
                    </td>
                    <td className="px-gutter-md py-3">
                      <button
                        type="button"
                        onClick={() => updateService(srv.id, { featured: !srv.featured })}
                        className={`px-2.5 py-1 rounded font-label text-label-sm ${
                          srv.featured
                            ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'
                            : 'border border-light-outline-variant dark:border-dark-outline-variant'
                        }`}
                      >
                        {srv.featured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="px-gutter-md py-3">
                      <button
                        type="button"
                        onClick={() => updateService(srv.id, { active: !srv.active })}
                        className={`px-2.5 py-1 rounded font-label text-label-sm ${
                          srv.active
                            ? 'bg-light-success/15 text-light-success dark:text-dark-success'
                            : 'bg-light-error-container text-light-on-error-container'
                        }`}
                      >
                        {srv.active ? 'Visible' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-gutter-md py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditService(srv)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-champagne-gold"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {confirmDeleteServiceId === srv.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                deleteService(srv.id);
                                setConfirmDeleteServiceId(null);
                              }}
                              className="px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteServiceId(null)}
                              className="px-2 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteServiceId(srv.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-sm hover:bg-light-error-container/30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Add new barbers/stylists, upload staff display photos (DP), edit roles or commission rates, or remove staff.
            </p>
            <button
              type="button"
              onClick={() => {
                if (staffFormOpen && !editingStaffId) {
                  resetStaffForm();
                } else {
                  setEditingStaffId(null);
                  setStaffName('');
                  setStaffNameBn('');
                  setStaffRole('Barber');
                  setStaffRoleBn('বারবার');
                  setStaffExp(3);
                  setStaffCommission(30);
                  setStaffSpecialty('');
                  setStaffImage(ASSET_IMAGES.arafat);
                  setStaffFormOpen(true);
                }
              }}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{staffFormOpen && !editingStaffId ? 'Close form' : 'Add staff'}</span>
            </button>
          </div>

          {staffFormOpen && (
            <form
              onSubmit={handleStaffSubmit}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
            >
              <h3 className="font-title text-title-md">
                {editingStaffId ? 'Edit staff member' : 'Add new staff member'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Full name *</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                    placeholder="e.g. Rashed Khan"
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Name (বাংলা)</span>
                  <input
                    type="text"
                    maxLength={80}
                    value={staffNameBn}
                    onChange={(e) => setStaffNameBn(e.target.value)}
                    placeholder="e.g. রাশেদ খান"
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Role *</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                    placeholder="e.g. Senior Barber"
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Role (বাংলা)</span>
                  <input
                    type="text"
                    maxLength={80}
                    value={staffRoleBn}
                    onChange={(e) => setStaffRoleBn(e.target.value)}
                    placeholder="e.g. সিনিয়র বারবার"
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Experience (yrs)</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={staffExp}
                    onChange={(e) => setStaffExp(Number(e.target.value) || 0)}
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm">Commission (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={staffCommission}
                    onChange={(e) => setStaffCommission(Number(e.target.value) || 0)}
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                  />
                </label>
                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm">Specialty</span>
                  <input
                    type="text"
                    value={staffSpecialty}
                    onChange={(e) => setStaffSpecialty(e.target.value)}
                    placeholder="e.g. Executive Fades & Royal Shaves"
                    className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  />
                </label>
              </div>

              <ImageUploadField
                label="Staff DP (Display Photo)"
                value={staffImage}
                onChange={setStaffImage}
                defaultValue={ASSET_IMAGES.arafat}
                previewAlt={staffName || 'Staff photo'}
                previewClassName="w-16 h-16 rounded-full object-cover shrink-0"
                maxDimension={480}
              />

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetStaffForm}
                  className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
                >
                  {editingStaffId ? 'Save changes' : 'Add staff member'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {stylists.map((sty) => (
              <div
                key={sty.id}
                className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center gap-gutter-sm sm:gap-gutter-md min-w-0">
                  <SafeImage
                    src={sty.image}
                    alt={sty.name}
                    fallbackLabel={sty.name}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-title text-title-md truncate">{sty.name}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {sty.role} · {sty.experienceYrs} yrs · {sty.commissionPct}% comm.
                    </p>
                    <p className="font-body text-label-sm text-light-secondary dark:text-dark-secondary mt-0.5 truncate">
                      {sty.specialty}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                  <button
                    type="button"
                    onClick={() => updateStylist(sty.id, { available: !sty.available })}
                    className={`min-h-[40px] sm:min-h-[34px] px-3 py-1 rounded font-label text-label-sm ${
                      sty.available
                        ? 'bg-light-success/15 text-light-success dark:text-dark-success'
                        : 'border border-light-outline-variant dark:border-dark-outline-variant'
                    }`}
                  >
                    {sty.available ? 'Active' : 'Off duty'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditStaff(sty)}
                      className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-champagne-gold"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit / DP</span>
                    </button>
                    {confirmDeleteId === sty.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            deleteStylist(sty.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[40px] sm:min-h-[34px] px-2.5 py-1 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-label text-label-sm"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[40px] sm:min-h-[34px] px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(sty.id)}
                        className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-sm hover:bg-light-error-container/30"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const InventoryExpensesModule: React.FC = () => {
  const { inventory, adjustInventoryStock, expenses, addExpense } = useSalon();
  const [tab, setTab] = useState<'inventory' | 'expenses'>('inventory');
  const [expCategory, setExpCategory] = useState<ExpenseRecord['category']>('Supplies');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState(2500);

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc.trim()) return;
    addExpense({
      date: TODAY_ISO,
      category: expCategory,
      description: expDesc.trim(),
      amount: expAmount,
      paidBy: 'Studio Cash',
    });
    setExpDesc('');
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setTab('inventory')}
          className={`min-h-[42px] px-4 py-2 rounded font-label text-label-md whitespace-nowrap shrink-0 ${
            tab === 'inventory'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          Inventory ({inventory.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('expenses')}
          className={`min-h-[42px] px-4 py-2 rounded font-label text-label-md whitespace-nowrap shrink-0 ${
            tab === 'expenses'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant'
          }`}
        >
          Studio Expenses ({expenses.length})
        </button>
      </div>

      {tab === 'inventory' ? (
        <>
          {/* Mobile Inventory Cards */}
          <div className="md:hidden flex flex-col gap-2.5">
            {inventory.map((item) => {
              const low = item.stock <= item.minStock;
              return (
                <div
                  key={item.id}
                  className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary">
                      {item.sku} · {item.category}
                    </span>
                    <h3 className="font-title text-title-md truncate">{item.name}</h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {item.supplier} · {formatBDT(item.unitCost)}
                    </p>
                    <p
                      className={`font-mono text-mono-md tabular-nums mt-0.5 ${
                        low ? 'text-light-warning dark:text-dark-warning font-semibold' : ''
                      }`}
                    >
                      {item.stock} units {low ? '(Low stock)' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => adjustInventoryStock(item.id, -1)}
                      aria-label={`Decrease ${item.name} stock`}
                      className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant font-mono text-title-md"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustInventoryStock(item.id, 1)}
                      aria-label={`Increase ${item.name} stock`}
                      className="w-11 h-11 rounded border border-light-outline-variant dark:border-dark-outline-variant font-mono text-title-md"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Inventory Table */}
          <div className="hidden md:block rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-gutter-md py-3 font-label text-label-md">SKU</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Product</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Type</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Unit Cost</th>
                  <th className="px-gutter-md py-3 font-label text-label-md">Stock Level</th>
                  <th className="px-gutter-md py-3 text-right font-label text-label-md">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {inventory.map((item) => {
                  const low = item.stock <= item.minStock;
                  return (
                    <tr key={item.id}>
                      <td className="px-gutter-md py-3 font-mono text-mono-md">{item.sku}</td>
                      <td className="px-gutter-md py-3">
                        <p className="font-title text-body-md font-semibold">{item.name}</p>
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {item.supplier}
                        </p>
                      </td>
                      <td className="px-gutter-md py-3 font-label text-label-sm">{item.category}</td>
                      <td className="px-gutter-md py-3 font-mono text-mono-md tabular-nums">
                        {formatBDT(item.unitCost)}
                      </td>
                      <td className="px-gutter-md py-3">
                        <span
                          className={`font-mono text-mono-md tabular-nums ${
                            low ? 'text-light-warning dark:text-dark-warning font-semibold' : ''
                          }`}
                        >
                          {item.stock} units {low ? '(Low stock)' : ''}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => adjustInventoryStock(item.id, -1)}
                            className="w-8 h-8 rounded border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustInventoryStock(item.id, 1)}
                            className="w-8 h-8 rounded border border-light-outline-variant dark:border-dark-outline-variant font-mono"
                          >
                            +
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          <form
            onSubmit={handleAddExpense}
            className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm items-end"
          >
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm">Category</span>
              <select
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value as ExpenseRecord['category'])}
                className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              >
                <option value="Supplies">Supplies</option>
                <option value="Rent">Rent</option>
                <option value="Commissions">Commissions</option>
                <option value="Utilities">Utilities</option>
                <option value="Marketing">Marketing</option>
              </select>
            </label>
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm">Description</span>
              <input
                type="text"
                required
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                placeholder="e.g. Hot towel laundry & blade pack"
                className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
              />
            </label>
            <div className="flex items-end gap-2">
              <label className="flex-1 flex flex-col gap-1">
                <span className="font-label text-label-sm">Amount (BDT)</span>
                <input
                  type="number"
                  min={1}
                  value={expAmount}
                  onChange={(e) => setExpAmount(Number(e.target.value) || 0)}
                  className="w-full min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm font-mono"
                />
              </label>
              <button
                type="submit"
                className="min-h-[44px] sm:min-h-[38px] py-2 px-4 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
              >
                Log
              </button>
            </div>
          </form>

          <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {expenses.map((exp) => (
              <div key={exp.id} className="px-gutter-md py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-title text-body-md font-semibold truncate">{exp.description}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {exp.date} · {exp.category} · {exp.paidBy}
                  </p>
                </div>
                <span className="font-mono text-mono-md tabular-nums shrink-0">{formatBDT(exp.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const CmsModule: React.FC = () => {
  const { cms, updateCms, setRoute, stylists, inquiries } = useSalon();
  const [heroTitle, setHeroTitle] = useState(cms.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(cms.heroSubtitle);
  const [offerTitle, setOfferTitle] = useState(cms.offerTitle);
  const [offerDescription, setOfferDescription] = useState(cms.offerDescription);
  const [hours, setHours] = useState(cms.hours);
  const [locationLabel, setLocationLabel] = useState(cms.locationLabel);
  const [address, setAddress] = useState(cms.address);
  const [phone, setPhone] = useState(cms.phone);
  const [email, setEmail] = useState(cms.email);
  const [googleMapsUrl, setGoogleMapsUrl] = useState(cms.googleMapsUrl);
  const [facebookUrl, setFacebookUrl] = useState(cms.facebookUrl);
  const [whatsappUrl, setWhatsappUrl] = useState(cms.whatsappUrl);
  const [instagramUrl, setInstagramUrl] = useState(cms.instagramUrl);
  const [ownerName, setOwnerName] = useState(cms.ownerName || 'Signature Cut Management');
  const [ownerRole, setOwnerRole] = useState(cms.ownerRole || 'Founder & Managing Director');
  const [ownerMessage, setOwnerMessage] = useState(cms.ownerMessage || '');
  const [aboutStory, setAboutStory] = useState(cms.aboutStory || '');
  const [logoImage, setLogoImage] = useState(cms.logoImage || DEFAULT_LOGO_IMAGE);
  const [heroImage, setHeroImage] = useState(cms.heroImage || ASSET_IMAGES.heroInterior);
  const [lookbookImage, setLookbookImage] = useState(
    cms.lookbookImage || ASSET_IMAGES.beforeAfter,
  );
  const [saved, setSaved] = useState(false);

  // Gallery Management state
  const galleryItems: GalleryItem[] =
    cms.galleryItems && cms.galleryItems.length > 0 ? cms.galleryItems : INITIAL_GALLERY;
  const [galleryFormOpen, setGalleryFormOpen] = useState(false);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [confirmDeleteGalleryId, setConfirmDeleteGalleryId] = useState<string | null>(null);
  const [galTitle, setGalTitle] = useState('');
  const [galTitleBn, setGalTitleBn] = useState('');
  const [galStylist, setGalStylist] = useState(
    stylists[0] ? `${stylists[0].name} · ${stylists[0].role}` : 'Jibon Sharma · Master Barber',
  );
  const [galQuote, setGalQuote] = useState('');
  const [galImage, setGalImage] = useState<string>(ASSET_IMAGES.balayage);
  const [gallerySaved, setGallerySaved] = useState(false);

  const resetGalleryForm = () => {
    setEditingGalleryId(null);
    setGalTitle('');
    setGalTitleBn('');
    setGalStylist(
      stylists[0] ? `${stylists[0].name} · ${stylists[0].role}` : 'Jibon Sharma · Master Barber',
    );
    setGalQuote('');
    setGalImage(ASSET_IMAGES.balayage);
    setGalleryFormOpen(false);
  };

  const startEditGallery = (item: GalleryItem) => {
    setEditingGalleryId(item.id);
    setGalTitle(item.title);
    setGalTitleBn(item.titleBn);
    setGalStylist(item.stylist);
    setGalQuote(item.quote);
    setGalImage(item.image);
    setGalleryFormOpen(true);
    setConfirmDeleteGalleryId(null);
  };

  const commitGalleryItems = (next: GalleryItem[]) => {
    updateCms({ galleryItems: next.slice(0, 12) });
    setGallerySaved(true);
    setTimeout(() => setGallerySaved(false), 2500);
  };

  const handleGallerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galTitle.trim() || !galImage.trim()) return;
    const itemPayload: GalleryItem = {
      id: editingGalleryId || `gal-${Date.now()}`,
      title: galTitle.trim(),
      titleBn: galTitleBn.trim() || galTitle.trim(),
      stylist: galStylist.trim() || 'Signature Cut Stylist',
      quote: galQuote.trim() || 'Crafted at Signature Cut Chattogram Lounge.',
      quoteBn: galQuote.trim() || 'সিগনেচার কাট চট্টগ্রাম লাউঞ্জে স্টাইলিং।',
      image: galImage.trim(),
    };

    const next = editingGalleryId
      ? galleryItems.map((g) => (g.id === editingGalleryId ? itemPayload : g))
      : [itemPayload, ...galleryItems];

    commitGalleryItems(next);
    resetGalleryForm();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCms({
      heroTitle,
      heroSubtitle,
      offerTitle,
      offerDescription,
      hours,
      locationLabel,
      address,
      phone,
      email: email.trim(),
      googleMapsUrl: googleMapsUrl.trim(),
      facebookUrl: facebookUrl.trim(),
      whatsappUrl: whatsappUrl.trim(),
      instagramUrl: instagramUrl.trim(),
      ownerName: ownerName.trim() || 'Signature Cut Management',
      ownerRole: ownerRole.trim() || 'Founder & Managing Director',
      ownerMessage: ownerMessage.trim(),
      aboutStory: aboutStory.trim(),
      logoImage: logoImage.trim() || DEFAULT_LOGO_IMAGE,
      heroImage: heroImage.trim() || ASSET_IMAGES.heroInterior,
      lookbookImage: lookbookImage.trim() || ASSET_IMAGES.beforeAfter,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex flex-col gap-gutter-lg max-w-4xl">
      <form
        onSubmit={handleSave}
        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-lg">Public Storefront Content (CMS)</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Updates published here immediately reflect on the live Public Website.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRoute('public')}
            className="min-h-[42px] px-3.5 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
          >
            Preview Public Site
          </button>
        </div>

        {/* Storefront & Brand Photos */}
        <div className="flex flex-col gap-gutter-sm pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
          <h3 className="font-title text-title-md">Storefront &amp; Brand Images</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
            <ImageUploadField
              label="Studio Logo"
              value={logoImage}
              onChange={(next) => {
                setLogoImage(next);
                updateCms({ logoImage: next });
              }}
              defaultValue={DEFAULT_LOGO_IMAGE}
              previewAlt="Studio Logo"
              previewClassName="w-20 h-14 rounded object-contain bg-light-surface-container-lowest p-1 shrink-0"
              maxDimension={360}
              preserveTransparency
            />
            <ImageUploadField
              label="Hero Banner Photo"
              value={heroImage}
              onChange={(next) => {
                setHeroImage(next);
                updateCms({ heroImage: next });
              }}
              defaultValue={ASSET_IMAGES.heroInterior}
              previewAlt="Hero banner"
              previewClassName="w-20 h-14 rounded object-cover shrink-0"
              maxDimension={900}
            />
            <ImageUploadField
              label="Lookbook Cover Photo"
              value={lookbookImage}
              onChange={(next) => {
                setLookbookImage(next);
                updateCms({ lookbookImage: next });
              }}
              defaultValue={ASSET_IMAGES.beforeAfter}
              previewAlt="Lookbook cover"
              previewClassName="w-20 h-14 rounded object-cover shrink-0"
              maxDimension={780}
            />
          </div>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Hero Headline</span>
          <input
            type="text"
            value={heroTitle}
            onChange={(e) => setHeroTitle(e.target.value)}
            className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Hero Subtitle</span>
          <textarea
            rows={2}
            value={heroSubtitle}
            onChange={(e) => setHeroSubtitle(e.target.value)}
            className="rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Hero Location Badge</span>
            <input
              type="text"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Studio Address</span>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Contact Phone</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-mono"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Contact Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Operating Hours</span>
            <input
              type="text"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Google Maps Link</span>
            <input
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              placeholder="https://www.google.com/maps/place/..."
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Facebook Page Link</span>
            <input
              type="url"
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
              placeholder="https://www.facebook.com/share/19weiGf2sB/"
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">WhatsApp Link</span>
            <input
              type="url"
              value={whatsappUrl}
              onChange={(e) => setWhatsappUrl(e.target.value)}
              placeholder="https://wa.me/8801977750868"
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Instagram Link</span>
            <input
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://instagram.com/signaturecut.ctg"
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Salon Owner / Proprietor Name</span>
            <input
              type="text"
              maxLength={80}
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Enter salon owner full name"
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Owner Title / Role</span>
            <input
              type="text"
              maxLength={80}
              value={ownerRole}
              onChange={(e) => setOwnerRole(e.target.value)}
              placeholder="e.g. Founder & Managing Director"
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">Owner Message (Shown on About Page)</span>
          <textarea
            rows={2}
            maxLength={600}
            value={ownerMessage}
            onChange={(e) => setOwnerMessage(e.target.value)}
            placeholder="Share a short hospitality promise from salon leadership..."
            className="rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md">About Page Studio Story</span>
          <textarea
            rows={3}
            maxLength={1200}
            value={aboutStory}
            onChange={(e) => setAboutStory(e.target.value)}
            placeholder="Describe Signature Cut's craftsmanship, hygiene standards, and VIP Lounge experience..."
            className="rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Seasonal Offer Title</span>
            <input
              type="text"
              value={offerTitle}
              onChange={(e) => setOfferTitle(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md">Seasonal Offer Copy</span>
            <input
              type="text"
              value={offerDescription}
              onChange={(e) => setOfferDescription(e.target.value)}
              className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[44px] px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
          >
            Publish changes
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 font-label text-label-md text-light-success dark:text-dark-success">
              <Check className="w-4 h-4" /> Published to Public Website
            </span>
          )}
        </div>
      </form>

      {/* Contact Page Inquiries Inbox */}
      <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg">
            Contact Form Inquiries ({inquiries.length})
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Messages submitted from the public Contact page.
          </p>
        </div>
        {inquiries.length === 0 ? (
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No inquiries received yet.
          </p>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {inquiries.slice(0, 10).map((inq) => (
              <div
                key={inq.id}
                className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md flex flex-col gap-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-title text-title-md">
                    {inq.name} · <span className="font-mono text-label-md text-light-secondary dark:text-dark-secondary">{inq.ref}</span>
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {inq.topic} · {inq.phone}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {inq.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Salon Gallery Manager */}
      <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-title text-title-lg">
              Salon Gallery Photos ({galleryItems.length}/12)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Upload haircuts, beard styles, facials, and salon interior photos shown in the public Gallery.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {gallerySaved && (
              <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-success dark:text-dark-success">
                <Check className="w-4 h-4" /> Gallery updated
              </span>
            )}
            <button
              type="button"
              disabled={galleryItems.length >= 12 && !editingGalleryId}
              onClick={() => {
                if (galleryFormOpen && !editingGalleryId) {
                  resetGalleryForm();
                } else {
                  setEditingGalleryId(null);
                  setGalTitle('');
                  setGalTitleBn('');
                  setGalStylist(
                    stylists[0]
                      ? `${stylists[0].name} · ${stylists[0].role}`
                      : 'Jibon Sharma · Master Barber',
                  );
                  setGalQuote('');
                  setGalImage(ASSET_IMAGES.balayage);
                  setGalleryFormOpen(true);
                }
              }}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{galleryFormOpen && !editingGalleryId ? 'Close form' : 'Add gallery photo'}</span>
            </button>
          </div>
        </div>

        {galleryFormOpen && (
          <form
            onSubmit={handleGallerySubmit}
            className="rounded-md bg-light-surface-container-low/60 dark:bg-dark-surface-container/60 border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
          >
            <h3 className="font-title text-title-md">
              {editingGalleryId ? 'Edit gallery look' : 'Upload new gallery photo'}
            </h3>
            <ImageUploadField
              label="Gallery Photo *"
              value={galImage}
              onChange={setGalImage}
              defaultValue={ASSET_IMAGES.balayage}
              previewAlt={galTitle || 'Gallery look'}
              previewClassName="w-24 h-18 rounded object-cover shrink-0"
              maxDimension={720}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Look Title *</span>
                <input
                  type="text"
                  required
                  value={galTitle}
                  onChange={(e) => setGalTitle(e.target.value)}
                  placeholder="e.g. Classic Taper Fade"
                  className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Title (বাংলা)</span>
                <input
                  type="text"
                  value={galTitleBn}
                  onChange={(e) => setGalTitleBn(e.target.value)}
                  placeholder="e.g. ক্লাসিক টেপার ফেড"
                  className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Barber / Stylist</span>
                <input
                  type="text"
                  value={galStylist}
                  onChange={(e) => setGalStylist(e.target.value)}
                  placeholder="e.g. Jibon Sharma · Master Barber"
                  className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm">Short Caption</span>
                <input
                  type="text"
                  value={galQuote}
                  onChange={(e) => setGalQuote(e.target.value)}
                  placeholder="e.g. Crisp fade with natural texture finish"
                  className="min-h-[44px] sm:min-h-[38px] rounded px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={resetGalleryForm}
                className="min-h-[42px] px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
              >
                {editingGalleryId ? 'Save gallery look' : 'Add to gallery'}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              className="rounded-md overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/40 dark:bg-dark-surface-container/40 flex flex-col justify-between"
            >
              <div>
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  fallbackLabel={item.title}
                  className="w-full h-40 object-cover"
                />
                <div className="p-3 flex flex-col gap-0.5">
                  <h3 className="font-title text-title-md truncate">{item.title}</h3>
                  <p className="font-label text-label-sm text-light-secondary dark:text-dark-secondary truncate">
                    {item.stylist}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                    {item.quote}
                  </p>
                </div>
              </div>
              <div className="px-3 py-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => startEditGallery(item)}
                  className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:border-champagne-gold"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit / Photo</span>
                </button>
                {confirmDeleteGalleryId === item.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        commitGalleryItems(galleryItems.filter((g) => g.id !== item.id));
                        setConfirmDeleteGalleryId(null);
                      }}
                      className="min-h-[38px] px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteGalleryId(null)}
                      className="min-h-[38px] px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={galleryItems.length <= 1}
                    onClick={() => setConfirmDeleteGalleryId(item.id)}
                    className="min-h-[38px] inline-flex items-center gap-1 px-3 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error font-label text-label-sm disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SettingsAuditModule: React.FC = () => {
  const {
    auditLog,
    adminUser,
    firebaseUser,
    isSuperAdmin,
    cms,
    updateCms,
    theme,
    toggleTheme,
    language,
    toggleLanguage,
    resetDemoData,
  } = useSalon();

  const staffLoginUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/#staff` : '/#staff';

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccountRecord[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffAccountRole>('Receptionist');
  const [savingStaff, setSavingStaff] = useState(false);
  const [accessMsg, setAccessMsg] = useState('');
  const [accessError, setAccessError] = useState('');
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const telegramEnabled = cms.telegramNotifyEnabled !== false;

  const handleTestTelegram = async () => {
    setTestingTelegram(true);
    setTelegramStatus(null);
    const res = await sendTelegramTestAlert(cms.studioName);
    setTestingTelegram(false);
    if (res.ok) {
      setTelegramStatus({
        ok: true,
        message: 'Test alert delivered to your salon Telegram chat.',
      });
    } else if (res.configured === false) {
      setTelegramStatus({
        ok: false,
        message:
          res.error ||
          'Server secrets not configured yet. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Cloudflare Pages Environment Variables.',
      });
    } else {
      setTelegramStatus({
        ok: false,
        message:
          res.error ||
          'Could not reach /api/telegram-notify. Deploy to Cloudflare Pages with TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID set.',
      });
    }
  };

  useEffect(() => {
    if (!isSuperAdmin) return;
    setLoadingStaff(true);
    listStaffAccounts()
      .then(setStaffAccounts)
      .catch(() => {})
      .finally(() => setLoadingStaff(false));
  }, [isSuperAdmin]);

  const handleCopyStaffUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(staffLoginUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleAddStaffAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setAccessMsg('');
    setAccessError('');
    setSavingStaff(true);
    try {
      const saved = await saveStaffAccount(
        {
          email: newStaffEmail,
          name: newStaffName,
          role: newStaffRole,
          active: true,
        },
        firebaseUser.uid,
      );
      setStaffAccounts((prev) => [
        saved,
        ...prev.filter((item) => item.email !== saved.email),
      ]);
      setNewStaffEmail('');
      setNewStaffName('');
      setAccessMsg(`Staff account added for ${saved.email}. They can now sign in at /#staff using Google.`);
    } catch (err) {
      setAccessError(err instanceof Error ? err.message : 'Unable to add staff account.');
    } finally {
      setSavingStaff(false);
    }
  };

  const handleToggleStaffActive = async (account: StaffAccountRecord) => {
    if (!firebaseUser) return;
    setAccessMsg('');
    setAccessError('');
    try {
      const updated = await saveStaffAccount(
        { ...account, active: !account.active },
        firebaseUser.uid,
      );
      setStaffAccounts((prev) =>
        prev.map((item) => (item.email === updated.email ? updated : item)),
      );
      setAccessMsg(
        updated.active
          ? `${updated.name} reactivated.`
          : `${updated.name} paused — they cannot sign in until reactivated.`,
      );
    } catch (err) {
      setAccessError(err instanceof Error ? err.message : 'Unable to update staff account.');
    }
  };

  const handleRemoveStaffAccount = async (email: string) => {
    setAccessMsg('');
    setAccessError('');
    try {
      await deleteStaffAccount(email);
      setStaffAccounts((prev) => prev.filter((item) => item.email !== email));
      setAccessMsg(`Removed staff access for ${email}.`);
    } catch (err) {
      setAccessError(err instanceof Error ? err.message : 'Unable to remove staff account.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
        {/* Super Admin & Staff Accounts Management */}
        <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-5 h-5 text-light-secondary dark:text-dark-secondary shrink-0" />
              <h2 className="font-title text-title-md">Super Admin &amp; Staff Accounts</h2>
            </div>
            <span className="px-2.5 py-0.5 rounded bg-light-secondary-container/60 dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container font-label text-label-sm shrink-0">
              {isSuperAdmin ? 'Super Admin' : (adminUser?.role ?? 'Staff')}
            </span>
          </div>

          <div className="rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-1">
            <p className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
              Primary Super Admin (1 Owner Authority)
            </p>
            <p className="font-title text-body-md font-semibold truncate">
              {adminUser?.name}
            </p>
            <p className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {adminUser?.email}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Private Staff Login Link (share only with authorized staff):
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={staffLoginUrl}
                aria-label="Private Staff Login URL"
                className="flex-1 min-w-0 min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm"
              />
              <button
                type="button"
                onClick={handleCopyStaffUrl}
                className="min-h-[40px] px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center gap-1.5 font-label text-label-sm shrink-0"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {isSuperAdmin ? (
            <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-md">Add Staff Login Account</span>
                <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {staffAccounts.length} added
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Enter your staff member’s Gmail address below. Once added, they can sign in at the private staff link with Google — only the Super Admin can add or remove staff accounts.
              </p>

              <form onSubmit={handleAddStaffAccount} className="flex flex-col gap-2">
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="Staff Full Name (e.g. Jibon Sharma / Ashish)"
                  className="min-h-[42px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                />
                <input
                  type="email"
                  required
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  placeholder="Staff Google Email (e.g. staff@gmail.com)"
                  className="min-h-[42px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value as StaffAccountRole)}
                    className="min-h-[42px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
                  >
                    <option value="Manager">Manager (Full Operations)</option>
                    <option value="Receptionist">Receptionist (Bookings &amp; POS)</option>
                    <option value="Master Barber">Master Barber (Bookings &amp; POS)</option>
                    <option value="Barber">Barber (Bookings &amp; POS)</option>
                  </select>
                  <button
                    type="submit"
                    disabled={savingStaff}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{savingStaff ? 'Adding...' : 'Add Staff Account'}</span>
                  </button>
                </div>
              </form>

              {accessMsg && (
                <p className="font-body text-label-sm text-light-success dark:text-dark-success">
                  {accessMsg}
                </p>
              )}
              {accessError && (
                <p className="font-body text-label-sm text-light-error dark:text-dark-error">
                  {accessError}
                </p>
              )}

              {loadingStaff ? (
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Loading staff accounts...
                </p>
              ) : staffAccounts.length === 0 ? (
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No staff login accounts added yet. Add a receptionist, manager, or barber email above.
                </p>
              ) : (
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border rounded border-light-outline-variant dark:border-dark-outline-variant">
                  {staffAccounts.map((acc) => (
                    <div
                      key={acc.email}
                      className="px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-body-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-label text-label-md truncate">
                          {acc.name}{' '}
                          <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary">
                            · {acc.role}
                          </span>
                        </p>
                        <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {acc.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleToggleStaffActive(acc)}
                          className={`min-h-[32px] px-2.5 py-1 rounded font-label text-label-sm ${
                            acc.active
                              ? 'bg-light-success/15 text-light-success dark:text-dark-success'
                              : 'border border-light-outline-variant dark:border-dark-outline-variant'
                          }`}
                        >
                          {acc.active ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRemoveStaffAccount(acc.email)}
                          aria-label={`Remove ${acc.email}`}
                          className="min-h-[32px] px-2 py-1 rounded text-light-error dark:text-dark-error hover:bg-light-error-container/30"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <Lock className="w-4 h-4 shrink-0" />
              <p className="font-body text-body-sm">
                Staff account permissions are managed exclusively by the Super Admin.
              </p>
            </div>
          )}
        </div>

        <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg">Workspace Preferences</h2>
          <div className="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-label text-label-md">Theme mode</span>
            <button
              type="button"
              onClick={toggleTheme}
              className="min-h-[40px] px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
            >
              {theme === 'dark' ? 'Dark mode' : 'Light mode'}
            </button>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <span className="font-label text-label-md">Default language</span>
            <button
              type="button"
              onClick={toggleLanguage}
              className="min-h-[40px] px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
            >
              {language === 'en' ? 'English (EN)' : 'বাংলা (BN)'}
            </button>
          </div>
          {isSuperAdmin && (
            <div className="pt-2">
              <button
                type="button"
                onClick={resetDemoData}
                className="w-full sm:w-auto min-h-[44px] px-3.5 py-2 rounded border border-light-error/40 text-light-error dark:text-dark-error font-label text-label-md hover:bg-light-error-container/30"
              >
                Reset studio sample data
              </button>
            </div>
          )}
        </div>

        {/* Admin-Only Telegram Direct Booking Notifications */}
        {isSuperAdmin && (
          <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Bell className="w-4 h-4 text-light-secondary dark:text-dark-secondary shrink-0" />
                <h2 className="font-title text-title-md">Telegram Direct Booking Alerts</h2>
              </div>
              <button
                type="button"
                onClick={() => updateCms({ telegramNotifyEnabled: !telegramEnabled })}
                className={`min-h-[36px] px-3 py-1 rounded font-label text-label-sm shrink-0 ${
                  telegramEnabled
                    ? 'bg-light-success/15 text-light-success dark:text-dark-success'
                    : 'border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {telegramEnabled ? 'Active' : 'Paused'}
              </button>
            </div>

            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Hidden from public visitors. Whenever a customer confirms a booking or submits a Contact inquiry, this server-side alert sends their name, phone, service, barber, slot, and payment status directly to your salon Telegram chat.
            </p>

            <div className="rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <p className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                Cloudflare Pages Setup (Server-Side Secrets)
              </p>
              <p>1. Create a bot with <span className="font-mono">@BotFather</span> and copy the Bot Token.</p>
              <p>2. Message your bot or add it to your staff group to get your <span className="font-mono">chat_id</span>.</p>
              <p>
                3. In Cloudflare Pages → Settings → Environment variables, add{' '}
                <span className="font-mono text-light-on-surface dark:text-dark-on-surface">TELEGRAM_BOT_TOKEN</span> and{' '}
                <span className="font-mono text-light-on-surface dark:text-dark-on-surface">TELEGRAM_CHAT_ID</span> (encrypted, never exposed to browser).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={testingTelegram}
                onClick={() => void handleTestTelegram()}
                className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{testingTelegram ? 'Sending test...' : 'Send Test Notification'}</span>
              </button>
            </div>

            {telegramStatus && (
              <p
                className={`font-body text-body-sm ${
                  telegramStatus.ok
                    ? 'text-light-success dark:text-dark-success'
                    : 'text-light-error dark:text-dark-error'
                }`}
              >
                {telegramStatus.message}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="lg:col-span-7 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
        <div className="px-gutter-md py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-md">Studio Audit Trail</h2>
          <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary">
            {auditLog.length} events
          </span>
        </div>
        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant max-h-[420px] overflow-y-auto">
          {auditLog.map((entry) => (
            <div key={entry.id} className="px-gutter-md py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-gutter-md">
              <div className="min-w-0">
                <p className="font-title text-body-md font-semibold">{entry.action}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {entry.details}
                </p>
              </div>
              <div className="sm:text-right shrink-0 flex sm:block items-center gap-2">
                <p className="font-mono text-label-sm">{entry.timestamp}</p>
                <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {entry.actor}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
