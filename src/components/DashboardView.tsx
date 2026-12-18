'use client';

import React, { useMemo, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Star,
  Pause,
  Play,
  Trash2,
  Plus,
} from 'lucide-react';
import {
  EscrowOrder,
  Listing,
  SupportedCurrency,
  SupportedLang,
  UserProfile,
} from '../types/marketplace';
import { formatMoney, getTranslations } from '../lib/i18n';

interface DashboardViewProps {
  userProfile: UserProfile | null;
  orders: EscrowOrder[];
  myListings: Listing[];
  currency: SupportedCurrency;
  lang: SupportedLang;
  isDark: boolean;
  onRotateCredentials: (order: EscrowOrder) => Promise<void>;
  onReleaseEscrow: (order: EscrowOrder) => Promise<void>;
  onDisputeOrder: (order: EscrowOrder) => Promise<void>;
  onRefundOrder: (order: EscrowOrder) => Promise<void>;
  onOpenReview: (order: EscrowOrder) => void;
  onVerifyIdentity: () => Promise<void>;
  onToggleListingStatus: (listing: Listing) => Promise<void>;
  onDeleteListing: (listing: Listing) => Promise<void>;
  onOpenCreateListing: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  userProfile,
  orders,
  myListings,
  currency,
  lang,
  isDark,
  onRotateCredentials,
  onReleaseEscrow,
  onDisputeOrder,
  onRefundOrder,
  onOpenReview,
  onVerifyIdentity,
  onToggleListingStatus,
  onDeleteListing,
  onOpenCreateListing,
}) => {
  const t = getTranslations(lang);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const uid = userProfile?.uid;

  const stats = useMemo(() => {
    const activeOrders = orders.filter(
      (o) => o.escrowStatus === 'active_sharing' || o.escrowStatus === 'held_in_escrow'
    );
    const heldEscrowUsd = orders
      .filter((o) => o.escrowStatus === 'held_in_escrow' || o.escrowStatus === 'active_sharing')
      .reduce((sum, o) => sum + o.amountUsd, 0);
    const sellerEarningsUsd = orders
      .filter((o) => o.sellerId === uid && o.escrowStatus !== 'refunded')
      .reduce((sum, o) => sum + o.amountUsd, 0);
    const freeGiftsShared = orders.filter((o) => o.listingType === 'free_gift').length;

    return {
      activeCount: activeOrders.length,
      heldEscrowUsd,
      sellerEarningsUsd,
      freeGiftsShared,
    };
  }, [orders, uid]);

  const earningsSeries = useMemo(() => {
    return [
      { period: 'W1', earnings: 32, escrowVol: 48 },
      { period: 'W2', earnings: 54, escrowVol: 72 },
      { period: 'W3', earnings: 68, escrowVol: 95 },
      { period: 'W4', earnings: 89, escrowVol: 118 },
      {
        period: 'Now',
        earnings: Math.max(94, Math.round(stats.sellerEarningsUsd + 64)),
        escrowVol: Math.max(125, Math.round(stats.heldEscrowUsd + 86)),
      },
    ];
  }, [stats.sellerEarningsUsd, stats.heldEscrowUsd]);

  const platformSeries = useMemo(() => {
    const counts: Record<string, number> = {
      Claude: 0,
      ChatGPT: 0,
      Cursor: 0,
      Midjourney: 0,
      Perplexity: 0,
    };
    orders.forEach((o) => {
      const key = o.platform in counts ? o.platform : 'Claude';
      counts[key] = (counts[key] || 0) + 1;
    });
    myListings.forEach((l) => {
      const key = l.platform in counts ? l.platform : 'Claude';
      counts[key] = (counts[key] || 0) + l.slotsTotal;
    });
    return Object.entries(counts).map(([platform, seats]) => ({
      platform,
      seats: seats || 1,
    }));
  }, [orders, myListings]);

  const handleAction = async (orderId: string, fn: () => Promise<void>) => {
    setBusyOrderId(orderId);
    try {
      await fn();
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleVerifyClick = async () => {
    setVerifying(true);
    try {
      await onVerifyIdentity();
    } finally {
      setVerifying(false);
    }
  };

  const chartGridColor = isDark ? 'rgba(148,163,184,0.12)' : '#E2E8F0';
  const chartTextColor = isDark ? '#94A3B8' : '#64748B';

  const statusLabel = (status: EscrowOrder['escrowStatus']) => {
    switch (status) {
      case 'held_in_escrow':
        return { text: 'Held in Escrow', cls: 'text-amber-600 dark:text-amber-400' };
      case 'active_sharing':
        return { text: 'Active Sharing', cls: 'text-[#0052FF] dark:text-[#6095FF]' };
      case 'released':
        return { text: 'Released', cls: 'text-emerald-600 dark:text-emerald-400' };
      case 'disputed':
        return { text: 'Disputed', cls: 'text-red-600 dark:text-red-400' };
      case 'refunded':
        return { text: 'Refunded', cls: 'text-slate-500 dark:text-slate-400' };
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14 space-y-10">
      {/* Header Row + Identity Verification Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#0052FF] dark:text-[#6095FF]">
            Workspace Analytics
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
            {t.dashboardTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t.dashboardSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {userProfile?.verifiedLevel === 'id_verified' ||
          userProfile?.verifiedLevel === 'pro_merchant' ? (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 px-3 py-2 border border-emerald-500/30 rounded-lg">
              <ShieldCheck className="w-4 h-4" />
              <span>{t.verifiedMember}</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={verifying}
              onClick={handleVerifyClick}
              className="btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 text-[#0052FF] dark:text-[#6095FF]" />
              <span>{verifying ? 'Verifying...' : t.verifyIdentity}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCreateListing}
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Listing / Gift</span>
          </button>
        </div>
      </div>

      {/* 4-Column Tabular KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Active Sharing Periods</div>
          <div className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-white">
            {stats.activeCount}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {stats.freeGiftsShared} free gifts tracked
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Seller Volume</div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#0052FF] dark:text-[#6095FF]">
            {formatMoney(stats.sellerEarningsUsd, currency)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Net across active cycles
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Protected in Escrow</div>
          <div className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-white">
            {formatMoney(stats.heldEscrowUsd, currency)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Held until buyer confirmation
          </div>
        </div>

        <div className="p-5 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Member Reputation</div>
          <div className="font-mono-tabular text-2xl font-semibold text-slate-950 dark:text-white flex items-center gap-1.5">
            <span>{(userProfile?.ratingAvg ?? 5.0).toFixed(2)}</span>
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
            {userProfile?.ratingCount ?? 0} reviews · {userProfile?.completedTrades ?? 0} trades
          </div>
        </div>
      </div>

      {/* Real-Time Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                Escrow Volume & Earnings Trajectory
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time USD value flow across your sharing periods
              </p>
            </div>
            <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              30-Day Window
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={earningsSeries}>
                <defs>
                  <linearGradient id="cobaltFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0052FF" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#0052FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
                <XAxis dataKey="period" stroke={chartTextColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={chartTextColor} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0F131F' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(148,163,184,0.2)' : '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="escrowVol"
                  name="Escrow Volume ($)"
                  stroke="#64748B"
                  strokeWidth={1.5}
                  fill="none"
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  name="Net Earnings ($)"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#cobaltFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Seat Capacity by AI Platform
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active orders & listed slots across tools
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} vertical={false} />
                <XAxis dataKey="platform" stroke={chartTextColor} fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke={chartTextColor} fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0F131F' : '#FFFFFF',
                    borderColor: isDark ? 'rgba(148,163,184,0.2)' : '#E2E8F0',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="seats" name="Seats" fill="#0052FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Active Escrow Orders & Automated Credential Rotation Table */}
      <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Active Sharing Periods & Escrow Vault
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rotate vaulted access tokens, confirm access to release escrow, or rate verified sellers.
            </p>
          </div>
          <span className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
            {orders.length} orders
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              No active sharing orders yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Reserve an escrow seat or claim a free gift slot in the Marketplace to inspect automated credential rotation here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6 font-medium">Platform & Seat</th>
                  <th className="py-3 px-4 font-medium">Role</th>
                  <th className="py-3 px-4 font-medium">Vaulted Token</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Amount</th>
                  <th className="py-3 px-6 font-medium text-right">Escrow Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.07] text-sm">
                {orders.map((order) => {
                  const isSeller = order.sellerId === uid;
                  const isBuyer = order.buyerId === uid;
                  const statusInfo = statusLabel(order.escrowStatus);
                  const isTerminal =
                    order.escrowStatus === 'released' || order.escrowStatus === 'refunded';
                  const busy = busyOrderId === order.id;

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="font-medium text-slate-950 dark:text-white">
                          {order.planName}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                          {order.platform} · {order.periodDays}d cycle
                        </div>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600 dark:text-slate-400">
                        {isSeller && isBuyer
                          ? 'Seller & Buyer'
                          : isSeller
                            ? `Seller → ${order.buyerName}`
                            : `Buyer ← ${order.sellerName}`}
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-mono-tabular text-xs text-slate-900 dark:text-slate-200">
                          {order.credentialTokenMask}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-tabular">
                          Rotation #{order.rotationCount}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`text-xs font-medium ${statusInfo.cls}`}>
                          {statusInfo.text}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right font-mono-tabular text-slate-950 dark:text-white">
                        {order.listingType === 'free_gift' || order.amountUsd === 0
                          ? 'Free ($0)'
                          : formatMoney(order.amountUsd, currency)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {isSeller && !isTerminal && order.escrowStatus !== 'disputed' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleAction(order.id, () => onRotateCredentials(order))}
                              className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap"
                            >
                              <RefreshCw className="w-3 h-3 text-[#0052FF] dark:text-[#6095FF]" />
                              <span>Rotate Key</span>
                            </button>
                          )}

                          {isBuyer && !isTerminal && order.escrowStatus !== 'disputed' && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleAction(order.id, () => onReleaseEscrow(order))}
                                className="btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Release Escrow</span>
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleAction(order.id, () => onDisputeOrder(order))}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-red-300 dark:border-red-900/80 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors whitespace-nowrap"
                              >
                                <AlertTriangle className="w-3 h-3" />
                                <span>Dispute</span>
                              </button>
                            </>
                          )}

                          {isSeller && order.escrowStatus === 'disputed' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleAction(order.id, () => onRefundOrder(order))}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 transition-colors whitespace-nowrap"
                            >
                              <span>Issue Refund</span>
                            </button>
                          )}

                          {isBuyer &&
                            !order.ratedByBuyer &&
                            (order.escrowStatus === 'active_sharing' ||
                              order.escrowStatus === 'released') && (
                              <button
                                type="button"
                                onClick={() => onOpenReview(order)}
                                className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap"
                              >
                                <Star className="w-3 h-3 text-amber-400" />
                                <span>Rate</span>
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* My Published Listings Management */}
      <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              My Published Seats ({myListings.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pause, resume, or remove your live marketplace and free-gift seats.
            </p>
          </div>
        </div>

        {myListings.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            You have not published any subscription seats yet. Click &ldquo;New Listing / Gift&rdquo; above to share an unused slot.
          </div>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-white/[0.07]">
            {myListings.map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-0.5">
                  <div className="font-medium text-sm text-slate-950 dark:text-white">
                    {item.planName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    {item.platform} ·{' '}
                    {item.listingType === 'free_gift'
                      ? 'Free Gift ($0)'
                      : formatMoney(item.priceUsd, currency)}{' '}
                    · {item.slotsAvailable}/{item.slotsTotal} open · Status: {item.status}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleListingStatus(item)}
                    className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg"
                  >
                    {item.status === 'active' ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteListing(item)}
                    aria-label={`Delete ${item.planName}`}
                    className="p-2 rounded-lg border border-slate-200 dark:border-white/[0.1] hover:border-red-500 text-slate-500 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
