// Start's Call under faults, with the browser's real keys and clicks, against the stub core (mARScom-web-ARS#4,
// its independent check of 2027-01-01). Both cases are the faults of mARScom-web#70 on the ALE call. They fail on
// mARScom-web 232565e9 (candidate 13) and are to pass once the web code of candidate 14 is joined:
//   1. The answer to the y is lost: the screen says that the result is not known, never "not placed".
//   2. F11 while the y is in work: radio silence (EMCON) goes on, with one request to the core.
import { expect, test, type Page } from '@playwright/test';
import { openStub, stubCalls } from './helpers';
import { words } from './sheet';

type Stub = { __galeStub: { core: { calls: { cmd: string; on?: string; confirm?: string }[]; status(): { emcon: boolean }; handle(r: { cmd: string }): { calls?: { to: string; state: string }[] } }; muteReplies: boolean; muteMs: number | null; muteCmds: string[]; latencyMs: number } };

/** Pick the first station heard, open its Call box, type a text and ask: the question is open and armed. */
async function question(page: Page): Promise<string> {
  await openStub(page);
  await expect(page.getByTestId('screen-MAIN')).toBeVisible();
  const row = page.getByTestId('contact').first();
  await row.click();
  const to = (await page.getByTestId('main-station-picked').innerText()).trim();
  await page.getByTestId('main-station-call').click();
  await page.getByTestId('main-call-text').fill('QRV');
  await page.getByTestId('main-call-ask').click();
  await expect(page.getByTestId('confirm')).toBeFocused();
  await page.waitForTimeout(600);
  expect(await stubCalls(page, 'ale_call_prepare')).toBe(1);
  expect(await stubCalls(page, 'ale_call_confirm')).toBe(0);
  return to;
}

test('the answer to the y is lost: the result is not known, and the screen never says "not placed"', async ({ page }) => {
  const to = await question(page);
  await page.evaluate(() => { const s = (window as unknown as Stub).__galeStub; s.muteReplies = true; s.muteMs = 800; s.muteCmds = ['ale_call_confirm']; });
  await page.keyboard.press('y');
  await expect(page.getByTestId('confirm')).toHaveCount(0, { timeout: 10_000 });
  const help = page.getByTestId('help-line');
  await expect(help).not.toHaveText('', { timeout: 10_000 });
  await page.waitForTimeout(1500);
  // The core took the y: the call is placed there, whatever the screen heard.
  expect(await stubCalls(page, 'ale_call_confirm')).toBe(1);
  const placed = await page.evaluate(() => (window as unknown as Stub).__galeStub.core.handle({ cmd: 'ale_calls' }).calls ?? []);
  expect(placed.some((c) => c.to === to)).toBe(true);
  // So "not placed" is false, in the sheet's own words for it up to the reason.
  const notPlaced = words('ale.not-placed', { to, why: '\u0000' }).split('\u0000')[0];
  await expect(help).not.toContainText(notPlaced);
  // And the screen says that it does not know: the entry that mARScom-web gives for it from candidate 14 on.
  const notKnown = words('ale.not-known', { to, why: '\u0000' }).split('\u0000')[0];
  expect(notKnown, 'the sheet has no entry ale.not-known yet: it comes with the web code of candidate 14').not.toMatch(/ale\.not-known|^$/);
  await expect(help).toContainText(notKnown);
});

test('F11 while the y is in work: radio silence goes on, with one request to the core', async ({ page }) => {
  await question(page);
  const emconOn = () => page.evaluate(() => (window as unknown as Stub).__galeStub.core.calls.filter((c) => c.cmd === 'emcon' && c.on === 'Y').length);
  expect(await emconOn()).toBe(0);
  await page.evaluate(() => { (window as unknown as Stub).__galeStub.latencyMs = 1500; });
  await page.keyboard.press('y');
  await page.waitForTimeout(200);
  await page.keyboard.press('F11');
  await page.waitForTimeout(6000);
  await page.evaluate(() => { (window as unknown as Stub).__galeStub.latencyMs = 5; });
  await page.waitForTimeout(1500);
  expect(await emconOn()).toBe(1);
  expect(await page.evaluate(() => (window as unknown as Stub).__galeStub.core.status().emcon)).toBe(true);
});
