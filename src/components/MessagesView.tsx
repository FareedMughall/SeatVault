'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { Send, ShieldCheck, MessageSquare } from 'lucide-react';
import { ChatMessage, Conversation, SupportedLang } from '../types/marketplace';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { getTranslations } from '../lib/i18n';

interface MessagesViewProps {
  currentUid: string;
  conversations: Conversation[];
  selectedConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onSendMessage: (conversation: Conversation, body: string) => Promise<void>;
  lang: SupportedLang;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  currentUid,
  conversations,
  selectedConversationId,
  onSelectConversation,
  onSendMessage,
  lang,
}) => {
  const t = getTranslations(lang);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeConversation =
    conversations.find((c) => c.id === selectedConversationId) || conversations[0] || null;

  useEffect(() => {
    if (!activeConversation) {
      setMessages([]);
      return;
    }

    const msgPath = `conversations/${activeConversation.id}/messages`;
    const q = query(
      collection(db, msgPath),
      orderBy('createdAt', 'asc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list: ChatMessage[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatMessage, 'id'>),
        }));
        setMessages(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, msgPath);
      }
    );

    return unsubscribe;
  }, [activeConversation?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !draft.trim()) return;
    setSending(true);
    try {
      await onSendMessage(activeConversation, draft.trim());
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14 space-y-6">
      <div className="pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="text-xs font-medium text-[#0052FF] dark:text-[#6095FF]">
          Direct Escrow Chat
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white mt-1">
          {t.messagesTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Coordinate seat handoffs, rotation schedules, and escrow checks directly with verified buyers and sellers.
        </p>
      </div>

      {conversations.length === 0 ? (
        <div className="rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] p-12 text-center space-y-3">
          <MessageSquare className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No conversations started yet
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Click &ldquo;Message&rdquo; on any subscription seat in the Marketplace to open a private, escrow-linked chat with the seller.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] overflow-hidden min-h-[540px]">
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200/80 dark:border-white/[0.08] divide-y divide-slate-200/70 dark:divide-white/[0.07] overflow-y-auto max-h-[540px]">
            {conversations.map((conv) => {
              const isSelected = activeConversation?.id === conv.id;
              const counterparty =
                conv.buyerId === currentUid ? conv.sellerName : conv.buyerName;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => onSelectConversation(conv.id)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected
                      ? 'bg-[#0052FF]/[0.07] dark:bg-[#0052FF]/[0.15]'
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-950 dark:text-white truncate">
                      {counterparty}
                    </span>
                    <span className="text-[11px] font-mono-tabular text-slate-500 dark:text-slate-400 shrink-0">
                      {conv.platform}
                    </span>
                  </div>
                  <div className="text-xs text-[#0052FF] dark:text-[#6095FF] truncate mt-0.5">
                    {conv.listingTitle}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                    {conv.lastMessagePreview || 'Conversation started'}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 flex flex-col h-[540px]">
            {activeConversation && (
              <>
                <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-950 dark:text-white">
                        {activeConversation.buyerId === currentUid
                          ? activeConversation.sellerName
                          : activeConversation.buyerName}
                      </span>
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {activeConversation.platform} · {activeConversation.listingTitle}
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center text-xs text-slate-500 dark:text-slate-400 pt-10">
                      Send the first message below to coordinate seat credentials and rotation schedule.
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const mine = msg.senderId === currentUid;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                        >
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 mb-1 px-1">
                            {msg.senderName}
                          </span>
                          <div
                            className={`max-w-[80%] px-4 py-2.5 rounded-xl text-sm leading-relaxed ${
                              mine
                                ? 'bg-[#0052FF] text-white'
                                : 'bg-slate-100 dark:bg-white/[0.06] text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {msg.body}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={endRef} />
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="p-4 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center gap-3"
                >
                  <input
                    type="text"
                    maxLength={1000}
                    placeholder="Write a message about slot access or rotation..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#080B12] text-slate-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg disabled:opacity-50 whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
