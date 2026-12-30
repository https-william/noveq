'use client';

import Link from 'next/link';
import { Printer, ArrowLeft } from 'lucide-react';
import { Order } from '@/types/commerce';

interface OrderReceiptClientProps {
  order: Order;
}

export default function OrderReceiptClient({ order }: OrderReceiptClientProps) {
  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-stone-100 text-ink-black py-6 print:bg-white print:py-0">
      {/* Action Bar - hidden on print */}
      <div className="max-w-2xl mx-auto px-4 mb-5 print:hidden">
        <div className="flex items-center justify-between">
          <Link
            href={`/order-confirmation/${order.id}`}
            className="inline-flex items-center gap-1.5 text-xs text-cocoa hover:text-ink-black font-semibold uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-ink-black hover:bg-espresso text-warm-white text-xs font-medium rounded-none transition-[background-color,color,border-color,transform,opacity] duration-200 cursor-pointer active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" />
            Save as PDF
          </button>
        </div>
      </div>

      {/* Receipt Sheet */}
      <div className="receipt-sheet max-w-2xl mx-auto bg-white border border-cocoa/20 p-8 print:border-none print:shadow-none print:p-6 print:max-w-none">

        {/* Drop 001 Order Receipt Header */}
        <div className="flex justify-between items-start border-b-2 border-[#141414] pb-5 mb-5 gap-4">
          <div>
            <p className="font-editorial tracking-[0.28em] uppercase text-xl text-ink-black">NOVEQ</p>
            <p className="text-[11px] text-cocoa font-medium mt-1">
              Order receipt
            </p>
            <div className="mt-2.5 inline-block border border-ink-black/25 px-2.5 py-1 text-[10px] text-ink-black">
              Lagos studio, checked by hand
            </div>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-muted-taupe">Order reference</p>
            <p className="font-mono text-sm font-semibold">{order.id}</p>
            <p className="text-[11px] text-muted-taupe mt-0.5">{formattedDate}</p>
            <span className="inline-block mt-1 text-[10px] font-medium text-emerald-800">Payment confirmed</span>
          </div>
        </div>

        {/* Pair Craftsmanship Note */}
        <div className="mb-5 p-3 bg-stone-50 border border-cocoa/15 text-[11px] text-espresso/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            <strong className="uppercase tracking-[0.14em] text-[10px] text-cocoa mr-2">Studio Note:</strong>
            Soft Nigerian leather shaped by hand with a cushioned sole and tracked nationwide delivery.
          </span>
        </div>

        {/* Customer */}
        <div className="grid grid-cols-2 gap-6 mb-5 text-xs">
          <div>
            <p className="text-[11px] text-cocoa font-medium mb-1">Billed to</p>
            <p className="font-semibold">{order.customer.fullName}</p>
            <p className="text-muted-taupe">{order.customer.phone}</p>
            <p className="text-muted-taupe">{order.customer.email}</p>
          </div>
          <div>
            <p className="text-[11px] text-cocoa font-medium mb-1">Deliver to</p>
            <p className="font-medium leading-snug">{order.customer.address}</p>
            <p className="font-semibold">{order.customer.city}, {order.customer.state}</p>
          </div>
        </div>

        {/* Items */}
        <table className="w-full text-xs mb-5">
          <thead>
            <tr className="border-b border-cocoa/30 text-[11px] text-cocoa font-medium">
              <th className="py-1.5 text-left font-medium">Item</th>
              <th className="py-1.5 text-left font-medium">Colour / Size</th>
              <th className="py-1.5 text-center font-medium">Qty</th>
              <th className="py-1.5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cocoa/10">
            {order.items.map((item, idx) => (
              <tr key={idx}>
                <td className="py-2.5 font-semibold">{item.product.name}</td>
                <td className="py-2.5 text-muted-taupe">{item.selectedColour || item.product.colour} · {item.selectedSize}</td>
                <td className="py-2.5 text-center font-mono tabular-nums">{item.quantity}</td>
                <td className="py-2.5 text-right font-mono tabular-nums font-bold">₦{(item.product.price * item.quantity).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end mb-6">
          <div className="w-64 space-y-1.5 text-xs">
            <div className="flex justify-between text-muted-taupe">
              <span>{order.discountAmount ? 'Pairs Regular Total' : 'Subtotal'}</span>
              <span className="font-mono tabular-nums font-semibold text-ink-black">
                ₦{(order.originalSubtotal ?? order.subtotal).toLocaleString()}
              </span>
            </div>
            {order.discountAmount && order.discountAmount > 0 ? (
              <div className="flex justify-between text-cocoa">
                <span>Black Friday Edit (25% Off)</span>
                <span className="font-mono tabular-nums font-semibold">
                  -₦{order.discountAmount.toLocaleString()}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between text-muted-taupe">
              <span>{order.discountAmount ? 'Delivery (Excluded)' : 'Delivery'}</span>
              <span className="font-mono tabular-nums font-semibold text-ink-black">₦{order.deliveryFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-cocoa/30 pt-2 text-sm font-bold">
              <span>Total Paid</span>
              <span className="font-mono tabular-nums">₦{order.total.toLocaleString()}</span>
            </div>
            <p className="text-right text-[9px] text-muted-taupe font-mono uppercase tracking-wider">
              via {order.payment.provider.replace('_', ' ')}
            </p>
          </div>
        </div>

        {/* Quick Care Note */}
        <div className="border-t border-cocoa/20 pt-3 mb-4 text-[10px] text-muted-taupe leading-relaxed">
          <span className="font-medium text-ink-black mr-2">Quick care:</span>
          Wipe gently with a dry cloth after wear, nourish monthly with clear leather cream, and air-dry wet leather in shade.
        </div>

        {/* Footer */}
        <div className="border-t border-cocoa/20 pt-4 flex justify-between items-center text-[10px] text-muted-taupe font-mono">
          <span>noveqthebrand@gmail.com</span>
          <span className="text-ink-black font-medium">NOVEQ, Crafted to move.</span>
        </div>
      </div>
    </div>
  );
}
