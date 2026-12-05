import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  Plus,
  Star,
  Tag,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useSalon } from '../../context/SalonContext';
import { INITIAL_PROMO_CODES } from '../../data/initialData';
import { formatBDT } from '../../data/translations';
import { PromoCode } from '../../types/salon';
import {
  isValidGa4Id,
  isValidGoogleAdsId,
  isValidMetaPixelId,
} from '../../utils/marketingSeo';

export const MarketingModule: React.FC = () => {
  const { cms, updateCms, appointments } = useSalon();

  // Ad Pixels & Google Review state
  const [metaPixelId, setMetaPixelId] = useState(cms.metaPixelId || '');
  const [ga4MeasurementId, setGa4MeasurementId] = useState(cms.ga4MeasurementId || '');
  const [googleAdsId, setGoogleAdsId] = useState(cms.googleAdsId || '');
  const [googleReviewUrl, setGoogleReviewUrl] = useState(
    cms.googleReviewUrl || cms.googleMapsUrl || '',
  );
  const [marketingSaved, setMarketingSaved] = useState(false);
  const [marketingError, setMarketingError] = useState('');

  // Promo Codes state
  const promoCodes: PromoCode[] =
    Array.isArray(cms.promoCodes) && cms.promoCodes.length > 0
      ? cms.promoCodes
      : INITIAL_PROMO_CODES;
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoType, setNewPromoType] = useState<'percent' | 'fixed'>('percent');
  const [newPromoValue, setNewPromoValue] = useState(15);
  const [newPromoMin, setNewPromoMin] = useState(200);
  const [newPromoLabel, setNewPromoLabel] = useState('');

  // UTM Campaign Link Builder state
  const [utmSource, setUtmSource] = useState('facebook');
  const [utmMedium, setUtmMedium] = useState('paid_reels');
  const [utmCampaign, setUtmCampaign] = useState('ctg_haircut_offer');
  const [utmTargetPath, setUtmTargetPath] = useState('/');
  const [copiedUtm, setCopiedUtm] = useState(false);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://thesignaturecut.com';

  const builtUtmUrl = (() => {
    const params = new URLSearchParams();
    if (utmSource.trim()) params.set('utm_source', utmSource.trim());
    if (utmMedium.trim()) params.set('utm_medium', utmMedium.trim());
    if (utmCampaign.trim()) params.set('utm_campaign', utmCampaign.trim());
    const qs = params.toString();
    return `${origin}${utmTargetPath}${qs ? `?${qs}` : ''}`;
  })();

  // Live Campaign Attribution & Promo Analytics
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
  const utmRows = Object.values(utmStats).sort((a, b) => b.revenue - a.revenue);
  const promoBookings = validApts.filter((a) => Boolean(a.promoCode));
  const promoSavingsTotal = promoBookings.reduce((sum, a) => sum + (a.discountAmount ?? 0), 0);
  const upsellBookings = validApts.filter((a) => a.addonNames && a.addonNames.length > 0);

  const handleSaveMarketing = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPixel = metaPixelId.trim();
    const cleanGa4 = ga4MeasurementId.trim().toUpperCase();
    const cleanAds = googleAdsId.trim().toUpperCase();
    const cleanReview = googleReviewUrl.trim();

    if (cleanPixel && !isValidMetaPixelId(cleanPixel)) {
      setMarketingError('Meta Pixel ID must be 10–20 digits (e.g. 123456789012345).');
      return;
    }
    if (cleanGa4 && !isValidGa4Id(cleanGa4)) {
      setMarketingError('GA4 Measurement ID must look like G-XXXXXXXXXX.');
      return;
    }
    if (cleanAds && !isValidGoogleAdsId(cleanAds)) {
      setMarketingError('Google Ads ID must look like AW-123456789.');
      return;
    }
    if (cleanReview && !/^https?:\/\//i.test(cleanReview)) {
      setMarketingError('Google Review Link must start with https://');
      return;
    }

    setMarketingError('');
    updateCms({
      metaPixelId: cleanPixel,
      ga4MeasurementId: cleanGa4,
      googleAdsId: cleanAds,
      googleReviewUrl: cleanReview,
    });
    setMarketingSaved(true);
    setTimeout(() => setMarketingSaved(false), 2500);
  };

  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = newPromoCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 20);
    if (cleanCode.length < 3) return;
    const cleanValue =
      newPromoType === 'percent'
        ? Math.max(1, Math.min(90, Math.round(newPromoValue)))
        : Math.max(10, Math.min(50000, Math.round(newPromoValue)));
    const cleanMin = Math.max(0, Math.min(100000, Math.round(newPromoMin)));
    const created: PromoCode = {
      code: cleanCode,
      label:
        newPromoLabel.trim() ||
        `${newPromoType === 'percent' ? `${cleanValue}% off` : `${formatBDT(cleanValue)} off`} (min ${formatBDT(cleanMin)})`,
      discountType: newPromoType,
      value: cleanValue,
      minOrder: cleanMin,
      active: true,
    };
    const next = [created, ...promoCodes.filter((p) => p.code !== cleanCode)].slice(0, 12);
    updateCms({ promoCodes: next });
    setNewPromoCode('');
    setNewPromoLabel('');
  };

  const handleTogglePromo = (code: string) => {
    updateCms({
      promoCodes: promoCodes.map((p) => (p.code === code ? { ...p, active: !p.active } : p)),
    });
  };

  const handleDeletePromo = (code: string) => {
    updateCms({
      promoCodes: promoCodes.filter((p) => p.code !== code),
    });
  };

  const handleCopyUtm = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(builtUtmUrl);
      setCopiedUtm(true);
      setTimeout(() => setCopiedUtm(false), 2000);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg max-w-5xl">
      {/* Live Campaign Attribution & Sales Growth KPIs */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-start gap-2.5">
          <TrendingUp className="w-5 h-5 text-light-secondary dark:text-dark-secondary shrink-0 mt-0.5" />
          <div>
            <h2 className="font-title text-title-lg">Campaign Attribution &amp; Conversion ROI</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Bookings and revenue grouped by UTM ad source, promo redemptions, and booking upsells.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {utmRows.slice(0, 4).map((row) => (
            <div
              key={row.label}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-3.5 flex flex-col gap-0.5"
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between gap-2">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Promo Code Bookings
              </p>
              <p className="font-headline text-title-md tabular-nums">{promoBookings.length}</p>
            </div>
            <span className="font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
              {formatBDT(promoSavingsTotal)} saved
            </span>
          </div>
          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between gap-2">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Add-on Upsell Orders
              </p>
              <p className="font-headline text-title-md tabular-nums">{upsellBookings.length}</p>
            </div>
            <span className="font-label text-label-sm text-light-success dark:text-dark-success">
              Active in Booking
            </span>
          </div>
          <div className="rounded border border-light-outline-variant dark:border-dark-outline-variant p-3 flex items-center justify-between gap-2">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Active Promo Codes
              </p>
              <p className="font-headline text-title-md tabular-nums">
                {promoCodes.filter((p) => p.active).length} / {promoCodes.length}
              </p>
            </div>
            <Tag className="w-4 h-4 text-light-secondary dark:text-dark-secondary shrink-0" />
          </div>
        </div>
      </section>

      {/* Ad Pixels & 5-Star Google Review Link */}
      <form
        onSubmit={handleSaveMarketing}
        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
      >
        <div className="flex items-start gap-2.5">
          <Star className="w-5 h-5 text-champagne-gold shrink-0 mt-0.5" />
          <div>
            <h2 className="font-title text-title-lg">Ad Tracking Pixels &amp; Google Reviews</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Connect Meta Pixel, Google Analytics 4, or Google Ads to automatically track PageView, InitiateCheckout, Schedule/Purchase, and Contact events.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Meta (Facebook/IG) Pixel ID</span>
            <input
              type="text"
              value={metaPixelId}
              onChange={(e) => setMetaPixelId(e.target.value)}
              placeholder="e.g. 123456789012345"
              className="min-h-[42px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Google Analytics 4 (GA4) ID</span>
            <input
              type="text"
              value={ga4MeasurementId}
              onChange={(e) => setGa4MeasurementId(e.target.value)}
              placeholder="e.g. G-XXXXXXXXXX"
              className="min-h-[42px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm uppercase"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Google Ads Conversion ID</span>
            <input
              type="text"
              value={googleAdsId}
              onChange={(e) => setGoogleAdsId(e.target.value)}
              placeholder="e.g. AW-123456789"
              className="min-h-[42px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm uppercase"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-sm">
            Google 5-Star Review Link (shown after booking &amp; in WhatsApp POS invoices)
          </span>
          <input
            type="url"
            value={googleReviewUrl}
            onChange={(e) => setGoogleReviewUrl(e.target.value)}
            placeholder="https://g.page/r/.../review or your Google Maps URL"
            className="min-h-[42px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
          />
        </label>

        {marketingError && (
          <p className="font-body text-body-sm text-light-error dark:text-dark-error">
            {marketingError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-gutter-md">
          <button
            type="submit"
            className="min-h-[42px] px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
          >
            Save Tracking &amp; Review Links
          </button>
          {marketingSaved && (
            <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-success dark:text-dark-success">
              <Check className="w-4 h-4" /> Tracking settings saved
            </span>
          )}
        </div>
      </form>

      {/* Promo Codes Manager */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-light-secondary dark:text-dark-secondary" />
          <div>
            <h2 className="font-title text-title-lg">
              Booking Promo Codes ({promoCodes.length}/12)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Customers can apply active codes during online booking checkout.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddPromo} className="grid grid-cols-1 sm:grid-cols-6 gap-2 items-end">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Code *</span>
            <input
              type="text"
              required
              minLength={3}
              maxLength={20}
              value={newPromoCode}
              onChange={(e) => setNewPromoCode(e.target.value.toUpperCase())}
              placeholder="EID20"
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm uppercase"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Discount Type</span>
            <select
              value={newPromoType}
              onChange={(e) => setNewPromoType(e.target.value as 'percent' | 'fixed')}
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            >
              <option value="percent">Percent (%)</option>
              <option value="fixed">Fixed (BDT ৳)</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Value</span>
            <input
              type="number"
              min={1}
              value={newPromoValue}
              onChange={(e) => setNewPromoValue(Number(e.target.value) || 0)}
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Min Order (৳)</span>
            <input
              type="number"
              min={0}
              value={newPromoMin}
              onChange={(e) => setNewPromoMin(Number(e.target.value) || 0)}
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Short Note</span>
            <input
              type="text"
              maxLength={60}
              value={newPromoLabel}
              onChange={(e) => setNewPromoLabel(e.target.value)}
              placeholder="Eid special offer"
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            />
          </label>
          <button
            type="submit"
            disabled={promoCodes.length >= 12}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>Add Code</span>
          </button>
        </form>

        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant rounded border border-light-outline-variant dark:border-dark-outline-variant">
          {promoCodes.map((promo) => (
            <div
              key={promo.code}
              className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="font-mono text-label-md font-semibold text-light-secondary dark:text-dark-secondary">
                  {promo.code}{' '}
                  <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                    ·{' '}
                    {promo.discountType === 'percent'
                      ? `${promo.value}% off`
                      : `${formatBDT(promo.value)} off`}{' '}
                    (min {formatBDT(promo.minOrder)})
                  </span>
                </p>
                <p className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {promo.label}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTogglePromo(promo.code)}
                  className={`min-h-[34px] px-2.5 py-1 rounded font-label text-label-sm ${
                    promo.active
                      ? 'bg-light-success/15 text-light-success dark:text-dark-success'
                      : 'border border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  {promo.active ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePromo(promo.code)}
                  aria-label={`Delete ${promo.code}`}
                  className="min-h-[34px] px-2.5 py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* UTM Ad Campaign Link Builder */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-2">
          <Link2 className="w-5 h-5 text-light-secondary dark:text-dark-secondary" />
          <div>
            <h2 className="font-title text-title-lg">Ad Campaign Link Builder (UTM Tracker)</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Paste these links into Facebook Reels Ads, Instagram Bio, Google Ads, or WhatsApp broadcasts to track exact bookings &amp; revenue per ad.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Channel (utm_source)</span>
            <select
              value={utmSource}
              onChange={(e) => setUtmSource(e.target.value)}
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            >
              <option value="facebook">facebook</option>
              <option value="instagram">instagram</option>
              <option value="google">google</option>
              <option value="whatsapp">whatsapp</option>
              <option value="tiktok">tiktok</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Medium (utm_medium)</span>
            <input
              type="text"
              value={utmMedium}
              onChange={(e) => setUtmMedium(e.target.value)}
              placeholder="paid_reels"
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Campaign Name</span>
            <input
              type="text"
              value={utmCampaign}
              onChange={(e) => setUtmCampaign(e.target.value)}
              placeholder="eid_groom_promo"
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-body-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-sm">Landing Page</span>
            <select
              value={utmTargetPath}
              onChange={(e) => setUtmTargetPath(e.target.value)}
              className="min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm"
            >
              <option value="/">Home (/)</option>
              <option value="/services">Services &amp; Pricing (/services)</option>
              <option value="/gallery">Gallery (/gallery)</option>
              <option value="/contact">Contact (/contact)</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={builtUtmUrl}
            aria-label="Generated UTM Campaign URL"
            className="flex-1 min-w-0 min-h-[40px] rounded px-3 py-1.5 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm"
          />
          <button
            type="button"
            onClick={handleCopyUtm}
            className="min-h-[40px] px-3.5 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center gap-1.5 font-label text-label-sm hover:border-champagne-gold shrink-0"
          >
            {copiedUtm ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedUtm ? 'Copied' : 'Copy Ad Link'}</span>
          </button>
        </div>
      </section>

      {/* Local SEO & Search Engine Files */}
      <section className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-sm">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-light-secondary dark:text-dark-secondary" />
          <h2 className="font-title text-title-lg">Local SEO &amp; Rich Snippets</h2>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Dynamic per-page titles, meta descriptions, OpenGraph &amp; Twitter cards, canonical URLs, and HairSalon Schema.org JSON-LD (with live BDT service catalog) are automatically active across all public routes.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm hover:border-champagne-gold"
          >
            <span>/sitemap.xml</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant font-mono text-label-sm hover:border-champagne-gold"
          >
            <span>/robots.txt</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70" />
          </a>
        </div>
      </section>
    </div>
  );
};
