import { Collection } from '@/types/commerce';
import { DROP_001_PRODUCTS } from '@/data/products';

/**
 * NOVEQ Collections Data Layer
 * 
 * Scalable data model supporting Drop 001, Drop 002, and future releases
 * without requiring bespoke template redesigns per release.
 */
export const NOVEQ_COLLECTIONS: Collection[] = [
  {
    name: 'NOVEQ Collection',
    slug: 'drop-001',
    title: 'NOVEQ Collection',
    short_intro: 'Handcrafted Nigerian leather slippers for women, men, and couples.',
    hero_image: '/images/catalog/couples/hero-burgundy-staged.jpg',
    products: DROP_001_PRODUCTS,
    editorial_copy:
      'NOVEQ crafts contemporary leather footwear in Lagos for women, men, and couples, spanning flat slides, platforms, men’s slides, and matched couples sets.',
    publish_date: '2026-09-25',
    publish_status: 'published',
  },
  {
    name: 'Drop 002',
    slug: 'drop-002',
    title: 'Drop 002 - In Development',
    short_intro: 'Next-stage designs currently in development with our master shoemaker.',
    hero_image: '/images/editorial/artisan-workshop.jpg',
    products: [],
    editorial_copy:
      'Archival exploration of mules and closed-toe variations, maintaining our minimalist instep and natural arch support.',
    publish_date: '2027-01-15',
    publish_status: 'draft',
  },
];

export function getCollectionBySlug(slug: string): Collection | undefined {
  return NOVEQ_COLLECTIONS.find((c) => c.slug === slug);
}

export function getAllPublishedCollections(): Collection[] {
  return NOVEQ_COLLECTIONS.filter((c) => c.publish_status === 'published');
}
