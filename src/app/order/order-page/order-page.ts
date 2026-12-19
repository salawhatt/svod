import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { OrderApi } from '../order-api';
import { buildOrder } from '../order-scenarios';
import { stageNames } from '../stages';
import type { Scenario } from '../order.model';
import { OrderItems } from '../order-items/order-items';
import { OrderProgress } from '../order-progress/order-progress';
import { OrderSummary } from '../order-summary/order-summary';
import { PayerDetails } from '../payer-details/payer-details';

@Component({
  selector: 'app-order-page',
  imports: [OrderItems, OrderProgress, OrderSummary, PayerDetails],
  templateUrl: './order-page.html',
  styleUrl: './order-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderPage {
  readonly scenario = input.required<Scenario>();
  private readonly api = inject(OrderApi);
  protected readonly stages = stageNames;
  protected readonly retry = new Subject<void>();

  protected readonly state = toSignal(
    this.retry.pipe(
      startWith(undefined),
      switchMap(() =>
        this.api.load().pipe(
          map((data) => ({ status: 'success', data }) as const),
          catchError(() => of({ status: 'error' } as const)),
          startWith({ status: 'loading' } as const),
        ),
      ),
    ),
    { requireSync: true },
  );

  protected readonly order = computed(() => {
    const state = this.state();
    return state.status === 'success' ? buildOrder(state.data, this.scenario()) : null;
  });
}
