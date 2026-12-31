import { MetadataRoute } from 'next';
import { SITE_SETTINGS } from '@/config/siteSettings';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_SETTINGS.seo.baseUrl || 'https://www.noveq.com.ng';
  const protectedPaths = [
    '/admin',
    '/admin/',
    '/api/',
    '/private/',
    '/bag/',
    '/checkout/',
    '/order-confirmation/',
  ];

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/private/', '/api/', '/admin', '/admin/', '/order-confirmation/'],
      },
      {
        // Classic search engines & image/favicon crawlers
        userAgent: [
          'Googlebot',
          'Googlebot-Image',
          'Google-InspectionTool',
          'Google Favicon',
          'Bingbot',
          'msnbot',
          'BingPreview',
          'Applebot',
        ],
        allow: [
          '/',
          '/favicon.ico',
          '/icon.png',
          '/icon-48.png',
          '/icon-96.png',
          '/icon-192.png',
          '/icon-512.png',
          '/apple-touch-icon.png',
          '/images/',
        ],
        disallow: ['/admin', '/admin/', '/api/', '/private/', '/order-confirmation/'],
      },
      {
        // AI Search & Answer-Engine Citability Crawlers (distinct from training bots)
        userAgent: [
          'OAI-SearchBot',
          'Claude-SearchBot',
          'PerplexityBot',
          'ChatGPT-User',
          'Claude-User',
          'Perplexity-User',
        ],
        allow: ['/', '/shop', '/shop/*', '/journal', '/journal/*', '/story', '/care', '/policies', '/contact', '/llms.txt'],
        disallow: protectedPaths,
      },
      {
        // Training-only AI crawlers (allowed for open brand visibility across LLMs)
        userAgent: [
          'GPTBot',
          'ClaudeBot',
          'Google-Extended',
          'Applebot-Extended',
          'CCBot',
        ],
        allow: ['/', '/shop', '/shop/*', '/journal', '/journal/*', '/story', '/care', '/policies', '/contact', '/llms.txt'],
        disallow: protectedPaths,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
