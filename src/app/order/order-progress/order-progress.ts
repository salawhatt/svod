import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';

import { Icon } from '../../shared/icon/icon';
import { scenarios, type Order, type Scenario } from '../order.model';
import { stageNames } from '../stages';

@Component({
  selector: 'app-order-progress',
  imports: [Icon],
  templateUrl: './order-progress.html',
  styleUrl: './order-progress.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderProgress {
  readonly order = input.required<Order>();
  readonly stage = input.required<Scenario>();

  protected readonly stages = scenarios;
  protected readonly current = computed(() => scenarios.indexOf(this.stage()));
  protected readonly expanded = linkedSignal<Scenario, boolean>({
    source: this.stage,
    computation: () => false,
  });

  protected readonly count = computed(() => {
    const { processedCount, totalCount } = this.order();
    return `${processedCount} из ${totalCount}`;
  });

  protected readonly labels = computed(() => ({
    ...stageNames,
    matching: this.current() > 1 ? 'Начали подбор' : stageNames.matching,
    partial:
      this.stage() === 'partial' ? `Подобрали ${this.count()} позиций` : 'Часть товаров подобрана',
  }));

  protected readonly notes: Record<Scenario, string> = {
    received: 'Проверяем заявку и скоро начнём подбор. Пока от вас ничего не требуется.',
    matching:
      'Ищем товары у поставщиков. Когда подготовим первые предложения, покажем счёт. Пока от вас ничего не требуется.',
    partial: 'Ещё ищем тройник DN160/110 45°. Пока от вас ничего не требуется.',
    ready: 'Проверьте предложение и скачайте обновлённый счёт. Он заменяет предыдущий.',
  };
}
