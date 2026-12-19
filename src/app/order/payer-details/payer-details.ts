import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../../shared/icon/icon';
import type { Order } from '../order.model';

@Component({
  selector: 'app-payer-details',
  imports: [Icon],
  templateUrl: './payer-details.html',
  styleUrl: './payer-details.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayerDetails {
  readonly payer = input.required<Order['payer']>();
}
