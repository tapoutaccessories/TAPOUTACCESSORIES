import { STORE_CONFIG } from '../config/store.js';
import { formatCurrency } from './formatCurrency.js';

export function buildWhatsAppOrderMessage(order) {
  const lines = [
    `Hi Tap Out, my order number is ${order.order_number}.`,
    '',
    'Order Details:',
  ];

  (order.items || []).forEach((item, index) => {
    const optLabel = item.option_label ? `${item.option_label}: ` : '';
    const optText = item.selected_option ? ` (${optLabel}${item.selected_option})` : '';
    const lineTotal = item.line_total ?? item.unit_price * item.quantity;
    lines.push(
      `${index + 1}. ${item.name}${optText} × ${item.quantity} — ${formatCurrency(lineTotal)}`
    );
  });

  lines.push('');
  lines.push(`Subtotal: ${formatCurrency(order.subtotal)}`);

  if (Number(order.discount_amount) > 0) {
    const codeSuffix = order.coupon_code ? ` (${order.coupon_code})` : '';
    lines.push(`Promo Discount${codeSuffix}: -${formatCurrency(order.discount_amount)}`);
  }

  lines.push(
    `Shipping: ${Number(order.shipping_charge) === 0 ? 'FREE' : formatCurrency(order.shipping_charge)}`
  );
  lines.push(`Grand Total: ${formatCurrency(order.grand_total)}`);
  lines.push('');
  lines.push('Name: ');
  lines.push('Delivery Address: ');

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(order) {
  const message = buildWhatsAppOrderMessage(order);
  return `${STORE_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function formatISTDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return `${new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)} IST`;
}
