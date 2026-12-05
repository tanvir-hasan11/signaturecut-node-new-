import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { useSalon } from '../../../context/SalonContext';
import { ContactInquiry } from '../../../types/salon';

export const ContactPage: React.FC = () => {
  const { cms, language, submitInquiry } = useSalon();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+880 1');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Appointment Help');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState<ContactInquiry | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

  const topics =
    language === 'bn'
      ? [
          { value: 'Appointment Help', label: 'অ্যাপয়েন্টমেন্ট সহায়তা' },
          { value: 'Groom Wedding Package', label: 'গ্রুম ওয়েডিং প্যাকেজ' },
          { value: 'VIP Lounge Inquiry', label: 'ভিআইপি লাউঞ্জ রিজার্ভেশন' },
          { value: 'Feedback & Support', label: 'মতামত ও সাপোর্ট' },
        ]
      : [
          { value: 'Appointment Help', label: 'Appointment Help' },
          { value: 'Groom Wedding Package', label: 'Groom Wedding Package' },
          { value: 'VIP Lounge Inquiry', label: 'VIP Lounge Reservation' },
          { value: 'Feedback & Support', label: 'Feedback & Support' },
        ];

  const faqs =
    language === 'bn'
      ? [
          {
            q: 'আপনারা হাইজিন ও জীবাণুমুক্তকরণের ক্ষেত্রে কী মান অনুসরণ করেন?',
            a: 'Signature Cut-এ প্রতিটি ক্লায়েন্টের জন্য ১০০% UV-জীবাণুমুক্ত সরঞ্জাম, পরিষ্কার তোয়ালে এবং নতুন সিঙ্গেল-ইউজ ব্লেড নিশ্চিত করা হয়।',
          },
          {
            q: 'অ্যাপয়েন্টমেন্ট বাতিল বা সময় পরিবর্তন করার নিয়ম কী?',
            a: 'আপনার SC-XXXX বুকিং কোড ও মোবাইল নম্বর ব্যবহার করে "বুকিং ট্র্যাক" অপশন অথবা আমাদের হটলাইনে কল করে বিনামূল্যে সময় পরিবর্তন বা বাতিল করতে পারবেন।',
          },
          {
            q: 'কোন কোন পেমেন্ট মাধ্যম গ্রহণ করা হয়?',
            a: 'স্টুডিও রিসেপশনে ক্যাশ বা বিকাশ এবং অনলাইন বুকিংয়ে bKash, Nagad বা কার্ডের মাধ্যমে পেমেন্ট করা যায়।',
          },
          {
            q: 'সেলুনের ঠিকানা, পার্কিং ও খোলার সময়সূচি কী?',
            a: `${cms.address} (${cms.hours})। এসি প্রাইম ও ভিআইপি লাউঞ্জে ফ্রি পার্কিং ও ফ্রি ওয়াই-ফাই সুবিধা রয়েছে। কল করুন ${cms.phone} অথবা ইমেইল করুন ${cms.email}।`,
          },
        ]
      : [
          {
            q: 'What hygiene & sterilization standards do you follow?',
            a: 'Signature Cut guarantees a sealed single-use blade, freshly laundered towels, and UV-sterilized grooming tools for 100% of appointments.',
          },
          {
            q: 'What is your cancellation and rescheduling policy?',
            a: 'You may reschedule or cancel free of charge before your slot using your SC-XXXX reference in Manage Booking or by calling our desk.',
          },
          {
            q: 'Which payment methods are accepted?',
            a: 'Pay at salon reception (Cash or bKash) or select bKash, Nagad, or Card during online checkout.',
          },
          {
            q: 'Where is Signature Cut located and is parking available?',
            a: `${cms.address} (${cms.hours}). Complimentary parking, AC Prime & VIP Lounge seating, and free Wi-Fi are available. Call ${cms.phone} or email ${cms.email}.`,
          },
        ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError(language === 'bn' ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।' : 'Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setFormError(
        language === 'bn'
          ? 'সঠিক মোবাইল নম্বর দিন (+880 1XXX-XXXXXX)।'
          : 'Please enter a valid mobile number.',
      );
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError(
        language === 'bn' ? 'সঠিক ইমেইল ঠিকানা দিন।' : 'Please enter a valid email address.',
      );
      return;
    }
    if (message.trim().length < 5) {
      setFormError(
        language === 'bn'
          ? 'অনুগ্রহ করে আপনার বার্তাটি বিস্তারিত লিখুন।'
          : 'Please write a short message so our desk can assist you.',
      );
      return;
    }

    setFormError('');
    const created = submitInquiry({ name, phone, email, topic, message });
    setSubmitted(created);
    setName('');
    setPhone('+880 1');
    setEmail('');
    setMessage('');
  };

  const buildWhatsAppHandoff = (inq: ContactInquiry) => {
    const digits = cms.phone.replace(/\D/g, '') || '8801977750868';
    const base = cms.whatsappUrl?.startsWith('http') ? cms.whatsappUrl : `https://wa.me/${digits}`;
    const body = `Inquiry ${inq.ref} (${inq.topic})\nName: ${inq.name}\nPhone: ${inq.phone}\nMessage: ${inq.message}`;
    const sep = base.includes('?') ? '&' : '?';
    return `${base}${sep}text=${encodeURIComponent(body)}`;
  };

  return (
    <div className="flex flex-col">
      {/* Header */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <div className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>{cms.studioName}</span>
              <span aria-hidden="true">·</span>
              <span>{language === 'bn' ? 'যোগাযোগ ও সহায়তা' : 'Contact & Studio Support'}</span>
            </div>
            <h1 className="font-display text-display-md-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              {language === 'bn'
                ? 'চট্টগ্রাম স্টুডিওতে যোগাযোগ করুন বা কলব্যাক রিকোয়েস্ট পাঠান'
                : 'Reach our Chattogram front desk or visit the lounge.'}
            </h1>
            <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {language === 'bn'
                ? 'সপ্তাহের ৭ দিন সকাল ১০টা থেকে রাত ১১টা পর্যন্ত আমরা আপনার সেবায় প্রস্তুত।'
                : 'Open 7 days a week for appointments, wedding group consultations, and VIP Lounge inquiries.'}
            </p>
          </div>

          {/* 4-Column Studio Contact Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                {language === 'bn' ? 'স্টুডিও ঠিকানা' : 'Studio Address'}
              </span>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {cms.address}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {language === 'bn' ? 'সময়সূচি' : 'Operating Hours'}
              </span>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {cms.hours}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                {language === 'bn' ? 'ফোন / হটলাইন' : 'Phone Hotline'}
              </span>
              <a
                href={`tel:${cms.phone.replace(/[^+\d]/g, '')}`}
                className="font-mono text-body-md text-light-on-surface dark:text-dark-on-surface hover:underline tabular-nums"
              >
                {cms.phone}
              </a>
            </div>
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                {language === 'bn' ? 'ইমেইল' : 'Email'}
              </span>
              <a
                href={`mailto:${cms.email}`}
                className="font-mono text-body-md text-light-on-surface dark:text-dark-on-surface hover:underline break-all"
              >
                {cms.email}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Contact Form + Channels & FAQ */}
      <section className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Left: Validated Inquiry Form */}
        <div className="lg:col-span-6 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {language === 'bn' ? 'সরাসরি বার্তা পাঠান' : 'Send a message to our desk'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              {language === 'bn'
                ? 'গ্রুপ বুকিং, ওয়েডিং প্যাকেজ বা যেকোনো প্রশ্নের জন্য ফর্মটি পূরণ করুন।'
                : 'Ask about Groom Wedding Packages, VIP Lounge availability, or custom scheduling.'}
            </p>
          </div>

          {submitted ? (
            <div className="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start gap-gutter-sm">
                <CheckCircle2 className="w-5 h-5 text-light-success dark:text-dark-success shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md">
                    {language === 'bn' ? 'আপনার বার্তা গ্রহণ করা হয়েছে' : 'Inquiry received by front desk'}
                  </h3>
                  <p className="font-mono text-label-md text-light-secondary dark:text-dark-secondary">
                    {language === 'bn' ? 'রেফারেন্স' : 'Reference'}: {submitted.ref}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {language === 'bn'
                      ? 'আমাদের টিম শীঘ্রই আপনার নম্বরে যোগাযোগ করবে। দ্রুত রেসপন্সের জন্য হোয়াটসঅ্যাপে পাঠাতে পারেন:'
                      : 'Our Chattogram reception has been alerted and will follow up shortly. For an instant reply, you can also forward via WhatsApp:'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-gutter-sm">
                <a
                  href={buildWhatsAppHandoff(submitted)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{language === 'bn' ? 'হোয়াটসঅ্যাপে পাঠান' : 'Forward to WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="min-h-[42px] px-3 py-2 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline"
                >
                  {language === 'bn' ? 'আরেকটি বার্তা পাঠান' : 'Send another inquiry'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
              {formError && (
                <div className="rounded px-gutter-md py-2.5 bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-body text-body-sm">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {language === 'bn' ? 'আপনার নাম *' : 'Full Name *'}
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={language === 'bn' ? 'যেমন: তানভীর রহিম' : 'e.g. Tanvir Rahim'}
                    className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {language === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {language === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (Optional)'}
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md">
                    {language === 'bn' ? 'বিষয়' : 'Topic'}
                  </span>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="min-h-[44px] rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                  >
                    {topics.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md">
                  {language === 'bn' ? 'আপনার বার্তা *' : 'Message *'}
                </span>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={
                    language === 'bn'
                      ? 'আপনার পছন্দের তারিখ, সার্ভিস বা প্রশ্ন লিখুন...'
                      : 'Share your preferred date, package question, or callback timing...'
                  }
                  className="rounded px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-md"
                />
              </label>

              <button
                type="submit"
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'bn' ? 'বার্তা পাঠান' : 'Submit inquiry'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Right: Direct Messaging Channels + FAQ */}
        <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
          {/* Direct Channels Card */}
          <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {language === 'bn' ? 'সরাসরি চ্যানেল ও লোকেশন' : 'Direct Channels & Directions'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {cms.googleMapsUrl && (
                <a
                  href={cms.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center justify-between gap-2 px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container hover:border-champagne-gold"
                >
                  <span className="inline-flex items-center gap-2 font-label text-label-md">
                    <MapPin className="w-4 h-4 text-light-secondary dark:text-dark-secondary" />
                    {language === 'bn' ? 'গুগল ম্যাপ ডিরেকশন' : 'Google Maps'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              )}
              {cms.whatsappUrl && (
                <a
                  href={cms.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center justify-between gap-2 px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container hover:border-champagne-gold"
                >
                  <span className="inline-flex items-center gap-2 font-label text-label-md">
                    <MessageCircle className="w-4 h-4 text-light-secondary dark:text-dark-secondary" />
                    WhatsApp
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              )}
              {cms.phone && (
                <a
                  href={`tel:${cms.phone.replace(/[^+\d]/g, '')}`}
                  className="min-h-[46px] inline-flex items-center justify-between gap-2 px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container hover:border-champagne-gold"
                >
                  <span className="inline-flex items-center gap-2 font-label text-label-md">
                    <Phone className="w-4 h-4 text-light-secondary dark:text-dark-secondary" />
                    {language === 'bn' ? 'সরাসরি কল করুন' : 'Call Reception'}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {cms.phone}
                  </span>
                </a>
              )}
              {cms.facebookUrl && (
                <a
                  href={
                    cms.facebookUrl.startsWith('http')
                      ? cms.facebookUrl
                      : `https://${cms.facebookUrl}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center justify-between gap-2 px-gutter-md py-2.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container hover:border-champagne-gold"
                >
                  <span className="font-label text-label-md">
                    {language === 'bn' ? 'ফেসবুক পেজ' : 'Facebook Page'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              )}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface pb-gutter-xs">
              {language === 'bn' ? 'সাধারণ প্রশ্নোত্তর ও নীতিমালা' : 'FAQ & Studio Policies'}
            </h2>
            {faqs.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="w-full min-h-[40px] flex items-center justify-between gap-gutter-sm text-left"
                  >
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2 pb-1">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
