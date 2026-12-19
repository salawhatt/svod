import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoSwitcher } from './demo/demo-switcher';
import { OrderPage } from './order/order-page/order-page';
import type { Scenario } from './order/order.model';
import { readScenario } from './order/stages';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoSwitcher, OrderPage],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly scenario = signal(readScenario(location.search));

  protected selectScenario(stage: Scenario): void {
    this.scenario.set(stage);
    const url = new URL(location.href);
    if (stage === 'partial') {
      url.searchParams.delete('scenario');
    } else {
      url.searchParams.set('scenario', stage);
    }
    history.replaceState(null, '', url);
  }
}
