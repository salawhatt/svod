import * as z from 'zod';

// Статический сайт запрещает динамическое создание кода через CSP.
z.config({ jitless: true });

export const scenarios = ['received', 'matching', 'partial', 'ready'] as const;
export type Scenario = (typeof scenarios)[number];

const text = z.string().trim().min(1);
const positiveInt = z.int().positive();
const request = z.object({
  id: positiveInt,
  clientName: text,
  quantity: positiveInt,
  unit: text,
});

const itemSchema = z.discriminatedUnion('status', [
  request.extend({
    status: z.literal('pending'),
    supplierName: z.null(),
    supplierSku: z.null(),
    unitPriceKopecks: z.null(),
    lineTotalKopecks: z.null(),
    shippingEta: z.null(),
  }),
  request
    .extend({
      status: z.literal('matched'),
      supplierName: text,
      supplierSku: z.string().regex(/^DEMO-\d{3}$/),
      unitPriceKopecks: positiveInt,
      lineTotalKopecks: positiveInt,
      shippingEta: text.nullable(),
    })
    .refine((item) => item.quantity * item.unitPriceKopecks === item.lineTotalKopecks, {
      path: ['lineTotalKopecks'],
      message: 'Сумма позиции не совпадает с произведением цены и количества',
    }),
]);

export type OrderItem = z.infer<typeof itemSchema>;

export function summarizeItems(items: OrderItem[]) {
  const matched = items.filter((item) => item.status === 'matched');
  return {
    totalCount: items.length,
    processedCount: matched.length,
    totalKopecks: matched.length
      ? matched.reduce((sum, item) => sum + item.lineTotalKopecks, 0)
      : null,
  };
}

export const orderSchema = z
  .object({
    number: z.string().regex(/^\d+$/),
    paymentStatus: z.enum(['unpaid', 'paid']),
    processedCount: positiveInt,
    totalCount: positiveInt,
    currency: z.literal('RUB'),
    totalKopecks: positiveInt,
    payer: z.object({
      name: text,
      inn: z.string().regex(/^\d{10}$/),
      kpp: z.string().regex(/^\d{9}$/),
      address: text,
      email: z.email(),
      isFictional: z.literal(true),
      note: text,
    }),
    invoice: z.object({
      number: text,
      filename: z.literal('invoice-demo.pdf'),
      url: z.literal('/materials/invoice-demo.pdf'),
      isTraining: z.literal(true),
      note: text,
    }),
    items: z.array(itemSchema).nonempty(),
    processingNote: text,
  })
  .refine((order) => new Set(order.items.map((row) => row.id)).size === order.items.length, {
    path: ['items'],
    message: 'Повторяется номер позиции',
  })
  .refine((order) => order.invoice.number === `DEMO-${order.number}`, {
    path: ['invoice', 'number'],
    message: 'Номер счёта не соответствует заявке',
  })
  .refine((order) => {
    const summary = summarizeItems(order.items);
    return (
      order.totalCount === summary.totalCount &&
      order.processedCount === summary.processedCount &&
      order.totalKopecks === summary.totalKopecks
    );
  }, 'Количество позиций или итог не соответствует составу заявки');

export type OrderSource = z.infer<typeof orderSchema>;

export interface Invoice {
  number: string;
  filename: 'invoice-demo.pdf' | 'invoice-final.pdf';
  paymentStatus: OrderSource['paymentStatus'];
  totalKopecks: number;
}

export type Order = Pick<OrderSource, 'number' | 'payer' | 'items'> & {
  stage: Scenario;
  totalCount: number;
  processedCount: number;
  totalKopecks: number | null;
  invoice: Invoice | null;
};
