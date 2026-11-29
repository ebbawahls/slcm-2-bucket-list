import { test, expect } from '@playwright/test';

async function addTask(page, title, description) {
  await page.getByPlaceholder('Titel').fill(title);
  await page.getByPlaceholder('Beskrivning').fill(description);
  await page.getByRole('button', { name: 'Lägg till' }).click();
}

test('skapa en uppgift', async ({ page }) => {
  await page.goto('/');
  await addTask(page, 'Se norrsken', 'Åka till Abisko');

  await expect(page.getByText('Se norrsken')).toBeVisible();
});

test('slutföra en uppgift', async ({ page }) => {
  await page.goto('/');
  await addTask(page, 'Hoppa fallskärm', 'Tandemhopp');

  await page.getByRole('button', { name: 'Slutförd' }).click();

  await expect(page.locator('.status')).toHaveText('Slutförd');
});

test('ta bort en uppgift', async ({ page }) => {
  await page.goto('/');
  await addTask(page, 'Resa till Japan', 'Se körsbärsblom');

  await page.getByRole('button', { name: 'Ta bort' }).click();

  await expect(page.getByText('Resa till Japan')).toHaveCount(0);
});

test('uppgifter finns kvar efter siduppdatering', async ({ page }) => {
  await page.goto('/');
  await addTask(page, 'Lära mig surfa', 'Kurs i Portugal');
  await expect(page.getByText('Lära mig surfa')).toBeVisible();

  await page.reload();

  await expect(page.getByText('Lära mig surfa')).toBeVisible();
});

test('incident: sparning misslyckas och går att återställa', async ({
  page,
}) => {
  await page.goto('/');
  const errorCount = page
    .locator('.stat')
    .filter({ hasText: 'Antal fel' })
    .locator('.stat-number');

  await page.getByRole('button', { name: 'Simulera incident' }).click();
  await addTask(page, 'Bestiga Kebnekaise', 'Sydtoppen');

  await expect(errorCount).toHaveText('1');
  await expect(page.locator('.task')).toHaveCount(0);

  await page.getByRole('button', { name: 'Stoppa incident' }).click();
  await page.getByRole('button', { name: 'Lägg till' }).click();

  await expect(page.locator('.task')).toHaveCount(1);
  await expect(errorCount).toHaveText('1');
  await expect(page.getByPlaceholder('Titel')).toHaveValue('');
});
