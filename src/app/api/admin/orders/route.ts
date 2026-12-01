import { NextRequest, NextResponse } from 'next/server';
import {
  getAllOrdersWithMeta,
  getOrdersSyncMeta,
  saveOrder,
  updateOrderStatus,
  deleteOrder,
} from '@/lib/orders';
import { getAllAdminProductsAsync, getProductBySlug } from '@/lib/productStore';
import { Order } from '@/types/commerce';
import { saveSubscriber } from '@/lib/subscribers';
import {
  syncOrderToGoogleSheets,
  syncOrderStatusToGoogleSheetsIfSupported,
} from '@/services/googleSheetsService';
import { sendTelegramOrderNotification } from '@/services/telegramService';
import { WORLDWIDE_WOMEN_SIZES } from '@/config/sizing';
import {
  BLACK_FRIDAY_DISCOUNT_LABEL,
  BLACK_FRIDAY_DISCOUNT_RATE,
} from '@/config/blackFriday';

export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
};

export async function GET() {
  try {
    const { orders, sync } = await getAllOrdersWithMeta();
    const totalRevenue = orders.reduce(
      (sum, o) => (o.status !== 'cancelled' ? sum + o.total : sum),
      0
    );
    const moneyReceived = orders.reduce(
      (sum, o) => (o.payment.status === 'success' ? sum + o.total : sum),
      0
    );
    const totalOrdersCount = orders.length;
    const pendingFulfillmentsCount = orders.filter(
      (o) =>
        o.status === 'paid' ||
        o.status === 'processing' ||
        o.status === 'sourcing' ||
        o.status === 'out for delivery'
    ).length;

    return NextResponse.json(
      {
        success: true,
        metrics: {
          totalRevenue,
          moneyReceived,
          totalOrdersCount,
          pendingFulfillmentsCount,
          currency: 'NGN',
        },
        orders,
        sync,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to fetch admin orders';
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
      customerName,
      phone,
      email,
      address,
      city,
      state,
      deliveryNotes,
      productName,
      colour,
      size,
      quantity = 1,
      total = 20000,
      paymentMethod = 'Direct Bank Transfer',
      paymentStatus = 'success',
      orderStatus = 'paid',
      applyBlackFridayDiscount = false,
    } = body;

    if (!customerName || !phone || !address) {
      return NextResponse.json(
        {
          success: false,
          error: 'Customer name, phone number, and delivery address are required.',
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const orderId = `NOV-OFF-${Date.now().toString().slice(-5)}`;
    const allProducts = await getAllAdminProductsAsync();
    const matchedByName = productName
      ? allProducts.find(
          (p) => p.name.toLowerCase() === String(productName).toLowerCase()
        )
      : undefined;
    const baseProduct =
      matchedByName || getProductBySlug('the-weave-slide-pam') || allProducts[0];

    const qty = Math.max(1, Number(quantity) || 1);
    const totalNum = Number(total) || 20000;
    const unitPrice = baseProduct?.price || Math.round(totalNum / qty);
    const regularPairsTotal = unitPrice * qty;
    const shouldIncludeBfDiscount =
      Boolean(applyBlackFridayDiscount) && regularPairsTotal > totalNum;
    const discountAmount = shouldIncludeBfDiscount
      ? Math.max(0, regularPairsTotal - totalNum)
      : Math.round(regularPairsTotal * BLACK_FRIDAY_DISCOUNT_RATE);

    const product = baseProduct || {
      id: 'the-weave-slide-pam',
      name: productName || 'The Weave Slide Pam',
      slug: 'the-weave-slide-pam',
      price: Math.round(totalNum / qty),
      colour: colour || 'Black',
      images: [],
      collection: 'Drop 001',
      description: 'Handcrafted soft natural leather pam.',
      details: [],
      materials: 'Soft natural Nigerian leather',
      availableSizes: WORLDWIDE_WOMEN_SIZES.map((s) => s.eu),
      isSoldOut: false,
    };

    const newOrder: Order = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: orderStatus,
      customer: {
        fullName: customerName.trim(),
        phone: phone.trim(),
        email:
          email && email.trim()
            ? email.trim()
            : `${phone.replace(/[^0-9]/g, '')}@client.noveq.com.ng`,
        address: address.trim(),
        city: city?.trim() || 'Lagos',
        state: state?.trim() || 'Lagos',
        zoneId: 'lagos-metro',
        deliveryNotes: deliveryNotes
          ? deliveryNotes.trim()
          : `Manual / Offline Order (${paymentMethod})`,
      },
      items: [
        {
          product: product as Order['items'][number]['product'],
          selectedSize: size || 'EU 40',
          selectedColour: colour || product.colour,
          quantity: qty,
        },
      ],
      ...(Boolean(applyBlackFridayDiscount)
        ? {
            originalSubtotal: regularPairsTotal,
            discountAmount,
            discountLabel: BLACK_FRIDAY_DISCOUNT_LABEL,
          }
        : {}),
      subtotal: totalNum,
      deliveryFee: 0,
      total: totalNum,
      currency: 'NGN',
      deliveryExpectation: '5 business days benchcraft + 2 days tracked delivery',
      payment: {
        provider: 'bank_transfer',
        status: paymentStatus,
        reference: `OFF-${Date.now().toString().slice(-6)}`,
        paidAt: paymentStatus === 'success' ? new Date().toISOString() : undefined,
      },
      notes: `Offline sale logged via Admin Console (${paymentMethod})`,
    };

    const saved = await saveOrder(newOrder);
    const cloudMeta = getOrdersSyncMeta();

    // Await side effects concurrently so Vercel serverless never freezes them mid-flight
    const [subSettled, sheetsSettled, telegramSettled] = await Promise.allSettled([
      email && email.includes('@') && !email.includes('@client.noveq.com.ng')
        ? saveSubscriber(email.trim(), 'checkout', {
            name: customerName.trim(),
            tags: [
              'offline-customer',
              paymentMethod.toLowerCase().replace(/\s+/g, '-'),
            ],
          })
        : Promise.resolve(null),
      syncOrderToGoogleSheets(saved, undefined, { sendEmails: false }),
      sendTelegramOrderNotification(saved),
    ]);

    const sheetsResult =
      sheetsSettled.status === 'fulfilled'
        ? sheetsSettled.value
        : { success: false, message: 'Google Sheets sync failed.' };

    const telegramSent =
      telegramSettled.status === 'fulfilled' ? Boolean(telegramSettled.value) : false;

    const subscriberSaved =
      subSettled.status === 'fulfilled' && Boolean(subSettled.value);

    return NextResponse.json(
      {
        success: true,
        order: saved,
        sync: {
          cloudSynced: cloudMeta.cloudSynced,
          cloudError: cloudMeta.error,
          sheetsSynced: sheetsResult.success,
          sheetsMessage: sheetsResult.message,
          telegramSent,
          subscriberSaved,
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to record offline order';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, status } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { success: false, error: 'orderId and status are required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const updated = await updateOrderStatus(orderId, status);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Order not found.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const cloudMeta = getOrdersSyncMeta();
    const sheetsStatusSync = await syncOrderStatusToGoogleSheetsIfSupported(updated);

    return NextResponse.json(
      {
        success: true,
        order: updated,
        sync: {
          cloudSynced: cloudMeta.cloudSynced,
          cloudError: cloudMeta.error,
          sheetsSynced: sheetsStatusSync.synced,
          sheetsSkipped: Boolean(sheetsStatusSync.skipped),
          sheetsMessage: sheetsStatusSync.message,
        },
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to update order status';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('orderId');

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'orderId parameter is required.' },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const result = await deleteOrder(orderId);
    if (!result.removed) {
      return NextResponse.json(
        { success: false, error: 'Order not found or already deleted.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        deletedOrderId: orderId,
        cloudSynced: result.cloudSynced,
        syncError: result.syncError,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to delete order';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
