import { type Scenario, scenarios } from './order.model';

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
