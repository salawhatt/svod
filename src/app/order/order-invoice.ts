import {
  finalInvoice,
  firstInvoice,
  invoiceLines,
  invoicePayer,
  lastOffer,
} from '../demo/order-data';
import type { Invoice, OrderSource } from './order.model';

// Оба PDF указывают десятую позицию. В первом она помечена как не вошедшая в итог.
function matchesDocuments(source: OrderSource): boolean {
  const payer = source.payer;
  if (
    source.invoice.number !== firstInvoice.number ||
    source.totalKopecks !== firstInvoice.totalKopecks ||
    source.items.length !== invoiceLines.length + 1 ||
    payer.inn !== invoicePayer.inn ||
    payer.kpp !== invoicePayer.kpp ||
    payer.name !== invoicePayer.name ||
    payer.address !== invoicePayer.address ||
    payer.email !== invoicePayer.email
  ) {
    return false;
  }

  const items = new Map(source.items.map((item) => [item.id, item]));
  const pending = items.get(lastOffer.id);
  if (
    pending?.status !== 'pending' ||
    pending.clientName !== lastOffer.clientName ||
    pending.quantity !== lastOffer.quantity ||
    pending.unit !== lastOffer.unit
  ) {
    return false;
  }

  return invoiceLines.every(([id, sku, quantity, price, name, shippingEta]) => {
    const item = items.get(id);
    return (
      item?.status === 'matched' &&
      item.supplierSku === sku &&
      item.quantity === quantity &&
      item.unit === 'шт.' &&
      item.unitPriceKopecks === price &&
      item.supplierName === name &&
      item.shippingEta === shippingEta
    );
  });
}

export function selectInvoice(
  source: OrderSource,
  stage: 'partial' | 'ready',
  totalKopecks: number | null,
): Invoice | null {
  const invoice =
    stage === 'ready' ? finalInvoice : { ...firstInvoice, paymentStatus: source.paymentStatus };
  return invoice.totalKopecks === totalKopecks && matchesDocuments(source) ? invoice : null;
}
