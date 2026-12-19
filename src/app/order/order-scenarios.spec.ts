import { describe, expect, it } from 'vitest';
import fixture from '../../../public/data/order.json';
import { orderSchema, summarizeItems } from './order.model';
import { buildOrder } from './order-scenarios';
import { stageNote } from './stages';

describe('Демонстрационные сценарии', () => {
  const source = orderSchema.parse(fixture);

  it('до начала подбора нет суммы, счёта и статуса оплаты', () => {
    const order = buildOrder(source, 'received');
    expect(order).toMatchObject({
      stage: 'received',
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
      stage: 'matching',
      totalCount: 10,
      processedCount: 4,
      totalKopecks: 5_473_400,
      invoice: null,
    });
    const reversed = buildOrder({ ...source, items: [...source.items].reverse() }, 'matching');
    expect(reversed.items).toEqual([...order.items].reverse());
    expect(reversed.totalKopecks).toBe(order.totalKopecks);
  });

  it.each([
    [10, 'partial'],
    [11, 'partial'],
    [12, 'ready'],
  ] as const)('определяет этап при %i подобранных позициях из 12', (count, stage) => {
    const items = Array.from({ length: 12 }, (_, index) => ({
      ...(index < count ? source.items[0] : source.items[9]),
      id: index + 1,
    }));
    const data = orderSchema.parse({ ...source, items, ...summarizeItems(items) });
    const order = buildOrder(data, 'partial');

    expect(order).toMatchObject({ stage, processedCount: count, totalCount: 12, invoice: null });
    if (count < 12) {
      expect(stageNote(order)).toBe('Продолжаем подбор. Пока от вас ничего не требуется.');
    } else {
      expect(stageNote(order)).toContain('Все товары подобраны');
    }
  });

  it('завершает подбор, если первые предложения покрывают всю заявку', () => {
    const items = source.items.slice(0, 3);
    const data = orderSchema.parse({ ...source, items, ...summarizeItems(items) });
    expect(buildOrder(data, 'matching').stage).toBe('ready');
  });

  it('показывает исходный счёт только на девять подобранных позиций', () => {
    const order = buildOrder(source, 'partial');
    expect(order).toMatchObject({
      stage: 'partial',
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
      stage: 'ready',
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

  it('оставляет пересчитанную сумму, но не предлагает PDF с другой суммой', () => {
    const changed = structuredClone(source);
    changed.items[9].quantity = 5;
    const order = buildOrder(changed, 'ready');
    expect(order.totalKopecks).toBe(13_918_600);
    expect(order.invoice).toBeNull();
    expect(stageNote(order)).not.toContain('скачайте');
  });

  it('не завершает подбор, если предложение относится к другой строке', () => {
    const changed = structuredClone(source);
    changed.items[9].id = 11;
    changed.items[9].clientName = 'Муфта DN160';
    const order = buildOrder(changed, 'ready');
    expect(order).toMatchObject({ stage: 'partial', processedCount: 9, invoice: null });
    expect(stageNote(order)).not.toContain('Муфта DN160');
  });

  it('не выдаёт документы на другой состав даже при одинаковом итоге', () => {
    const changed = structuredClone(fixture);
    const first = changed.items[0];
    first.quantity = 16;
    first.unitPriceKopecks = 101_900;
    const parsed = orderSchema.parse(changed);
    expect(buildOrder(parsed, 'partial').invoice).toBeNull();
    expect(buildOrder(parsed, 'ready').invoice).toBeNull();
  });

  it('не выдаёт документы с другими реквизитами', () => {
    const changed = structuredClone(source);
    changed.payer.name = 'Другой плательщик';
    expect(buildOrder(changed, 'partial').invoice).toBeNull();
    expect(buildOrder(changed, 'ready').invoice).toBeNull();
  });

  it('скрывает обе версии счёта при изменении срока отгрузки', () => {
    const changed = structuredClone(source);
    changed.items[0].shippingEta = '8-10 рабочих дней после оплаты';
    expect(buildOrder(changed, 'partial').invoice).toBeNull();
    expect(buildOrder(changed, 'ready').invoice).toBeNull();
  });

  it('не теряет счёт при перестановке строк', () => {
    const reversed = { ...source, items: [...source.items].reverse() };
    expect(buildOrder(reversed, 'partial').invoice?.number).toBe('DEMO-853933');
    expect(buildOrder(reversed, 'ready').invoice?.number).toBe('DEMO-853933-2');
  });
});
