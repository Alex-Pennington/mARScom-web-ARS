// Start's Call button (the ham's way to the ALE call with a short text; BOOK l is the other). A station
// you can hear is picked from the list (PageDown, PageUp or a click); Call (Shift+C, or the button) opens a
// box for the optional short text (AMD); Enter, or the Ask button, opens BOOK l's own question
// (settings/Book.tsx aleCallSpec, confirm/controller.ts), and only the keyboard y places the call.
// Against the stub core: nothing keys.
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../App';
import { AMD_MAX } from '../../core/ale';
import { StubCore, StubTransport } from '../../core/stub';
import { t } from '../../sheet';
import { forgetRemembered } from '../msg/MsgList';

afterEach(() => {
  cleanup();
  forgetRemembered();
});

const TEXT = 'ARE YOU ON FOR THE NET TONIGHT';
const prepares = (core: StubCore) => core.calls.filter((x) => x.cmd === 'ale_call_prepare');

async function start(core = new StubCore()) {
  core.emcon = false;
  render(<App transport={new StubTransport(core, 0)} initial={{ screen: 'MAIN' }} />);
  await waitFor(() => expect(screen.getAllByTestId('contact').length).toBeGreaterThan(0));
  await waitFor(() => expect(screen.getByTestId('main-services').textContent).not.toBe(''));
  return core;
}

/** Pick the first station and open its Call box; gives the station's address. */
async function openBox() {
  fireEvent.keyDown(window, { key: 'PageDown' });
  const to = (await screen.findByTestId('main-station-picked')).textContent!;
  fireEvent.keyDown(window, { key: 'C', shiftKey: true });
  await screen.findByTestId('main-call-box');
  return to;
}

describe('Start: call a station you can hear, with a short text', () => {
  it('nothing picked: a hint, and Call says to pick first; a click picks too', async () => {
    const core = await start();
    expect(screen.getByTestId('main-station-hint').textContent).toBe(t('ham-station.hint'));
    fireEvent.keyDown(window, { key: 'C', shiftKey: true });
    expect(screen.queryByTestId('main-call-box')).toBeNull();
    const rows = screen.getAllByTestId('contact');
    fireEvent.click(rows[rows.length - 1]);
    expect(screen.getByTestId('main-station-picked').textContent).toBe(rows[rows.length - 1].getAttribute('data-id'));
    expect(prepares(core)).toEqual([]);
  });

  it('pick, Call, type, Enter: the question shows the station and the text; nothing goes before the y', async () => {
    const core = await start();
    const to = await openBox();
    expect(screen.getByTestId('main-call-box-title').textContent).toBe(t('main-call-box.title', { to }));
    const input = screen.getByTestId('main-call-text');
    fireEvent.change(input, { target: { value: TEXT.toLowerCase() } });
    expect(screen.getByTestId('main-call-text-count').textContent).toBe(t('book-ale-text.count', { n: TEXT.length, max: AMD_MAX }));
    expect(prepares(core)).toEqual([]);
    fireEvent.keyDown(input, { key: 'Enter' });
    await waitFor(() => expect(screen.getByTestId('confirm').textContent).toContain(t('ale.confirm-amd', { text: TEXT })));
    expect(screen.getByTestId('confirm').textContent).toContain(t('book-ale-call.ask', { to }));
    expect(prepares(core).at(-1)).toMatchObject({ to, amd: TEXT });
    expect(screen.queryByTestId('main-call-box')).toBeNull();
    expect(core.ale.sent).toEqual([]);
  });

  it('the Call and Ask buttons do the same, and neither answers the question; with no text no amd is sent', async () => {
    const core = await start();
    fireEvent.keyDown(window, { key: 'PageDown' });
    fireEvent.click(await screen.findByTestId('main-station-call'));
    await screen.findByTestId('main-call-box');
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await screen.findByTestId('confirm');
    expect(prepares(core)).toHaveLength(1);
    expect(prepares(core)[0]).not.toHaveProperty('amd');
    expect(core.calls.some((x) => x.cmd === 'ale_call_confirm')).toBe(false);
    expect(core.ale.sent).toEqual([]);
  });

  it('Esc closes the box and asks nothing; a text too long is refused before any question and the box stays', async () => {
    const core = await start();
    await openBox();
    const input = screen.getByTestId('main-call-text');
    fireEvent.change(input, { target: { value: 'X'.repeat(AMD_MAX + 1) } });
    fireEvent.keyDown(input, { key: 'Enter' });
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    expect(screen.queryByTestId('confirm')).toBeNull();
    expect(screen.getByTestId('main-call-box')).toBeTruthy();
    fireEvent.change(input, { target: { value: 'TILDE ~' } });
    fireEvent.click(screen.getByTestId('main-call-ask'));
    expect(screen.queryByTestId('confirm')).toBeNull();
    fireEvent.click(screen.getByTestId('main-call-close'));
    expect(screen.queryByTestId('main-call-box')).toBeNull();
    expect(prepares(core)).toEqual([]);
  });

  /** The first station heard, as the core gives it, with its last channel set. */
  const heardOn = (core: StubCore, channel: string) => {
    const handle = core.handle.bind(core);
    core.handle = (request) => {
      const reply = handle(request);
      if (request.cmd !== 'heard_stations' || !Array.isArray(reply.stations)) return reply;
      return { ...reply, stations: (reply.stations as Record<string, unknown>[]).map((x, i) => (i === 0 ? { ...x, last_channel: channel } : x)) };
    };
  };
  const firstService = async (core: StubCore) => {
    const r = core.handle({ cmd: 'heard_stations', limit: 200 });
    return String((r.stations as Record<string, unknown>[])[0].service);
  };

  /** A controller that offers its own choice by LQA (ale_calls.ale.lqa_select), ranked for the station or not. */
  const offersLqa = (core: StubCore, ranked: boolean) => {
    const handle = core.handle.bind(core);
    core.handle = (request) => {
      const reply = handle(request);
      if (request.cmd === 'ale_calls' && reply.ok) return { ...reply, ale: { ...(reply.ale as object), lqa_select: true } };
      // The core's summary names the choice (api_ale.cpp prepare_reply: lqa_select, lqa_ranked); the practice core's does not.
      if (request.cmd === 'ale_call_prepare' && reply.ok && request.lqa_select)
        return { ...reply, confirm: { ...(reply.confirm as object), lqa_select: true, lqa_ranked: ranked } };
      return reply;
    };
  };
  const startLqa = async (core: StubCore) => {
    await start(core);
    await waitFor(() => expect(core.calls.some((x) => x.cmd === 'ale_calls')).toBe(true));
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
  };
  const withHeardChannel = async (core: StubCore) => {
    expect(core.handle({ cmd: 'channel_put', name: 'HEARD-1', service: await firstService(core) }).ok).toBe(true);
    heardOn(core, 'HEARD-1');
  };

  it('best channel first (141B A.5.4.5): the controller picks by LQA, with the short text; its ranked channel is the one asked', async () => {
    const core = new StubCore();
    await withHeardChannel(core);
    offersLqa(core, true);
    await startLqa(core);
    const to = await openBox();
    expect(screen.getByTestId('main-call-box-where').getAttribute('data-text-id')).toBe('main-call-box.where-lqa-heard');
    fireEvent.change(screen.getByTestId('main-call-text'), { target: { value: 'QSL' } });
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await waitFor(() => expect(screen.getByTestId('confirm').textContent).toContain(t('ale.confirm-ranked')));
    expect(prepares(core)).toHaveLength(1);
    expect(prepares(core)[0]).toMatchObject({ to, amd: 'QSL' });
    expect(prepares(core)[0].lqa_select).toBeTruthy();
    expect(prepares(core)[0]).not.toHaveProperty('channel');
    expect(screen.getByTestId('confirm').textContent).toContain(t('ale.confirm-amd', { text: 'QSL' }));
  });

  it('no LQA ranking for the station: the first prepare is cancelled and the call is prepared where it was last heard, before any question', async () => {
    const core = new StubCore();
    await withHeardChannel(core);
    offersLqa(core, false);
    await startLqa(core);
    const to = await openBox();
    fireEvent.change(screen.getByTestId('main-call-text'), { target: { value: 'QSL' } });
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await waitFor(() => expect(screen.getByTestId('confirm').textContent).toContain(t('ale.confirm-heard')));
    const ops = core.calls.filter((x) => x.cmd.startsWith('ale_call_')).map((x) => x.cmd);
    expect(ops).toEqual(['ale_call_prepare', 'ale_call_cancel', 'ale_call_prepare']);
    expect(prepares(core)[1]).toMatchObject({ to, channel: 'HEARD-1', amd: 'QSL' });
    expect(prepares(core)[1]).not.toHaveProperty('lqa_select');
    expect(screen.getByTestId('confirm').textContent).toContain('HEARD-1');
    expect(screen.getByTestId('confirm').textContent).not.toContain(t('ale.confirm-lqa-default'));
    expect(core.ale.sent).toEqual([]);
  });

  it('no ranking and not heard on a channel the service calls on: the radio\'s channel as now, one prepare', async () => {
    const core = new StubCore();
    heardOn(core, 'NOT-A-CHANNEL');
    offersLqa(core, false);
    await startLqa(core);
    await openBox();
    expect(screen.getByTestId('main-call-box-where').getAttribute('data-text-id')).toBe('main-call-box.where-lqa');
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await waitFor(() => expect(screen.getByTestId('confirm').textContent).toContain(t('ale.confirm-lqa-default')));
    expect(prepares(core)).toHaveLength(1);
    expect(prepares(core)[0]).not.toHaveProperty('channel');
  });

  it('a controller that offers no pick by LQA: where it was last heard, else the radio\'s channel as now', async () => {
    const core = new StubCore();
    await withHeardChannel(core);
    await start(core);
    const to = await openBox();
    expect(screen.getByTestId('main-call-box-where').getAttribute('data-text-id')).toBe('main-call-box.where-heard');
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await waitFor(() => expect(screen.getByTestId('confirm').textContent).toContain('HEARD-1'));
    expect(prepares(core)).toHaveLength(1);
    expect(prepares(core)[0]).toMatchObject({ to, channel: 'HEARD-1' });
    expect(prepares(core)[0]).not.toHaveProperty('lqa_select');
    cleanup();

    const plain = new StubCore();
    heardOn(plain, 'NOT-A-CHANNEL');
    await start(plain);
    await openBox();
    expect(screen.getByTestId('main-call-box-where').getAttribute('data-text-id')).toBe('main-call-box.where-now');
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await screen.findByTestId('confirm');
    expect(prepares(plain)[0]).not.toHaveProperty('channel');
    expect(prepares(plain)[0]).not.toHaveProperty('lqa_select');
  });

  it('the ham Start: no menu, readings or screen code on show; Up, Down and Enter work it; F8 gives the station\'s own Start', async () => {
    await start();
    for (const id of ['rail', 'status-strip', 'screen-id', 'layer']) expect(screen.getByTestId(id).hidden, id).toBe(true);
    for (const id of ['main-rx', 'main-signal', 'main-hint-operate', 'head-keys']) expect(screen.queryByTestId(id), id).toBeNull();
    expect(Array.from(screen.getByTestId('fkey-bar').querySelectorAll('button')).map((b) => b.getAttribute('data-testid'))).toEqual(['fkey-F1', 'fkey-F8', 'fkey-F11']);
    expect(screen.getByTestId('help-line').textContent).toBe(t('ham-start.help'));
    expect(screen.getByTestId('main-contacts-title').textContent).toBe(t('main-contacts-title'));
    expect(screen.getByTestId('main-received-title').textContent).toBe(t('ham-came.title'));
    const rows = screen.getAllByTestId('contact');
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(screen.getByTestId('main-station-picked').textContent).toBe(rows[1].getAttribute('data-id'));
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(screen.getByTestId('main-station-picked').textContent).toBe(rows[0].getAttribute('data-id'));
    fireEvent.keyDown(window, { key: 'Enter' });
    await screen.findByTestId('main-call-box');
    fireEvent.click(screen.getByTestId('main-call-close'));
    expect(screen.queryByTestId('main-call-box')).toBeNull();
    fireEvent.keyDown(window, { key: 'F8' });
    await waitFor(() => expect(screen.getByTestId('rail').hidden).toBe(false));
    for (const id of ['status-strip', 'screen-id', 'layer']) expect(screen.getByTestId(id).hidden, id).toBe(false);
    expect(screen.getByTestId('main-rx')).toBeTruthy();
    expect(screen.getByTestId('main-signal')).toBeTruthy();
    expect(screen.queryByTestId('ham-stations')).toBeNull();
  });

  it('the ham Start lists only stations heard: a favourite not heard yet is left out, and stays on the station\'s own Start', async () => {
    await start();
    const rows = () => screen.getAllByTestId('contact').map((r) => r.textContent ?? '');
    expect(rows().some((r) => r.includes('AAM499'))).toBe(false);
    expect(screen.getByTestId('main-contacts').textContent).not.toContain(t('ham-stations.not-heard'));
    fireEvent.keyDown(window, { key: 'F8' });
    await waitFor(() => expect(screen.getByTestId('main-contacts').textContent).toContain('AAM499'));
  });

  it('what the operator needs to transmit safely stays on show: radio silence, the transmit state, a call coming in', async () => {
    const core = new StubCore();
    core.emcon = true;
    core.radio.practice();
    render(<App transport={new StubTransport(core, 0)} initial={{ screen: 'MAIN' }} />);
    await waitFor(() => expect(screen.getByTestId('ham-silence').textContent).toMatch(/^Radio silence is ON/));
    expect(screen.getByTestId('ham-now-silence').textContent).toBe(t('ham-now.silence-on'));
    expect(screen.getByTestId('tx-indicator')).toBeTruthy();
    expect(screen.getByTestId('main-tx-indicator').getAttribute('data-state')).toBe(screen.getByTestId('tx-indicator').getAttribute('data-state'));
    // The practice core has a call to this station coming in.
    await waitFor(() => expect(screen.getByTestId('state-word').getAttribute('data-state')).toBe('Incoming'));
    expect(screen.getByTestId('main-incoming').querySelector('[data-row="inc-call"]')?.textContent).toBe(t('inc-call', { caller: 'AAM492', to: 'AAM491' }));
    cleanup();
    const off = await start();
    expect(screen.queryByTestId('ham-silence')).toBeNull();
    expect(screen.getByTestId('ham-now-silence').textContent).toBe(t('ham-now.silence-off'));
    expect(prepares(off)).toEqual([]);
  });

  it('the header shows the ham\'s own call in an amateur-only station, and the station\'s call otherwise', async () => {
    const core = new StubCore();
    core.radio.worked = new Set(['amateur']);
    core.radio.calls.amateur = ['QQ9AAA1'];
    await start(core);
    await waitFor(() => expect(screen.getByTestId('station').textContent).toBe('QQ9AAA1'));
    cleanup();
    await start();
    expect(screen.getByTestId('station').textContent).toBe('AAM491');
  });

  it('EMCON on: the core refuses, no question opens and nothing is sent', async () => {
    const core = await start();
    core.emcon = true;
    await openBox();
    fireEvent.click(screen.getByTestId('main-call-ask'));
    await waitFor(() => expect(prepares(core)).toHaveLength(1));
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    expect(screen.queryByTestId('confirm')).toBeNull();
    expect(core.ale.sent).toEqual([]);
  });
});
