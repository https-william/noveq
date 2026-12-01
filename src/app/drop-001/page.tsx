import { Metadata } from 'next';
import ShopCatalogClient from '@/components/Shop/ShopCatalogClient';
import { getStorefrontProductsAsync } from '@/lib/productStore';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Drop 001 - noveq collection | NOVEQ',
  description:
    'The inaugural release of contemporary women’s leather pams, handcrafted in Nigeria.',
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
