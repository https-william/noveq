import { NextResponse } from 'next/server';
import { getStorefrontProductsAsync } from '@/lib/productStore';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export async function GET() {
  try {
    const products = await getStorefrontProductsAsync(false);
    return NextResponse.json({ success: true, products }, { headers: NO_STORE_HEADERS });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to fetch products';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
