import { Metadata } from 'next';
import ShopCatalogClient from '@/components/Shop/ShopCatalogClient';
import { getStorefrontProductsAsync } from '@/lib/productStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop Handcrafted Leather Slippers | Women, Men & Couples',
  description:
    'Shop handcrafted Nigerian leather slippers for women, men, and couples. Flats (₦22,000), Platforms (₦25,000), Men’s Slides (₦27,000), and Couples Sets (₦45,000) made in Lagos.',
  alternates: {
    canonical: '/shop',
  },
  keywords: [
    'Nigerian leather slippers',
    'handcrafted leather slippers Lagos',
    'women leather flats Nigeria',
    'men leather slides Nigeria',
    'platform leather slides Lagos',
    'couples matching slippers Nigeria',
    'NOVEQ',
    'buy leather slides online Nigeria',
  ],
  openGraph: {
    title: 'Shop Handcrafted Leather Slippers | Women, Men & Couples - NOVEQ',
    description:
      'Shop handcrafted Nigerian leather slippers for women, men, and couples. Flats, platforms, men’s slides, and matching couples sets delivered nationwide.',
    url: '/shop',
    siteName: 'NOVEQ',
    type: 'website',
    images: [
      {
        url: '/images/catalog/couples/hero-burgundy-staged.jpg',
        width: 1200,
        height: 1500,
        alt: 'NOVEQ handcrafted leather slippers for women, men, and couples',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shop Handcrafted Leather Slippers | Women, Men & Couples - NOVEQ',
    description:
      'Shop handcrafted Nigerian leather slippers for women, men, and couples.',
    images: ['/images/catalog/couples/hero-burgundy-staged.jpg'],
  },
};

export default async function ShopPage() {
  const products = await getStorefrontProductsAsync(false);
  return <ShopCatalogClient initialProducts={products} />;
}
