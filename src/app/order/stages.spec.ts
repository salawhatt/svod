import { readScenario } from './stages';

it('открывает только известные демонстрационные состояния', () => {
  expect(readScenario('?scenario=ready')).toBe('ready');
  expect(readScenario('?scenario=../../invoice.pdf')).toBe('partial');
  expect(readScenario('')).toBe('partial');
});
