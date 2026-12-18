import { SupportedCurrency, SupportedLang } from '../types/marketplace';

export const CURRENCY_RATES: Record<SupportedCurrency, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  JPY: { symbol: '¥', rate: 151 },
  AED: { symbol: 'AED ', rate: 3.67 },
};

export const LANGUAGE_LABELS: Record<SupportedLang, { native: string; dir: 'ltr' | 'rtl' }> = {
  en: { native: 'English', dir: 'ltr' },
  es: { native: 'Español', dir: 'ltr' },
  fr: { native: 'Français', dir: 'ltr' },
  de: { native: 'Deutsch', dir: 'ltr' },
  ja: { native: '日本語', dir: 'ltr' },
  ar: { native: 'العربية', dir: 'rtl' },
};

export function formatMoney(amountUsd: number, currency: SupportedCurrency): string {
  if (amountUsd === 0) return '0';
  const cfg = CURRENCY_RATES[currency];
  const converted = amountUsd * cfg.rate;
  if (currency === 'JPY') {
    return `${cfg.symbol}${Math.round(converted).toLocaleString()}`;
  }
  return `${cfg.symbol}${converted.toFixed(2)}`;
}

interface Dictionary {
  navMarketplace: string;
  navDashboard: string;
  navMessages: string;
  navAlerts: string;
  navCommunity: string;
  listSlotCta: string;
  signInCta: string;
  signOut: string;
  heroLine1: string;
  heroLine2Prefix: string;
  heroLine2Accent: string;
  heroTitle: string;
  heroSubtitle: string;
  heroBrowseCta: string;
  heroSellOrGiftCta: string;
  statEscrow: string;
  statRotation: string;
  statVerified: string;
  statFreeGifting: string;
  marketplaceHeading: string;
  marketplaceSubheading: string;
  searchPlaceholder: string;
  filterAll: string;
  filterBuy: string;
  filterFreeGift: string;
  freeGiftLabel: string;
  perMonth: string;
  savePct: string;
  inspectReserve: string;
  claimFree: string;
  messageSeller: string;
  slotsOpen: string;
  rotatesEvery: string;
  verifiedSeller: string;
  escrowProtected: string;
  seedStarterCta: string;
  dashboardTitle: string;
  dashboardSubtitle: string;
  messagesTitle: string;
  alertsTitle: string;
  communityTitle: string;
  verifyIdentity: string;
  verifiedMember: string;
}

const EN: Dictionary = {
  navMarketplace: 'Marketplace',
  navDashboard: 'Dashboard',
  navMessages: 'Messages',
  navAlerts: 'Alerts',
  navCommunity: 'Community',
  listSlotCta: 'List a Slot',
  signInCta: 'Get Started',
  signOut: 'Sign Out',
  heroLine1: 'From unused AI seats',
  heroLine2Prefix: 'to ',
  heroLine2Accent: 'one trusted vault',
  heroTitle: 'From unused AI seats to one trusted vault',
  heroSubtitle:
    'SeatVault connects verified members globally to buy, sell, or gift open Claude, ChatGPT, Midjourney, and Cursor seats — protected by automated escrow and credential rotation.',
  heroBrowseCta: 'Explore Open Seats',
  heroSellOrGiftCta: 'Sell or Gift a Seat',
  statEscrow: 'Escrow-held until access verified',
  statRotation: 'Automated token rotation cadence',
  statVerified: 'Identity-verified global members',
  statFreeGifting: '0% fee on community Free Gifts',
  marketplaceHeading: 'Open Subscription Seats',
  marketplaceSubheading:
    'Reserve a paid seat under buyer escrow or claim a community-gifted slot at $0.',
  searchPlaceholder: 'Search Claude, ChatGPT, Midjourney, Cursor...',
  filterAll: 'All Seats',
  filterBuy: 'Paid Escrow',
  filterFreeGift: 'Free Gifts ($0)',
  freeGiftLabel: 'Free Gift',
  perMonth: '/ mo',
  savePct: 'off retail',
  inspectReserve: 'Reserve with Escrow',
  claimFree: 'Claim Free Seat',
  messageSeller: 'Message',
  slotsOpen: 'slots open',
  rotatesEvery: 'Rotates every',
  verifiedSeller: 'ID Verified',
  escrowProtected: 'Escrow Protected',
  seedStarterCta: 'Publish Starter Marketplace Seats',
  dashboardTitle: 'Sharing & Earnings Dashboard',
  dashboardSubtitle:
    'Track active sharing periods, rotate vaulted credentials, manage escrow releases, and monitor revenue.',
  messagesTitle: 'Encrypted Member Messaging',
  alertsTitle: 'Price Tracking Alerts',
  communityTitle: 'Global Member Forum',
  verifyIdentity: 'Verify Identity Badge',
  verifiedMember: 'Identity Verified',
};

const TRANSLATIONS: Record<SupportedLang, Dictionary> = {
  en: EN,
  es: {
    ...EN,
    navMarketplace: 'Mercado',
    navDashboard: 'Panel',
    navMessages: 'Mensajes',
    navAlerts: 'Alertas',
    navCommunity: 'Comunidad',
    listSlotCta: 'Publicar Plaza',
    signInCta: 'Comenzar',
    signOut: 'Salir',
    heroLine1: 'De plazas libres de IA',
    heroLine2Prefix: 'a ',
    heroLine2Accent: 'una bóveda segura',
    heroTitle: 'De plazas libres de IA a una bóveda segura',
    heroSubtitle:
      'SeatVault conecta a miembros verificados en todo el mundo para intercambiar plazas de Claude, ChatGPT, Midjourney y Cursor con rotación automática de credenciales.',
    heroBrowseCta: 'Explorar Plazas',
    heroSellOrGiftCta: 'Vender o Regalar',
    marketplaceHeading: 'Plazas Disponibles',
    marketplaceSubheading: 'Reserva una plaza con garantía o reclama un regalo gratuito a $0.',
    filterAll: 'Todas',
    filterBuy: 'Con Garantía',
    filterFreeGift: 'Gratis ($0)',
    freeGiftLabel: 'Gratis',
    inspectReserve: 'Reservar con Garantía',
    claimFree: 'Reclamar Gratis',
    messageSeller: 'Mensaje',
    dashboardTitle: 'Panel de Ingresos y Plazas',
    messagesTitle: 'Mensajería Directa',
    alertsTitle: 'Alertas de Precio',
    communityTitle: 'Foro Comunitario',
    verifyIdentity: 'Verificar Identidad',
    verifiedMember: 'Identidad Verificada',
  },
  fr: {
    ...EN,
    navMarketplace: 'Marché',
    navDashboard: 'Tableau',
    navMessages: 'Messages',
    navAlerts: 'Alertes',
    navCommunity: 'Communauté',
    listSlotCta: 'Publier un Siège',
    signInCta: 'Commencer',
    signOut: 'Déconnexion',
    heroLine1: 'De sièges IA inutilisés',
    heroLine2Prefix: 'à ',
    heroLine2Accent: 'un coffre vérifié',
    heroTitle: 'De sièges IA inutilisés à un coffre vérifié',
    heroSubtitle:
      'SeatVault relie des membres vérifiés pour échanger des places Claude, ChatGPT, Midjourney et Cursor avec rotation automatisée des identifiants.',
    heroBrowseCta: 'Parcourir les Places',
    heroSellOrGiftCta: 'Vendre ou Offrir',
    marketplaceHeading: 'Sièges Disponibles',
    filterAll: 'Tous',
    filterBuy: 'Sous Séquestre',
    filterFreeGift: 'Offerts (0 $)',
    freeGiftLabel: 'Offert',
    inspectReserve: 'Réserver (Séquestre)',
    claimFree: 'Réclamer Gratuitement',
    dashboardTitle: 'Tableau de Bord & Revenus',
    messagesTitle: 'Messagerie Membres',
    alertsTitle: 'Alertes de Prix',
    communityTitle: 'Forum Communautaire',
    verifyIdentity: 'Vérifier mon Identité',
    verifiedMember: 'Identité Vérifiée',
  },
  de: {
    ...EN,
    navMarketplace: 'Marktplatz',
    navDashboard: 'Dashboard',
    navMessages: 'Nachrichten',
    navAlerts: 'Preisalarme',
    navCommunity: 'Community',
    listSlotCta: 'Platz Listen',
    signInCta: 'Jetzt Starten',
    signOut: 'Abmelden',
    heroLine1: 'Von freien KI-Plätzen',
    heroLine2Prefix: 'zu ',
    heroLine2Accent: 'einem sicheren Tresor',
    heroTitle: 'Von freien KI-Plätzen zu einem sicheren Tresor',
    heroSubtitle:
      'SeatVault verbindet verifizierte Mitglieder weltweit für Claude-, ChatGPT-, Midjourney- und Cursor-Plätze mit automatischer Zugangsdaten-Rotation.',
    heroBrowseCta: 'Plätze Entdecken',
    heroSellOrGiftCta: 'Verkaufen / Verschenken',
    marketplaceHeading: 'Verfügbare Abo-Plätze',
    filterAll: 'Alle Plätze',
    filterBuy: 'Treuhand-Kauf',
    filterFreeGift: 'Kostenlos ($0)',
    freeGiftLabel: 'Kostenlos',
    inspectReserve: 'Mit Treuhand buchen',
    claimFree: 'Kostenlos sichern',
    dashboardTitle: 'Umsatz- & Sharing-Dashboard',
    messagesTitle: 'Mitglieder-Nachrichten',
    alertsTitle: 'Preis-Benachrichtigungen',
    communityTitle: 'Community-Forum',
    verifyIdentity: 'Identität Verifizieren',
    verifiedMember: 'Verifiziert',
  },
  ja: {
    ...EN,
    navMarketplace: 'マーケット',
    navDashboard: 'ダッシュボード',
    navMessages: 'メッセージ',
    navAlerts: '価格アラート',
    navCommunity: 'コミュニティ',
    listSlotCta: '枠を出品',
    signInCta: '今すぐ始める',
    signOut: 'ログアウト',
    heroLine1: '余ったAIサブスク枠を',
    heroLine2Prefix: '',
    heroLine2Accent: '安心の共有体験へ',
    heroTitle: '余ったAIサブスク枠を安心の共有体験へ',
    heroSubtitle:
      'SeatVaultは世界中の本人確認済みメンバーを繋ぎ、Claude・ChatGPT・Midjourney・Cursorの空き枠を自動認証ローテーション付きで安全に共有できます。',
    heroBrowseCta: '空き枠を探す',
    heroSellOrGiftCta: '出品・無料譲渡する',
    marketplaceHeading: '公開中のサブスク枠',
    filterAll: 'すべて',
    filterBuy: 'エスクロー購入',
    filterFreeGift: '無料ギフト',
    freeGiftLabel: '無料ギフト',
    inspectReserve: 'エスクローで予約',
    claimFree: '無料で受け取る',
    dashboardTitle: '収益・共有ダッシュボード',
    messagesTitle: 'ダイレクトメッセージ',
    alertsTitle: '価格追跡アラート',
    communityTitle: 'コミュニティフォーラム',
    verifyIdentity: '本人確認を完了する',
    verifiedMember: '本人確認済み',
  },
  ar: {
    ...EN,
    navMarketplace: 'السوق',
    navDashboard: 'لوحة التحكم',
    navMessages: 'الرسائل',
    navAlerts: 'التنبيهات',
    navCommunity: 'المجتمع',
    listSlotCta: 'اعرض مقعداً',
    signInCta: 'ابدأ الآن',
    signOut: 'تسجيل الخروج',
    heroLine1: 'من مقاعد الذكاء غير المستخدمة',
    heroLine2Prefix: 'إلى ',
    heroLine2Accent: 'خزنة موثوقة واحدة',
    heroTitle: 'من مقاعد الذكاء غير المستخدمة إلى خزنة موثوقة واحدة',
    heroSubtitle:
      'يربط SeatVault الأعضاء الموثقين عالمياً لتبادل مقاعد Claude وChatGPT وMidjourney وCursor مع تدوير تلقائي لبيانات الدخول وحماية كاملة للضمان.',
    heroBrowseCta: 'تصفح المقاعد المتاحة',
    heroSellOrGiftCta: 'بيع أو إهداء مقعد',
    marketplaceHeading: 'مقاعد الاشتراك المتاحة',
    filterAll: 'الكل',
    filterBuy: 'شراء بالضمان',
    filterFreeGift: 'هدية مجانية',
    freeGiftLabel: 'مجاني',
    inspectReserve: 'حجز مع الضمان',
    claimFree: 'احصل عليه مجاناً',
    dashboardTitle: 'لوحة الأرباح والمشاركة',
    messagesTitle: 'المراسلة المباشرة',
    alertsTitle: 'تنبيهات الأسعار',
    communityTitle: 'منتدى المجتمع',
    verifyIdentity: 'توثيق الهوية',
    verifiedMember: 'هوية موثقة',
  },
};

export function getTranslations(lang: SupportedLang): Dictionary {
  return TRANSLATIONS[lang] || EN;
}
