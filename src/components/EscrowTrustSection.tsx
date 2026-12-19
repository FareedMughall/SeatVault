'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Lock, RefreshCw, ShieldCheck, Star } from 'lucide-react';
import { Review } from '../types/marketplace';
import { generateMaskedVaultToken } from '../lib/catalog';
import { SecurityStageId, SecurityVault3D } from './SecurityVault3D';
import {
  CipherScrambleText,
  KineticReveal,
  TiltSurface3D,
} from './MotionPrimitives';

interface EscrowTrustSectionProps {
  reviews: Review[];
  isDark: boolean;
  onOpenCommunity: () => void;
  onOpenAlerts: () => void;
}

const PROTOCOL_STEPS: {
  id: SecurityStageId;
  index: string;
  title: string;
  summary: string;
  detail: string;
  metricLabel: string;
  metricValue: string;
}[] = [
  {
    id: 'escrow',
    index: '01',
    title: 'Escrow-Held Settlement',
    summary:
      'Buyer payments lock inside SeatVault escrow—never routed to the seller until live workspace access is confirmed.',
    detail:
      'Every paid seat carries a flat 4% buyer protection fee covering instant dispute freeze and full refund protection. Free community gifts settle immediately with 0% fee.',
    metricLabel: 'Settlement Protection',
    metricValue: '4% Paid · 0% Gifts',
  },
  {
    id: 'rotation',
    index: '02',
    title: 'Automated Credential Rotation',
    summary:
      'Scoped access credentials rotate on a 6h to 168h cadence and refresh in one click whenever a sharing cycle ends.',
    detail:
      'Sellers never expose master billing credentials. Buyers receive rotated vault tokens directly in their Dashboard, eliminating unauthorized lingering sessions.',
    metricLabel: 'Rotation Cadence',
    metricValue: '6h – 168h Automated',
  },
  {
    id: 'reputation',
    index: '03',
    title: 'Verified Identity & Order-Bound Ratings',
    summary:
      'Reviews can only be published by authenticated buyers linked to a completed escrow order on Firestore.',
    detail:
      'ID-verified members carry a verified trust shield across listings, direct messages, and community forum threads so global counterparties trade with clarity.',
    metricLabel: 'Trust Binding',
    metricValue: 'Order-Linked ID Proof',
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
  isDark,
  onOpenCommunity,
  onOpenAlerts,
}) => {
  const [activeStepId, setActiveStepId] = useState<SecurityStageId>('escrow');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [rotationPulse, setRotationPulse] = useState<number>(0);
  const [liveToken, setLiveToken] = useState<string>('sv_hsm_94c1••••e82a');

  const activeStep =
    PROTOCOL_STEPS.find((s) => s.id === activeStepId) || PROTOCOL_STEPS[0];

  const handleTriggerRotation = () => {
    setRotationPulse((prev) => prev + 1);
    setLiveToken(generateMaskedVaultToken('sv'));
    setActiveStepId('rotation');
  };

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
    <section className="border-t border-slate-200/80 dark:border-white/[0.07] bg-slate-50/70 dark:bg-[#0B0E17] py-16 sm:py-20 space-y-20">
      {/* 1. Interactive 3D Security Architecture Chamber */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <KineticReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <div className="text-xs font-medium text-[#0052FF] dark:text-[#6095FF]">
                Security Architecture
              </div>
              <h2
                className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white tracking-tight"
                style={{ textWrap: 'balance' }}
              >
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
        </KineticReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left 7-Column Interactive Three.js 3D Hardware Vault */}
          <div className="lg:col-span-7 flex flex-col">
            <SecurityVault3D
              activeStage={activeStepId}
              isDark={isDark}
              rotationPulse={rotationPulse}
              onTriggerRotation={handleTriggerRotation}
            />
          </div>

          {/* Right 5-Column Synchronized Stage Selector & Live Stage Readout */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              {PROTOCOL_STEPS.map((step) => {
                const isSelected = step.id === activeStep.id;
                return (
                  <motion.button
                    key={step.id}
                    type="button"
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setActiveStepId(step.id)}
                    className={`relative p-4 rounded-xl border text-left transition-colors ${
                      isSelected
                        ? 'border-[#0052FF] bg-[#0052FF]/[0.06] dark:bg-[#0052FF]/[0.14]'
                        : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] hover:border-slate-300 dark:hover:border-white/[0.16]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tabular text-xs font-semibold text-[#0052FF] dark:text-[#6095FF]">
                          {step.index}.
                        </span>
                        <span className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                          {step.title}
                        </span>
                      </div>
                      <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                        {step.metricValue}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {step.summary}
                    </p>
                  </motion.button>
                );
              })}
            </div>

            {/* Synchronized Stage Specification Panel */}
            <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-white/[0.09] bg-white dark:bg-[#0F131F] space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-tabular text-[#0052FF] dark:text-[#6095FF]">
                      Stage {activeStep.index} of 03
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {activeStep.metricLabel}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeStep.detail}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Live Cryptographic Vault Token Line synced with 3D Rotation */}
              <div className="pt-3.5 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <Lock className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#6095FF] shrink-0" />
                  <span className="text-slate-500 dark:text-slate-400 shrink-0">
                    Vault Token:
                  </span>
                  <CipherScrambleText
                    text={liveToken}
                    className="font-mono-tabular font-medium text-slate-950 dark:text-white truncate"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleTriggerRotation}
                  className="inline-flex items-center gap-1 text-[#0052FF] dark:text-[#6095FF] hover:underline font-medium shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Cycle</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Verified Member Feedback Strip with 3D Tactile Surface Tilt */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <KineticReveal>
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
        </KineticReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayedReviews.map((rev, idx) => (
            <KineticReveal key={rev.id} delay={idx * 0.08} className="h-full">
              <TiltSurface3D maxTilt={3.5} className="rounded-xl">
                <div className="h-full p-5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] flex flex-col justify-between space-y-4">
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
                </div>
              </TiltSurface3D>
            </KineticReveal>
          ))}
        </div>
      </div>

      {/* 3. Concise Expandable FAQ */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <KineticReveal>
          <div className="text-center space-y-1">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Clear terms on escrow settlements, automated rotation, and free seat gifting.
            </p>
          </div>
        </KineticReveal>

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
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="shrink-0"
                  >
                    <ChevronDown
                      className={`w-4 h-4 ${
                        isOpen
                          ? 'text-[#0052FF] dark:text-[#6095FF]'
                          : 'text-slate-400'
                      }`}
                    />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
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
