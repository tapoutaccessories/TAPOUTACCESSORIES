import React from 'react';
import { CheckCircle2, ExternalLink, MessageCircle, X } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

export default function OrderConfirmationBanner({ confirmation, onDismiss }) {
  if (!confirmation?.order) return null;
  const { order, whatsappUrl, popupBlocked } = confirmation;

  return (
    <div
      role="status"
      className="border border-bone/60 bg-ink p-4 sm:p-5 space-y-3 shadow-silver-glow"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-bone" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-steel">
              Order Registered
            </p>
            <h3 className="font-heading text-xl uppercase tracking-wider text-bone">
              Order {order.order_number} Confirmed
            </h3>
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss order confirmation"
            className="flex h-8 w-8 items-center justify-center text-steel hover:text-bone"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <p className="text-xs leading-relaxed text-steel/90">
        {popupBlocked
          ? 'Your browser blocked the automatic WhatsApp window. Tap the button below to open WhatsApp with your pre-filled order details.'
          : 'Your order is logged in our vault. Complete your Name and Delivery Address in WhatsApp to confirm dispatch.'}
      </p>

      <div className="border-y border-steel/20 py-2.5 text-xs space-y-1 text-steel">
        <div className="flex justify-between">
          <span>Order Number</span>
          <strong className="text-bone">{order.order_number}</strong>
        </div>
        <div className="flex justify-between">
          <span>Grand Total</span>
          <strong className="text-bone">{formatCurrency(order.grand_total)}</strong>
        </div>
      </div>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-bone/70 bg-chrome px-4 py-3 text-xs font-semibold uppercase tracking-widest text-ink transition-all hover:bg-chrome-bright hover:shadow-silver-glow-strong"
      >
        <MessageCircle size={15} />
        <span>Open WhatsApp Order</span>
        <ExternalLink size={13} />
      </a>
    </div>
  );
}
