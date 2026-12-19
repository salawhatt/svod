import {
  summarizeItems,
  type Order,
  type OrderItem,
  type OrderSource,
  type Scenario,
} from './order.model';

function withoutOffer(item: OrderItem): OrderItem {
  return {
    ...item,
    status: 'pending',
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
  };
}

function withFinalOffer(item: OrderItem): OrderItem {
  if (item.id !== 10 || item.status !== 'pending') {
    return item;
  }

  const unitPriceKopecks = 148_000;
  return {
    ...item,
    status: 'matched',
    supplierName: 'Тройник ПВХ для наружной канализации DN160/110, 45°',
    supplierSku: 'DEMO-010',
    unitPriceKopecks,
    lineTotalKopecks: unitPriceKopecks * item.quantity,
    shippingEta: '5-7 рабочих дней после оплаты',
  };
}

export function buildOrder(source: OrderSource, scenario: Scenario): Order {
  const items = source.items.map((item, index) => {
    if (scenario === 'received' || (scenario === 'matching' && index >= 4)) {
      return withoutOffer(item);
    }
    return scenario === 'ready' ? withFinalOffer(item) : item;
  });

  let invoice: Order['invoice'] = null;
  if (scenario === 'partial') {
    const { number, filename } = source.invoice;
    invoice = {
      number,
      filename,
      paymentStatus: source.paymentStatus,
      totalKopecks: source.totalKopecks,
    };
  } else if (scenario === 'ready') {
    invoice = {
      number: `${source.invoice.number}-2`,
      filename: 'invoice-final.pdf',
      paymentStatus: 'unpaid',
      totalKopecks: 13_770_600,
    };
  }

  return {
    number: source.number,
    payer: source.payer,
    items,
    ...summarizeItems(items),
    invoice,
  };
}
