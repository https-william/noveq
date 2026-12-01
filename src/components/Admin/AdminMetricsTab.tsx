'use client';

import React, { useMemo } from 'react';
import { Order, Product } from '@/types/commerce';
import { WORLDWIDE_WOMEN_SIZES } from '@/config/sizing';
import { AdminTab } from './adminUtils';

interface StatusCounts {
  all: number;
  paid: number;
  sourcing: number;
  outForDelivery: number;
  delivered: number;
  cancelled: number;
}

interface AdminMetricsTabProps {
  orders: Order[];
  products: Product[];
  statusCounts: StatusCounts;
  onJumpToFilteredOrders: (status: string) => void;
  onSwitchTab: (tab: AdminTab) => void;
}

export function AdminMetricsTab({
  orders,
  products,
  statusCounts,
  onJumpToFilteredOrders,
}: AdminMetricsTabProps) {
  const analytics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const onlineRevenue = activeOrders
      .filter((o) => !o.id.startsWith('NOV-OFF'))
      .reduce((s, o) => s + o.total, 0);
    const offlineRevenue = activeOrders
      .filter((o) => o.id.startsWith('NOV-OFF'))
      .reduce((s, o) => s + o.total, 0);
    const totalRevenue = onlineRevenue + offlineRevenue;
    const avgOrderValue =
      activeOrders.length > 0 ? Math.round(totalRevenue / activeOrders.length) : 0;

    const deliveredCount = statusCounts.delivered;
    const completionRate =
      activeOrders.length > 0
        ? Math.round((deliveredCount / activeOrders.length) * 100)
        : 0;

    // Demand across worldwide sizes EU 34 to 44
    const sizeMap = new Map<string, number>();
    WORLDWIDE_WOMEN_SIZES.forEach((s) => sizeMap.set(s.eu, 0));
    activeOrders.forEach((o) => {
      o.items.forEach((item) => {
        const key = item.selectedSize.trim().toUpperCase();
        sizeMap.set(key, (sizeMap.get(key) || 0) + item.quantity);
      });
    });

    const sizeEntries = Array.from(sizeMap.entries());
    const maxSizeCount = Math.max(1, ...sizeEntries.map(([, c]) => c));
    const topSize = [...sizeEntries].sort((a, b) => b[1] - a[1])[0];

    // Top cities
    const cityMap = new Map<string, { orders: number; revenue: number }>();
    activeOrders.forEach((o) => {
      const city = (o.customer.city || 'Lagos').trim();
      const prev = cityMap.get(city) || { orders: 0, revenue: 0 };
      cityMap.set(city, {
        orders: prev.orders + 1,
        revenue: prev.revenue + o.total,
      });
    });
    const topCities = Array.from(cityMap.entries())
      .sort((a, b) => b[1].revenue - a[1].revenue)
      .slice(0, 5);

    const onlineShare =
      totalRevenue > 0 ? Math.round((onlineRevenue / totalRevenue) * 100) : 0;

    return {
      onlineRevenue,
      offlineRevenue,
      totalRevenue,
      onlineShare,
      avgOrderValue,
      completionRate,
      deliveredCount,
      activeCount: activeOrders.length,
      sizeEntries,
      maxSizeCount,
      topSize,
      topCities,
    };
  }, [orders, statusCounts.delivered]);

  return (
    <div className="bg-[var(--surface-elevated)] border border-[var(--hairline)] rounded-2xl space-y-6 p-5 sm:p-6">
      <div className="border-b border-[var(--hairline)] pb-4">
        <h2 className="font-editorial text-2xl font-normal text-[var(--ink-primary)] text-balance">
          Sales, Sizes &amp; Workshop Pipeline
        </h2>
        <p className="text-xs text-[var(--ink-muted)] mt-0.5 text-pretty">
          Live snapshot of channel mix, fulfillment pace, and which sizes buyers pick most often.
        </p>
      </div>

      {/* Interpreted Data Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-xl bg-[var(--surface-sunken)] border border-[var(--hairline)] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--ink-muted)] font-medium">
              Channel Mix
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[var(--ink-secondary)]">
              {analytics.onlineShare}% online
            </span>
          </div>
          <div className="flex items-baseline justify-between pt-1">
            <span className="text-xs text-[var(--ink-muted)]">Online Paystack</span>
            <span className="font-mono font-medium text-[var(--ink-primary)] tabular-nums">
              ₦{analytics.onlineRevenue.toLocaleString()}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-[var(--ink-muted)]">Manual / Offline</span>
            <span className="font-mono font-medium text-[var(--ink-secondary)] tabular-nums">
              ₦{analytics.offlineRevenue.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--surface-sunken)] border border-[var(--hairline)] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--ink-muted)] font-medium">
              Average Order Value
            </span>
            <span className="text-[11px] font-medium text-[var(--severity-low)]">
              {analytics.avgOrderValue >= 22000 ? 'Healthy' : 'Baseline'}
            </span>
          </div>
          <div className="text-2xl font-medium font-mono text-[var(--ink-primary)] pt-0.5 tabular-nums">
            ₦{analytics.avgOrderValue.toLocaleString()}
          </div>
          <p className="text-[11px] text-[var(--ink-muted)] tabular-nums">
            Across {analytics.activeCount} non-cancelled order
            {analytics.activeCount === 1 ? '' : 's'}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[var(--surface-sunken)] border border-[var(--hairline)] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--ink-muted)] font-medium">
              Delivery Completion
            </span>
            <span className="text-[11px] font-medium text-[var(--severity-low)]">
              {analytics.completionRate === 100
                ? 'All delivered'
                : `${analytics.activeCount - analytics.deliveredCount} in queue`}
            </span>
          </div>
          <div className="text-2xl font-medium font-mono text-[var(--ink-primary)] pt-0.5 tabular-nums">
            {analytics.completionRate}%
          </div>
          <p className="text-[11px] text-[var(--ink-muted)] tabular-nums">
            {analytics.deliveredCount} of {analytics.activeCount} completed orders delivered
          </p>
        </div>
      </div>

      {/* Fulfillment Pipeline Bar */}
      <div className="p-4 sm:p-5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-xl space-y-3">
        <div className="flex justify-between items-center text-xs font-medium text-[var(--ink-muted)]">
          <span>Order Progress Pipeline (Select any stage to filter)</span>
          <span className="font-mono text-[var(--ink-primary)] tabular-nums">
            {orders.length} total
          </span>
        </div>

        <div className="h-3 w-full bg-[var(--surface-elevated)] rounded-full overflow-hidden flex border border-[var(--hairline)]">
          {orders.length > 0 ? (
            <>
              <div
                style={{ width: `${(statusCounts.paid / orders.length) * 100}%` }}
                className="bg-amber-600/80 transition-[width] duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                title={`Paid: ${statusCounts.paid}`}
              />
              <div
                style={{
                  width: `${(statusCounts.sourcing / orders.length) * 100}%`,
                }}
                className="bg-stone-600/85 transition-[width] duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                title={`In Studio: ${statusCounts.sourcing}`}
              />
              <div
                style={{
                  width: `${
                    (statusCounts.outForDelivery / orders.length) * 100
                  }%`,
                }}
                className="bg-sky-700/80 transition-[width] duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                title={`Out for Delivery: ${statusCounts.outForDelivery}`}
              />
              <div
                style={{
                  width: `${(statusCounts.delivered / orders.length) * 100}%`,
                }}
                className="bg-emerald-700/85 transition-[width] duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                title={`Delivered: ${statusCounts.delivered}`}
              />
              <div
                style={{
                  width: `${(statusCounts.cancelled / orders.length) * 100}%`,
                }}
                className="bg-red-800/50 transition-[width] duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                title={`Cancelled: ${statusCounts.cancelled}`}
              />
            </>
          ) : (
            <div className="w-full bg-[var(--surface-sunken)]" />
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1 text-xs">
          {[
            {
              key: 'paid',
              label: 'Paid',
              count: statusCounts.paid,
              dot: 'bg-amber-600/85',
            },
            {
              key: 'sourcing',
              label: 'In Studio',
              count: statusCounts.sourcing,
              dot: 'bg-stone-600/85',
            },
            {
              key: 'out for delivery',
              label: 'Out for Delivery',
              count: statusCounts.outForDelivery,
              dot: 'bg-sky-700/85',
            },
            {
              key: 'delivered',
              label: 'Delivered',
              count: statusCounts.delivered,
              dot: 'bg-emerald-700/85',
            },
            {
              key: 'cancelled',
              label: 'Cancelled',
              count: statusCounts.cancelled,
              dot: 'bg-red-800/60',
            },
          ].map((stage) => (
            <button
              key={stage.key}
              type="button"
              onClick={() => onJumpToFilteredOrders(stage.key)}
              className="press-tactile text-left p-2.5 rounded-xl bg-[var(--surface-elevated)]/70 hover:bg-[var(--surface-elevated)] border border-[var(--hairline)] transition-[background-color,border-color,transform] duration-[150ms] cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-medium text-[var(--ink-muted)]">
                <span className={`w-2 h-2 rounded-full ${stage.dot}`} />
                <span>{stage.label}</span>
              </div>
              <div className="font-mono font-medium text-sm tabular-nums mt-1 text-[var(--ink-primary)]">
                {stage.count}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Size Demand & Top Cities Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Size Demand Heatmap */}
        <div className="lg:col-span-7 p-4 sm:p-5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-2xl space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-xs font-medium text-[var(--ink-primary)]">
                Pairs Ordered by Worldwide Size (EU 34 to 44)
              </h3>
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                Guides workshop cutting quantities for the highest-demand soles.
              </p>
            </div>
            {analytics.topSize && analytics.topSize[1] > 0 && (
              <span className="text-[11px] font-mono text-[var(--ink-secondary)] tabular-nums">
                Top size: {analytics.topSize[0]} ({analytics.topSize[1]})
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {analytics.sizeEntries.map(([size, count]) => {
              const intensity = count / analytics.maxSizeCount;
              return (
                <div
                  key={size}
                  className={`p-2.5 rounded-xl border text-center transition-colors ${
                    count === 0
                      ? 'bg-[var(--surface-elevated)]/60 border-[var(--hairline)] text-[var(--ink-faint)]'
                      : intensity >= 0.65
                      ? 'bg-[var(--ink-secondary)] border-[var(--ink-secondary)] text-[var(--surface-elevated)]'
                      : 'bg-[var(--surface-elevated)] border-[var(--hairline-strong)] text-[var(--ink-primary)]'
                  }`}
                >
                  <div className="text-[10px] font-mono opacity-80">{size}</div>
                  <div className="text-sm font-medium font-mono mt-0.5 tabular-nums">
                    {count}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Cities */}
        <div className="lg:col-span-5 p-4 sm:p-5 bg-[var(--surface-sunken)] border border-[var(--hairline)] rounded-2xl space-y-3">
          <h3 className="text-xs font-medium text-[var(--ink-primary)]">
            Top Delivery Cities
          </h3>
          {analytics.topCities.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)] py-4">
              City demand populates here automatically as orders come in.
            </p>
          ) : (
            <div className="space-y-2">
              {analytics.topCities.map(([city, info]) => (
                <div
                  key={city}
                  className="flex items-center justify-between text-xs p-3 rounded-xl bg-[var(--surface-elevated)] border border-[var(--hairline)]"
                >
                  <div>
                    <span className="font-medium text-[var(--ink-primary)]">
                      {city}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)] ml-2 tabular-nums">
                      {info.orders} order{info.orders > 1 ? 's' : ''}
                    </span>
                  </div>
                  <span className="font-mono font-medium text-[var(--ink-primary)] tabular-nums text-right">
                    ₦{info.revenue.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Product Performance Table (Right-aligned numeric columns) */}
      <div className="space-y-3">
        <h3 className="text-xs font-medium text-[var(--ink-primary)]">
          Style Performance &amp; Stock Left
        </h3>

        <div className="overflow-x-auto border border-[var(--hairline)] rounded-2xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--hairline)] text-[var(--ink-muted)] font-medium text-[11px] bg-[var(--surface-sunken)]">
                <th className="p-3.5">Style</th>
                <th className="p-3.5 text-right">Price</th>
                <th className="p-3.5 text-right">Pairs Sold</th>
                <th className="p-3.5 text-right">Est. Value</th>
                <th className="p-3.5 text-right">Stock Left</th>
                <th className="p-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)] bg-[var(--surface-elevated)]">
              {products.map((prod) => {
                const soldCount = orders
                  .filter((o) => o.status !== 'cancelled')
                  .reduce((sum, o) => {
                    const matching = o.items.filter(
                      (i) =>
                        i.product.slug === prod.slug ||
                        i.product.name.toLowerCase() === prod.name.toLowerCase()
                    );
                    return (
                      sum + matching.reduce((mSum, m) => mSum + m.quantity, 0)
                    );
                  }, 0);
                const prodRevenue = soldCount * prod.price;

                return (
                  <tr
                    key={prod.slug}
                    className="hover:bg-[var(--surface-sunken)] transition-colors"
                  >
                    <td className="p-3.5 font-medium text-[var(--ink-primary)]">
                      {prod.name}
                    </td>
                    <td className="p-3.5 text-right font-mono tabular-nums text-[var(--ink-secondary)]">
                      ₦{prod.price.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono tabular-nums text-[var(--ink-primary)]">
                      {soldCount}
                    </td>
                    <td className="p-3.5 text-right font-mono font-medium tabular-nums text-[var(--ink-primary)]">
                      ₦{prodRevenue.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono tabular-nums">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          prod.stock <= 2
                            ? 'bg-red-50 text-red-900 border border-red-200/80'
                            : 'bg-[var(--surface-sunken)] text-[var(--ink-primary)] border border-[var(--hairline)]'
                        }`}
                      >
                        {prod.stock} pairs
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <span
                        className={`inline-block text-[11px] px-2.5 py-0.5 rounded-full font-medium border ${
                          prod.restocking
                            ? 'bg-amber-50 text-amber-900 border-amber-200/90'
                            : prod.hidden
                            ? 'bg-stone-100 text-stone-700 border-stone-300'
                            : 'bg-emerald-50 text-emerald-900 border-emerald-200/90'
                        }`}
                      >
                        {prod.restocking
                          ? 'Restocking'
                          : prod.hidden
                          ? 'Hidden'
                          : 'Open'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
