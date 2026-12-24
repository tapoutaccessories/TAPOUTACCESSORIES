import React, { useCallback, useEffect, useState } from 'react';
import { Loader2, Receipt, RefreshCw, Search } from 'lucide-react';
import Button from '../ui/Button';
import { apiFetch } from '../../utils/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatISTDateTime } from '../../utils/whatsapp';
import { useToast } from '../../context/ToastContext';

export default function OrdersTab({ onUnauthorized }) {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const loadOrders = useCallback(
    async (query = '') => {
      setLoading(true);
      try {
        const qs = query.trim()
          ? `?search=${encodeURIComponent(query.trim())}`
          : '';
        const data = await apiFetch(`/api/admin/orders${qs}`);
        setOrders(data.orders || []);
      } catch (err) {
        if (err.status === 401) {
          onUnauthorized?.();
          return;
        }
        addToast(err.message || 'Failed to load orders', 'error');
      } finally {
        setLoading(false);
      }
    },
    [addToast, onUnauthorized]
  );

  useEffect(() => {
    loadOrders('');
  }, [loadOrders]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadOrders(search);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-1 max-w-md items-center gap-2"
        >
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-steel/60"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order number (e.g. TO-1001)"
              className="min-h-[44px] w-full rounded-none border border-steel/35 bg-charcoal pl-10 pr-3 text-xs text-bone placeholder:text-steel/45 focus:border-bone focus:outline-none"
            />
          </div>
          <Button type="submit" variant="dark" size="sm">
            Search
          </Button>
        </form>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={() => loadOrders(search)}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh Orders
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center border border-steel/20 bg-charcoal py-16">
          <Loader2 size={22} className="animate-spin text-steel" />
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-steel/20 bg-charcoal px-6 py-16 text-center">
          <Receipt size={28} className="mb-3 text-steel/50" />
          <p className="font-heading text-2xl uppercase tracking-wider text-bone">
            No Orders Recorded Yet
          </p>
          <p className="mt-1 text-xs text-steel/80">
            Orders appear automatically when customers tap Buy Now to launch WhatsApp
            checkout.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="border border-steel/25 bg-charcoal p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-steel/20 pb-3">
                <div className="flex items-center gap-3">
                  <span className="border border-bone/60 bg-ink px-3 py-1 font-heading text-lg tracking-wider text-bone">
                    {order.order_number}
                  </span>
                  <span className="text-xs text-steel/80">
                    {formatISTDateTime(order.created_at)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase tracking-widest text-steel/70 block">
                    Grand Total
                  </span>
                  <span className="text-lg font-bold text-bone">
                    {formatCurrency(order.grand_total)}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-steel/10 border border-steel/15 bg-ink">
                {(order.items || []).map((item, idx) => (
                  <div
                    key={`${order.id}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-bone">{item.name}</span>
                      {item.selected_option && (
                        <span className="ml-2 text-steel/75">
                          ({item.option_label || 'Option'}: {item.selected_option})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-steel whitespace-nowrap">
                      <span>
                        {item.quantity} × {formatCurrency(item.unit_price)}
                      </span>
                      <span className="font-semibold text-bone min-w-[68px] text-right">
                        {formatCurrency(item.line_total ?? item.unit_price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-end gap-x-6 gap-y-1 text-xs text-steel">
                <span>
                  Subtotal:{' '}
                  <strong className="text-bone">{formatCurrency(order.subtotal)}</strong>
                </span>
                {Number(order.discount_amount) > 0 && (
                  <span>
                    Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}:{' '}
                    <strong className="text-bone">
                      −{formatCurrency(order.discount_amount)}
                    </strong>
                  </span>
                )}
                <span>
                  Shipping:{' '}
                  <strong className="text-bone">
                    {Number(order.shipping_charge) === 0
                      ? 'FREE'
                      : formatCurrency(order.shipping_charge)}
                  </strong>
                </span>
                <span>
                  Grand Total:{' '}
                  <strong className="text-bone">
                    {formatCurrency(order.grand_total)}
                  </strong>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
