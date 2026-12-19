import type { Invoice, OrderItem } from '../order/order.model';

export const firstOfferIds = new Set([1, 2, 3, 4]);

// Снимок на момент выпуска статических PDF. Изменение заявки не меняет документы.
export const invoicePayer = {
  name: 'ООО Учебный покупатель',
  inn: '0000000000',
  kpp: '000000000',
  address: 'Учебный адрес, дом 0',
  email: 'buyer@example.com',
};

const standardEta = '2-3 рабочих дня после оплаты';
const extendedEta = '5-7 рабочих дней после оплаты';

// Общие строки двух документов: ID, артикул, количество, цена в копейках, товар, отгрузка.
export const invoiceLines = [
  [1, 'DEMO-001', 8, 203_800, 'Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм', standardEta],
  [2, 'DEMO-002', 32, 90_500, 'Труба ПВХ для наружной канализации DN110 SN4, 2000 мм', standardEta],
  [3, 'DEMO-003', 12, 41_000, 'Отвод ПВХ для наружной канализации DN110, 45°', standardEta],
  [4, 'DEMO-004', 10, 45_500, 'Отвод ПВХ для наружной канализации DN110, 87°', standardEta],
  [5, 'DEMO-005', 6, 98_000, 'Тройник ПВХ для наружной канализации DN110, 45°', standardEta],
  [
    6,
    'DEMO-006',
    14,
    26_500,
    'Муфта ПВХ соединительная для наружной канализации DN110',
    standardEta,
  ],
  [7, 'DEMO-007', 8, 19_000, 'Заглушка ПВХ для наружной канализации DN110', standardEta],
  [
    8,
    'DEMO-008',
    10,
    487_000,
    'Труба ПВХ для наружной канализации DN160 SN4, 3000 мм',
    extendedEta,
  ],
  [9, 'DEMO-009', 2, 862_100, 'Клапан обратный канализационный DN110', extendedEta],
] as const;

export const firstInvoice = {
  number: 'DEMO-853933',
  filename: 'invoice-demo.pdf',
  totalKopecks: 13_178_600,
} as const;

export const lastOffer = {
  id: 10,
  clientName: 'Тройник DN160/110 45°',
  supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010',
  quantity: 4,
  unit: 'шт.',
  unitPriceKopecks: 148_000,
  lineTotalKopecks: 592_000,
  shippingEta: extendedEta,
  status: 'matched',
} as const satisfies OrderItem;

export const finalInvoice = {
  number: 'DEMO-853933-2',
  filename: 'invoice-final.pdf',
  totalKopecks: 13_770_600,
  paymentStatus: 'unpaid',
} as const satisfies Invoice;
