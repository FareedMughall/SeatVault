'use client';

import React, { useState } from 'react';
import { Bell, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import {
  Listing,
  PlatformName,
  PriceAlert,
  SupportedCurrency,
  SupportedLang,
} from '../types/marketplace';
import { PLATFORMS } from '../lib/catalog';
import { formatMoney, getTranslations } from '../lib/i18n';

interface PriceAlertsViewProps {
  alerts: PriceAlert[];
  listings: Listing[];
  currency: SupportedCurrency;
  lang: SupportedLang;
  isAuthenticated: boolean;
  onCreateAlert: (payload: {
    platform: PlatformName;
    targetMaxPriceUsd: number;
    includeFreeOnly: boolean;
  }) => Promise<void>;
  onToggleAlert: (alert: PriceAlert) => Promise<void>;
  onDeleteAlert: (alert: PriceAlert) => Promise<void>;
  onRequireSignIn: () => void;
  onJumpToMarketplace: (platform: PlatformName) => void;
}

export const PriceAlertsView: React.FC<PriceAlertsViewProps> = ({
  alerts,
  listings,
  currency,
  lang,
  isAuthenticated,
  onCreateAlert,
  onToggleAlert,
  onDeleteAlert,
  onRequireSignIn,
  onJumpToMarketplace,
}) => {
  const t = getTranslations(lang);
  const [platform, setPlatform] = useState<PlatformName>('Claude');
  const [targetMaxPriceUsd, setTargetMaxPriceUsd] = useState(18);
  const [includeFreeOnly, setIncludeFreeOnly] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    setSaving(true);
    try {
      await onCreateAlert({
        platform,
        targetMaxPriceUsd: includeFreeOnly ? 0 : Math.max(0, Math.min(500, targetMaxPriceUsd)),
        includeFreeOnly,
      });
    } finally {
      setSaving(false);
    }
  };

  const countMatches = (alert: PriceAlert) =>
    listings.filter((l) => {
      if (l.status !== 'active' || l.slotsAvailable <= 0) return false;
      if (l.platform !== alert.platform) return false;
      if (alert.includeFreeOnly) return l.listingType === 'free_gift' || l.priceUsd === 0;
      return l.priceUsd <= alert.targetMaxPriceUsd;
    }).length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14 space-y-8">
      <div className="pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="text-xs font-medium text-[#0052FF] dark:text-[#6095FF]">
          Real-Time Price Watch
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white mt-1">
          {t.alertsTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Track floor prices across AI subscription platforms or watch for instant $0 community gift drops.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 p-6 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-5"
        >
          <div className="space-y-1">
            <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Create Price Tracker
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Instant live matching whenever a verified seat hits your ceiling.
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              AI Platform
            </span>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as PlatformName)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeFreeOnly}
              onChange={(e) => setIncludeFreeOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 accent-[#0052FF]"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              Alert me only for Free Community Gifts ($0)
            </span>
          </label>

          {!includeFreeOnly && (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Maximum Price Ceiling (USD / cycle)
              </span>
              <input
                type="number"
                min={1}
                max={500}
                value={targetMaxPriceUsd}
                onChange={(e) => setTargetMaxPriceUsd(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>
              {!isAuthenticated
                ? 'Sign In to Save Alert'
                : saving
                  ? 'Saving Tracker...'
                  : 'Create Price Alert'}
            </span>
          </button>
        </form>

        <div className="lg:col-span-7 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Your Active Trackers ({alerts.length})
            </h2>
          </div>

          {alerts.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Bell className="w-7 h-7 text-slate-400 mx-auto" />
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No price alerts configured
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add a target ceiling on the left to automatically detect matching deals and free gifts.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
              {alerts.map((alert) => {
                const matches = countMatches(alert);
                return (
                  <div
                    key={alert.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-950 dark:text-white">
                        <span>{alert.platform}</span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className="font-mono-tabular text-[#0052FF] dark:text-[#6095FF]">
                          {alert.includeFreeOnly
                            ? 'Free Gift ($0)'
                            : `≤ ${formatMoney(alert.targetMaxPriceUsd, currency)}`}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span>{alert.active ? 'Tracking active' : 'Paused'}</span>
                        <span aria-hidden="true">·</span>
                        {matches > 0 ? (
                          <button
                            type="button"
                            onClick={() => onJumpToMarketplace(alert.platform)}
                            className="inline-flex items-center gap-1 text-[#0052FF] dark:text-[#6095FF] hover:underline font-medium"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {matches} matching {matches === 1 ? 'seat' : 'seats'} available now
                            </span>
                          </button>
                        ) : (
                          <span>0 seats below target right now</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleAlert(alert)}
                        className="btn-secondary px-3 py-1.5 text-xs font-medium rounded-lg"
                      >
                        {alert.active ? 'Pause' : 'Resume'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAlert(alert)}
                        aria-label={`Delete ${alert.platform} alert`}
                        className="p-2 rounded-lg border border-slate-200 dark:border-white/[0.1] hover:border-red-500 text-slate-500 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
