import { Metadata } from 'next';
import HomeClient from '@/components/Home/HomeClient';
import { getStorefrontProductsAsync } from '@/lib/productStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'NOVEQ | Handcrafted Leather Slippers for Women, Men & Couples',
  description:
    'Contemporary Nigerian leather slippers handcrafted in Lagos for women, men, and couples. Shop flats, platforms, men’s slides, and matching couples sets.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'NOVEQ | Handcrafted Leather Slippers for Women, Men & Couples',
    description:
      'Contemporary Nigerian leather slippers handcrafted in Lagos for women, men, and couples. Shop flats, platforms, men’s slides, and matching couples sets.',
    url: 'https://www.noveq.com.ng',
    siteName: 'NOVEQ',
    type: 'website',
    images: [
      {
        url: 'https://www.noveq.com.ng/images/hero/landing-hero-photoshoot.jpg',
        width: 1152,
        height: 2048,
        alt: 'NOVEQ Handcrafted Leather Footwear for Women, Men & Couples',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NOVEQ | Handcrafted Leather Slippers for Women, Men & Couples',
    description:
      'Contemporary Nigerian leather slippers handcrafted in Lagos for women, men, and couples. Shop flats, platforms, men’s slides, and matching couples sets.',
    images: ['https://www.noveq.com.ng/images/hero/landing-hero-photoshoot.jpg'],
  },
};

export default async function HomePage() {
  const products = await getStorefrontProductsAsync(false);
  return <HomeClient initialProducts={products} />;
}

