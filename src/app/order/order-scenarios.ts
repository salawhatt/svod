import { firstOfferIds, lastOffer } from '../demo/order-data';
import { selectInvoice } from './order-invoice';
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

function resolveStage(scenario: Scenario, processed: number, total: number): Scenario {
  if (scenario === 'received') {
    return 'received';
  }
  if (processed === total) {
    return 'ready';
  }
  // До публикации первого предложения цены ещё проверяют.
  return scenario === 'matching' || processed === 0 ? 'matching' : 'partial';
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
      const lineTotalKopecks = lastOffer.unitPriceKopecks * item.quantity;
      if (Number.isSafeInteger(source.totalKopecks + lineTotalKopecks)) {
        return { ...lastOffer, quantity: item.quantity, lineTotalKopecks };
      }
    }
    return item;
  });

  const summary = summarizeItems(items);
  const stage = resolveStage(scenario, summary.processedCount, summary.totalCount);
  const invoice =
    stage === 'partial' || stage === 'ready'
      ? selectInvoice(source, stage, summary.totalKopecks)
      : null;

  return {
    number: source.number,
    payer: source.payer,
    stage,
    items,
    ...summary,
    invoice,
  };
}
