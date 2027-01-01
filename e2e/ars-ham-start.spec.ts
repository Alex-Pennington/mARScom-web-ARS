// The ham Start, the ARS front end's own Start screen (the Operate layer's MAIN, src/screens/main/HamStart.tsx):
// stations you can hear, a picked station with its Call button, what came in. The station's menu, its strip and
// its panels are out of sight here and on Station setup's Start (F8). Radio silence is said in words whenever it
// is on. Call opens the same question as the Station book's call; a click never answers it with yes. Against the
// stub core, with real clicks and real keys of the browser.
import { expect, test, type Page } from '@playwright/test';
import { expectFrame, openStub, stubCalls } from './helpers';

const start = (page: Page) => page.locator('[data-testid="screen-MAIN"][data-start="ham"]');

test('Start in Operate is the ham Start: no menu, no strip, three F-keys; F8 gives the station\'s own Start', async ({ page }) => {
  await openStub(page);
  await expect(start(page)).toBeVisible();
  await expect(page.getByTestId('rail')).toBeHidden();
  await expect(page.getByTestId('status-strip')).toBeHidden();
  await expect(page.getByTestId('main-contacts')).toBeVisible();
  await expect(page.getByTestId('main-received')).toBeVisible();
  await expect(page.getByTestId('main-station')).toBeVisible();
  for (const f of ['F1', 'F8', 'F11']) await expect(page.getByTestId(`fkey-${f}`)).toBeVisible();
  for (const f of ['F2', 'F3', 'F5', 'F10', 'F12']) await expect(page.getByTestId(`fkey-${f}`)).toHaveCount(0);
  await expectFrame(page);
  await page.keyboard.press('F8');
  await expect(start(page)).toHaveCount(0);
  await expect(page.getByTestId('rail')).toBeVisible();
  await expect(page.getByTestId('status-strip')).toBeVisible();
  await expectFrame(page);
});

test('as started, the ham Start says radio silence is on, and Call sends nothing', async ({ page }) => {
  await openStub(page, '', 'as-started');
  await expect(page.getByTestId('ham-silence')).toBeVisible();
  await expect(page.getByTestId('ham-now-silence')).toHaveAttribute('data-text-id', 'ham-now.silence-on');
  await page.getByTestId('contact').first().click();
  await page.getByTestId('main-station-call').click();
  await page.getByTestId('main-call-ask').click();
  await page.waitForTimeout(1500);
  expect(await stubCalls(page, 'ale_call_confirm')).toBe(0);
  await expect(page.getByTestId('confirm')).toHaveCount(0);
});

test('pick a station, Call with a short text: the question shows the text; a click is not a yes; n cancels', async ({ page }) => {
  await openStub(page);
  await expect(page.getByTestId('ham-silence')).toHaveCount(0);
  await page.getByTestId('contact').first().click();
  const to = (await page.getByTestId('main-station-picked').textContent()) ?? '';
  expect(to).not.toBe('');
  await page.getByTestId('main-station-call').click();
  await page.getByTestId('main-call-text').fill('qsl 73');
  await page.getByTestId('main-call-ask').dblclick(); // a double click asks one time
  const q = page.getByTestId('confirm');
  await expect(q).toBeVisible();
  await expect(q).toContainText(to);
  await expect(q).toContainText('QSL 73');
  expect(await stubCalls(page, 'ale_call_prepare')).toBe(1);
  await page.waitForTimeout(400);
  await page.getByTestId('confirm-yes').click();
  expect(await stubCalls(page, 'ale_call_confirm')).toBe(0);
  await page.keyboard.press('n');
  await expect(q).toHaveCount(0);
  await expect.poll(() => stubCalls(page, 'ale_call_cancel')).toBe(1); // the cancel goes as the question closes
  expect(await stubCalls(page, 'ale_call_confirm')).toBe(0);
});
