import { describe, expect, it } from 'vitest';
import fixture from '../../../public/data/order.json';
import { orderSchema } from './order.model';
import { buildOrder } from './order-scenarios';

describe('Демонстрационные сценарии', () => {
  const source = orderSchema.parse(fixture);

  it('до начала подбора нет суммы, счёта и статуса оплаты', () => {
    const order = buildOrder(source, 'received');
    expect(order).toMatchObject({
      totalCount: 10,
      processedCount: 0,
      totalKopecks: null,
      invoice: null,
    });
    for (const item of order.items) {
      expect(item).toMatchObject({
        status: 'pending',
        supplierName: null,
        supplierSku: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
      });
    }
  });

  it('выбирает одни и те же четыре предложения независимо от порядка строк', () => {
    const order = buildOrder(source, 'matching');
    expect(order.items.slice(0, 4)).toEqual(source.items.slice(0, 4));
    expect(order).toMatchObject({
      totalCount: 10,
      processedCount: 4,
      totalKopecks: 5_473_400,
      invoice: null,
    });
    const reversed = buildOrder({ ...source, items: [...source.items].reverse() }, 'matching');
    expect(reversed.items).toEqual([...order.items].reverse());
    expect(reversed.totalKopecks).toBe(order.totalKopecks);
  });

  it('показывает исходный счёт только на девять подобранных позиций', () => {
    const order = buildOrder(source, 'partial');
    expect(order).toMatchObject({
      processedCount: 9,
      totalKopecks: 13_178_600,
      items: fixture.items,
    });
    expect(order.invoice).toEqual({
      number: 'DEMO-853933',
      filename: 'invoice-demo.pdf',
      paymentStatus: 'unpaid',
      totalKopecks: 13_178_600,
    });
  });

  it('заменяет счёт после подбора тройника, сохраняя исходные данные', () => {
    const order = buildOrder(source, 'ready');
    expect(order.items[9]).toMatchObject({
      status: 'matched',
      supplierSku: 'DEMO-010',
      quantity: 4,
      unitPriceKopecks: 148_000,
      lineTotalKopecks: 592_000,
    });
    expect(order).toMatchObject({
      processedCount: 10,
      totalKopecks: 13_770_600,
      invoice: {
        number: 'DEMO-853933-2',
        filename: 'invoice-final.pdf',
        paymentStatus: 'unpaid',
        totalKopecks: 13_770_600,
      },
    });
    expect(source).toEqual(fixture);
  });

  it('оплата первого счёта не переносится на его замену', () => {
    const paid = { ...source, paymentStatus: 'paid' as const };
    expect(buildOrder(paid, 'partial').invoice?.paymentStatus).toBe('paid');
    expect(buildOrder(paid, 'ready').invoice?.paymentStatus).toBe('unpaid');
  });
});
