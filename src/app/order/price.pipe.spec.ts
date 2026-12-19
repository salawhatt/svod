import { PricePipe } from './price.pipe';

it('показывает рубли без потери копеек', () => {
  const pipe = new PricePipe();
  expect(pipe.transform(13_178_600)).toBe('131 786 ₽');
  expect(pipe.transform(101)).toBe('1,01 ₽');
});
