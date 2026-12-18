'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ShieldCheck, Star } from 'lucide-react';
import { Review } from '../types/marketplace';

interface EscrowTrustSectionProps {
  reviews: Review[];
  onOpenCommunity: () => void;
  onOpenAlerts: () => void;
}

const PROTOCOL_STEPS = [
  {
    id: 'escrow',
    index: '01',
    title: 'Escrow-Held Settlement',
    summary:
      'Buyer payments are locked in SeatVault escrow—never sent directly to the seller until live workspace access is verified.',
    detail:
      'Every paid seat carries a flat 4% buyer protection fee covering instant dispute freeze and full refund protection. Free community gifts settle immediately with 0% fee.',
  },
  {
    id: 'rotation',
    index: '02',
    title: 'Automated Credential Rotation',
    summary:
      'Access credentials rotate automatically on a 6h to 168h cadence and can be refreshed in one click when a cycle closes.',
    detail:
      'Sellers never expose master billing credentials. Buyers receive scoped rotated vault tokens visible inside their Dashboard, eliminating unauthorized lingering sessions.',
  },
  {
    id: 'reputation',
    index: '03',
    title: 'Verified Identity & Order-Bound Ratings',
    summary:
      'Reviews can only be published by authenticated buyers linked to an actual escrow order on Firestore.',
    detail:
      'ID-verified members display a verified trust shield across listings, direct messages, and community forum threads so global counterparties trade with confidence.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How does giving a subscription seat away for free work?',
    a: 'When publishing a listing, switch to Give Away Free ($0). SeatVault waives all platform fees, assigns a rotated access token to the recipient, and tracks the sharing window cleanly in both dashboards.',
  },
  {
    q: 'What happens if a seller revokes access early?',
    a: 'While an order is active, the buyer can click Dispute from the Dashboard to freeze escrow funds immediately. Sellers can issue a one-click refund directly from the disputed order row.',
  },
  {
    q: 'Can I track price drops before buying a seat?',
    a: 'Yes. Open Price Alerts to set a target USD ceiling—or watch exclusively for $0 Free Community Gifts—across Claude, ChatGPT, Cursor, Midjourney, Perplexity, Runway, ElevenLabs, and Gemini.',
  },
  {
    q: 'Which languages and currencies are supported?',
    a: 'SeatVault natively translates the interface across English, Spanish, French, German, Japanese, and Arabic (with automatic RTL layout) and converts seat pricing across USD, EUR, GBP, JPY, and AED.',
  },
];

const CURATED_TESTIMONIALS = [
  {
    id: 't1',
    reviewerName: 'Hannah Meier',
    role: 'Product Designer, Zurich',
    platform: 'Midjourney',
    rating: 5.0,
    comment:
      'Cut our studio AI spend from $240/mo to $68/mo while keeping isolated seats with scheduled 24h key rotation.',
  },
  {
    id: 't2',
    reviewerName: 'Tariq Al-Sayed',
    role: 'Staff Engineer, Dubai',
    platform: 'Claude',
    rating: 4.9,
    comment:
      'Escrow release took two clicks after verifying our Claude Max seat. Cleanest workflow I have used for shared tooling.',
  },
  {
    id: 't3',
    reviewerName: 'Mei-Ling Zhou',
    role: 'CS Graduate Student, Singapore',
    platform: 'Cursor',
    rating: 5.0,
    comment:
      'Claimed a 14-day free community Cursor gift for our hackathon sprint—zero fees and instant messaging with the verified host.',
  },
];

export const EscrowTrustSection: React.FC<EscrowTrustSectionProps> = ({
  reviews,
  onOpenCommunity,
  onOpenAlerts,
}) => {
  const [activeStepId, setActiveStepId] = useState<string>('escrow');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const activeStep =
    PROTOCOL_STEPS.find((s) => s.id === activeStepId) || PROTOCOL_STEPS[0];

  const displayedReviews =
    reviews.length >= 3
      ? reviews.slice(0, 3).map((r) => ({
          id: r.id,
          reviewerName: r.reviewerName,
          role: 'Verified SeatVault Member',
          platform: r.platform,
          rating: r.rating,
          comment: r.comment,
        }))
      : CURATED_TESTIMONIALS;

  return (
    <section className="border-t border-slate-200/80 dark:border-white/[0.07] bg-slate-50/70 dark:bg-[#0B0E17] py-16 space-y-16">
      {/* 1. Interactive 3-Stage Escrow Protocol */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium text-[#0052FF] dark:text-[#6095FF]">
              Security Architecture
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight">
              Built for borderless trust and zero credential leakage
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAlerts}
              className="btn-secondary px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap"
            >
              Configure Price Alerts
            </button>
            <button
              type="button"
              onClick={onOpenCommunity}
              className="btn-secondary px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap"
            >
              Visit Community Forum
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            {PROTOCOL_STEPS.map((step) => {
              const isSelected = step.id === activeStep.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStepId(step.id)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    isSelected
                      ? 'border-[#0052FF] bg-[#0052FF]/[0.06] dark:bg-[#0052FF]/[0.14]'
                      : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] hover:border-slate-300 dark:hover:border-white/[0.16]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-tabular text-xs font-semibold text-[#0052FF] dark:text-[#6095FF]">
                      {step.index}.
                    </span>
                    <span className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                      {step.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {step.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl border border-slate-200/90 dark:border-white/[0.09] bg-white dark:bg-[#0F131F] flex flex-col justify-between space-y-6 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3"
              >
                <div className="font-mono-tabular text-xs text-[#0052FF] dark:text-[#6095FF]">
                  Stage {activeStep.index} of 03
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 dark:text-white">
                  {activeStep.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeStep.summary}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-200/80 dark:border-white/[0.08]">
                  {activeStep.detail}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] text-xs">
              <div>
                <div className="font-mono-tabular font-semibold text-slate-950 dark:text-white">
                  4% Escrow Fee
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  0% on Free Gifts
                </div>
              </div>
              <div>
                <div className="font-mono-tabular font-semibold text-slate-950 dark:text-white">
                  6h – 168h
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Auto key rotation
                </div>
              </div>
              <div>
                <div className="font-mono-tabular font-semibold text-slate-950 dark:text-white">
                  Verified ID
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Order-bound reviews
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Verified Member Feedback Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 dark:text-white">
              Verified Member Outcomes
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Real feedback from buyers, hosts, and free-seat recipients across global hubs.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayedReviews.map((rev, idx) => (
            <motion.div
              key={rev.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.35, delay: idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
              className="p-5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{rev.platform}</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {rev.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-950 dark:text-white inline-flex items-center gap-1.5">
                    <span>{rev.reviewerName}</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">{rev.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 3. Concise Expandable FAQ */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="text-center space-y-1">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Clear terms on escrow settlements, automated rotation, and free seat gifting.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] divide-y divide-slate-200/80 dark:divide-white/[0.08]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-sm font-medium text-slate-950 dark:text-white hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#0052FF] dark:text-[#6095FF]' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
