import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';

import { Icon } from '../../shared/icon/icon';
import { scenarios, type Order, type Scenario } from '../order.model';
import { stageNames, stageNote } from '../stages';

@Component({
  selector: 'app-order-progress',
  imports: [Icon],
  templateUrl: './order-progress.html',
  styleUrl: './order-progress.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderProgress {
  readonly order = input.required<Order>();
  protected readonly stage = computed(() => this.order().stage);

  protected readonly stages = scenarios;
  protected readonly upcoming = [
    'Счёт оплачен',
    'Сборка заказа',
    'Готов к отгрузке',
    'В доставке',
    'Получен',
  ] as const;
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
      this.stage() === 'partial'
        ? `Подобрали ${this.count()} позиций`
        : 'Счёт на часть товаров готов',
  }));

  protected readonly note = computed(() => stageNote(this.order()));
}
