'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { PlatformName, SupportedCurrency } from '../types/marketplace';
import { formatMoney } from '../lib/i18n';
import { CalculatorBarSpec, SeatCalculator3D } from './SeatCalculator3D';
import {
  KineticReveal,
  MagneticWrap,
  OdometerNumber,
} from './MotionPrimitives';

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
  isDark: boolean;
  onStartSelling: () => void;
  onBrowseFiltered: (platform: PlatformName) => void;
}

export const SavingsCalculator: React.FC<SavingsCalculatorProps> = ({
  currency,
  isDark,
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
    const savingsPct = retailTotal > 0 ? Math.round((monthlySaved / retailTotal) * 100) : 0;

    const sellerMonthlyEarned = active.reduce(
      (acc, t) => acc + t.sharedMonthlyUsd * spareSeats,
      0
    );
    const sellerAnnualEarned = sellerMonthlyEarned * 12;
    const recoveryRatio =
      retailTotal > 0 ? Math.min(200, Math.round((sellerMonthlyEarned / retailTotal) * 100)) : 0;

    return {
      retailTotal,
      sharedTotal,
      monthlySaved,
      annualSaved,
      savingsPct,
      sellerMonthlyEarned,
      sellerAnnualEarned,
      recoveryRatio,
      firstPlatform: active[0]?.platform || 'Claude',
    };
  }, [selected, spareSeats]);

  const barsSpec: CalculatorBarSpec[] = useMemo(
    () =>
      TOOLS.map((t) => ({
        platform: t.platform,
        retailMonthlyUsd: t.retailMonthlyUsd,
        sharedMonthlyUsd: t.sharedMonthlyUsd,
        selected: selected.includes(t.platform),
      })),
    [selected]
  );

  const ratioScale =
    mode === 'buyer'
      ? Math.max(0.08, Math.min(1, totals.savingsPct / 100))
      : Math.max(0.08, Math.min(1, totals.recoveryRatio / 150));

  return (
    <section className="border-t border-slate-200/80 dark:border-white/[0.07] py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header + Spring Mode Switch */}
        <KineticReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-[#0052FF] dark:text-[#6095FF]">
                Interactive Seat Calculator
              </div>
              <h2
                className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Calculate what your AI stack saves or earns
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                Toggle the subscriptions you use every month to compare direct retail billing against escrow-protected seat sharing—or model payouts from spare seats.
              </p>
            </div>

            {/* Buyer vs Seller Spring Toggle */}
            <div className="inline-flex self-start lg:self-auto items-center p-1 rounded-lg bg-slate-100 dark:bg-[#111624] border border-slate-200/80 dark:border-white/[0.08]">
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
                        transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                        className={`absolute inset-0 -z-10 rounded-md ${
                          mode === 'buyer' ? 'bg-[#0052FF]' : 'bg-emerald-600'
                        }`}
                      />
                    )}
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </KineticReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 6 Columns: Live 3D Seat Stack Visualizer */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <SeatCalculator3D
              mode={mode}
              tools={barsSpec}
              spareSeats={spareSeats}
              isDark={isDark}
            />

            {/* Architectural Platform Floor Index matching the 6 3D Monuments */}
            <div className="grid grid-cols-6 gap-1.5 text-center">
              {TOOLS.map((tool) => {
                const isSelected = selected.includes(tool.platform);
                return (
                  <button
                    key={tool.platform}
                    type="button"
                    onClick={() => toggleTool(tool.platform)}
                    className={`py-1.5 px-1 rounded-md border text-[11px] font-medium truncate transition-colors ${
                      isSelected
                        ? mode === 'buyer'
                          ? 'border-[#0052FF]/50 bg-[#0052FF]/10 text-[#0052FF] dark:text-[#6095FF]'
                          : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'border-slate-200/80 dark:border-white/[0.07] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tool.platform}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 6 Columns: Interactive Tool Matrix + Precision Odometer Readout */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            {/* Selectable AI Tools Grid */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {TOOLS.map((tool) => {
                  const isSelected = selected.includes(tool.platform);
                  const discountPct = Math.round(
                    ((tool.retailMonthlyUsd - tool.sharedMonthlyUsd) /
                      tool.retailMonthlyUsd) *
                      100
                  );
                  return (
                    <motion.button
                      key={tool.platform}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.975 }}
                      onClick={() => toggleTool(tool.platform)}
                      className={`p-3.5 rounded-xl border text-left transition-colors ${
                        isSelected
                          ? mode === 'buyer'
                            ? 'border-[#0052FF] bg-[#0052FF]/[0.06] dark:bg-[#0052FF]/[0.14]'
                            : 'border-emerald-500 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.12]'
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
                              ? mode === 'buyer'
                                ? 'bg-[#0052FF] border-[#0052FF] text-white'
                                : 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between gap-1 text-xs font-mono-tabular">
                        <span className="text-slate-900 dark:text-slate-200 font-medium">
                          {formatMoney(tool.sharedMonthlyUsd, currency)}
                        </span>
                        <span className="text-slate-400 dark:text-slate-500 line-through">
                          {formatMoney(tool.retailMonthlyUsd, currency)}
                        </span>
                      </div>
                      {/* Subtle Proportional Ratio Hairline */}
                      <div className="mt-2 h-1 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{
                            scaleX: isSelected ? (100 - discountPct) / 100 : 0.08,
                          }}
                          transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                          className={`h-full origin-left ${
                            mode === 'buyer' ? 'bg-[#0052FF]' : 'bg-emerald-500'
                          }`}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {mode === 'seller' && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="p-4 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0E121D] space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400">
                      Unused seats stacked per subscription
                    </span>
                    <span className="font-mono-tabular font-semibold text-emerald-600 dark:text-emerald-400">
                      {spareSeats} {spareSeats === 1 ? 'seat' : 'seats'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={spareSeats}
                    aria-label="Unused seats shared per subscription"
                    onChange={(e) => setSpareSeats(Number(e.target.value))}
                    className="vault-slider w-full"
                  />
                  <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setSpareSeats(n)}
                        className={`px-1.5 py-0.5 rounded transition-colors ${
                          spareSeats === n
                            ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                            : 'hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        {n}x
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Precision Mechanical Odometer Summary Surface */}
            <div className="p-6 rounded-2xl border border-slate-200/90 dark:border-white/[0.09] bg-white dark:bg-[#0E121D] space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {mode === 'buyer'
                      ? 'Estimated Annual Savings'
                      : 'Estimated Annual Seat Payout'}
                  </div>
                  <div
                    className={`font-mono-tabular text-3xl sm:text-4xl font-semibold tracking-tight ${
                      mode === 'buyer'
                        ? 'text-[#0052FF] dark:text-[#6095FF]'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    <OdometerNumber
                      value={
                        mode === 'buyer'
                          ? totals.annualSaved
                          : totals.sellerAnnualEarned
                      }
                      format={(v) => formatMoney(Math.round(v), currency)}
                    />
                  </div>
                  <div className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                    <OdometerNumber
                      value={
                        mode === 'buyer'
                          ? totals.monthlySaved
                          : totals.sellerMonthlyEarned
                      }
                      format={(v) => formatMoney(v, currency)}
                    />{' '}
                    / month across {selected.length}{' '}
                    {selected.length === 1 ? 'platform' : 'platforms'}
                  </div>
                </div>

                <div className="text-right font-mono-tabular">
                  <div className="text-lg font-semibold text-slate-950 dark:text-white">
                    {mode === 'buyer'
                      ? `-${totals.savingsPct}%`
                      : `${totals.recoveryRatio}%`}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {mode === 'buyer' ? 'Below Retail' : 'Bill Recovery'}
                  </div>
                </div>
              </div>

              {/* Compositor-Only Morphing Efficiency Bar */}
              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.07] overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ scaleX: ratioScale }}
                  transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                  className={`h-full origin-left ${
                    mode === 'buyer' ? 'bg-[#0052FF]' : 'bg-emerald-500'
                  }`}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 py-3.5 border-y border-slate-200/80 dark:border-white/[0.08] text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Direct Retail</div>
                  <div className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-200 mt-0.5">
                    {formatMoney(totals.retailTotal, currency)}/mo
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">
                    {mode === 'buyer' ? 'Shared Cost' : 'Monthly Yield'}
                  </div>
                  <div className="font-mono-tabular font-semibold text-slate-950 dark:text-white mt-0.5">
                    {formatMoney(
                      mode === 'buyer'
                        ? totals.sharedTotal
                        : totals.sellerMonthlyEarned,
                      currency
                    )}
                    /mo
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Escrow Vault</div>
                  <div className="font-mono-tabular font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    Protected
                  </div>
                </div>
              </div>

              <div className="flex">
                <MagneticWrap className="w-full">
                  {mode === 'buyer' ? (
                    <button
                      type="button"
                      onClick={() => onBrowseFiltered(totals.firstPlatform)}
                      className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg"
                    >
                      <span>Browse {totals.firstPlatform} Seats</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onStartSelling}
                      className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg"
                    >
                      <span>List Unused Seats Now</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </MagneticWrap>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
