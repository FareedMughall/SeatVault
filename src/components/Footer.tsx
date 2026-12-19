'use client';

import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Globe,
  Lock,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import {
  AppSection,
  PlatformName,
  SupportedCurrency,
  SupportedLang,
} from '../types/marketplace';
import { getTranslations, LANGUAGE_LABELS } from '../lib/i18n';
import { SeatVaultLogo } from './Navbar';
import { KineticReveal, MagneticWrap } from './MotionPrimitives';

interface FooterProps {
  lang: SupportedLang;
  currency: SupportedCurrency;
  isDark: boolean;
  isAuthenticated: boolean;
  userDisplayName?: string | null;
  onSelectSection: (section: AppSection) => void;
  onFilterPlatform: (platform: PlatformName | 'All', freeOnly?: boolean) => void;
  onPrimaryAction: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onChangeLang: (lang: SupportedLang) => void;
  onChangeCurrency: (currency: SupportedCurrency) => void;
  onToggleTheme: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  lang,
  currency,
  isDark,
  isAuthenticated,
  userDisplayName,
  onSelectSection,
  onFilterPlatform,
  onPrimaryAction,
  onSignIn,
  onSignOut,
  onChangeLang,
  onChangeCurrency,
  onToggleTheme,
}) => {
  const t = getTranslations(lang);

  const featuredPlatforms: PlatformName[] = [
    'Claude',
    'ChatGPT',
    'Cursor',
    'Midjourney',
    'Perplexity',
    'Runway',
  ];

  return (
    <footer className="relative overflow-hidden border-t border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#070A10]">
      {/* Subtle Cobalt Ambient Top Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_65%_85%_at_50%_0%,rgba(0,82,255,0.08),transparent_72%)] dark:bg-[radial-gradient(ellipse_65%_85%_at_50%_0%,rgba(0,82,255,0.16),transparent_72%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 space-y-12">
        {/* Top Conversion & Community Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-xl border border-slate-200/90 dark:border-white/[0.09] bg-[#F7F9FC] dark:bg-[#0E1320] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Stop letting paid AI seats sit idle every month
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Monetize unused team capacity with automated escrow and scheduled token rotation, or gift spare days to the builder community at 0% fee.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <MagneticWrap>
              <button
                type="button"
                onClick={onPrimaryAction}
                className="btn-primary px-5 py-2.5 text-sm font-medium rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>{isAuthenticated ? t.listSlotCta : t.heroSellOrGiftCta}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </MagneticWrap>
            <button
              type="button"
              onClick={() => onFilterPlatform('All', true)}
              className="btn-secondary px-5 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap"
            >
              Explore Free Gifts
            </button>
          </div>
        </motion.div>

        {/* Structured 4-Column Directory with Staggered Kinetic Reveals */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Col 1: Brand & Protocol Commitments */}
          <KineticReveal delay={0.04} className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onSelectSection('marketplace')}
              className="inline-flex items-center gap-2.5 focus-visible:outline-none"
            >
              <SeatVaultLogo className="w-7 h-7" />
              <span className="font-display text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
                Seat<span className="text-[#0052FF] dark:text-[#6095FF]">Vault</span>
              </span>
            </button>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              Global escrow-protected exchange for sharing, reselling, and gifting unused AI tool subscriptions with zero master-password exposure.
            </p>
            <div className="pt-1 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF] shrink-0" />
                <span>Escrow settlement with instant dispute freeze</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF] shrink-0" />
                <span>Automated 6h–168h vaulted token rotation</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF] shrink-0" />
                <span>ID-verified badges &amp; order-bound member ratings</span>
              </div>
            </div>
          </KineticReveal>

          {/* Col 2: Marketplace Quick Filters */}
          <KineticReveal delay={0.09} className="lg:col-span-2 space-y-3.5">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              AI Platforms
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              {featuredPlatforms.map((plat) => (
                <li key={plat}>
                  <button
                    type="button"
                    onClick={() => onFilterPlatform(plat)}
                    className="hover:text-[#0052FF] dark:hover:text-[#6095FF] transition-colors"
                  >
                    {plat} Seats
                  </button>
                </li>
              ))}
            </ul>
          </KineticReveal>

          {/* Col 3: Workspace Navigation */}
          <KineticReveal delay={0.14} className="lg:col-span-3 space-y-3.5">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Workspace
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectSection('marketplace')}
                  className="hover:text-[#0052FF] dark:hover:text-[#6095FF] transition-colors"
                >
                  {t.navMarketplace}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectSection('dashboard')}
                  className="hover:text-[#0052FF] dark:hover:text-[#6095FF] transition-colors"
                >
                  Escrow &amp; Earnings {t.navDashboard}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectSection('messages')}
                  className="hover:text-[#0052FF] dark:hover:text-[#6095FF] transition-colors"
                >
                  Buyer–Seller {t.navMessages}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectSection('alerts')}
                  className="hover:text-[#0052FF] dark:hover:text-[#6095FF] transition-colors"
                >
                  {t.navAlerts}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectSection('community')}
                  className="hover:text-[#0052FF] dark:hover:text-[#6095FF] transition-colors"
                >
                  {t.navCommunity}
                </button>
              </li>
            </ul>
          </KineticReveal>

          {/* Col 4: Regional Preferences & Account Panel */}
          <KineticReveal delay={0.19} className="lg:col-span-3 space-y-3.5">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              Region &amp; Display
            </h3>
            <div className="rounded-lg border border-slate-200/90 dark:border-white/[0.08] bg-[#F7F9FC] dark:bg-[#0D111C] p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Language</span>
                </span>
                <select
                  aria-label="Footer Language"
                  value={lang}
                  onChange={(e) => onChangeLang(e.target.value as SupportedLang)}
                  className="bg-transparent text-slate-900 dark:text-slate-100 font-medium focus:outline-none cursor-pointer text-right"
                >
                  {(Object.keys(LANGUAGE_LABELS) as SupportedLang[]).map((code) => (
                    <option
                      key={code}
                      value={code}
                      className="bg-white dark:bg-[#0F131F] text-slate-900 dark:text-slate-100"
                    >
                      {LANGUAGE_LABELS[code].native}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
                <span className="text-slate-500 dark:text-slate-400">Currency</span>
                <select
                  aria-label="Footer Currency"
                  value={currency}
                  onChange={(e) => onChangeCurrency(e.target.value as SupportedCurrency)}
                  className="bg-transparent font-mono-tabular text-slate-900 dark:text-slate-100 font-medium focus:outline-none cursor-pointer text-right"
                >
                  {(['USD', 'EUR', 'GBP', 'JPY', 'AED'] as SupportedCurrency[]).map((c) => (
                    <option
                      key={c}
                      value={c}
                      className="bg-white dark:bg-[#0F131F] text-slate-900 dark:text-slate-100"
                    >
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
                <span className="text-slate-500 dark:text-slate-400">Appearance</span>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100 hover:text-[#0052FF] dark:hover:text-[#6095FF] transition-colors"
                >
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-2">
                {isAuthenticated ? (
                  <>
                    <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[130px]">
                      {userDisplayName || 'Member'}
                    </span>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>{t.signOut}</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="w-full btn-secondary py-1.5 px-3 rounded-md text-xs font-medium text-center"
                  >
                    {t.signInCta}
                  </button>
                )}
              </div>
            </div>
          </KineticReveal>
        </div>

        {/* Bottom Copyright & Protocol Strip */}
        <div className="pt-6 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} SeatVault Exchange. Built with Next.js &amp; Escrow Protection.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>4% Buyer Protection Fee</span>
            <span aria-hidden="true">·</span>
            <span>0% Fee on Community Gifts</span>
            <span aria-hidden="true">·</span>
            <span>6 Languages · 5 Currencies</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
