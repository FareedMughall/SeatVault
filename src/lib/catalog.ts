import { Listing, PlatformCategory, PlatformName } from '../types/marketplace';

export const HERO_VISUAL_URL =
  '/src/assets/images/hero_vault_showcase_1797596380996.jpg';

export const PLATFORM_MEDIA: Record<
  PlatformName,
  {
    imageUrl: string;
    category: PlatformCategory;
    defaultRetailUsd: number;
    accentHex: string;
    tagline: string;
  }
> = {
  Claude: {
    imageUrl: '/src/assets/images/card_claude_workspace_1797596382563.jpg',
    category: 'Reasoning & Chat',
    defaultRetailUsd: 100,
    accentHex: '#D97706',
    tagline: 'Extended thinking, artifacts, and high-context coding',
  },
  ChatGPT: {
    imageUrl: '/src/assets/images/card_chatgpt_studio_1797596380287.jpg',
    category: 'Reasoning & Chat',
    defaultRetailUsd: 30,
    accentHex: '#10B981',
    tagline: 'Team workspace seat with deep research and voice',
  },
  Midjourney: {
    imageUrl: '/src/assets/images/card_midjourney_atelier_1797596382074.jpg',
    category: 'Image & Video',
    defaultRetailUsd: 60,
    accentHex: '#94A3B8',
    tagline: 'Stealth mode fast-GPU creative generation',
  },
  Cursor: {
    imageUrl: '/src/assets/images/card_cursor_engine_1797596381039.jpg',
    category: 'Coding & IDE',
    defaultRetailUsd: 40,
    accentHex: '#38BDF8',
    tagline: 'Multi-file agentic IDE with pooled fast completions',
  },
  Perplexity: {
    imageUrl: '/src/assets/images/card_chatgpt_studio_1797596380287.jpg',
    category: 'Research',
    defaultRetailUsd: 20,
    accentHex: '#14B8A6',
    tagline: 'Citation-backed Pro Search and enterprise research',
  },
  Runway: {
    imageUrl: '/src/assets/images/card_midjourney_atelier_1797596382074.jpg',
    category: 'Image & Video',
    defaultRetailUsd: 76,
    accentHex: '#A1A1AA',
    tagline: 'Gen-4 cinema video credits and motion brush',
  },
  ElevenLabs: {
    imageUrl: '/src/assets/images/card_claude_workspace_1797596382563.jpg',
    category: 'Audio & Voice',
    defaultRetailUsd: 22,
    accentHex: '#E4E4E7',
    tagline: 'Studio voice cloning and multilingual dubbing credits',
  },
  Gemini: {
    imageUrl: '/src/assets/images/card_cursor_engine_1797596381039.jpg',
    category: 'Reasoning & Chat',
    defaultRetailUsd: 20,
    accentHex: '#10B981',
    tagline: '2M-token workspace with NotebookLM & Deep Research',
  },
};

export const PLATFORMS: PlatformName[] = [
  'Claude',
  'ChatGPT',
  'Midjourney',
  'Cursor',
  'Perplexity',
  'Runway',
  'ElevenLabs',
  'Gemini',
];

export const CURATED_PREVIEW_LISTINGS: Listing[] = [
  {
    id: 'curated_claude_max_01',
    sellerId: 'merchant_elena_v',
    sellerName: 'Elena Vance',
    sellerVerified: true,
    sellerRating: 4.97,
    platform: 'Claude',
    planName: 'Claude Max 5x Workspace Seat',
    category: 'Reasoning & Chat',
    listingType: 'sell',
    priceUsd: 24.0,
    retailPriceUsd: 100.0,
    billingCycleDays: 30,
    slotsTotal: 4,
    slotsAvailable: 2,
    rotationIntervalHours: 24,
    escrowProtected: true,
    description:
      'Dedicated team seat on our studio Claude Max plan. Includes private workspace isolation, automated 24-hour credential rotation, and instant escrow verification.',
    region: 'EU / Global',
    status: 'active',
    isCuratedPreview: true,
  },
  {
    id: 'curated_chatgpt_team_02',
    sellerId: 'merchant_kenji_t',
    sellerName: 'Kenji Takahashi',
    sellerVerified: true,
    sellerRating: 4.94,
    platform: 'ChatGPT',
    planName: 'ChatGPT Team Enterprise Seat',
    category: 'Reasoning & Chat',
    listingType: 'sell',
    priceUsd: 9.5,
    retailPriceUsd: 30.0,
    billingCycleDays: 30,
    slotsTotal: 5,
    slotsAvailable: 3,
    rotationIntervalHours: 48,
    escrowProtected: true,
    description:
      'Unused engineering seat from our Tokyo agency workspace. Private chat history, zero training opt-out enabled, and automated SSO token rotation every 48 hours.',
    region: 'APAC / Global',
    status: 'active',
    isCuratedPreview: true,
  },
  {
    id: 'curated_cursor_free_03',
    sellerId: 'merchant_sara_m',
    sellerName: 'Sara Lindqvist',
    sellerVerified: true,
    sellerRating: 5.0,
    platform: 'Cursor',
    planName: 'Cursor Business — Open Student Gift',
    category: 'Coding & IDE',
    listingType: 'free_gift',
    priceUsd: 0,
    retailPriceUsd: 40.0,
    billingCycleDays: 14,
    slotsTotal: 2,
    slotsAvailable: 1,
    rotationIntervalHours: 24,
    escrowProtected: true,
    description:
      'Gifting our unused 14-day Cursor seat before our sprint resets. Ideal for indie builders or students shipping a hackathon build. Zero platform fee.',
    region: 'Global',
    status: 'active',
    isCuratedPreview: true,
  },
  {
    id: 'curated_midjourney_pro_04',
    sellerId: 'merchant_marcus_d',
    sellerName: 'Marcus Delacroix',
    sellerVerified: true,
    sellerRating: 4.91,
    platform: 'Midjourney',
    planName: 'Midjourney Pro Stealth Seat',
    category: 'Image & Video',
    listingType: 'sell',
    priceUsd: 16.0,
    retailPriceUsd: 60.0,
    billingCycleDays: 30,
    slotsTotal: 3,
    slotsAvailable: 1,
    rotationIntervalHours: 72,
    escrowProtected: true,
    description:
      '30 hours of pooled Fast GPU time plus unlimited Relax generations in Stealth Mode. Great for product designers and creative studios.',
    region: 'North America',
    status: 'active',
    isCuratedPreview: true,
  },
  {
    id: 'curated_perplexity_free_05',
    sellerId: 'merchant_omar_h',
    sellerName: 'Omar Al-Mansoor',
    sellerVerified: true,
    sellerRating: 4.96,
    platform: 'Perplexity',
    planName: 'Perplexity Enterprise — Community Pass',
    category: 'Research',
    listingType: 'free_gift',
    priceUsd: 0,
    retailPriceUsd: 20.0,
    billingCycleDays: 30,
    slotsTotal: 3,
    slotsAvailable: 2,
    rotationIntervalHours: 168,
    escrowProtected: true,
    description:
      'Giving away two spare seats on our research lab annual license for the month. Full Pro Search and file uploads with weekly credential rotation.',
    region: 'MENA / Europe',
    status: 'active',
    isCuratedPreview: true,
  },
  {
    id: 'curated_runway_gen4_06',
    sellerId: 'merchant_chloe_w',
    sellerName: 'Chloe Winters',
    sellerVerified: true,
    sellerRating: 4.89,
    platform: 'Runway',
    planName: 'Runway Unlimited Gen-4 Seat',
    category: 'Image & Video',
    listingType: 'sell',
    priceUsd: 21.5,
    retailPriceUsd: 76.0,
    billingCycleDays: 30,
    slotsTotal: 3,
    slotsAvailable: 2,
    rotationIntervalHours: 24,
    escrowProtected: true,
    description:
      'Off-peak commercial film studio slot with Gen-4 Turbo access and 4K upscale exports. Protected by 30-day milestone escrow.',
    region: 'Global',
    status: 'active',
    isCuratedPreview: true,
  },
];

export function generateMaskedVaultToken(prefix = 'sv'): string {
  const hex = () =>
    Math.floor(Math.random() * 0xffff)
      .toString(16)
      .padStart(4, '0');
  return `${prefix}_rot_${hex()}••••${hex()}`;
}
