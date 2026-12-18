'use client';

import React, { useEffect, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import {
  ArrowUp,
  MessageCircle,
  ShieldCheck,
  Plus,
  Send,
} from 'lucide-react';
import {
  ForumPost,
  ForumReply,
  ForumTopic,
  SupportedLang,
} from '../types/marketplace';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { getTranslations } from '../lib/i18n';

const TOPICS: ForumTopic[] = [
  'Price Drops',
  'Security & Escrow',
  'Free Slot Drops',
  'Platform Tips',
  'Feature Requests',
];

interface CommunityForumViewProps {
  posts: ForumPost[];
  isAuthenticated: boolean;
  lang: SupportedLang;
  onCreatePost: (payload: {
    topic: ForumTopic;
    title: string;
    body: string;
  }) => Promise<void>;
  onUpvotePost: (post: ForumPost) => Promise<void>;
  onCreateReply: (post: ForumPost, body: string) => Promise<void>;
  onRequireSignIn: () => void;
}

export const CommunityForumView: React.FC<CommunityForumViewProps> = ({
  posts,
  isAuthenticated,
  lang,
  onCreatePost,
  onUpvotePost,
  onCreateReply,
  onRequireSignIn,
}) => {
  const t = getTranslations(lang);
  const [selectedTopic, setSelectedTopic] = useState<'All' | ForumTopic>('All');
  const [showComposer, setShowComposer] = useState(false);
  const [topic, setTopic] = useState<ForumTopic>('Free Slot Drops');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const [replyDraft, setReplyDraft] = useState('');
  const [replySending, setReplySending] = useState(false);

  useEffect(() => {
    if (!expandedPostId) {
      setReplies([]);
      return;
    }
    const path = `forumPosts/${expandedPostId}/replies`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(40));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setReplies(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ForumReply, 'id'>),
          }))
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, [expandedPostId]);

  const filteredPosts =
    selectedTopic === 'All'
      ? posts
      : posts.filter((p) => p.topic === selectedTopic);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    if (title.trim().length < 5 || body.trim().length < 10) return;
    setSubmitting(true);
    try {
      await onCreatePost({ topic, title: title.trim(), body: body.trim() });
      setTitle('');
      setBody('');
      setShowComposer(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, post: ForumPost) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    if (!replyDraft.trim()) return;
    setReplySending(true);
    try {
      await onCreateReply(post, replyDraft.trim());
      setReplyDraft('');
    } finally {
      setReplySending(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div>
          <div className="text-xs font-medium text-[#0052FF] dark:text-[#6095FF]">
            Member Exchange Hub
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white mt-1">
            {t.communityTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Share verified price drops, announce free seat giveaways, and discuss escrow best practices.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!isAuthenticated) {
              onRequireSignIn();
              return;
            }
            setShowComposer((prev) => !prev);
          }}
          className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{showComposer ? 'Close Composer' : 'Start Discussion'}</span>
        </button>
      </div>

      {/* Topic Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-[#0F131F] border border-slate-200/80 dark:border-white/[0.08] w-fit">
        {(['All', ...TOPICS] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setSelectedTopic(item)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              selectedTopic === item
                ? 'bg-[#0052FF] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* New Post Composer */}
      {showComposer && (
        <form
          onSubmit={handlePublish}
          className="p-6 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Topic
              </span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value as ForumTopic)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              >
                {TOPICS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="sm:col-span-2 block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Headline
              </span>
              <input
                type="text"
                required
                minLength={5}
                maxLength={140}
                placeholder="e.g. Gifting 2 Cursor seats for university builders this week"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
              />
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Discussion Details
            </span>
            <textarea
              rows={3}
              required
              minLength={10}
              maxLength={2000}
              placeholder="Share pricing insights, credential rotation tips, or details for your free slot drop..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white resize-none focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
            />
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="btn-secondary px-4 py-2 text-xs font-medium rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary px-4 py-2 text-xs font-semibold rounded-lg"
            >
              {submitting ? 'Publishing...' : 'Publish Thread'}
            </button>
          </div>
        </form>
      )}

      {/* Forum Threads List */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="p-10 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] text-center space-y-2">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              No community discussions in this topic yet
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Start the first thread to share tips, price drops, or free subscription giveaways.
            </p>
          </div>
        ) : (
          filteredPosts.map((post) => {
            const isExpanded = expandedPostId === post.id;
            return (
              <article
                key={post.id}
                className="p-6 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] space-y-4"
              >
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isAuthenticated) {
                        onRequireSignIn();
                        return;
                      }
                      void onUpvotePost(post);
                    }}
                    className="flex flex-col items-center justify-center w-12 py-2 rounded-lg border border-slate-200 dark:border-white/[0.1] hover:border-[#0052FF] text-slate-700 dark:text-slate-300 transition-colors shrink-0"
                  >
                    <ArrowUp className="w-4 h-4 text-[#0052FF] dark:text-[#6095FF]" />
                    <span className="font-mono-tabular text-xs font-semibold">
                      {post.upvotes}
                    </span>
                  </button>

                  <div className="flex-1 space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-[#0052FF] dark:text-[#6095FF]">
                        {post.topic}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        {post.authorName}
                        {post.authorVerified && (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                        )}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                      {post.title}
                    </h2>

                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {post.body}
                    </p>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPostId(isExpanded ? null : post.id)
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>
                          {post.replyCount} {post.replyCount === 1 ? 'reply' : 'replies'} ·{' '}
                          {isExpanded ? 'Hide thread' : 'Open replies'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] pl-0 sm:pl-16 space-y-4">
                    <div className="space-y-3">
                      {replies.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          No replies yet. Add the first response below.
                        </p>
                      ) : (
                        replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="py-2 border-b border-slate-100 dark:border-white/[0.06] last:border-b-0 space-y-1"
                          >
                            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                              <span>{reply.authorName}</span>
                              {reply.authorVerified && (
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                              )}
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {reply.body}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={(e) => handleReplySubmit(e, post)}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        maxLength={1000}
                        placeholder="Write a helpful reply..."
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
                      />
                      <button
                        type="submit"
                        disabled={replySending || !replyDraft.trim()}
                        className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Reply</span>
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </section>
  );
};
