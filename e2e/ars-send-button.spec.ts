// The Send button on New message (MSG-COMPOSE), the ARS front end's own addition. It is the same action as the
// Send key: the same question with the same words, the same calls to the core, the same refusal or wait under
// radio silence (EMCON). A click never answers the question with yes; only the keyboard's y does. A double
// click sends one time only. Against the stub core, with real clicks and real keys of the browser.
import { expect, test, type Page } from '@playwright/test';
import { openStub, stubCalls } from './helpers';

const CALL = 'QQ9AAA2'; // an invented call, not a station's

type Stub = { __galeStub: { core: { calls: { cmd: string }[] } } };
const calls = (page: Page) => page.evaluate(() => (window as unknown as Stub).__galeStub.core.calls.map((c) => c.cmd).filter((c) => /^(compose_send|key_|outbox_|emcon)/.test(c)));

async function fill(page: Page): Promise<void> {
  await page.keyboard.press('F2');
  await expect(page.getByTestId('screen-id')).toHaveText('MSG-COMPOSE');
  await expect(page.getByTestId('shown-routing')).toBeVisible();
  await page.getByTestId('f-to_station').fill(CALL);
  await page.getByTestId('f-subject').fill('BUTTON TEST');
  await page.getByTestId('f-text').fill('ONE LINE');
}

const byKey = async (page: Page) => { await page.getByTestId('f-text').focus(); await page.keyboard.press('Control+Enter'); };
const byButton = async (page: Page) => { await page.getByTestId('compose-send-button').click(); };

/** What the operator is shown and what the core was asked, once the send has settled. */
async function outcome(page: Page, emcon: 'released' | 'as-started', send: (p: Page) => Promise<void>) {
  await openStub(page, '', emcon);
  await fill(page);
  await send(page);
  const q = page.getByTestId('confirm');
  const help = page.getByTestId('help-line');
  await expect.poll(async () => (await q.count()) > 0 || /\S/.test((await help.textContent()) ?? ''), { timeout: 10_000 }).toBe(true);
  await page.waitForTimeout(1500); // a wait for the core settles into its question or its sentence
  const open = (await q.count()) > 0;
  return {
    open,
    question: open ? await q.innerText() : '',
    help: open ? '' : await help.innerText(),
    calls: await calls(page),
  };
}

test('the Send button asks the same question as the Send key, with the same calls to the core', async ({ page }) => {
  const key = await outcome(page, 'released', byKey);
  const button = await outcome(page, 'released', byButton);
  expect(key.open).toBe(true);
  expect(button).toEqual(key);
});

test('under radio silence (EMCON) the Send button gives what the Send key gives, and nothing is keyed', async ({ page }) => {
  const key = await outcome(page, 'as-started', byKey);
  const button = await outcome(page, 'as-started', byButton);
  expect(button).toEqual(key);
  expect(button.calls.filter((c) => c === 'key_confirm')).toEqual([]);
});

test('a click does not answer the question with yes; the y on the keyboard does', async ({ page }) => {
  await openStub(page);
  await fill(page);
  await byButton(page);
  const q = page.getByTestId('confirm');
  await expect(q).toBeFocused();
  await page.waitForTimeout(400); // the panel is armed
  const before = await calls(page);
  // Clicks: on Yes, on the question's own words, on the Send button again and on the screen behind.
  await page.getByTestId('confirm-yes').click();
  await page.getByTestId('confirm-question').click();
  await page.getByTestId('compose-send-button').click({ force: true });
  await page.getByTestId('title-bar').click({ force: true });
  await page.waitForTimeout(300);
  await expect(q).toBeVisible();
  expect(await calls(page)).toEqual(before);
  expect(await stubCalls(page, 'key_confirm')).toBe(0);
  // The keyboard's y.
  await q.focus();
  await page.keyboard.press('y');
  await expect(q).toHaveCount(0);
  await expect.poll(() => stubCalls(page, 'key_confirm')).toBe(1);
});

test('a double click on the Send button sends one time only', async ({ page }) => {
  await openStub(page);
  await fill(page);
  await page.getByTestId('compose-send-button').dblclick();
  await expect(page.getByTestId('confirm')).toBeFocused();
  await page.waitForTimeout(800);
  expect(await stubCalls(page, 'compose_send')).toBe(1);
  await expect(page.getByTestId('confirm')).toHaveCount(1);
});
