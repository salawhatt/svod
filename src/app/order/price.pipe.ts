import { Pipe, PipeTransform } from '@angular/core';

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  transform(kopecks: number): string {
    return rubles.format(kopecks / 100);
  }
}
