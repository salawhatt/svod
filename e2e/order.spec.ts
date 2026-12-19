import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import fixture from '../public/data/order.json';

async function selectScenario(page: Page, name: string) {
  const header = page.locator('header');
  await header.getByRole('button', { name: 'Демо-режим' }).click();
  await header.getByRole('button', { name }).click();
}

test('заявка открывается с девятью предложениями и реквизитами плательщика', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /Заявка.*853933/ })).toBeVisible();
  await expect(page.locator('body')).toContainText('131 786 ₽');
  const rows = page.locator('app-order-items').getByRole('listitem');
  await expect(rows).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(rows.filter({ hasText: 'В заявке:' })).toHaveCount(9);
  const pending = rows.filter({ hasText: 'Тройник DN160/110' });
  await expect(pending.locator('img')).toHaveAttribute('src', 'products/awaiting.svg');
  await expect(pending).toContainText('В счёт не входит');
  await expect(pending).not.toContainText('₽');
  const progress = page.locator('app-order-progress');
  await expect(progress).toContainText('Продолжаем подбор. Пока от вас ничего не требуется.');
  await expect(progress).not.toContainText('Тройник');

  await page.locator('summary').filter({ hasText: 'Реквизиты' }).click();
  const details = page.locator('details[open]').filter({ hasText: 'Реквизиты' });
  await expect(details).toContainText('0000000000');
  await expect(details).toContainText('Учебный адрес, дом 0');
  await expect(details).toContainText('buyer@example.com');
});

test('пять будущих этапов продолжают шкалу во всех четырёх сценариях', async ({ page }) => {
  await page.goto('./');
  const menu = page.getByRole('group', { name: 'Этап обработки заявки' });
  const steps = page.getByRole('list', { name: 'Этапы заявки' });
  const upcoming = steps.getByRole('listitem').filter({ hasText: '(ожидается)' });
  const labels = ['Счёт оплачен', 'Сборка заказа', 'Готов к отгрузке', 'В доставке', 'Получен'];

  for (const stage of [
    'Заявка получена',
    'Подбираем товары',
    'Предложение частично готово',
    'Предложение готово',
  ]) {
    await page.getByRole('button', { name: 'Демо-режим' }).click();
    await expect(menu.getByRole('button')).toHaveCount(4);
    await menu.getByRole('button', { name: stage }).click();
    await expect(steps.locator('[aria-current="step"]')).toBeVisible();
    await expect(upcoming).toHaveText(labels.map((label) => `${label} (ожидается)`));
    await expect(steps.locator('[aria-current="step"] ~ li')).toContainText(labels);
    await expect(steps.getByRole('button')).toHaveCount(0);
  }

  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '10 из 10');
  await expect(page.locator('app-order-summary')).toContainText('Не оплачен');
});

test('этапы доступны с клавиатуры, в том числе на узком экране', async ({ page }) => {
  await page.goto('./?scenario=unknown');
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '9');
  const toggle = page.getByRole('button', { name: 'Этапы' });
  if (page.viewportSize()!.width < 960) {
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }
  await expect(page.locator('[aria-current="step"]')).toContainText('Подобрали 9 из 10');
  await expect(page.getByRole('list', { name: 'Этапы заявки' }).getByRole('listitem')).toHaveCount(
    9,
  );
  const demo = page.getByRole('button', { name: 'Демо-режим' });
  await demo.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Предложение готово' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(demo).toBeFocused();
});

test('в низком окне можно прокрутить меню и выбрать последний этап', async ({ page, isMobile }) => {
  await page.setViewportSize(isMobile ? { width: 568, height: 220 } : { width: 932, height: 260 });
  await page.goto('./?scenario=received');
  const toggle = page.getByRole('button', { name: 'Демо-режим' });
  const menu = page.getByRole('group', { name: 'Этап обработки заявки' });
  const last = menu.getByRole('button', { name: 'Предложение готово' });
  if (isMobile) {
    await toggle.tap();
  } else {
    await toggle.click();
  }
  await expect(menu).toBeInViewport({ ratio: 1 });
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport({ ratio: 1 });
  if (isMobile) {
    await last.tap();
  } else {
    await last.click();
  }
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/scenario=ready/);
  await expect(page.getByRole('link', { name: 'Скачать счёт' })).toBeVisible();
});

test('смена этапа сбрасывает фильтр и обновляет сумму и доступность счёта', async ({ page }) => {
  await page.goto('./');
  const items = page.locator('app-order-items');
  const rows = items.getByRole('listitem');
  const placeholders = rows.locator('img[src="products/awaiting.svg"]');
  const photos = rows.locator('img[src$=".webp"]');
  const invoice = page.getByRole('link', { name: 'Скачать счёт' });
  await items.getByRole('button', { name: 'Подобрано' }).click();
  await expect(rows).toHaveCount(9);
  await items.getByRole('button', { name: 'В подборе' }).click();
  await expect(rows).toHaveCount(1);

  await selectScenario(page, 'Заявка получена');
  await expect(items.getByRole('heading', { name: /Все 10/ })).toBeVisible();
  await expect(items.getByRole('button')).toHaveCount(0);
  await expect(rows).toHaveCount(10);
  await expect(placeholders).toHaveCount(10);
  await expect(rows.getByRole('heading')).toHaveCount(10);
  await expect(rows.filter({ hasText: /\d+\s*шт\./ })).toHaveCount(10);
  await expect(items).not.toContainText(/Подбор ещё не начался|срок отгрузки|₽/);
  await expect(page.getByText('После подбора покажем цены и сроки отгрузки.')).toBeVisible();
  await expect(invoice).toHaveCount(0);

  await selectScenario(page, 'Подбираем товары');
  await expect(page.locator('[aria-current="step"] + li')).toHaveText(
    'Счёт на часть товаров готов',
  );
  await expect(items.getByRole('button', { name: 'Все' })).toHaveAttribute('aria-pressed', 'true');
  await expect(placeholders).toHaveCount(6);
  await expect(photos).toHaveCount(4);
  await expect(rows.filter({ hasText: 'В заявке:' })).toHaveCount(4);
  await expect(page.locator('body')).toContainText('54 734 ₽');
  await expect(invoice).toHaveCount(0);

  await selectScenario(page, 'Предложение частично готово');
  await expect(placeholders).toHaveCount(1);
  await expect(photos).toHaveCount(9);
  await expect(invoice).toBeVisible();
  await selectScenario(page, 'Предложение готово');
  await expect(photos).toHaveCount(10);
  await expect(placeholders).toHaveCount(0);
  await expect(rows.filter({ hasText: 'В заявке:' })).toHaveCount(10);
  await expect(page.locator('body')).toContainText('137 706 ₽');
  await expect(items.getByRole('heading', { name: /Все 10/ })).toBeVisible();
  await expect(items.getByRole('button')).toHaveCount(0);

  await selectScenario(page, 'Предложение частично готово');
  await items.getByRole('button', { name: 'В подборе' }).click();
  await expect(rows).toHaveCount(1);
  await items.getByRole('button', { name: 'Подобрано' }).click();
  await expect(rows).toHaveCount(9);
});

// Контрольные суммы проверенных счетов. Случайная замена файла в public должна сломать тест.
for (const [url, filename, digest] of [
  ['./', 'invoice-demo.pdf', 'a359dce3f50e8ac96a4056d4bc1d837fc878735fe49a84e9b93747944e87de14'],
  [
    './?scenario=ready',
    'invoice-final.pdf',
    '93c976be980c0fea821db80cf3e8fe0739430b013e5021fbf2911395a91529c6',
  ],
]) {
  test(`скачанный счёт соответствует ${filename}`, async ({ page }) => {
    await page.goto(url);
    const pendingDownload = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Скачать счёт' }).click();
    const download = await pendingDownload;
    const actual = await readFile(await download.path());
    expect(download.suggestedFilename()).toBe(filename);
    expect(createHash('sha256').update(actual).digest('hex')).toBe(digest);
  });
}

test('изменение количества скрывает устаревший PDF, но сохраняет предложение', async ({ page }) => {
  const data = structuredClone(fixture);
  data.items.find((item) => item.id === 10)!.quantity = 5;
  await page.route('**/data/order.json*', (route) => route.fulfill({ json: data }));
  await page.goto('./?scenario=ready');
  await expect(page.getByRole('heading', { name: 'Счёт требует обновления' })).toBeVisible();
  await expect(page.locator('body')).toContainText('139 186 ₽');
  await expect(page.locator('app-order-items').getByRole('listitem')).toHaveCount(10);
  await expect(page.locator('a[download]')).toHaveCount(0);
  await expect(page.locator('app-order-progress')).not.toContainText('скачайте');
});

test('при ошибке данных счёт недоступен, повторная загрузка восстанавливает заявку', async ({
  page,
}) => {
  await page.route('**/data/order.json*', (route) => route.fulfill({ json: {} }), { times: 1 });
  await page.goto('./');
  const retry = page.getByRole('button', { name: 'Повторить' });
  await expect(retry).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('Не удалось проверить данные заявки');
  await expect(page.locator('a[download]')).toHaveCount(0);
  await retry.click();
  await expect(page.getByRole('link', { name: 'Скачать счёт' })).toBeVisible();
  await expect(retry).toHaveCount(0);
});

test('сбой сети и отказ сервера дают разные подсказки и допускают повторный запрос', async ({
  page,
}) => {
  let requests = 0;
  await page.route(
    '**/data/order.json*',
    (route) =>
      ++requests === 1 ? route.abort('internetdisconnected') : route.fulfill({ status: 503 }),
    { times: 2 },
  );
  await page.goto('./');
  const alert = page.getByRole('alert');
  const retry = page.getByRole('button', { name: 'Повторить' });
  await expect(alert).toContainText('Проверьте подключение');
  await retry.click();
  await expect(alert).toContainText('Заявка сейчас недоступна');
  await expect(page.locator('a[download]')).toHaveCount(0);
  await retry.click();
  await expect(page.getByRole('link', { name: 'Скачать счёт' })).toBeVisible();
});
