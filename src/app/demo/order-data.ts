import type { Invoice, OrderItem } from '../order/order.model';

export const firstOfferIds = new Set([1, 2, 3, 4]);

export const lastOffer = {
  id: 10,
  clientName: 'Тройник DN160/110 45°',
  supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010',
  quantity: 4,
  unit: 'шт.',
  unitPriceKopecks: 148_000,
  lineTotalKopecks: 592_000,
  shippingEta: '5-7 рабочих дней после оплаты',
  status: 'matched',
} as const satisfies OrderItem;

export const finalInvoice = {
  number: 'DEMO-853933-2',
  filename: 'invoice-final.pdf',
  totalKopecks: 13_770_600,
  paymentStatus: 'unpaid',
} as const satisfies Invoice;
