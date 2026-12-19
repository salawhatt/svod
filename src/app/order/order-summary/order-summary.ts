import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../../shared/icon/icon';
import type { Order } from '../order.model';
import { PricePipe } from '../price.pipe';

@Component({
  selector: 'app-order-summary',
  imports: [Icon, PricePipe],
  templateUrl: './order-summary.html',
  styleUrl: './order-summary.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderSummary {
  readonly order = input.required<Order>();
}
