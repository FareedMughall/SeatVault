import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Search,
  Sun,
  Moon,
  Globe,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  AppSection,
  Conversation,
  EscrowOrder,
  ForumPost,
  ForumTopic,
  Listing,
  PlatformName,
  PriceAlert,
  Review,
  SupportedCurrency,
  SupportedLang,
  UserProfile,
} from './types/marketplace';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import {
  CURATED_PREVIEW_LISTINGS,
  generateMaskedVaultToken,
  PLATFORMS,
  PLATFORM_MEDIA,
} from './lib/catalog';
import { getTranslations, LANGUAGE_LABELS } from './lib/i18n';
import { Navbar, SeatVaultLogo } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { SavingsCalculator } from './components/SavingsCalculator';
import { EscrowTrustSection } from './components/EscrowTrustSection';
import { CreateListingModal, CreateListingPayload } from './components/CreateListingModal';
import { ListingDetailModal } from './components/ListingDetailModal';
import { DashboardView } from './components/DashboardView';
import { MessagesView } from './components/MessagesView';
import { PriceAlertsView } from './components/PriceAlertsView';
import { CommunityForumView } from './components/CommunityForumView';
import { ReviewModal } from './components/ReviewModal';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error';
}

export default function App() {
  // Theme, Language & Currency State
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('seatvault_theme');
    return saved ? saved === 'dark' : true;
  });
  const [lang, setLang] = useState<SupportedLang>('en');
  const [currency, setCurrency] = useState<SupportedCurrency>('USD');

  // Navigation & UI State
  const [activeSection, setActiveSection] = useState<AppSection>('marketplace');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'sell' | 'free_gift'>('all');
  const [platformFilter, setPlatformFilter] = useState<'All' | PlatformName>('All');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [reviewingOrder, setReviewingOrder] = useState<EscrowOrder | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Auth & Firestore Data State
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [liveListings, setLiveListings] = useState<Listing[]>([]);
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [buyerOrders, setBuyerOrders] = useState<EscrowOrder[]>([]);
  const [sellerOrders, setSellerOrders] = useState<EscrowOrder[]>([]);
  const [buyerConvs, setBuyerConvs] = useState<Conversation[]>([]);
  const [sellerConvs, setSellerConvs] = useState<Conversation[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const catalogRef = useRef<HTMLDivElement | null>(null);
  const t = getTranslations(lang);

  const pushToast = (text: string, tone: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4200);
  };

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('seatvault_theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('seatvault_theme', 'light');
    }
  }, [isDark]);

  // Sync lang + RTL/LTR direction + SEO canonical URL & dynamic title
  useEffect(() => {
    const cfg = LANGUAGE_LABELS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = cfg.dir;
  }, [lang]);

  useEffect(() => {
    const sectionTitles: Record<AppSection, string> = {
      marketplace: 'SeatVault – Verified AI Subscription Slot Marketplace',
      dashboard: 'Dashboard & Escrow Vault – SeatVault',
      messages: 'Member Messaging – SeatVault',
      alerts: 'Price Tracking Alerts – SeatVault',
      community: 'Community Forum – SeatVault',
    };
    document.title = sectionTitles[activeSection];

    const canonicalHref = window.location.origin + window.location.pathname;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalHref;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = canonicalHref;
  }, [activeSection]);

  // Auth Readiness Gate + Profile Bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        setUserProfile(null);
        return;
      }

      const profileRef = doc(db, 'users', firebaseUser.uid);
      try {
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        } else {
          const newProfile = {
            uid: firebaseUser.uid,
            displayName: (firebaseUser.displayName || 'Verified Member').slice(0, 80),
            photoURL: (firebaseUser.photoURL || '').slice(0, 500),
            verifiedLevel: 'standard' as const,
            ratingAvg: 5.0,
            ratingCount: 0,
            completedTrades: 0,
            region: 'Global',
            preferredLang: lang,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(profileRef, newProfile);

          // Store isolated PII in private subcollection
          const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');
          await setDoc(privateRef, {
            email: (firebaseUser.email || '').slice(0, 160),
            payoutRegion: 'Global',
            kycStatus: 'unverified',
            updatedAt: serverTimestamp(),
          });

          setUserProfile({
            uid: newProfile.uid,
            displayName: newProfile.displayName,
            photoURL: newProfile.photoURL,
            verifiedLevel: newProfile.verifiedLevel,
            ratingAvg: newProfile.ratingAvg,
            ratingCount: newProfile.ratingCount,
            completedTrades: newProfile.completedTrades,
            region: newProfile.region,
            preferredLang: newProfile.preferredLang,
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
      }
    });

    return unsubscribe;
  }, []);

  // Public Marketplace Listeners (Active Listings, Forum Posts, Reviews)
  useEffect(() => {
    const listingsQuery = query(
      collection(db, 'listings'),
      where('status', '==', 'active'),
      limit(30)
    );
    const unsubListings = onSnapshot(
      listingsQuery,
      (snap) => {
        setLiveListings(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Listing, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'listings')
    );

    const forumQuery = query(
      collection(db, 'forumPosts'),
      where('status', '==', 'published'),
      limit(30)
    );
    const unsubForum = onSnapshot(
      forumQuery,
      (snap) => {
        const docs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ForumPost, 'id'>),
        }));
        docs.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
        setForumPosts(docs);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'forumPosts')
    );

    const reviewsQuery = query(
      collection(db, 'reviews'),
      where('rating', '>=', 1),
      limit(30)
    );
    const unsubReviews = onSnapshot(
      reviewsQuery,
      (snap) => {
        setReviews(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Review, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reviews')
    );

    return () => {
      unsubListings();
      unsubForum();
      unsubReviews();
    };
  }, []);

  // Authenticated Private Listeners (My Listings, Escrow Orders, Conversations, Price Alerts)
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) {
      setMyListings([]);
      setBuyerOrders([]);
      setSellerOrders([]);
      setBuyerConvs([]);
      setSellerConvs([]);
      setPriceAlerts([]);
      return;
    }

    const unsubMyListings = onSnapshot(
      query(collection(db, 'listings'), where('sellerId', '==', uid), limit(30)),
      (snap) => {
        setMyListings(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Listing, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'listings')
    );

    const unsubBuyerOrders = onSnapshot(
      query(collection(db, 'orders'), where('buyerId', '==', uid), limit(30)),
      (snap) => {
        setBuyerOrders(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EscrowOrder, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubSellerOrders = onSnapshot(
      query(collection(db, 'orders'), where('sellerId', '==', uid), limit(30)),
      (snap) => {
        setSellerOrders(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EscrowOrder, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const unsubBuyerConvs = onSnapshot(
      query(collection(db, 'conversations'), where('buyerId', '==', uid), limit(30)),
      (snap) => {
        setBuyerConvs(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Conversation, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'conversations')
    );

    const unsubSellerConvs = onSnapshot(
      query(collection(db, 'conversations'), where('sellerId', '==', uid), limit(30)),
      (snap) => {
        setSellerConvs(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Conversation, 'id'>),
          }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'conversations')
    );

    const unsubAlerts = onSnapshot(
      query(collection(db, 'priceAlerts'), where('userId', '==', uid), limit(30)),
      (snap) => {
        setPriceAlerts(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PriceAlert, 'id'>) }))
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'priceAlerts')
    );

    return () => {
      unsubMyListings();
      unsubBuyerOrders();
      unsubSellerOrders();
      unsubBuyerConvs();
      unsubSellerConvs();
      unsubAlerts();
    };
  }, [authReady, uid]);

  // Deduplicated Merged Collections
  const allOrders = useMemo(() => {
    const map = new Map<string, EscrowOrder>();
    [...buyerOrders, ...sellerOrders].forEach((o) => map.set(o.id, o));
    return Array.from(map.values()).sort((a, b) => {
      const ta = a.updatedAt?.toMillis?.() ?? 0;
      const tb = b.updatedAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
  }, [buyerOrders, sellerOrders]);

  const allConversations = useMemo(() => {
    const map = new Map<string, Conversation>();
    [...buyerConvs, ...sellerConvs].forEach((c) => map.set(c.id, c));
    return Array.from(map.values()).sort((a, b) => {
      const ta = a.updatedAt?.toMillis?.() ?? 0;
      const tb = b.updatedAt?.toMillis?.() ?? 0;
      return tb - ta;
    });
  }, [buyerConvs, sellerConvs]);

  // Combine live Firestore listings with curated showcase listings so storefront is immediately rich
  const combinedListings = useMemo(() => {
    const liveTitles = new Set(liveListings.map((l) => `${l.platform}_${l.planName}`));
    const extras = CURATED_PREVIEW_LISTINGS.filter(
      (c) => !liveTitles.has(`${c.platform}_${c.planName}`)
    );
    return [...liveListings, ...extras];
  }, [liveListings]);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedListings.filter((item) => {
      if (typeFilter !== 'all' && item.listingType !== typeFilter) return false;
      if (platformFilter !== 'All' && item.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        item.platform.toLowerCase().includes(q) ||
        item.planName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q)
      );
    });
  }, [combinedListings, searchQuery, typeFilter, platformFilter]);

  const freeGiftsCount = useMemo(
    () => combinedListings.filter((l) => l.listingType === 'free_gift' || l.priceUsd === 0).length,
    [combinedListings]
  );

  // Auth Handlers
  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      pushToast('Signed in with Google. Your escrow vault is ready.');
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'Sign-in was cancelled.',
        'error'
      );
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setActiveSection('marketplace');
    pushToast('Signed out cleanly.');
  };

  // Helper: Ensure a curated preview listing exists in Firestore before ordering/messaging
  const ensureFirestoreListing = async (listing: Listing): Promise<Listing> => {
    if (!user) throw new Error('Please sign in first.');
    if (!listing.isCuratedPreview) return listing;

    const listingData = {
      sellerId: user.uid,
      sellerName: listing.sellerName.slice(0, 80),
      sellerVerified: true,
      sellerRating: listing.sellerRating,
      platform: listing.platform,
      planName: listing.planName.slice(0, 80),
      category: listing.category,
      listingType: listing.listingType,
      priceUsd: listing.listingType === 'free_gift' ? 0 : listing.priceUsd,
      retailPriceUsd: listing.retailPriceUsd,
      billingCycleDays: listing.billingCycleDays,
      slotsTotal: listing.slotsTotal,
      slotsAvailable: listing.slotsTotal,
      rotationIntervalHours: listing.rotationIntervalHours,
      escrowProtected: true,
      description: listing.description.slice(0, 600),
      region: listing.region.slice(0, 40),
      status: 'active' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const ref = await addDoc(collection(db, 'listings'), listingData);
      return {
        ...listing,
        id: ref.id,
        sellerId: user.uid,
        isCuratedPreview: false,
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'listings');
    }
  };

  // Action: Create Listing (Sell or Gift for Free)
  const handleCreateListing = async (payload: CreateListingPayload) => {
    if (!user) {
      await handleSignIn();
      return;
    }
    const meta = PLATFORM_MEDIA[payload.platform];
    const docBody = {
      sellerId: user.uid,
      sellerName: (userProfile?.displayName || user.displayName || 'Member').slice(0, 80),
      sellerVerified:
        userProfile?.verifiedLevel === 'id_verified' ||
        userProfile?.verifiedLevel === 'pro_merchant',
      sellerRating: userProfile?.ratingAvg ?? 5.0,
      platform: payload.platform,
      planName: payload.planName.slice(0, 80),
      category: meta.category,
      listingType: payload.listingType,
      priceUsd: payload.listingType === 'free_gift' ? 0 : payload.priceUsd,
      retailPriceUsd: payload.retailPriceUsd,
      billingCycleDays: payload.billingCycleDays,
      slotsTotal: payload.slotsTotal,
      slotsAvailable: payload.slotsTotal,
      rotationIntervalHours: payload.rotationIntervalHours,
      escrowProtected: true,
      description: payload.description.slice(0, 600),
      region: payload.region.slice(0, 40),
      status: 'active' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'listings'), docBody);
      pushToast(
        payload.listingType === 'free_gift'
          ? `Published Free Gift: ${payload.planName}`
          : `Listed ${payload.planName} under escrow protection.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'listings');
    }
  };

  // Action: Reserve Paid Escrow Seat or Claim Free Gift
  const handleReserveOrClaim = async (rawListing: Listing) => {
    if (!user) {
      await handleSignIn();
      return;
    }

    const listing = await ensureFirestoreListing(rawListing);
    const isFree = listing.listingType === 'free_gift' || listing.priceUsd === 0;
    const escrowFee = isFree ? 0 : Number((listing.priceUsd * 0.04).toFixed(2));
    const tokenMask = generateMaskedVaultToken(listing.platform.slice(0, 2).toLowerCase());

    const orderPayload = {
      listingId: listing.id,
      platform: listing.platform,
      planName: listing.planName.slice(0, 80),
      listingType: listing.listingType,
      buyerId: user.uid,
      buyerName: (userProfile?.displayName || user.displayName || 'Buyer').slice(0, 80),
      sellerId: listing.sellerId,
      sellerName: listing.sellerName.slice(0, 80),
      amountUsd: isFree ? 0 : listing.priceUsd,
      escrowFeeUsd: escrowFee,
      escrowStatus: isFree ? ('active_sharing' as const) : ('held_in_escrow' as const),
      credentialTokenMask: tokenMask,
      rotationCount: 1,
      periodDays: listing.billingCycleDays,
      ratedByBuyer: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'orders'), orderPayload);

      // Decrement open slots cleanly on the listing
      const nextSlots = Math.max(0, listing.slotsAvailable - 1);
      await updateDoc(doc(db, 'listings', listing.id), {
        slotsAvailable: nextSlots,
        status: nextSlots === 0 ? 'sold_out' : 'active',
        updatedAt: serverTimestamp(),
      });

      setActiveSection('dashboard');
      pushToast(
        isFree
          ? `Free seat claimed! Rotated vault token issued in your Dashboard.`
          : `Escrow locked! Review your vaulted token and sharing period in Dashboard.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'orders');
    }
  };

  // Action: Rotate Credentials on an Active Order
  const handleRotateCredentials = async (order: EscrowOrder) => {
    const nextToken = generateMaskedVaultToken(order.platform.slice(0, 2).toLowerCase());
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        credentialTokenMask: nextToken,
        rotationCount: order.rotationCount + 1,
        escrowStatus: 'active_sharing',
        updatedAt: serverTimestamp(),
      });
      pushToast(`Credentials rotated (#${order.rotationCount + 1}): ${nextToken}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  // Action: Release Escrow Funds
  const handleReleaseEscrow = async (order: EscrowOrder) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        escrowStatus: 'released',
        updatedAt: serverTimestamp(),
      });
      if (userProfile) {
        await updateDoc(doc(db, 'users', order.sellerId), {
          completedTrades: (userProfile.completedTrades || 0) + 1,
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Counterparty profile doc may be external preview; non-blocking
        });
      }
      pushToast('Escrow released to seller. You can now leave a verified rating.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  // Action: Open Dispute / Refund
  const handleDisputeOrder = async (order: EscrowOrder) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        escrowStatus: 'disputed',
        updatedAt: serverTimestamp(),
      });
      pushToast('Escrow frozen under buyer dispute protection.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleRefundOrder = async (order: EscrowOrder) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        escrowStatus: 'refunded',
        updatedAt: serverTimestamp(),
      });
      pushToast('Escrow funds refunded cleanly to buyer.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  // Action: Submit Verified Review
  const handleSubmitReview = async (
    order: EscrowOrder,
    rating: number,
    comment: string
  ) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'reviews'), {
        orderId: order.id,
        reviewerId: user.uid,
        reviewerName: (userProfile?.displayName || user.displayName || 'Buyer').slice(0, 80),
        targetUserId: order.sellerId,
        platform: order.platform,
        rating,
        comment: comment.slice(0, 500),
        createdAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'orders', order.id), {
        ratedByBuyer: true,
        updatedAt: serverTimestamp(),
      });

      if (order.sellerId === user.uid && userProfile) {
        const nextCount = (userProfile.ratingCount || 0) + 1;
        const nextAvg = Number(
          (((userProfile.ratingAvg || 5) * (userProfile.ratingCount || 0) + rating) / nextCount).toFixed(2)
        );
        await updateDoc(doc(db, 'users', user.uid), {
          ratingAvg: nextAvg,
          ratingCount: nextCount,
          updatedAt: serverTimestamp(),
        });
        setUserProfile((prev) =>
          prev ? { ...prev, ratingAvg: nextAvg, ratingCount: nextCount } : prev
        );
      }

      pushToast('Verified review published!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reviews');
    }
  };

  // Action: Verify Member Identity Badge
  const handleVerifyIdentity = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        verifiedLevel: 'id_verified',
        updatedAt: serverTimestamp(),
      });
      await setDoc(
        doc(db, 'users', user.uid, 'private', 'info'),
        {
          email: (user.email || '').slice(0, 160),
          payoutRegion: userProfile?.region || 'Global',
          kycStatus: 'verified',
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setUserProfile((prev) =>
        prev ? { ...prev, verifiedLevel: 'id_verified' } : prev
      );
      pushToast('Identity verified! Your verified trust badge is now active.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  // Action: Pause/Resume or Delete Own Listing
  const handleToggleListingStatus = async (listing: Listing) => {
    const nextStatus = listing.status === 'active' ? 'paused' : 'active';
    try {
      await updateDoc(doc(db, 'listings', listing.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      pushToast(
        nextStatus === 'paused' ? 'Listing paused from storefront.' : 'Listing resumed.'
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `listings/${listing.id}`);
    }
  };

  const handleDeleteListing = async (listing: Listing) => {
    try {
      await deleteDoc(doc(db, 'listings', listing.id));
      pushToast('Listing removed.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `listings/${listing.id}`);
    }
  };

  // Action: Open / Create Conversation with Seller
  const handleMessageSeller = async (rawListing: Listing) => {
    if (!user) {
      await handleSignIn();
      return;
    }

    const listing = await ensureFirestoreListing(rawListing);
    const convId = `${listing.id}_${user.uid}`.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
    const existing = allConversations.find((c) => c.id === convId);

    if (!existing) {
      try {
        await setDoc(doc(db, 'conversations', convId), {
          listingId: listing.id,
          listingTitle: listing.planName.slice(0, 100),
          platform: listing.platform,
          buyerId: user.uid,
          buyerName: (userProfile?.displayName || user.displayName || 'Buyer').slice(0, 80),
          sellerId: listing.sellerId,
          sellerName: listing.sellerName.slice(0, 80),
          lastMessagePreview: `Inquiry about ${listing.planName}`.slice(0, 200),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `conversations/${convId}`);
      }
    }

    setSelectedConversationId(convId);
    setActiveSection('messages');
  };

  const handleSendMessage = async (conversation: Conversation, body: string) => {
    if (!user) return;
    const msgPath = `conversations/${conversation.id}/messages`;
    try {
      await addDoc(collection(db, msgPath), {
        senderId: user.uid,
        senderName: (userProfile?.displayName || user.displayName || 'Member').slice(0, 80),
        body: body.slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'conversations', conversation.id), {
        lastMessagePreview: body.slice(0, 200),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, msgPath);
    }
  };

  // Action: Price Alerts CRUD
  const handleCreateAlert = async (payload: {
    platform: PlatformName;
    targetMaxPriceUsd: number;
    includeFreeOnly: boolean;
  }) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'priceAlerts'), {
        userId: user.uid,
        platform: payload.platform,
        targetMaxPriceUsd: payload.targetMaxPriceUsd,
        includeFreeOnly: payload.includeFreeOnly,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      pushToast(`Price tracker active for ${payload.platform}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'priceAlerts');
    }
  };

  const handleToggleAlert = async (alert: PriceAlert) => {
    try {
      await updateDoc(doc(db, 'priceAlerts', alert.id), {
        active: !alert.active,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `priceAlerts/${alert.id}`);
    }
  };

  const handleDeleteAlert = async (alert: PriceAlert) => {
    try {
      await deleteDoc(doc(db, 'priceAlerts', alert.id));
      pushToast('Price alert deleted.');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `priceAlerts/${alert.id}`);
    }
  };

  // Action: Community Forum Posts & Replies
  const handleCreatePost = async (payload: {
    topic: ForumTopic;
    title: string;
    body: string;
  }) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'forumPosts'), {
        authorId: user.uid,
        authorName: (userProfile?.displayName || user.displayName || 'Member').slice(0, 80),
        authorVerified:
          userProfile?.verifiedLevel === 'id_verified' ||
          userProfile?.verifiedLevel === 'pro_merchant',
        topic: payload.topic,
        title: payload.title.slice(0, 140),
        body: payload.body.slice(0, 2000),
        upvotes: 1,
        replyCount: 0,
        status: 'published',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      pushToast('Community discussion published.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'forumPosts');
    }
  };

  const handleUpvotePost = async (post: ForumPost) => {
    try {
      await updateDoc(doc(db, 'forumPosts', post.id), {
        upvotes: (post.upvotes || 0) + 1,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `forumPosts/${post.id}`);
    }
  };

  const handleCreateReply = async (post: ForumPost, body: string) => {
    if (!user) return;
    const replyPath = `forumPosts/${post.id}/replies`;
    try {
      await addDoc(collection(db, replyPath), {
        authorId: user.uid,
        authorName: (userProfile?.displayName || user.displayName || 'Member').slice(0, 80),
        authorVerified:
          userProfile?.verifiedLevel === 'id_verified' ||
          userProfile?.verifiedLevel === 'pro_merchant',
        body: body.slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'forumPosts', post.id), {
        replyCount: (post.replyCount || 0) + 1,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, replyPath);
    }
  };

  const handlePrimaryHeaderAction = () => {
    if (!user) {
      void handleSignIn();
    } else {
      setCreateModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] text-slate-900 dark:bg-[#080B12] dark:text-slate-100 transition-colors duration-200">
      {/* Compact Floating Glassy Header — seamlessly overlays the Hero canvas */}
      <Navbar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isAuthenticated={Boolean(user)}
        onPrimaryAction={handlePrimaryHeaderAction}
        lang={lang}
      />

      {/* Main Content Viewport */}
      <main className="flex-1">
        {activeSection === 'marketplace' && (
          <>
            <HeroSection
              lang={lang}
              currency={currency}
              activeListingsCount={combinedListings.length}
              freeGiftsCount={freeGiftsCount}
              onExploreClick={() =>
                catalogRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              onListOrGiftClick={handlePrimaryHeaderAction}
            />

            {/* Featured Marketplace Catalog */}
            <section
              ref={catalogRef}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8"
            >
              {/* Subtle Global Member & Preferences Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200/80 dark:border-white/[0.07] text-xs">
                <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-400">
                  {user ? (
                    <>
                      <span className="font-medium text-slate-900 dark:text-white truncate max-w-[180px]">
                        {userProfile?.displayName || user.displayName}
                      </span>
                      {(userProfile?.verifiedLevel === 'id_verified' ||
                        userProfile?.verifiedLevel === 'pro_merchant') && (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0052FF] dark:text-[#669DFF] shrink-0" />
                      )}
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white transition-colors"
                      >
                        <LogOut className="w-3 h-3" />
                        <span>{t.signOut}</span>
                      </button>
                    </>
                  ) : (
                    <span>Verified escrow exchange · 0% fee on community free gifts</span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <Globe className="w-3.5 h-3.5" />
                    <select
                      aria-label="Language"
                      value={lang}
                      onChange={(e) => setLang(e.target.value as SupportedLang)}
                      className="bg-transparent text-slate-800 dark:text-slate-200 font-medium focus:outline-none cursor-pointer"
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
                  </label>

                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    /
                  </span>

                  <select
                    aria-label="Currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                    className="bg-transparent font-mono-tabular text-slate-800 dark:text-slate-200 font-medium focus:outline-none cursor-pointer"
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

                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    /
                  </span>

                  <button
                    type="button"
                    onClick={() => setIsDark((prev) => !prev)}
                    aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-[#0052FF] dark:hover:text-[#669DFF] transition-colors whitespace-nowrap"
                  >
                    {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{isDark ? 'Light' : 'Dark'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                    {t.marketplaceHeading}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {t.marketplaceSubheading}
                  </p>
                </div>

                {/* Search & Segmented Type Filter */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <div className="relative flex-1 sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0F131F] text-slate-950 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0052FF]"
                    />
                  </div>

                  <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#0F131F] border border-slate-200/80 dark:border-white/[0.08]">
                    {(
                      [
                        { id: 'all', label: t.filterAll },
                        { id: 'sell', label: t.filterBuy },
                        { id: 'free_gift', label: t.filterFreeGift },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setTypeFilter(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                          typeFilter === tab.id
                            ? 'bg-white dark:bg-white/[0.1] text-slate-950 dark:text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Platform Filter Row */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {(['All', ...PLATFORMS] as const).map((plat) => (
                  <button
                    key={plat}
                    type="button"
                    onClick={() => setPlatformFilter(plat)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      platformFilter === plat
                        ? 'border-[#0052FF] bg-[#0052FF] text-white'
                        : 'border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#0F131F] text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-white/[0.2] hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {plat}
                  </button>
                ))}
              </div>

              {/* 3-Column Uniform Product Grid */}
              {filteredListings.length === 0 ? (
                <div className="p-12 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#0F131F] text-center space-y-3">
                  <p className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    No seats match your current filters
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Try clearing your search or set up a Price Tracking Alert to catch the next drop.
                  </p>
                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setTypeFilter('all');
                        setPlatformFilter('All');
                      }}
                      className="btn-secondary px-4 py-2 text-xs font-medium rounded-lg"
                    >
                      Reset Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('alerts')}
                      className="btn-primary px-4 py-2 text-xs font-medium rounded-lg"
                    >
                      Set Price Alert
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                  {filteredListings.map((listing) => (
                    <ProductCard
                      key={listing.id}
                      listing={listing}
                      currency={currency}
                      lang={lang}
                      isOwnListing={
                        Boolean(user) &&
                        !listing.isCuratedPreview &&
                        listing.sellerId === user?.uid
                      }
                      onInspect={setSelectedListing}
                      onMessageSeller={handleMessageSeller}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Interactive AI Stack Savings & Seller Earnings Calculator */}
            <SavingsCalculator
              currency={currency}
              onStartSelling={handlePrimaryHeaderAction}
              onBrowseFiltered={(plat) => {
                setPlatformFilter(plat);
                catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* Interactive Escrow Protocol, Verified Reviews & FAQ */}
            <EscrowTrustSection
              reviews={reviews}
              onOpenCommunity={() => setActiveSection('community')}
              onOpenAlerts={() => setActiveSection('alerts')}
            />
          </>
        )}

        {activeSection === 'dashboard' &&
          (user ? (
            <DashboardView
              userProfile={userProfile}
              orders={allOrders}
              myListings={myListings}
              currency={currency}
              lang={lang}
              isDark={isDark}
              onRotateCredentials={handleRotateCredentials}
              onReleaseEscrow={handleReleaseEscrow}
              onDisputeOrder={handleDisputeOrder}
              onRefundOrder={handleRefundOrder}
              onOpenReview={setReviewingOrder}
              onVerifyIdentity={handleVerifyIdentity}
              onToggleListingStatus={handleToggleListingStatus}
              onDeleteListing={handleDeleteListing}
              onOpenCreateListing={() => setCreateModalOpen(true)}
            />
          ) : (
            <div className="max-w-xl mx-auto px-4 pt-32 pb-20 text-center space-y-5">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Sign in to access your Escrow & Earnings Dashboard
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Track active sharing periods, rotate vaulted credentials, verify your identity badge, and manage payouts.
              </p>
              <button
                type="button"
                onClick={handleSignIn}
                className="btn-primary px-5 py-2.5 text-sm font-medium rounded-xl"
              >
                Sign In with Google
              </button>
            </div>
          ))}

        {activeSection === 'messages' &&
          (user ? (
            <MessagesView
              currentUid={user.uid}
              conversations={allConversations}
              selectedConversationId={selectedConversationId}
              onSelectConversation={setSelectedConversationId}
              onSendMessage={handleSendMessage}
              lang={lang}
            />
          ) : (
            <div className="max-w-xl mx-auto px-4 pt-32 pb-20 text-center space-y-5">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Sign in to message verified buyers and sellers
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Every conversation is scoped strictly to the buyer and seller participating in a seat listing.
              </p>
              <button
                type="button"
                onClick={handleSignIn}
                className="btn-primary px-5 py-2.5 text-sm font-medium rounded-xl"
              >
                Sign In with Google
              </button>
            </div>
          ))}

        {activeSection === 'alerts' && (
          <PriceAlertsView
            alerts={priceAlerts}
            listings={combinedListings}
            currency={currency}
            lang={lang}
            isAuthenticated={Boolean(user)}
            onCreateAlert={handleCreateAlert}
            onToggleAlert={handleToggleAlert}
            onDeleteAlert={handleDeleteAlert}
            onRequireSignIn={handleSignIn}
            onJumpToMarketplace={(plat) => {
              setPlatformFilter(plat);
              setActiveSection('marketplace');
            }}
          />
        )}

        {activeSection === 'community' && (
          <CommunityForumView
            posts={forumPosts}
            isAuthenticated={Boolean(user)}
            lang={lang}
            onCreatePost={handleCreatePost}
            onUpvotePost={handleUpvotePost}
            onCreateReply={handleCreateReply}
            onRequireSignIn={handleSignIn}
          />
        )}
      </main>

      {/* Clean Unified Footer with Global Navigation & Preferences */}
      <footer className="border-t border-slate-200/80 dark:border-white/[0.07] bg-white/80 dark:bg-[#0A0E17] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <SeatVaultLogo className="w-6 h-6" />
              <span className="font-display text-sm font-semibold tracking-tight text-slate-950 dark:text-white">
                Seat<span className="text-[#0052FF] dark:text-[#669DFF]">Vault</span>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Global AI Subscription Exchange · Escrow Protected
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
              <button
                type="button"
                onClick={() => setActiveSection('marketplace')}
                className="hover:text-[#0052FF] dark:hover:text-[#669DFF] transition-colors"
              >
                {t.navMarketplace}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('dashboard')}
                className="hover:text-[#0052FF] dark:hover:text-[#669DFF] transition-colors"
              >
                {t.navDashboard}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('messages')}
                className="hover:text-[#0052FF] dark:hover:text-[#669DFF] transition-colors"
              >
                {t.navMessages}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('alerts')}
                className="hover:text-[#0052FF] dark:hover:text-[#669DFF] transition-colors"
              >
                {t.navAlerts}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('community')}
                className="hover:text-[#0052FF] dark:hover:text-[#669DFF] transition-colors"
              >
                {t.navCommunity}
              </button>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <span className="text-slate-700 dark:text-slate-300 font-medium">
                    {userProfile?.displayName || user.displayName}
                  </span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>{t.signOut}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="hover:text-[#0052FF] dark:hover:text-[#669DFF] transition-colors font-medium"
                >
                  {t.signInCta}
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <select
                  aria-label="Footer Language"
                  value={lang}
                  onChange={(e) => setLang(e.target.value as SupportedLang)}
                  className="bg-transparent text-slate-700 dark:text-slate-300 font-medium focus:outline-none cursor-pointer"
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
              </label>

              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                /
              </span>

              <select
                aria-label="Footer Currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                className="bg-transparent font-mono-tabular text-slate-700 dark:text-slate-300 font-medium focus:outline-none cursor-pointer"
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

              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                /
              </span>

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-[#0052FF] dark:hover:text-[#669DFF] transition-colors whitespace-nowrap"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>{isDark ? 'Light' : 'Dark'}</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <CreateListingModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleCreateListing}
        currency={currency}
      />

      <ListingDetailModal
        listing={selectedListing}
        reviews={reviews}
        currency={currency}
        isAuthenticated={Boolean(user)}
        onClose={() => setSelectedListing(null)}
        onReserveOrClaim={handleReserveOrClaim}
        onMessageSeller={handleMessageSeller}
        onRequireSignIn={handleSignIn}
      />

      <ReviewModal
        order={reviewingOrder}
        onClose={() => setReviewingOrder(null)}
        onSubmit={handleSubmitReview}
      />

      {/* Non-intrusive Action Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#0F131F] px-4 py-3 flex items-center gap-3 text-xs text-slate-900 dark:text-slate-100"
        >
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              toast.tone === 'error' ? 'text-red-500' : 'text-[#0052FF] dark:text-[#669DFF]'
            }`}
          />
          <span className="flex-1 leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
