import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { orderSchema } from './order.model';

@Injectable({ providedIn: 'root' })
export class OrderApi {
  private readonly http = inject(HttpClient);

  load() {
    return this.http.get<unknown>('data/order.json').pipe(map((raw) => orderSchema.parse(raw)));
  }
}
