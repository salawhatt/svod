import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, of } from 'rxjs';
import { orderSchema } from './order.model';

@Injectable({ providedIn: 'root' })
export class OrderApi {
  private readonly http = inject(HttpClient);

  load() {
    return this.http.get<unknown>('data/order.json', { timeout: 10_000 }).pipe(
      map((raw) => ({ status: 'success', data: orderSchema.parse(raw) }) as const),
      catchError((error: unknown) => of({ status: 'error', reason: loadError(error) } as const)),
    );
  }
}

function loadError(error: unknown) {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) return 'network';
    if (error.status >= 400) return 'unavailable';
  }
  // Сюда попадают как ошибки схемы, так и неразбираемый JSON при HTTP 200.
  return 'invalid';
}
