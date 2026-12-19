import { finalInvoice, firstOfferIds, lastOffer } from '../demo/order-data';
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

export function buildOrder(source: OrderSource, scenario: Scenario): Order {
  const items = source.items.map((item) => {
    if (scenario === 'received' || (scenario === 'matching' && !firstOfferIds.has(item.id))) {
      return withoutOffer(item);
    }
    if (
      scenario === 'ready' &&
      item.status === 'pending' &&
      item.id === lastOffer.id &&
      item.clientName === lastOffer.clientName &&
      item.unit === lastOffer.unit
    ) {
      return {
        ...lastOffer,
        quantity: item.quantity,
        lineTotalKopecks: lastOffer.unitPriceKopecks * item.quantity,
      };
    }
    return item;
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
    invoice = finalInvoice;
  }

  return {
    number: source.number,
    payer: source.payer,
    items,
    ...summarizeItems(items),
    invoice,
  };
}
