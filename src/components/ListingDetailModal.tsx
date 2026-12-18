'use client';

import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  RefreshCw,
  Star,
  MessageSquare,
  Lock,
  Gift,
  CheckCircle2,
} from 'lucide-react';
import { Listing, Review, SupportedCurrency } from '../types/marketplace';
import { PLATFORM_MEDIA } from '../lib/catalog';
import { formatMoney } from '../lib/i18n';

interface ListingDetailModalProps {
  listing: Listing | null;
  reviews: Review[];
  currency: SupportedCurrency;
  isAuthenticated: boolean;
  onClose: () => void;
  onReserveOrClaim: (listing: Listing) => Promise<void>;
  onMessageSeller: (listing: Listing) => void;
  onRequireSignIn: () => void;
}

export const ListingDetailModal: React.FC<ListingDetailModalProps> = ({
  listing,
  reviews,
  currency,
  isAuthenticated,
  onClose,
  onReserveOrClaim,
  onMessageSeller,
  onRequireSignIn,
}) => {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!listing) return null;

  const media = PLATFORM_MEDIA[listing.platform] || PLATFORM_MEDIA.Claude;
  const isFreeGift = listing.listingType === 'free_gift' || listing.priceUsd === 0;
  const escrowFee = isFreeGift ? 0 : Number((listing.priceUsd * 0.04).toFixed(2));
  const totalUsd = Number((listing.priceUsd + escrowFee).toFixed(2));

  const sellerReviews = reviews.filter(
    (r) => r.targetUserId === listing.sellerId || r.platform === listing.platform
  );

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    setError(null);
    setProcessing(true);
    try {
      await onReserveOrClaim(listing);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete reservation. Please try again.'
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-3xl my-8 rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0F131F] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Visual & Specifications */}
          <div className="md:col-span-5 bg-[#080B12] relative flex flex-col justify-between p-6 min-h-[260px]">
            <img
              src={media.imageUrl}
              alt={listing.planName}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />

            <div className="relative z-10 flex items-center justify-between text-xs text-slate-300">
              <span className="font-medium">{listing.platform}</span>
              <span className="font-mono-tabular">
                {listing.slotsAvailable}/{listing.slotsTotal} open
              </span>
            </div>

            <div className="relative z-10 space-y-3 pt-12">
              <div className="text-xs text-slate-400">{listing.category}</div>
              <h2
                id="listing-detail-title"
                className="font-display text-2xl font-semibold text-white leading-tight"
              >
                {listing.planName}
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                {listing.description}
              </p>
              <div className="pt-2 flex items-center gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  {listing.sellerName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {listing.sellerRating.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase / Claim Module */}
          <div className="md:col-span-7 p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {isFreeGift ? 'Community Free Gift Pass' : 'Escrow-Protected Seat'}
                  </div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-white">
                      {isFreeGift ? 'Free ($0)' : formatMoney(listing.priceUsd, currency)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                      for {listing.billingCycleDays} days · Retail{' '}
                      {formatMoney(listing.retailPriceUsd, currency)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close detail modal"
                  className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Security & Rotation Guarantees */}
              <div className="space-y-2.5 py-4 border-y border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF]" />
                    Automated Credential Rotation
                  </span>
                  <span className="font-mono-tabular text-slate-900 dark:text-slate-100">
                    Every {listing.rotationIntervalHours}h
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF]" />
                    Escrow Buyer Protection (4%)
                  </span>
                  <span className="font-mono-tabular text-slate-900 dark:text-slate-100">
                    {isFreeGift ? '$0.00 (Waived)' : formatMoney(escrowFee, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between font-medium pt-1 text-slate-950 dark:text-white">
                  <span>Total Authorized Today</span>
                  <span className="font-mono-tabular text-sm">
                    {isFreeGift ? '$0.00' : formatMoney(totalUsd, currency)}
                  </span>
                </div>
              </div>

              {/* Recent Verified Reviews */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Recent Verified Feedback ({sellerReviews.length})
                </div>
                {sellerReviews.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No written reviews yet for this platform. First buyer can rate after escrow handoff.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-28 overflow-y-auto pr-1">
                    {sellerReviews.slice(0, 3).map((rev) => (
                      <div
                        key={rev.id}
                        className="text-xs py-2 border-b border-slate-100 dark:border-white/[0.06] last:border-b-0"
                      >
                        <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {rev.reviewerName}
                          </span>
                          <span className="font-mono-tabular text-amber-500">
                            {rev.rating.toFixed(1)} ★
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                          {rev.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {listing.isCuratedPreview && (
                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0052FF] dark:text-[#6095FF] shrink-0 mt-0.5" />
                  <span>
                    Reserving this curated showcase seat will persist it directly into your live Firestore workspace and open an active escrow order.
                  </span>
                </div>
              )}

              {error && (
                <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                disabled={processing || listing.slotsAvailable === 0}
                onClick={handleCheckout}
                className="btn-primary flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg disabled:opacity-50"
              >
                {isFreeGift ? (
                  <Gift className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span>
                  {processing
                    ? 'Securing Vault...'
                    : !isAuthenticated
                      ? 'Sign In to Reserve'
                      : isFreeGift
                        ? 'Claim Free Seat Now'
                        : `Lock ${formatMoney(totalUsd, currency)} in Escrow`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onMessageSeller(listing);
                }}
                className="btn-secondary px-4 py-2.5 text-sm font-medium rounded-lg inline-flex items-center gap-2 whitespace-nowrap"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Message</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
