import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  getAllAdminProductsWithMetaAsync,
  getAllAdminProductsAsync,
  getProductBySlug,
  saveProduct,
  updateProduct,
  updatePriceAndStock,
  toggleProductVisibility,
  toggleProductRestocking,
  deleteProduct,
} from '@/lib/productStore';
import { Product, ProductSize } from '@/types/commerce';
import { WORLDWIDE_WOMEN_SIZES } from '@/config/sizing';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

function revalidateStorefrontCatalog(slug?: string) {
  try {
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath('/drop-001');
    revalidatePath('/shop/[slug]', 'page');
    if (slug) {
      revalidatePath(`/shop/${slug}`);
    }
  } catch {
    // Ignore outside request context
  }
}

export async function GET() {
  try {
    const { products, sync } = await getAllAdminProductsWithMetaAsync();
    return NextResponse.json(
      { success: true, products, sync },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to fetch products';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      slug: customSlug,
      collection = 'NOVEQ Collection',
      category = 'flats',
      gender = 'women',
      price,
      compare_at_price,
      colour,
      colourHex = '#141414',
      images = [],
      stock = 11,
      material = 'Soft natural Nigerian leather with cushioned underfoot bedding and smooth rounded edges.',
      care = 'Wipe with a soft dry cloth after wear and nourish lightly with clear leather balm.',
      description,
      design_note = '',
      sizes,
      hidden = false,
      restocking = false,
    } = body;

    if (!name || !price) {
      return NextResponse.json(
        { success: false, error: 'Product name and price are required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Hydrate cloud catalog first so slug collision check sees every live product
    await getAllAdminProductsAsync();

    const baseSlug =
      customSlug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
    let slug = baseSlug;
    let count = 1;
    while (getProductBySlug(slug)) {
      slug = `${baseSlug}-${count++}`;
    }

    const perSizeStock = Math.max(
      1,
      Math.floor(Number(stock) / WORLDWIDE_WOMEN_SIZES.length)
    );
    const defaultSizes: ProductSize[] =
      sizes && sizes.length > 0
        ? sizes
        : WORLDWIDE_WOMEN_SIZES.map((spec) => ({
            size: spec.eu,
            available: true,
            stockCount: perSizeStock,
          }));

    const newProduct: Product = {
      name: name.trim(),
      slug,
      collection,
      category,
      gender,
      price: Number(price),
      compare_at_price: compare_at_price ? Number(compare_at_price) : undefined,
      currency: 'NGN',
      colour: colour || 'Black',
      colourHex,
      colours: [
        {
          name: colour || 'Black',
          hex: colourHex,
          imageSrc: images[0]?.src || '',
        },
      ],
      images:
        images.length > 0
          ? images
          : [
              {
                src: '/images/catalog/flats/flat-colourblock-green-cream.jpg',
                alt: `NOVEQ ${name}`,
                viewType: 'hero',
              },
            ],
      sizes: defaultSizes,
      stock: Number(stock),
      material,
      care,
      description:
        description ||
        'Handcrafted in Lagos from soft natural Nigerian leather with cushioned everyday support.',
      design_note,
      charm_option: { supported: false },
      publish_status: hidden ? 'draft' : 'published',
      hidden: Boolean(hidden),
      restocking: Boolean(restocking),
      fit_notes:
        gender === 'men'
          ? 'True to standard European men’s sizing across EU 40 to EU 46. Soft leather gently relaxes to fit your foot width after 2 to 3 wears.'
          : 'True to standard European sizing across EU 34 to EU 44. Soft leather gently relaxes to fit your foot width after 2 to 3 wears.',
      shipping_notes:
        'Crafted to order in 5 business days, followed by 2 business days for delivery. Delivered within 7 business days nationwide.',
    };

    const result = await saveProduct(newProduct);
    revalidateStorefrontCatalog(result.product.slug);

    return NextResponse.json(
      {
        success: true,
        product: result.product,
        cloudSynced: result.cloudSynced,
        syncError: result.syncError,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to create product';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, action, updates, price, stock, sizes, hidden, restocking } = body;

    if (!slug) {
      return NextResponse.json(
        { success: false, error: 'Product slug is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (action === 'toggle-visibility') {
      const result = await toggleProductVisibility(slug, hidden);
      if (!result) {
        return NextResponse.json(
          { success: false, error: 'Product not found.' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      revalidateStorefrontCatalog(result.product.slug);
      return NextResponse.json(
        {
          success: true,
          product: result.product,
          cloudSynced: result.cloudSynced,
          syncError: result.syncError,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (action === 'toggle-restocking') {
      const result = await toggleProductRestocking(slug, restocking);
      if (!result) {
        return NextResponse.json(
          { success: false, error: 'Product not found.' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      revalidateStorefrontCatalog(result.product.slug);
      return NextResponse.json(
        {
          success: true,
          product: result.product,
          cloudSynced: result.cloudSynced,
          syncError: result.syncError,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (action === 'update-price-stock') {
      const result = await updatePriceAndStock(
        slug,
        Number(price),
        Number(stock),
        sizes
      );
      if (!result) {
        return NextResponse.json(
          { success: false, error: 'Product not found.' },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }
      revalidateStorefrontCatalog(result.product.slug);
      return NextResponse.json(
        {
          success: true,
          product: result.product,
          cloudSynced: result.cloudSynced,
          syncError: result.syncError,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const result = await updateProduct(slug, updates || body);
    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Product not found.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    revalidateStorefrontCatalog(result.product.slug);
    return NextResponse.json(
      {
        success: true,
        product: result.product,
        cloudSynced: result.cloudSynced,
        syncError: result.syncError,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to update product';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get('slug');

    if (!slug) {
      return NextResponse.json(
        { success: false, error: 'Product slug is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await deleteProduct(slug);
    if (!result.removed) {
      return NextResponse.json(
        { success: false, error: 'Product not found.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    revalidateStorefrontCatalog(slug);
    return NextResponse.json(
      {
        success: true,
        deletedSlug: slug,
        cloudSynced: result.cloudSynced,
        syncError: result.syncError,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to delete product';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
