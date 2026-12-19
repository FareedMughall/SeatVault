'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, ShieldCheck, Star, RefreshCw } from 'lucide-react';
import { Listing, SupportedCurrency, SupportedLang } from '../types/marketplace';
import { PLATFORM_MEDIA } from '../lib/catalog';
import { formatMoney, getTranslations } from '../lib/i18n';
import { TiltSurface3D } from './MotionPrimitives';

interface ProductCardProps {
  listing: Listing;
  currency: SupportedCurrency;
  lang: SupportedLang;
  onInspect: (listing: Listing) => void;
  onMessageSeller: (listing: Listing) => void;
  isOwnListing?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  listing,
  currency,
  lang,
  onInspect,
  onMessageSeller,
  isOwnListing,
}) => {
  const [imgError, setImgError] = useState(false);
  const t = getTranslations(lang);
  const media = PLATFORM_MEDIA[listing.platform] || PLATFORM_MEDIA.Claude;

  const isFreeGift = listing.listingType === 'free_gift' || listing.priceUsd === 0;
  const savingsPct =
    listing.retailPriceUsd > 0
      ? Math.max(
          0,
          Math.round(((listing.retailPriceUsd - listing.priceUsd) / listing.retailPriceUsd) * 100)
        )
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <TiltSurface3D maxTilt={3.2} className="rounded-xl">
        <article className="group h-full flex flex-col rounded-xl overflow-hidden border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] hover:border-slate-300 dark:hover:border-white/[0.18] transition-colors duration-150">
      {/* 4:3 Studio Visual Header */}
      <button
        type="button"
        onClick={() => onInspect(listing)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0052FF]"
      >
        {!imgError ? (
          <img
            src={media.imageUrl}
            alt={`${listing.platform} — ${listing.planName}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-[#101524] to-slate-800 p-6">
            <span className="font-display text-2xl font-semibold text-slate-200">
              {listing.platform}
            </span>
            <span className="text-xs text-slate-400 mt-1">{listing.category}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs text-slate-200">
          <span className="font-medium tracking-wide">{listing.platform}</span>
          <span className="font-mono-tabular text-slate-300">
            {listing.slotsAvailable}/{listing.slotsTotal} {t.slotsOpen}
          </span>
        </div>
      </button>

      {/* Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>{listing.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <RefreshCw className="w-3 h-3" />
              {listing.rotationIntervalHours}h
            </span>
            <span aria-hidden="true">·</span>
            <span>{listing.region}</span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(listing)}
            className="block text-left font-display text-base font-semibold text-slate-950 dark:text-white group-hover:text-[#0052FF] dark:group-hover:text-[#6095FF] transition-colors leading-snug"
          >
            {listing.planName}
          </button>

          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {listing.description}
          </p>

          <div className="pt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5 truncate">
              <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                {listing.sellerName}
              </span>
              {listing.sellerVerified && (
                <ShieldCheck
                  className="w-3.5 h-3.5 text-emerald-500 shrink-0"
                  aria-label={t.verifiedSeller}
                />
              )}
              {isOwnListing && (
                <span className="text-slate-400 dark:text-slate-500">(You)</span>
              )}
            </div>
            <div className="inline-flex items-center gap-1 font-mono-tabular text-slate-700 dark:text-slate-300 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{listing.sellerRating.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Price Baseline & Flat Action Buttons */}
        <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span
                className={`font-mono-tabular text-lg font-semibold ${
                  isFreeGift
                    ? 'text-[#0052FF] dark:text-[#6095FF]'
                    : 'text-slate-950 dark:text-white'
                }`}
              >
                {isFreeGift ? t.freeGiftLabel : formatMoney(listing.priceUsd, currency)}
              </span>
              {!isFreeGift && (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  / {listing.billingCycleDays}d
                </span>
              )}
            </div>

            <div className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {isFreeGift
                ? `${listing.billingCycleDays}d free pass`
                : `-${savingsPct}% ${t.savePct}`}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={listing.slotsAvailable === 0 || listing.status === 'sold_out'}
              onClick={() => onInspect(listing)}
              className="btn-primary flex-1 px-3.5 py-2 text-xs font-semibold rounded-lg disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {listing.slotsAvailable === 0
                ? 'Sold Out'
                : isFreeGift
                  ? t.claimFree
                  : t.inspectReserve}
            </button>

            <button
              type="button"
              onClick={() => onMessageSeller(listing)}
              aria-label={`Message ${listing.sellerName}`}
              className="btn-secondary px-3 py-2 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{t.messageSeller}</span>
            </button>
          </div>
        </div>
      </div>
        </article>
      </TiltSurface3D>
    </motion.div>
  );
};
