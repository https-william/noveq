import { MetadataRoute } from 'next';
import { getStorefrontProductsAsync } from '@/lib/productStore';
import { getAllPublishedArticles } from '@/data/journal';
import { SITE_SETTINGS } from '@/config/siteSettings';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_SETTINGS.seo.baseUrl || 'https://www.noveq.com.ng';
  const currentDate = new Date();

  // Core static routes (admin excluded)
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/story`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/journal`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/care`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.65,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/policies`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // Dynamic product routes with Google Images sitemap hints
  const storefrontProducts = await getStorefrontProductsAsync(false);
  const productRoutes: MetadataRoute.Sitemap = storefrontProducts.map((product) => ({
    url: `${baseUrl}/shop/${product.slug}`,
    lastModified: currentDate,
    changeFrequency: 'weekly',
    priority: 0.85,
    images: product.images
      .filter((img) => img.src && img.src.startsWith('/'))
      .slice(0, 3)
      .map((img) => `${baseUrl}${img.src}`),
  }));

  // Dynamic journal article routes
  const journalRoutes: MetadataRoute.Sitemap = getAllPublishedArticles().map((article) => ({
    url: `${baseUrl}/journal/${article.slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes, ...journalRoutes];
}
