import { describe, expect, it } from 'vitest';
import fixture from '../../../public/data/order.json';
import { orderSchema } from './order.model';

describe('Проверка данных заявки', () => {
  it('принимает исходную заявку', () => {
    expect(orderSchema.parse(fixture)).toEqual(fixture);
  });

  it.each([
    { processedCount: 10 },
    { totalCount: 9 },
    { totalKopecks: 13_178_601 },
    { currency: 'USD' },
    { invoice: { ...fixture.invoice, url: 'https://example.com/invoice.pdf' } },
    { invoice: { ...fixture.invoice, filename: '../another.pdf' } },
    { invoice: { ...fixture.invoice, number: 'DEMO-123' } },
  ])('отклоняет несогласованные данные %j', (update) => {
    expect(orderSchema.safeParse({ ...fixture, ...update }).success).toBe(false);
  });

  it.each([
    { id: 2 },
    { quantity: 0 },
    { unitPriceKopecks: 203_800.5 },
    { unitPriceKopecks: Number.MAX_SAFE_INTEGER + 1 },
    { unitPriceKopecks: null },
    { lineTotalKopecks: 1 },
    { supplierSku: '../another' },
    { supplierName: '  ' },
  ])('отклоняет некорректную позицию %j', (update) => {
    const items = [{ ...fixture.items[0], ...update }, ...fixture.items.slice(1)];
    expect(orderSchema.safeParse({ ...fixture, items }).success).toBe(false);
  });

  it('проверяет стоимость строки, даже когда общий итог совпадает', () => {
    const items = [{ ...fixture.items[0], quantity: 9 }, ...fixture.items.slice(1)];
    expect(orderSchema.safeParse({ ...fixture, items }).success).toBe(false);
  });

  it('не принимает нулевую цену вместо отсутствующего предложения', () => {
    const items = fixture.items.map((item) =>
      item.status === 'pending' ? { ...item, unitPriceKopecks: 0 } : item,
    );
    expect(orderSchema.safeParse({ ...fixture, items }).success).toBe(false);
  });
});
