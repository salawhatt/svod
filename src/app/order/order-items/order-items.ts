import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';

import { Icon } from '../../shared/icon/icon';
import type { OrderItem, Scenario } from '../order.model';
import { PricePipe } from '../price.pipe';

type Filter = 'all' | OrderItem['status'];

@Component({
  selector: 'app-order-items',
  imports: [Icon, PricePipe],
  templateUrl: './order-items.html',
  styleUrl: './order-items.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderItems {
  readonly items = input.required<readonly OrderItem[]>();
  readonly scenario = input.required<Scenario>();

  protected readonly filter = linkedSignal<Scenario, Filter>({
    source: this.scenario,
    computation: () => 'all',
  });

  private readonly groups = computed(() => {
    const pending = this.items().filter((item) => item.status === 'pending');
    const matched = this.items().filter((item) => item.status === 'matched');
    // В частичном предложении сразу показываем, что осталось за пределами счёта.
    const all = this.scenario() === 'partial' ? [...pending, ...matched] : this.items();
    return { all, pending, matched };
  });

  protected readonly filters = computed(() => {
    const { all, pending, matched } = this.groups();
    return [
      { key: 'all', label: 'Все', count: all.length },
      {
        key: 'pending',
        label: this.scenario() === 'received' ? 'В очереди' : 'В подборе',
        count: pending.length,
      },
      { key: 'matched', label: 'Подобрано', count: matched.length },
    ] as const;
  });

  protected readonly visibleItems = computed(() => this.groups()[this.filter()]);
}
