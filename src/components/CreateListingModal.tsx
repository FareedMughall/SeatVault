'use client';

import React, { useState } from 'react';
import { X, ShieldCheck, Gift, DollarSign } from 'lucide-react';
import { ListingType, PlatformName, SupportedCurrency } from '../types/marketplace';
import { PLATFORMS, PLATFORM_MEDIA } from '../lib/catalog';
import { formatMoney } from '../lib/i18n';

export interface CreateListingPayload {
  platform: PlatformName;
  planName: string;
  listingType: ListingType;
  priceUsd: number;
  retailPriceUsd: number;
  billingCycleDays: number;
  slotsTotal: number;
  rotationIntervalHours: number;
  region: string;
  description: string;
}

interface CreateListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateListingPayload) => Promise<void>;
  currency: SupportedCurrency;
}

export const CreateListingModal: React.FC<CreateListingModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  currency,
}) => {
  const [listingType, setListingType] = useState<ListingType>('sell');
  const [platform, setPlatform] = useState<PlatformName>('Claude');
  const [planName, setPlanName] = useState('Claude Max 5x Workspace Seat');
  const [priceUsd, setPriceUsd] = useState(22);
  const [retailPriceUsd, setRetailPriceUsd] = useState(100);
  const [billingCycleDays, setBillingCycleDays] = useState(30);
  const [slotsTotal, setSlotsTotal] = useState(2);
  const [rotationIntervalHours, setRotationIntervalHours] = useState(24);
  const [region, setRegion] = useState('Global');
  const [description, setDescription] = useState(
    'Unused seat from our verified team workspace. Isolated profile with automated credential rotation and escrow protection.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePlatformChange = (nextPlatform: PlatformName) => {
    setPlatform(nextPlatform);
    const meta = PLATFORM_MEDIA[nextPlatform];
    setRetailPriceUsd(meta.defaultRetailUsd);
    setPlanName(`${nextPlatform} Pro Team Seat`);
    if (listingType === 'sell') {
      setPriceUsd(Math.max(5, Math.round(meta.defaultRetailUsd * 0.3)));
    }
  };

  const handleTypeChange = (nextType: ListingType) => {
    setListingType(nextType);
    if (nextType === 'free_gift') {
      setPriceUsd(0);
    } else if (priceUsd === 0) {
      setPriceUsd(Math.max(5, Math.round(retailPriceUsd * 0.3)));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedPlan = planName.trim();
    const trimmedDesc = description.trim();
    const trimmedRegion = region.trim();

    if (trimmedPlan.length < 2 || trimmedPlan.length > 80) {
      setError('Plan title must be between 2 and 80 characters.');
      return;
    }
    if (trimmedDesc.length < 10 || trimmedDesc.length > 600) {
      setError('Description must be between 10 and 600 characters.');
      return;
    }
    if (trimmedRegion.length < 2 || trimmedRegion.length > 40) {
      setError('Region must be between 2 and 40 characters.');
      return;
    }
    if (listingType === 'sell' && (priceUsd < 1 || priceUsd > 500)) {
      setError('Paid seat price must be between $1 and $500 USD.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        platform,
        planName: trimmedPlan,
        listingType,
        priceUsd: listingType === 'free_gift' ? 0 : Number(priceUsd),
        retailPriceUsd: Math.max(1, Math.min(1000, Number(retailPriceUsd))),
        billingCycleDays: Math.max(7, Math.min(365, Number(billingCycleDays))),
        slotsTotal: Math.max(1, Math.min(20, Number(slotsTotal))),
        rotationIntervalHours: Math.max(6, Math.min(720, Number(rotationIntervalHours))),
        region: trimmedRegion,
        description: trimmedDesc,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const estMonthlyRevenue = listingType === 'free_gift' ? 0 : priceUsd * slotsTotal;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-listing-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-xl my-8 rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0F131F] overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
          <div>
            <h2
              id="create-listing-title"
              className="font-display text-lg font-semibold text-slate-950 dark:text-white"
            >
              Publish a Subscription Seat
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Resell unused seats under escrow or gift them free to the community.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-5">
          {/* Mode Switch: Sell vs Give Away Free */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-[#080B12] border border-slate-200/80 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => handleTypeChange('sell')}
              className={`flex items-center justify-center gap-2 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                listingType === 'sell'
                  ? 'bg-[#0052FF] text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <DollarSign className="w-4 h-4" />
              <span>Sell with Escrow</span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange('free_gift')}
              className={`flex items-center justify-center gap-2 py-2 px-3 text-sm font-medium rounded-md transition-colors ${
                listingType === 'free_gift'
                  ? 'bg-[#0052FF] text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Gift className="w-4 h-4" />
              <span>Give Away Free ($0)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                AI Platform
              </span>
              <select
                value={platform}
                onChange={(e) => handlePlatformChange(e.target.value as PlatformName)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Plan / Seat Title
              </span>
              <input
                type="text"
                required
                maxLength={80}
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Your Price (USD)
              </span>
              <input
                type="number"
                min={listingType === 'free_gift' ? 0 : 1}
                max={500}
                step="0.5"
                disabled={listingType === 'free_gift'}
                value={listingType === 'free_gift' ? 0 : priceUsd}
                onChange={(e) => setPriceUsd(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Retail (USD)
              </span>
              <input
                type="number"
                min={1}
                max={1000}
                value={retailPriceUsd}
                onChange={(e) => setRetailPriceUsd(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Open Slots
              </span>
              <input
                type="number"
                min={1}
                max={20}
                value={slotsTotal}
                onChange={(e) => setSlotsTotal(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Period (Days)
              </span>
              <input
                type="number"
                min={7}
                max={365}
                value={billingCycleDays}
                onChange={(e) => setBillingCycleDays(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Automated Credential Rotation
              </span>
              <select
                value={rotationIntervalHours}
                onChange={(e) => setRotationIntervalHours(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              >
                <option value={6}>Every 6 hours (Maximum Isolation)</option>
                <option value={24}>Every 24 hours (Recommended)</option>
                <option value={48}>Every 48 hours</option>
                <option value={72}>Every 72 hours</option>
                <option value={168}>Weekly (168 hours)</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Region / Availability
              </span>
              <input
                type="text"
                required
                maxLength={40}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Seat Details & Usage Rules
            </span>
            <textarea
              rows={3}
              required
              minLength={10}
              maxLength={600}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF] resize-none"
            />
          </label>

          {/* Summary Row */}
          <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0052FF] dark:text-[#6095FF] shrink-0" />
              <span>
                {listingType === 'free_gift'
                  ? 'Free community gift · 0% platform fee'
                  : 'Escrow-protected payout · Automated rotation enabled'}
              </span>
            </div>
            <div className="font-mono-tabular font-semibold text-slate-950 dark:text-white">
              {listingType === 'free_gift'
                ? 'Free ($0)'
                : `Est. ${formatMoney(estMonthlyRevenue, currency)}`}
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-4 py-2 text-sm font-medium rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary px-5 py-2 text-sm font-semibold rounded-lg disabled:opacity-50"
            >
              {submitting
                ? 'Publishing...'
                : listingType === 'free_gift'
                  ? 'Publish Free Gift'
                  : 'Publish Escrow Seat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
