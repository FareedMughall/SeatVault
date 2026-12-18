'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { PlatformName, SupportedCurrency } from '../types/marketplace';
import { formatMoney } from '../lib/i18n';

interface CalculatorTool {
  platform: PlatformName;
  retailMonthlyUsd: number;
  sharedMonthlyUsd: number;
  typicalSeats: number;
}

const TOOLS: CalculatorTool[] = [
  { platform: 'Claude', retailMonthlyUsd: 100, sharedMonthlyUsd: 24, typicalSeats: 4 },
  { platform: 'ChatGPT', retailMonthlyUsd: 30, sharedMonthlyUsd: 9.5, typicalSeats: 4 },
  { platform: 'Cursor', retailMonthlyUsd: 40, sharedMonthlyUsd: 12, typicalSeats: 3 },
  { platform: 'Midjourney', retailMonthlyUsd: 60, sharedMonthlyUsd: 16, typicalSeats: 3 },
  { platform: 'Perplexity', retailMonthlyUsd: 20, sharedMonthlyUsd: 6, typicalSeats: 3 },
  { platform: 'Runway', retailMonthlyUsd: 76, sharedMonthlyUsd: 21.5, typicalSeats: 3 },
];

interface SavingsCalculatorProps {
  currency: SupportedCurrency;
  onStartSelling: () => void;
  onBrowseFiltered: (platform: PlatformName) => void;
}

export const SavingsCalculator: React.FC<SavingsCalculatorProps> = ({
  currency,
  onStartSelling,
  onBrowseFiltered,
}) => {
  const [mode, setMode] = useState<'buyer' | 'seller'>('buyer');
  const [selected, setSelected] = useState<PlatformName[]>(['Claude', 'ChatGPT', 'Cursor']);
  const [spareSeats, setSpareSeats] = useState(2);

  const toggleTool = (platform: PlatformName) => {
    setSelected((prev) =>
      prev.includes(platform)
        ? prev.length > 1
          ? prev.filter((p) => p !== platform)
          : prev
        : [...prev, platform]
    );
  };

  const totals = useMemo(() => {
    const active = TOOLS.filter((t) => selected.includes(t.platform));
    const retailTotal = active.reduce((acc, t) => acc + t.retailMonthlyUsd, 0);
    const sharedTotal = active.reduce((acc, t) => acc + t.sharedMonthlyUsd, 0);
    const monthlySaved = Math.max(0, retailTotal - sharedTotal);
    const annualSaved = monthlySaved * 12;

    const sellerMonthlyEarned = active.reduce(
      (acc, t) => acc + t.sharedMonthlyUsd * spareSeats,
      0
    );
    const sellerAnnualEarned = sellerMonthlyEarned * 12;

    return {
      retailTotal,
      sharedTotal,
      monthlySaved,
      annualSaved,
      sellerMonthlyEarned,
      sellerAnnualEarned,
      firstPlatform: active[0]?.platform || 'Claude',
    };
  }, [selected, spareSeats]);

  return (
    <section className="border-t border-slate-200/80 dark:border-white/[0.07] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          {/* Left Interactive Selector */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#0052FF] dark:text-[#6095FF]">
                Interactive Seat Calculator
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">
                Calculate what your AI stack saves or earns
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Toggle the subscriptions you use every month to compare retail billing against SeatVault escrow-protected seat sharing.
              </p>
            </div>

            {/* Buyer vs Seller Spring Toggle */}
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#111624] border border-slate-200/80 dark:border-white/[0.08]">
              {(
                [
                  { id: 'buyer', label: 'I want to join seats' },
                  { id: 'seller', label: 'I have spare seats to share' },
                ] as const
              ).map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMode(tab.id)}
                    className={`relative z-10 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="calc-mode-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 -z-10 rounded-md bg-[#0052FF]"
                      />
                    )}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Selectable AI Tools Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {TOOLS.map((tool) => {
                const isSelected = selected.includes(tool.platform);
                return (
                  <motion.button
                    key={tool.platform}
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleTool(tool.platform)}
                    className={`p-3.5 rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'border-[#0052FF] bg-[#0052FF]/[0.06] dark:bg-[#0052FF]/[0.14]'
                        : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0E121D] hover:border-slate-300 dark:hover:border-white/[0.18]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-950 dark:text-white">
                        {tool.platform}
                      </span>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                          isSelected
                            ? 'bg-[#0052FF] border-[#0052FF] text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                      {formatMoney(tool.sharedMonthlyUsd, currency)} vs{' '}
                      <span className="line-through">
                        {formatMoney(tool.retailMonthlyUsd, currency)}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {mode === 'seller' && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-1 space-y-2 max-w-md"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">
                    Unused seats shared per subscription
                  </span>
                  <span className="font-mono-tabular font-semibold text-slate-950 dark:text-white">
                    {spareSeats} {spareSeats === 1 ? 'seat' : 'seats'}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={spareSeats}
                  onChange={(e) => setSpareSeats(Number(e.target.value))}
                  className="w-full accent-[#0052FF] cursor-pointer"
                />
              </motion.div>
            )}
          </div>

          {/* Right Live Numeric Breakdown */}
          <div className="lg:col-span-5 p-6 sm:p-7 rounded-2xl border border-slate-200/90 dark:border-white/[0.09] bg-white dark:bg-[#0E121D] space-y-6">
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {mode === 'buyer'
                  ? 'Estimated Annual Savings'
                  : 'Estimated Annual Seat Payout'}
              </div>
              <motion.div
                key={`${mode}-${totals.annualSaved}-${totals.sellerAnnualEarned}-${currency}`}
                initial={{ opacity: 0.4, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono-tabular text-3xl sm:text-4xl font-semibold text-[#0052FF] dark:text-[#6095FF]"
              >
                {formatMoney(
                  mode === 'buyer' ? totals.annualSaved : totals.sellerAnnualEarned,
                  currency
                )}
              </motion.div>
              <div className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                {formatMoney(
                  mode === 'buyer' ? totals.monthlySaved : totals.sellerMonthlyEarned,
                  currency
                )}{' '}
                per month across {selected.length}{' '}
                {selected.length === 1 ? 'platform' : 'platforms'}
              </div>
            </div>

            <div className="space-y-2.5 py-4 border-y border-slate-200/80 dark:border-white/[0.08] text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Direct retail cost</span>
                <span className="font-mono-tabular text-slate-900 dark:text-slate-200">
                  {formatMoney(totals.retailTotal, currency)} / mo
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  {mode === 'buyer' ? 'SeatVault shared total' : 'Net monthly seat recovery'}
                </span>
                <span className="font-mono-tabular font-semibold text-slate-950 dark:text-white">
                  {formatMoney(
                    mode === 'buyer' ? totals.sharedTotal : totals.sellerMonthlyEarned,
                    currency
                  )}{' '}
                  / mo
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">Escrow & key rotation</span>
                <span className="font-mono-tabular text-emerald-600 dark:text-emerald-400">
                  Included
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              {mode === 'buyer' ? (
                <button
                  type="button"
                  onClick={() => onBrowseFiltered(totals.firstPlatform)}
                  className="btn-primary flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg"
                >
                  <span>Browse {totals.firstPlatform} Seats</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onStartSelling}
                  className="btn-primary flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg"
                >
                  <span>List Unused Seats Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
