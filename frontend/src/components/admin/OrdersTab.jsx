import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Package, Receipt, RefreshCw, Search, Trash2 } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { apiFetch } from '../../utils/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatISTDateTime } from '../../utils/whatsapp';
import { useToast } from '../../context/ToastContext';
import { useProducts } from '../../context/ProductsContext';

export default function OrdersTab({ onUnauthorized }) {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { addToast } = useToast();
  const { products } = useProducts();

  const productImageLookup = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const thumb = p.images?.[0];
      if (!thumb) continue;
      if (p.id) map.set(p.id, thumb);
      if (p.slug) map.set(p.slug, thumb);
    }
    return map;
  }, [products]);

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

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/admin/orders/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      addToast(`Deleted order ${deleteTarget.order_number}`, 'info');
      setDeleteTarget(null);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized?.();
        return;
      }
      addToast(err.message || 'Failed to delete order', 'error');
    } finally {
      setDeleting(false);
    }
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
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] uppercase tracking-widest text-steel/70 block">
                      Grand Total
                    </span>
                    <span className="text-lg font-bold text-bone">
                      {formatCurrency(order.grand_total)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(order)}
                    aria-label={`Delete order ${order.order_number}`}
                    title={`Delete order ${order.order_number}`}
                    className="inline-flex h-10 w-10 items-center justify-center border border-red-400/40 bg-ink text-red-400 transition-colors hover:bg-[#9B0000] hover:text-bone"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-steel/10 border border-steel/15 bg-ink">
                {(order.items || []).map((item, idx) => {
                  const thumbSrc =
                    item.image ||
                    (item.product_id && productImageLookup.get(item.product_id)) ||
                    (item.slug && productImageLookup.get(item.slug)) ||
                    null;

                  const thumbNode = thumbSrc ? (
                    <img
                      src={thumbSrc}
                      alt={item.name || 'Ordered product'}
                      width="48"
                      height="48"
                      loading="lazy"
                      className="h-12 w-12 shrink-0 border border-steel/25 bg-charcoal object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center border border-steel/20 bg-charcoal text-steel/45"
                    >
                      <Package size={16} />
                    </div>
                  );

                  return (
                    <div
                      key={`${order.id}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.slug ? (
                          <Link
                            to={`/product/${item.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 transition-opacity hover:opacity-85"
                            title={`View ${item.name}`}
                          >
                            {thumbNode}
                          </Link>
                        ) : (
                          thumbNode
                        )}
                        <div className="min-w-0">
                          {item.slug ? (
                            <Link
                              to={`/product/${item.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block truncate font-medium text-bone hover:text-white hover:underline underline-offset-4"
                            >
                              {item.name}
                            </Link>
                          ) : (
                            <span className="block truncate font-medium text-bone">
                              {item.name}
                            </span>
                          )}
                          {item.selected_option && (
                            <span className="mt-0.5 block text-[11px] text-steel/75">
                              {item.option_label || 'Option'}:{' '}
                              <span className="text-bone/90">{item.selected_option}</span>
                            </span>
                          )}
                        </div>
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
                  );
                })}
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

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Confirm Order Deletion"
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-steel">
              Permanently delete order{' '}
              <strong className="text-bone">{deleteTarget.order_number}</strong> (
              {formatCurrency(deleteTarget.grand_total)}) from Supabase? This action cannot
              be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={deleting}
                onClick={handleDeleteConfirm}
              >
                {deleting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" /> Deleting...
                  </>
                ) : (
                  'Delete Order'
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
