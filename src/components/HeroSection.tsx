import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RefreshCw, ShieldCheck, Gift, Lock } from 'lucide-react';
import { generateMaskedVaultToken } from '../lib/catalog';
import { SupportedCurrency, SupportedLang } from '../types/marketplace';
import { formatMoney, getTranslations } from '../lib/i18n';

interface HeroSectionProps {
  lang: SupportedLang;
  currency: SupportedCurrency;
  onExploreClick: () => void;
  onListOrGiftClick: () => void;
  activeListingsCount: number;
  freeGiftsCount: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  lang,
  currency,
  onExploreClick,
  onListOrGiftClick,
  activeListingsCount,
  freeGiftsCount,
}) => {
  const t = getTranslations(lang);
  const [previewMode, setPreviewMode] = useState<'escrow' | 'gift'>('escrow');
  const [sampleToken, setSampleToken] = useState('sv_rot_7b3e••••91f4');
  const [rotationTick, setRotationTick] = useState(4);

  const handleSimulateRotation = () => {
    setSampleToken(generateMaskedVaultToken('sv'));
    setRotationTick((prev) => prev + 1);
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-white/[0.07] bg-white dark:bg-[#080B12]">
      {/* Seamless Full-Bleed Flowing Ribbon Backdrop flowing right underneath the glassy header */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Radial convergence light from lower center */}
        <div className="absolute inset-x-0 bottom-0 h-[84%] bg-[radial-gradient(ellipse_78%_68%_at_50%_70%,rgba(0,82,255,0.16),rgba(59,130,246,0.06)_48%,transparent_76%)] dark:bg-[radial-gradient(ellipse_78%_68%_at_50%_70%,rgba(0,82,255,0.28),rgba(37,99,235,0.11)_48%,transparent_78%)]" />

        {/* Subtle ambient header top glow so glassy navbar blends organically */}
        <div className="absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_55%_100%_at_50%_0%,rgba(0,82,255,0.07),transparent_70%)] dark:bg-[radial-gradient(ellipse_55%_100%_at_50%_0%,rgba(0,82,255,0.16),transparent_72%)]" />

        {/* Crisp Vector Sweeping Ribbon Streams */}
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full opacity-95 dark:opacity-75"
        >
          <defs>
            <linearGradient id="svRibbonL" x1="0%" y1="0%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.38" />
              <stop offset="45%" stopColor="#93C5FD" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0052FF" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="svRibbonR" x1="100%" y1="0%" x2="0%" y2="85%">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.38" />
              <stop offset="45%" stopColor="#93C5FD" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0052FF" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="svFilament" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#93C5FD" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="svBasin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.01" />
              <stop offset="55%" stopColor="#60A5FA" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#0052FF" stopOpacity="0.26" />
            </linearGradient>
          </defs>

          <path
            d="M-60,40 C160,360 430,520 720,545 C1010,520 1280,360 1500,40 L1500,820 L-60,820 Z"
            fill="url(#svBasin)"
          />
          <path
            d="M-80,10 C150,330 410,480 720,520 C440,545 160,590 -80,730 Z"
            fill="url(#svRibbonL)"
          />
          <path
            d="M1520,10 C1290,330 1030,480 720,520 C1000,545 1280,590 1520,730 Z"
            fill="url(#svRibbonR)"
          />

          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
            const topY = -10 + i * 40;
            const bottomY = 580 + i * 24;
            const ctrlY = 420 + i * 16;
            return (
              <g
                key={i}
                fill="none"
                stroke="url(#svFilament)"
                strokeWidth={i % 3 === 0 ? '1.25' : '0.8'}
              >
                <path
                  d={`M -40 ${topY} C 240 ${ctrlY}, 490 ${505 + i * 7}, 720 ${525 + i * 5} C 950 ${505 + i * 7}, 1200 ${ctrlY}, 1480 ${topY}`}
                />
                <path
                  d={`M -40 ${bottomY} C 280 ${545 + i * 9}, 520 ${530 + i * 6}, 720 ${530 + i * 5} C 920 ${530 + i * 6}, 1160 ${545 + i * 9}, 1480 ${bottomY}`}
                  opacity="0.65"
                />
              </g>
            );
          })}
        </svg>

        {/* Clean center veil behind headline for optimal contrast */}
        <div className="absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-white via-white/85 to-transparent dark:from-[#080B12] dark:via-[#080B12]/84 dark:to-transparent" />
      </div>

      {/* Main Centered Hero Content (padded cleanly for fixed glassy header) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 sm:pt-36 sm:pb-16 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mx-auto space-y-6"
        >
          <h1
            className="font-display font-semibold tracking-[-0.03em] text-slate-950 dark:text-white leading-[1.08]"
            style={{
              fontSize: 'clamp(2.45rem, 5.2vw, 4.25rem)',
              textWrap: 'balance',
            }}
          >
            <span className="block">{t.heroLine1}</span>
            <span className="block">
              {t.heroLine2Prefix}
              <span className="text-[#0052FF] dark:text-[#4E8BFF]">
                {t.heroLine2Accent}
              </span>
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-xl mx-auto">
            {t.heroSubtitle}
          </p>

          {/* Clean Flat Zero-Shadow Dual Action Buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onExploreClick}
              className="btn-primary px-6 py-3 text-sm sm:text-[15px] font-semibold rounded-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#080B12]"
            >
              {t.heroBrowseCta}
            </button>

            <button
              type="button"
              onClick={onListOrGiftClick}
              className="btn-secondary px-6 py-3 text-sm sm:text-[15px] font-semibold rounded-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#080B12]"
            >
              {t.heroSellOrGiftCta}
            </button>
          </div>
        </motion.div>

        {/* Interactive Vault Seat Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 sm:mt-14 w-full max-w-2xl rounded-2xl border border-slate-200/90 dark:border-white/[0.1] bg-white/86 dark:bg-[#0F131F]/84 backdrop-blur-xl p-4 sm:p-5 text-left"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-200/80 dark:border-white/[0.08]">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100/90 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => setPreviewMode('escrow')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  previewMode === 'escrow'
                    ? 'bg-[#0052FF] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                Paid Escrow Seat
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('gift')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  previewMode === 'gift'
                    ? 'bg-[#0052FF] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                Free Community Gift
              </button>
            </div>

            <button
              type="button"
              onClick={handleSimulateRotation}
              className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF]" />
              <span>Rotate Vault Token</span>
            </button>
          </div>

          <div className="pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {previewMode === 'escrow' ? 'Claude Max 5x' : 'Cursor Business'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  ID Verified Seller
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {previewMode === 'escrow' ? 'Rotates every 24h' : '14d free pass'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
                {previewMode === 'escrow' ? (
                  <Lock className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF] shrink-0" />
                ) : (
                  <Gift className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                )}
                <span className="text-slate-500 dark:text-slate-400">
                  Token #{rotationTick}:
                </span>
                <span className="font-medium text-slate-950 dark:text-slate-100">
                  {sampleToken}
                </span>
              </div>
            </div>

            <div className="sm:text-right shrink-0">
              <div className="font-mono-tabular text-xl font-semibold text-slate-950 dark:text-white">
                {previewMode === 'escrow' ? formatMoney(24, currency) : 'Free ($0)'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                {previewMode === 'escrow'
                  ? `Retail ${formatMoney(100, currency)} · Save 76%`
                  : '0% platform fee'}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-12 pt-8 border-t border-slate-200/80 dark:border-white/[0.08] w-full grid grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          <div className="space-y-1">
            <div className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-white">
              100%
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t.statEscrow}
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-white">
              6h – 168h
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t.statRotation}
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-white">
              {activeListingsCount} live
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t.statVerified}
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-mono-tabular text-2xl font-semibold text-[#0052FF] dark:text-[#6095FF]">
              {freeGiftsCount} free
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {t.statFreeGifting}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
