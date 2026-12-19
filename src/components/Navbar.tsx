'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { AppSection, SupportedLang } from '../types/marketplace';
import { getTranslations } from '../lib/i18n';
import { ScrollProgressRail } from './MotionPrimitives';

interface NavbarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  isAuthenticated: boolean;
  onPrimaryAction: () => void;
  lang: SupportedLang;
}

export const SeatVaultLogo: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <rect
      x="2"
      y="2"
      width="24"
      height="24"
      rx="6"
      fill="currentColor"
      className="text-[#0052FF]"
    />
    <path
      d="M14 7.25L19.75 10.6V17.4L14 20.75L8.25 17.4V10.6L14 7.25Z"
      stroke="#FFFFFF"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <circle cx="14" cy="14" r="2.2" fill="#FFFFFF" />
  </svg>
);

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onSelectSection,
  isAuthenticated,
  onPrimaryAction,
  lang,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = getTranslations(lang);

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'marketplace', label: t.navMarketplace },
    { id: 'dashboard', label: t.navDashboard },
    { id: 'messages', label: t.navMessages },
    { id: 'alerts', label: t.navAlerts },
    { id: 'community', label: t.navCommunity },
  ];

  const handleNavClick = (section: AppSection) => {
    onSelectSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <motion.header
      initial={{ y: -8 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-3 inset-x-0 z-40 px-4 sm:px-6 pointer-events-none"
    >
      <div className="max-w-5xl mx-auto pointer-events-auto">
        <div className="relative overflow-hidden h-12 px-3.5 sm:px-4 rounded-lg border border-slate-200/80 dark:border-white/[0.09] bg-white/75 dark:bg-[#0D111C]/72 backdrop-blur-xl flex items-center justify-between gap-8 transition-colors">
          <ScrollProgressRail className="absolute inset-x-0 bottom-0" />
          {/* Zone 1: Clean Geometric Vault Emblem + Single-line Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('marketplace')}
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF] rounded-md group"
          >
            <SeatVaultLogo className="w-6 h-6 shrink-0 transition-transform duration-200 group-hover:scale-105" />
            <span className="font-display text-[17px] font-semibold tracking-tight text-slate-950 dark:text-white">
              SeatVault
            </span>
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links with Spring Indicator */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-[13px] font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF] rounded ${
                    isActive
                      ? 'text-[#0052FF] dark:text-[#6095FF]'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="seatvault-nav-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[9px] h-[2px] rounded-full bg-[#0052FF] dark:bg-[#6095FF]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Clean Flat Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="btn-primary px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              {isAuthenticated ? t.listSlotCta : t.signInCta}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-1.5 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Animated Compact Mobile Glass Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden mt-2 rounded-lg border border-slate-200/80 dark:border-white/[0.09] bg-white/95 dark:bg-[#0D111C]/95 backdrop-blur-xl p-2 space-y-1"
            >
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#0052FF]/10 text-[#0052FF] dark:text-[#6095FF]'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};
