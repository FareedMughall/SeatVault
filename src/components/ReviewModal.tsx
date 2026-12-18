'use client';

import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { EscrowOrder } from '../types/marketplace';

interface ReviewModalProps {
  order: EscrowOrder | null;
  onClose: () => void;
  onSubmit: (order: EscrowOrder, rating: number, comment: string) => Promise<void>;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  order,
  onClose,
  onSubmit,
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState(
    'Smooth escrow handoff and fast automated credential rotation.'
  );
  const [submitting, setSubmitting] = useState(false);

  if (!order) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 3) return;
    setSubmitting(true);
    try {
      await onSubmit(order, rating, comment.trim());
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0F131F] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
          <div>
            <h2
              id="review-modal-title"
              className="font-display text-base font-semibold text-slate-950 dark:text-white"
            >
              Rate Verified Seller
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {order.sellerName} · {order.platform}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Overall Experience
            </span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((starVal) => (
                <button
                  key={starVal}
                  type="button"
                  onClick={() => setRating(starVal)}
                  aria-label={`${starVal} stars`}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                >
                  <Star
                    className={`w-6 h-6 ${
                      starVal <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-700'
                    }`}
                  />
                </button>
              ))}
              <span className="font-mono-tabular text-sm font-semibold text-slate-900 dark:text-white ml-2">
                {rating}.0 / 5.0
              </span>
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Verified Review
            </span>
            <textarea
              rows={3}
              required
              minLength={3}
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary px-4 py-2 text-xs font-medium rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary px-4 py-2 text-xs font-semibold rounded-lg disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Verified Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
