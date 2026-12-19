import { type Order, type Scenario, scenarios } from './order.model';

export const stageNames: Record<Scenario, string> = {
  received: 'Заявка получена',
  matching: 'Подбираем товары',
  partial: 'Частично готова',
  ready: 'Предложение готово',
};

export function readScenario(search: string): Scenario {
  const value = new URLSearchParams(search).get('scenario');
  return scenarios.find((stage) => stage === value) ?? 'partial';
}

export function stageNote(order: Order): string {
  switch (order.stage) {
    case 'received':
      return 'Проверяем заявку и скоро начнём подбор. Пока от вас ничего не требуется.';
    case 'matching':
      return 'Сверяем цены и сроки отгрузки. Счёт появится после проверки. Пока от вас ничего не требуется.';
    case 'partial': {
      const pending = order.items.filter((item) => item.status === 'pending');
      return pending.length === 1
        ? `Подбираем товар «${pending[0].clientName}». Пока от вас ничего не требуется.`
        : 'Продолжаем подбор оставшихся товаров. Пока от вас ничего не требуется.';
    }
    case 'ready':
      return order.invoice
        ? 'Проверьте предложение и скачайте обновлённый счёт. Он заменяет предыдущий.'
        : 'Все товары подобраны. Проверьте предложение и дождитесь обновления счёта.';
  }
}
