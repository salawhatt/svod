import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import data from '../../public/data/order.json';
import { App } from './app';

it('показывает сумму по девяти товарам после загрузки заявки', () => {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  const http = TestBed.inject(HttpTestingController);
  expect(fixture.nativeElement.textContent).toContain('Загружаем заявку');
  http.expectOne('data/order.json').flush(data);
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('h1').textContent).toContain('853933');
  expect(fixture.nativeElement.textContent).toContain('131 786 ₽');
  http.verify();
});
