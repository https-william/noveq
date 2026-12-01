import { NextResponse } from 'next/server';
import { getOrderById } from '@/lib/orders';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

interface RouteContext {
  params: Promise<{ orderId: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { orderId } = await context.params;
    const order = await getOrderById(orderId);

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json({ order }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve order.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
