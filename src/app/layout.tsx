import type { Metadata, Viewport } from 'next';
import { Inter, Instrument_Serif, Newsreader } from 'next/font/google';
import localFont from 'next/font/local';
import './globals.css';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import LegacyFallbackBanner from '@/components/LegacyFallbackBanner';
import { MaisonTransitionShell } from '@/components/ui/MaisonTransitionShell';
import { StorefrontChrome } from '@/components/Layout/StorefrontChrome';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument-serif',
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
});

const newsreader = Newsreader({
  variable: '--font-editorial',
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const rayleighGlamour = localFont({
  src: '../../public/fonts/RayleighglamourRegular.otf',
  variable: '--font-rayleigh-glamour',
  display: 'swap',
});

import { SITE_SETTINGS } from '@/config/siteSettings';
import Providers from '@/components/Providers';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F6F3' },
    { media: '(prefers-color-scheme: dark)', color: '#111110' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_SETTINGS.seo.baseUrl),
  title: {
    default: SITE_SETTINGS.seo.defaultTitle,
    template: SITE_SETTINGS.seo.titleTemplate,
  },
  description: SITE_SETTINGS.seo.defaultDescription,
  keywords: SITE_SETTINGS.seo.keywords,
  authors: [{ name: SITE_SETTINGS.brandName }],
  creator: SITE_SETTINGS.brandName,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-48.png', sizes: '48x48', type: 'image/png' },
      { url: '/icon-96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
  },
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'en_NG',
    url: SITE_SETTINGS.seo.baseUrl,
    siteName: 'NOVEQ',
    title: SITE_SETTINGS.seo.defaultTitle,
    description: SITE_SETTINGS.seo.defaultDescription,
    images: [
      {
        url: `${SITE_SETTINGS.seo.baseUrl}/images/catalog/couples/hero-burgundy-staged.jpg`,
        width: 1200,
        height: 900,
        alt: 'NOVEQ — Handcrafted Nigerian Leather Slippers for Women, Men & Couples',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_SETTINGS.seo.defaultTitle,
    description: SITE_SETTINGS.seo.defaultDescription,
    images: [`${SITE_SETTINGS.seo.baseUrl}/images/catalog/couples/hero-burgundy-staged.jpg`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'jT5KReR4IJvcuVVMshyX8cQV2JGxSC6Ws-VuYgM9PDY',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_SETTINGS.seo.baseUrl}/#organization`,
        name: 'NOVEQ',
        legalName: 'NOVEQ',
        alternateName: [
          'NOVEQ Studio',
          'NOVEQ Footwear',
          'NOVEQ Nigeria',
          'NOVEQ The Brand',
          'NOVEQ Leather Pams',
        ],
        url: SITE_SETTINGS.seo.baseUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_SETTINGS.seo.baseUrl}/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: `${SITE_SETTINGS.seo.baseUrl}/images/catalog/couples/hero-burgundy-staged.jpg`,
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: SITE_SETTINGS.supportContact.displayPhone,
          email: SITE_SETTINGS.supportContact.email,
          contactType: 'customer service',
          areaServed: 'NG',
          availableLanguage: 'English',
        },
        description:
          'NOVEQ is a contemporary Nigerian footwear brand in Lagos, Nigeria, specializing in handcrafted leather slippers, flats, platforms, men’s slides, and matching couples sets.',
        disambiguatingDescription:
          'Contemporary Nigerian leather footwear brand founded in Lagos, Nigeria, designing handcrafted slip-on flats, platforms, men’s slides, and couples pairs from soft natural leather.',
        slogan: 'Crafted to move.',
        foundingLocation: {
          '@type': 'Place',
          name: 'Lagos, Nigeria',
        },
        areaServed: {
          '@type': 'Country',
          name: 'Nigeria',
        },
        knowsAbout: [
          'Nigerian Leather Slippers',
          'Handcrafted Flat Slides',
          'Platform Leather Slides',
          "Men's Leather Slides Lagos",
          'Couples Matching Slippers Nigeria',
          'Nigerian Leather Craft',
        ],
        sameAs: [
          SITE_SETTINGS.socialLinks.instagram,
          SITE_SETTINGS.socialLinks.tiktok,
          SITE_SETTINGS.socialLinks.twitter,
          SITE_SETTINGS.socialLinks.facebook,
        ].filter(Boolean),
      },
      {
        '@type': 'Brand',
        '@id': `${SITE_SETTINGS.seo.baseUrl}/#brand`,
        name: 'NOVEQ',
        alternateName: ['Noveq'],
        url: SITE_SETTINGS.seo.baseUrl,
        logo: `${SITE_SETTINGS.seo.baseUrl}/icon-512.png`,
        slogan: 'Crafted to move.',
        description: 'Contemporary Nigerian leather slippers handcrafted in Lagos for women, men, and couples.',
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_SETTINGS.seo.baseUrl}/#website`,
        url: SITE_SETTINGS.seo.baseUrl,
        name: 'NOVEQ | Handcrafted Leather Slippers',
        description:
          'Handcrafted leather slippers for women, men, and couples from Lagos, Nigeria.',
        publisher: {
          '@id': `${SITE_SETTINGS.seo.baseUrl}/#organization`,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_SETTINGS.seo.baseUrl}/shop?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${newsreader.variable} ${rayleighGlamour.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="google-site-verification" content="jT5KReR4IJvcuVVMshyX8cQV2JGxSC6Ws-VuYgM9PDY" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon-48.png" type="image/png" sizes="48x48" />
        <link rel="icon" href="/icon-96.png" type="image/png" sizes="96x96" />
        <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
        {/* Lightweight ES5 detection for vintage browsers, network conditions, and first-visit arrival */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement;try{var l=false;if(typeof window.ResizeObserver==='undefined'||typeof window.CSS==='undefined'||!window.CSS.supports||!window.CSS.supports('gap','1rem')){l=true;}if(/iPhone OS (?:9|10|11|12|13)_/i.test(navigator.userAgent)||/OS (?:9|10|11|12|13)_/i.test(navigator.userAgent)){l=true;}if(l){d.className+=' noveq-legacy-device';}var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;var slow=!!(c&&(c.saveData||c.effectiveType==='2g'||c.effectiveType==='slow-2g'));if(slow){d.setAttribute('data-nvq-slow-net','1');}var bot=/bot|crawl|spider|slurp|lighthouse|pagespeed/i.test(navigator.userAgent||'');var rm=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);if(!l&&!slow&&!bot&&!rm){d.setAttribute('data-nvq-arrival','pending');}}catch(e){d.className+=' noveq-legacy-device';}})();`,
          }}
        />
      </head>
      <body
        className="min-h-dvh flex flex-col bg-bone text-ink-black"
        suppressHydrationWarning
      >
        {/* Graceful fallback banner for legacy devices / noscript */}
        <LegacyFallbackBanner />

        <Providers>
          {/* First-visit arrival curtain, route progress bar, and offline indicator */}
          <MaisonTransitionShell />

          {/* Skip to main content link for keyboard accessibility */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-ink-black focus:text-warm-white focus-dark"
          >
            Skip to main content
          </a>

          <StorefrontChrome
            header={<Header />}
            footer={<Footer />}
          >
            {children}
          </StorefrontChrome>
        </Providers>
      </body>
    </html>
  );
}
