import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { scenarios, type Scenario } from '../order/order.model';
import { stageNames } from '../order/stages';
import { Icon } from '../shared/icon/icon';

@Component({
  selector: 'app-demo-switcher',
  imports: [Icon],
  templateUrl: './demo-switcher.html',
  styleUrl: './demo-switcher.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemoSwitcher {
  readonly current = input.required<Scenario>();
  readonly selected = output<Scenario>();
  protected readonly stages = scenarios;
  protected readonly labels = stageNames;
}
