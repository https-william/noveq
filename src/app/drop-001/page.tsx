import { Metadata } from 'next';
import ShopCatalogClient from '@/components/Shop/ShopCatalogClient';
import { getStorefrontProductsAsync } from '@/lib/productStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Collection | Handcrafted Leather Slippers for Women, Men & Couples',
  description:
    'Handcrafted Nigerian leather slippers for women, men, and couples, made in Lagos.',
  alternates: {
    canonical: '/shop',
  },
};

/**
 * Drop 001 Thin Wrapper Route
 * Hydrates from authoritative cloud catalog before rendering.
 */
export default async function Drop001Page() {
  const products = await getStorefrontProductsAsync(false);
  return <ShopCatalogClient initialProducts={products} isDropCampaign={true} />;
}
