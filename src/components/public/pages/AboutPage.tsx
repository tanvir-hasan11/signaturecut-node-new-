import React from 'react';
import { ArrowRight, CalendarCheck, Star } from 'lucide-react';
import { useSalon } from '../../../context/SalonContext';
import { ASSET_IMAGES, INITIAL_CMS, sortStylistsOwnerFirst } from '../../../data/initialData';
import { SafeImage } from '../../SafeImage';

interface AboutPageProps {
  onOpenBooking: (serviceId?: string, stylistId?: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenBooking }) => {
  const { cms, stylists, language, navigatePublicPage } = useSalon();

  const story =
    language === 'bn'
      ? cms.aboutStoryBn || INITIAL_CMS.aboutStoryBn
      : cms.aboutStory || INITIAL_CMS.aboutStory;

  const standards =
    language === 'bn'
      ? [
          {
            num: '০১',
            title: '১০০% ইউভি জীবাণুমুক্ত সরঞ্জাম',
            body: 'প্রতিটি ক্লায়েন্টের আগে ক্লিপার, কাঁচি এবং চিরুনি UV স্টেরিলাইজারে জীবাণুমুক্ত করা হয় এবং প্রতিটি শেভে নতুন ব্লেড ব্যবহার করা হয়।',
          },
          {
            num: '০২',
            title: 'ব্যক্তিগত স্টাইল পরামর্শ',
            body: 'আপনার মুখের গড়ন, চুলের টেক্সচার ও পেশাগত চাহিদা অনুযায়ী মাস্টার বারবার প্রতিটি কাটের আগে পরামর্শ দেন।',
          },
          {
            num: '০৩',
            title: 'প্রাইম ও ভিআইপি লাউঞ্জ অভিজ্ঞতা',
            body: 'নীরব ও আরামদায়ক পরিবেশ, গরম তোয়ালে স্টিম বাথ এবং প্রিমিয়াম গ্রুমিং পণ্যের নিশ্চয়তা।',
          },
          {
            num: '০৪',
            title: 'সময়ানুবর্তিতা ও ডিজিটাল বুকিং',
            body: 'আমাদের ওয়েবসাইটে ১ মিনিটে অনলাইন স্লট বুক করে দীর্ঘ অপেক্ষা ছাড়াই নির্ধারিত সময়ে সেবা নিন।',
          },
        ]
      : [
          {
            num: '01',
            title: '100% UV-Sterilized Kits & Fresh Blades',
            body: 'Every clipper guard, shear, and comb rotates through UV sterilization before each guest, paired with a sealed single-use blade.',
          },
          {
            num: '02',
            title: 'Tailored Style Consultation',
            body: 'Every chair session begins with a focused 5-minute consultation covering face shape, growth direction, and daily maintenance.',
          },
          {
            num: '03',
            title: 'Prime & VIP Lounge Hospitality',
            body: 'Calm acoustic atmosphere, essential-oil hot towel rituals, and curated backbar skincare for both quick cuts and full wedding prep.',
          },
          {
            num: '04',
            title: 'Zero-Queue Digital Scheduling',
            body: 'Reserve your preferred barber online in under 60 seconds with transparent BDT rates and bKash, Nagad, Card, or Studio payment.',
          },
        ];

  return (
    <div className="flex flex-col">
      {/* Editorial Story Hero */}
      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-2 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>{language === 'bn' ? 'আমাদের গল্প' : 'About the Studio'}</span>
                <span aria-hidden="true">·</span>
                <span>{cms.address}</span>
              </div>
              <h1 className="font-display text-display-md-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                {language === 'bn'
                  ? 'চট্টগ্রামে আধুনিক পুরুষদের আস্থার গ্রুমিং স্টুডিও'
                  : 'Calm studio hospitality meets precision gentlemen’s barbering.'}
              </h1>
              <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                {story}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <p className="font-headline text-headline-md tabular-nums">5,000+</p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {language === 'bn' ? 'সন্তুষ্ট ক্লায়েন্ট' : 'Completed visits'}
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-md tabular-nums">
                  {stylists.length}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {language === 'bn' ? 'দক্ষ স্টাইলিস্ট' : 'Master barbers'}
                </p>
              </div>
              <div>
                <p className="font-headline text-headline-md tabular-nums">7 Days</p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {language === 'bn' ? 'সকাল ১০ – রাত ১১' : '10 AM – 11 PM'}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
              <SafeImage
                src={cms.heroImage || ASSET_IMAGES.heroInterior}
                alt="Signature Cut Chattogram Studio Interior"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Studio Standards (Editorial Numbered List) */}
      <section className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs max-w-2xl">
          <p className="font-label text-label-md text-light-secondary dark:text-dark-secondary">
            {language === 'bn' ? 'আমাদের মানদণ্ড' : 'Studio Standards'}
          </p>
          <h2 className="font-display text-display-md-mobile sm:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
            {language === 'bn'
              ? 'কেন প্রতিদিনের গ্রুমিংয়ে Signature Cut আলাদা'
              : 'Four disciplines behind every chair at Signature Cut'}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {standards.map((item) => (
            <div
              key={item.num}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums">
                {item.num}.
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {item.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Leadership Note & Lounge Amenities */}
      <section className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg pb-gutter-xl sm:pb-section">
        <div className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 min-h-[240px]">
            <SafeImage
              src={
                sortStylistsOwnerFirst(stylists)[0]?.image ||
                ASSET_IMAGES.jibonSharma
              }
              alt={cms.ownerName || 'Jibon Sharma — Master Barber & Owner'}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="lg:col-span-7 p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <p className="font-label text-label-md text-light-secondary dark:text-dark-secondary">
                {language === 'bn' ? 'স্টুডিও নেতৃত্ব ও প্রতিশ্রুতি' : 'Studio Leadership & Promise'}
              </p>
              <blockquote className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
                “{language === 'bn'
                  ? cms.ownerMessageBn || INITIAL_CMS.ownerMessageBn
                  : cms.ownerMessage || INITIAL_CMS.ownerMessage}”
              </blockquote>
              <div className="pt-1">
                <p className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {cms.ownerName || INITIAL_CMS.ownerName}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {cms.ownerRole || INITIAL_CMS.ownerRole} · {cms.studioName}
                </p>
              </div>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
              {(language === 'bn'
                ? [
                    'এসি প্রাইম ও ভিআইপি লাউঞ্জ',
                    'ফ্রি কার ও বাইক পার্কিং',
                    'কমপ্লিমেন্টারি রিফ্রেশমেন্ট',
                    'হাই-স্পিড ফ্রি ওয়াই-ফাই',
                    'ইম্পোর্টেড অর্গানিক প্রোডাক্ট',
                    '১০০% ইউভি জীবাণুমুক্ত',
                  ]
                : [
                    'AC Prime & VIP Lounge',
                    'Complimentary Parking',
                    'Lounge Refreshments',
                    'High-Speed Free Wi-Fi',
                    'Imported Organic Backbar',
                    '100% UV-Sterilized Kits',
                  ]
              ).map((amenity) => (
                <p
                  key={amenity}
                  className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  · {amenity}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Complete Master Barbers Roster */}
      <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-y border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section flex flex-col gap-gutter-xl">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-display text-display-md-mobile sm:text-display-md text-light-on-surface dark:text-dark-on-surface">
                {language === 'bn' ? 'আমাদের সম্পূর্ণ বারবার টিম' : 'Meet the full barbering team'}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                {language === 'bn'
                  ? 'সরাসরি আপনার পছন্দের মাস্টার বারবারের স্লট বুক করুন।'
                  : 'Select any available barber below to book directly with their chair.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigatePublicPage('gallery')}
              className="min-h-[40px] inline-flex items-center gap-1.5 font-label text-label-lg text-light-secondary dark:text-dark-secondary hover:underline whitespace-nowrap"
            >
              <span>{language === 'bn' ? 'কাজের গ্যালারি দেখুন' : 'View client lookbook'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {sortStylistsOwnerFirst(stylists).map((sty) => (
              <article
                key={sty.id}
                className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <SafeImage
                    src={sty.image}
                    alt={sty.name}
                    fallbackLabel={sty.name}
                    className="w-full aspect-square object-cover"
                  />
                  <div className="p-gutter-md flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {language === 'bn' ? sty.nameBn : sty.name}
                      </h3>
                      <span className="inline-flex items-center gap-1 font-mono text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        {sty.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {language === 'bn' ? sty.roleBn : sty.role} ·{' '}
                      <span className="tabular-nums">{sty.experienceYrs} yrs</span>
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
                      {sty.specialty}
                    </p>
                  </div>
                </div>
                <div className="px-gutter-md py-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    disabled={!sty.available}
                    onClick={() => onOpenBooking(undefined, sty.id)}
                    className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 disabled:opacity-45"
                  >
                    <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {sty.available
                        ? language === 'bn'
                          ? 'এই বারবার বুক করুন'
                          : 'Book this barber'
                        : language === 'bn'
                          ? 'বর্তমানে ব্যস্ত'
                          : 'Currently off duty'}
                    </span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
