// The Start's Call under faults of the link to the core (mARScom-web-ARS#4, its independent check of 2027-01-01).
// Against the stub core: nothing keys. The keyboard's y is given as trusted here (jsdom's keys never are); the
// rules stay judgeKey's own, and the browser's real keys are pressed in e2e/ars-call-faults.spec.ts.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import { StubCore, StubTransport } from '../../core/stub';
import { t } from '../../sheet';
import { forgetRemembered } from '../msg/MsgList';

vi.mock('../../confirm/protected', async (orig) => {
  const real = await orig<typeof import('../../confirm/protected')>();
  const trusted = (e: import('../../confirm/protected').KeyLike) => ({
    key: e.key, isTrusted: true, repeat: e.repeat, isComposing: e.isComposing, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, timeStamp: performance.now(),
  });
  return { ...real, judgeKey: (e: import('../../confirm/protected').KeyLike, at: number) => real.judgeKey(trusted(e), at) };
});

afterEach(() => {
  cleanup();
  forgetRemembered();
});

const pause = (ms: number) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });

interface Seen { cmd: string; id: string; channel?: string; questions: number }

/**
 * A station heard on HEARD-1, and a controller that offers its own choice by LQA but has no ranking for the
 * station: Start's Call then cancels its first prepare and prepares again on HEARD-1 (confirm/controller.ts).
 * Every ale_call_* request is noted with the number of questions on the screen at that moment.
 */
async function unrankedStart(transport: (core: StubCore) => StubTransport) {
  const core = new StubCore();
  core.emcon = false;
  const heard = core.handle({ cmd: 'heard_stations', limit: 200 });
  const service = String((heard.stations as Record<string, unknown>[])[0].service);
  expect(core.handle({ cmd: 'channel_put', name: 'HEARD-1', service }).ok).toBe(true);
  const handle = core.handle.bind(core);
  const seen: Seen[] = [];
  core.handle = (request) => {
    let reply = handle(request);
    if (request.cmd === 'heard_stations' && Array.isArray(reply.stations))
      reply = { ...reply, stations: (reply.stations as Record<string, unknown>[]).map((x, i) => (i === 0 ? { ...x, last_channel: 'HEARD-1' } : x)) };
    if (request.cmd === 'ale_calls' && reply.ok) reply = { ...reply, ale: { ...(reply.ale as object), lqa_select: true } };
    if (request.cmd === 'ale_call_prepare' && reply.ok && request.lqa_select)
      reply = { ...reply, confirm: { ...(reply.confirm as object), lqa_select: true, lqa_ranked: false } };
    if (String(request.cmd).startsWith('ale_call_'))
      seen.push({ cmd: String(request.cmd), id: String(reply.prepare_id ?? request.prepare_id ?? ''), channel: request.channel as string | undefined, questions: document.querySelectorAll('[data-testid="confirm"]').length });
    return reply;
  };
  const link = transport(core);
  render(<App transport={link} initial={{ screen: 'MAIN' }} />);
  await waitFor(() => expect(screen.getAllByTestId('contact').length).toBeGreaterThan(0));
  await waitFor(() => expect(core.calls.some((x) => x.cmd === 'ale_calls')).toBe(true));
  await pause(200);
  fireEvent.keyDown(window, { key: 'PageDown' });
  await screen.findByTestId('main-station-picked');
  fireEvent.keyDown(window, { key: 'C', shiftKey: true });
  await screen.findByTestId('main-call-box');
  fireEvent.change(screen.getByTestId('main-call-text'), { target: { value: 'QSL' } });
  return { core, seen, link, handle };
}

describe('Start\'s Call when the station has no LQA ranking: the second prepare', () => {
  it('one question only, for the second dialog; a y during the prepares answers nothing; the y confirms the second id and the first is dead', async () => {
    const { core, seen, handle } = await unrankedStart((c) => new StubTransport(c, 40));
    fireEvent.click(screen.getByTestId('main-call-ask'));
    for (let i = 0; i < 12 && !screen.queryByTestId('confirm'); i++) {
      fireEvent.keyDown(document.activeElement ?? window, { key: 'y' });
      fireEvent.keyDown(window, { key: 'y' });
      await pause(15);
    }
    const q = await screen.findByTestId('confirm');
    expect(seen.map((x) => x.cmd)).toEqual(['ale_call_prepare', 'ale_call_cancel', 'ale_call_prepare']);
    expect(seen.map((x) => x.questions)).toEqual([0, 0, 0]);
    const [first, cancel, second] = seen;
    expect(cancel.id).toBe(first.id);
    expect(second.id).not.toBe(first.id);
    expect(second.channel).toBe('HEARD-1');
    expect(screen.getAllByTestId('confirm')).toHaveLength(1);
    expect(q.textContent).toContain('HEARD-1');
    expect(q.textContent).toContain(t('ale.confirm-heard'));
    expect(handle({ cmd: 'ale_call_confirm', prepare_id: first.id, confirm: 'Y' }).ok).toBe(false);
    await pause(700);
    fireEvent.keyDown(q, { key: 'y' });
    await waitFor(() => expect(seen.some((x) => x.cmd === 'ale_call_confirm')).toBe(true));
    await pause(300);
    const confirms = seen.filter((x) => x.cmd === 'ale_call_confirm');
    expect(confirms).toHaveLength(1);
    expect(confirms[0].id).toBe(second.id);
    expect(core.ale.sent).toHaveLength(1);
    expect(core.ale.sent[0]).toMatchObject({ channel: 'HEARD-1', amd: 'QSL' });
  });

  it('the cancel of the first prepare is lost: still one question only, for the second dialog, with its channel; no call without its own y', async () => {
    const { core, seen, link, handle } = await unrankedStart((c) => new StubTransport(c, 5));
    link.muteReplies = true;
    link.muteMs = 400;
    link.muteCmds = ['ale_call_cancel'];
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await pause(1500);
    // Whatever the screen does with the lost answer, it never shows two questions and never confirms by itself.
    expect(seen.every((x) => x.questions <= 1)).toBe(true);
    expect(seen.filter((x) => x.cmd === 'ale_call_confirm')).toEqual([]);
    expect(core.ale.sent).toEqual([]);
    const prepared = seen.filter((x) => x.cmd === 'ale_call_prepare');
    const q = screen.queryByTestId('confirm');
    if (!q) {
      // No question: the screen must say so, and nothing may stay prepared for a y.
      expect(screen.getByTestId('help-line').textContent).not.toBe('');
      for (const x of prepared) expect(handle({ cmd: 'ale_call_confirm', prepare_id: x.id, confirm: 'Y' }).ok).toBe(false);
      return;
    }
    // A question: it is the one for the last prepare, it names that prepare's channel, and the first dialog is dead.
    const last = prepared[prepared.length - 1];
    expect(screen.getAllByTestId('confirm')).toHaveLength(1);
    expect(last.channel).toBe('HEARD-1');
    expect(q.textContent).toContain('HEARD-1');
    expect(handle({ cmd: 'ale_call_confirm', prepare_id: prepared[0].id, confirm: 'Y' }).ok).toBe(false);
    link.muteReplies = false;
    await pause(700);
    fireEvent.keyDown(q, { key: 'y' });
    await waitFor(() => expect(seen.some((x) => x.cmd === 'ale_call_confirm')).toBe(true));
    await pause(300);
    const confirms = seen.filter((x) => x.cmd === 'ale_call_confirm');
    expect(confirms).toHaveLength(1);
    expect(confirms[0].id).toBe(last.id);
    expect(core.ale.sent).toHaveLength(1);
    expect(core.ale.sent[0]).toMatchObject({ channel: 'HEARD-1' });
  });
});

describe('Start\'s Call with a text of spaces only', () => {
  it('the operator gets a word about it, or the text is refused: never a silent call with no text', async () => {
    const core = new StubCore();
    core.emcon = false;
    render(<App transport={new StubTransport(core, 0)} initial={{ screen: 'MAIN' }} />);
    await waitFor(() => expect(screen.getAllByTestId('contact').length).toBeGreaterThan(0));
    await waitFor(() => expect(screen.getByTestId('main-services').textContent).not.toBe(''));
    fireEvent.keyDown(window, { key: 'PageDown' });
    await screen.findByTestId('main-station-picked');
    fireEvent.keyDown(window, { key: 'C', shiftKey: true });
    await screen.findByTestId('main-call-box');
    fireEvent.change(screen.getByTestId('main-call-text'), { target: { value: '   ' } });
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await pause(600);
    const prepares = core.calls.filter((x) => x.cmd === 'ale_call_prepare');
    const q = screen.queryByTestId('confirm');
    if (!q) {
      // Refused before any question: nothing was asked of the core, the box stays, and the screen says why.
      expect(prepares).toEqual([]);
      expect(screen.getByTestId('main-call-box')).toBeTruthy();
      expect(screen.getByTestId('help-line').textContent).not.toBe('');
      return;
    }
    // Asked as a call with no text: the question itself must say that no short text goes with the call.
    expect(prepares).toHaveLength(1);
    expect(prepares[0]).not.toHaveProperty('amd');
    const said = [...q.querySelectorAll('[data-text-id]')].map((e) => e.getAttribute('data-text-id') ?? '');
    expect(said.some((id) => /amd|text/i.test(id) && !/^book-ale-call\.|^ale\.confirm-line$/.test(id))).toBe(true);
  });
});
