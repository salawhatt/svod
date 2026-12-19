import { TestBed } from '@angular/core/testing';
import { App } from './app';

it('открывает кабинет покупателя', () => {
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('h1').textContent).toBe('Кабинет покупателя');
});
