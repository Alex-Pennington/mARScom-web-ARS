import { expect, type Page } from '@playwright/test';
import { QUESTION_SETTLE_MS } from '../src/keys';
import { layoutOf } from '../src/sheet';
import { key, pinnedQuery, words } from './sheet';

/**
 * Open gale-web on the stub core (dev server, ?stub=1). The stub starts as a station does, in EMCON, so most tests
 * need it released first: `emcon: 'released'` (the default) does it as the operator does. 'as-started' leaves it on.
 */
export async function openStub(page: Page, extra = '', emcon: 'released' | 'as-started' = 'released'): Promise<void> {
  await page.goto(`/?stub=1${extra}${extra.includes('profile=') ? '' : pinnedQuery()}`);
  await expect(page.getByTestId('frame')).toBeVisible();
  // The ham Start's header is the station's own amateur call when that is the one service it sends in.
  await expect(page.getByTestId('station')).toHaveText(extra.includes('services=amateur') ? /^(AAM491|N0CALL)$/ : 'AAM491');
  if (emcon !== 'released') return;
  await releaseEmcon(page);
  // A test counts its own calls only, not the release's.
  await page.evaluate(() => {
    const { core } = (window as unknown as { __galeStub: { core: { calls: unknown[]; expected: unknown[] } } }).__galeStub;
    core.calls.length = core.expected.length = 0;
  });
}

/** Release EMCON on the screens: F11, then a keyboard y to the question. */
export async function releaseEmcon(page: Page): Promise<void> {
  const strip = page.getByTestId('st-emcon');
  await expect(strip).toHaveAttribute('data-text-id', 'strip.emcon-on-restart');
  await page.keyboard.press(key('fkeys', 'emcon').key);
  await yes(page, { id: 'act.emcon.off.ask' });
  await expect(strip).toHaveAttribute('data-text-id', 'strip.emcon-off');
  // Until then MAIN takes a screen letter for a second y and drops it.
  await page.waitForTimeout(QUESTION_SETTLE_MS);
}

/**
 * Open a screen by its rail entry. The rail is on MAIN only (PLAN.md, Phase 7, Frame A), so from another screen go
 * to MAIN first (F10).
 */
export async function openByRail(page: Page, id: string): Promise<void> {
  if ((await page.getByTestId('rail').count()) === 0) {
    await page.keyboard.press('F10');
    await expect(page.getByTestId('rail')).toBeAttached();
  }
  // The ham Start (the Operate layer's Start) draws no rail: the rail is on Station setup's Start. Go there
  // for the click and come back, so the screen opens in the layer the test was in.
  const ham = await onHamStart(page);
  if (ham) await stationStart(page);
  await page.getByTestId(`rail-${id}`).click();
  if (ham) {
    await page.keyboard.press('F8');
    await expect(page.getByTestId('layer')).toHaveAttribute('data-text-id', 'layer.operate');
  }
}

/** The ham Start is on show: the Operate layer's Start (src/screens/main/HamStart.tsx). */
export async function onHamStart(page: Page): Promise<boolean> {
  return (await page.locator('[data-testid="screen-MAIN"][data-start="ham"]').count()) > 0;
}

/** From the ham Start to the station's own Start, with the rail, the strip and the station's panels: F8. */
export async function stationStart(page: Page): Promise<void> {
  await page.keyboard.press('F8');
  await expect(page.getByTestId('layer')).toHaveAttribute('data-text-id', 'layer.station');
  await expect(page.getByTestId('rail')).toBeVisible();
}

/** Calls the stub core answered, by name. */
export async function stubCalls(page: Page, cmd: string): Promise<number> {
  return page.evaluate((c) => {
    const s = (window as unknown as { __galeStub: { core: { calls: { cmd: string }[] } } }).__galeStub;
    return s.core.calls.filter((x) => x.cmd === c).length;
  }, cmd);
}

export const BANDS = ['title-bar', 'rail', 'status-strip', 'fkey-bar'] as const;

export async function expectFrame(page: Page): Promise<void> {
  // The rail is on the screens the sheet's rail-screens names (MAIN only in the new profile; "*" is every screen).
  const rails = layoutOf('rail-screens');
  const screenName = (await page.getByTestId('screen-id').textContent()) ?? '';
  // The ham Start keeps the rail and the strip out of sight: both are on Station setup's Start.
  const ham = await onHamStart(page);
  for (const b of BANDS) {
    if (b === 'rail' && !rails.includes('*') && !rails.includes(screenName)) await expect(page.getByTestId(b)).toHaveCount(0);
    else if (ham && (b === 'rail' || b === 'status-strip')) await expect(page.getByTestId(b)).toBeHidden();
    else await expect(page.getByTestId(b)).toBeVisible();
  }
  // The action bar and help line, or the confirm panel in their place.
  const confirm = await page.getByTestId('confirm').count();
  if (!confirm) {
    await expect(page.getByTestId('action-bar')).toBeVisible();
    await expect(page.getByTestId('help-line')).toBeVisible();
  }
  // Nothing scrolls sideways.
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(sideways).toBe(false);
}

/** A sheet entry and its slots: what a question shows, named by its tag (data-text-id). */
export interface Entry { id: string; slots?: Record<string, string | number> }

/**
 * Answer the open question with a trusted keyboard y, once the panel has armed (300 ms). With an
 * entry, the panel must show it first: an element of the panel names the entry (data-text-id) and
 * shows its words with those slots, in the profile under test. A string or pattern is matched
 * against the panel's text, for a question whose words are the core's.
 */
export async function yes(page: Page, shows?: Entry | RegExp | string): Promise<void> {
  const q = page.getByTestId('confirm');
  await expect(q).toBeFocused();
  if (shows && typeof shows === 'object' && !(shows instanceof RegExp)) {
    await expect(q.locator(`[data-text-id="${shows.id}"]`).first()).toHaveText(words(shows.id, shows.slots));
  } else if (shows) await expect(q).toContainText(shows);
  await page.waitForTimeout(400);
  await page.keyboard.press('y');
  await expect(q).toHaveCount(0);
}

/** The selected row of a W1 list. */
export const selected = (page: Page, list: string) => page.locator(`[data-testid^="${list}-row-"][aria-selected="true"]`);
