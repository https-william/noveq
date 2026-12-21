import { SiteSettings } from '@/types/content';
import { DELIVERY_ZONES } from '@/config/deliveryZones';

/**
 * NOVEQ Global Site Settings Record
 * 
 * Single source of truth for site identity, support channels,
 * social links, announcement banner, SEO defaults, and asset slots.
 */

export const SITE_SETTINGS: SiteSettings = {
  brandName: 'NOVEQ',
  legalEntityName: 'NOVEQ',
  slogan: 'Crafted to move.',
  supportingTheme: 'Same purpose. A new perspective.',
  currency: 'NGN',
  currencySymbol: '₦',

  // Support channel abstraction
  supportContact: {
    primaryChannel: 'whatsapp',
    email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'noveqthebrand@gmail.com',
    phone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || '2349038555997',
    displayPhone: process.env.NEXT_PUBLIC_SUPPORT_DISPLAY_PHONE || '+234 903 855 5997',
    operatingHours: 'Monday - Saturday: 9:00 AM - 6:00 PM WAT',
    supportPrompt: 'Hello NOVEQ team, I have an inquiry regarding your footwear collection.',
    directOrderPrompt: 'Hello NOVEQ team, I would like to order a pair of NOVEQ leather slippers.',
    conciergePrompt: 'Hello NOVEQ team, I would like to order a pair of NOVEQ leather slippers.',
    isPendingClientConfirmation: false,
  },

  socialLinks: {
    instagram: 'https://instagram.com/noveqthebrand',
    instagramHandle: '@noveqthebrand',
    tiktok: 'https://www.tiktok.com/@noveqthebrand',
    twitter: 'https://x.com/noveqthebrand',
    facebook: 'https://www.facebook.com/noveqthebrand',
  },

  announcement: {
    enabled: true,
    text: 'NOVEQ COLLECTION IS LIVE · FLATS, PLATFORMS, MEN & COUPLES',
    linkText: 'Discover',
    linkHref: '/shop',
    dismissible: true,
  },

  seo: {
    baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.noveq.com.ng',
    defaultTitle: 'NOVEQ | Handcrafted Leather Slippers for Women, Men & Couples',
    titleTemplate: '%s | NOVEQ',
    defaultDescription:
      'Contemporary Nigerian leather slippers handcrafted in Lagos for women, men, and couples. Flats, platforms, men’s slides, and matching couples sets.',
    keywords: [
      'Nigerian leather slippers',
      'handcrafted slippers Lagos',
      'women leather flats Nigeria',
      'men leather slides Lagos',
      'platform slides Nigeria',
      'couples matching slippers Nigeria',
      'NOVEQ',
      'NOVEQ Footwear',
      'artisan leather slides Nigeria',
      'contemporary Nigerian footwear',
    ],
  },

  // Asset slot registry
  assets: {
    logoSvgPath: '/images/brand/logo.svg',
    logoPngPath: '/images/brand/logo.png',
    faviconPath: '/images/brand/favicon.svg',
    isMasterLogoSupplied: true,
    isMasterFaviconSupplied: true,
    assetGapNotice: '',
  },

  // Social proof configuration
  socialProof: {
    instagramHandle: '@noveqthebrand',
    instagramUrl: 'https://instagram.com/noveqthebrand',
    pressMentionsEnabled: false, // OFF by default; turns on when press features are confirmed
    pressMentions: [],
    customerProofEnabled: false, // OFF for launch; activates when verified customer reviews arrive
    customerProofPlaceholderText:
      'NOVEQ pairs are on their way to their first owners. Tag @noveqthebrand to be featured.',
  },

  // Launch sequence & campaign state (Config-driven toggle: 'live' | 'pre-launch' | 'reveal' | 'sold-out')
  campaign: {
    state: (process.env.NEXT_PUBLIC_CAMPAIGN_STATE as 'live' | 'pre-launch' | 'sold-out' | 'reveal') || 'live',
    preLaunchEyebrow: 'COMING SOON · LAUNCH PREVIEW',
    preLaunchDateText: 'October 2026',
  },

  shippingZones: DELIVERY_ZONES,
};

export const GOOGLE_SHEETS_CONFIG = {
  spreadsheetId: '1ZLbOPcCztTgtxmKmWLW_BB_utKxS7-DpePflxXerA1I',
  spreadsheetUrl:
    'https://docs.google.com/spreadsheets/d/1ZLbOPcCztTgtxmKmWLW_BB_utKxS7-DpePflxXerA1I/edit',
  tabs: {
    orders: {
      gid: '87663893',
      name: 'Orders',
      url: 'https://docs.google.com/spreadsheets/d/1ZLbOPcCztTgtxmKmWLW_BB_utKxS7-DpePflxXerA1I/edit?gid=87663893#gid=87663893',
    },
    pnl: {
      gid: '1282207252',
      name: 'P&L (Balance Sheet)',
      url: 'https://docs.google.com/spreadsheets/d/1ZLbOPcCztTgtxmKmWLW_BB_utKxS7-DpePflxXerA1I/edit?pli=1&gid=1282207252#gid=1282207252',
    },
    summary: {
      gid: '0',
      name: 'Summary',
      url: 'https://docs.google.com/spreadsheets/d/1ZLbOPcCztTgtxmKmWLW_BB_utKxS7-DpePflxXerA1I/edit?gid=0#gid=0',
    },
  },
  defaultWebhookUrl:
    'https://script.google.com/macros/s/AKfycbxcQXNnv9doCYG96BpFJb1LMcMvqz-rI7TEqWAEs4DKq75-F2ZVsJID-_1a7BrUqlDk/exec',
};

