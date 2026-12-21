import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlugAsync, getStorefrontProductsAsync } from '@/lib/productStore';
import ProductDetailClient from '@/components/Product/ProductDetailClient';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getStorefrontProductsAsync(true);
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugAsync(slug);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  const formattedPrice = `₦${product.price.toLocaleString()}`;
  const categoryName =
    product.category === 'couples'
      ? 'Couples Leather Set'
      : product.category === 'men'
      ? "Men's Leather Slide"
      : product.category === 'platforms'
      ? 'Platform Leather Slide'
      : 'Leather Flat Slide';
  const canonicalTitle = `${product.name} | ${categoryName} (${product.colour}) - NOVEQ`;
  const canonicalDesc = `Discover ${product.name} in ${product.colour}. Handcrafted Nigerian ${categoryName.toLowerCase()} made from soft natural leather with cushioned comfort. Buy online for ${formattedPrice} with delivery within 7 business days across Nigeria.`;
  const heroImage = product.images[0]?.src.startsWith('http')
    ? product.images[0]?.src
    : `https://www.noveq.com.ng${product.images[0]?.src || '/images/catalog/couples/hero-burgundy-staged.jpg'}`;

  return {
    title: canonicalTitle,
    description: canonicalDesc,
    keywords: [
      'Nigerian leather slippers',
      'handcrafted leather slides Lagos',
      `${product.name}`,
      categoryName,
      'NOVEQ',
      'women men couples leather slippers Nigeria',
    ],
    alternates: {
      canonical: `/shop/${product.slug}`,
    },
    openGraph: {
      title: canonicalTitle,
      description: canonicalDesc,
      url: `/shop/${product.slug}`,
      siteName: 'NOVEQ',
      type: 'website',
      images: [
        {
          url: heroImage,
          width: 1200,
          height: 900,
          alt: `${canonicalTitle} - Handcrafted in Lagos, Nigeria`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: canonicalTitle,
      description: canonicalDesc,
      images: [heroImage],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlugAsync(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={product} />;
}
