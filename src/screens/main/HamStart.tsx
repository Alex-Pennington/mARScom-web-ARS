// The ham Start (mARScom-web-ARS; Alex, 2027-01-01: the ARS front end is its own and is meant to diverge
// from the MARS terminal). The Operate layer's Start shows a ham what matters first: the stations this
// station can hear, the picked station with its Call button (a 2G ALE call with an optional short text,
// AMD), and what came in. Main.tsx reads everything and asks everything; this file only draws.
//
// What the operator needs to transmit safely stays on it: radio silence whenever it is on, a call coming
// in, the transmit state (the title bar's, and here), and the ALE link's lines. The MARS Start, with its
// menu and readings, is Station setup's Start (F8).
import type { ReactNode } from 'react';
import { AMD_MAX, amdOk, amdText } from '../../core/ale';
import { TxIndicator } from '../../frame/parts';
import css from '../../frame/frame.module.css';
import { t, textIdOf, tt } from '../../sheet';
import { agoText, clockText } from '../radio/common';
import type { LinkRow } from './link';
import type { ContactRow, PanelRow, ReceivedRow } from './panels';
import own from './ham.module.css';

export interface CallBox { to: string; service: string; channel: string; lqa: boolean; text: string }

/** Signal bars from a SINAD in dB (0 to 30, MIL-STD-188-141B's LQA range): none, then one to four. */
export function signalBars(sinad: number | null): number {
  if (sinad === null || sinad <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil(sinad / 7.5)));
}

/** How long ago a station was heard, in a ham's words; a favourite not heard yet says so. */
export function lastHeardText(last: number | null, now: number): string {
  return last === null ? t('ham-stations.not-heard') : agoText(Math.max(0, now - last));
}

/** What kind of thing a Came in row is, in plain words. */
export function cameKind(source: string): string {
  return source === 'AMD' ? t('ham-came.kind-amd') : source === 'MSG' ? t('ham-came.kind-msg') : t('ham-came.kind-decode');
}

function Bars({ sinad }: { sinad: number | null }) {
  const on = signalBars(sinad);
  return <span className={own.bars} aria-hidden="true">{[1, 2, 3, 4].map((n) => <i key={n} data-on={n <= on ? 'true' : 'false'} style={{ height: `${n * 25}%` }} />)}</span>;
}

export interface HamStartProps {
  stale: boolean;
  now: number;
  contacts: ContactRow[];
  /** The heard list was read at least once. */
  read: boolean;
  pickedId: string | null;
  onPick: (address: string) => void;
  onCall: (c?: ContactRow) => void;
  callBox: CallBox | null;
  onText: (text: string) => void;
  onAsk: () => void;
  onClose: () => void;
  callLabel: string;
  askLabel: string;
  closeLabel: string;
  serviceName: (service: string) => string;
  /** Radio silence (EMCON) is on; restarted: it came on with the station's start. */
  silent: boolean;
  restarted: boolean;
  /** A call to this station is coming in: the Incoming panel's rows; else null. */
  incoming: PanelRow[] | null;
  link: LinkRow[];
  received: ReceivedRow[];
  onOpenReceived: (r: ReceivedRow) => void;
  /** The services this station works, by name; null before they are read. */
  services: string | null;
  /** The call prompt (a service's call asked for at startup), drawn above everything. */
  prompt: ReactNode;
}

export function HamStart(p: HamStartProps) {
  const picked = p.contacts.find((c) => c.address === p.pickedId);
  const box = p.callBox;
  const where = box && (box.lqa
    ? (box.channel ? tt('main-call-box.where-lqa-heard', { service: p.serviceName(box.service), channel: box.channel }) : tt('main-call-box.where-lqa', { service: p.serviceName(box.service) }))
    : box.channel ? tt('main-call-box.where-heard', { service: p.serviceName(box.service), channel: box.channel })
      : tt('main-call-box.where-now', { service: p.serviceName(box.service) }));
  return (
    <section className={p.stale ? `${own.start} ${css.stale}` : own.start} data-testid="screen-MAIN" data-start="ham">
      {/* The screen's heading, for what reads it; the title bar draws the name. */}
      <h1 hidden data-testid="main-title" {...tt('main-title.operate')} />
      {(p.silent || p.incoming || p.prompt) && (
        <div className={own.wide} data-testid="ham-top">
          {p.prompt}
          {p.silent && <div className={own.silence} role="alert" data-testid="ham-silence" {...tt(p.restarted ? 'ham-silence.restart' : 'ham-silence')} />}
          {p.incoming && (
            <div className={`${own.card} ${own.incoming}`} data-testid="main-incoming">
              {p.incoming.map((r, i) => <div key={i} data-testid="ham-incoming-line" data-row={r.testid} className={i === 0 ? own.cardTitle : r.tone === 'dim' ? css.dim : undefined} data-text-id={textIdOf(r.text)} title={r.title}>{r.text}</div>)}
            </div>
          )}
        </div>
      )}
      <div>
        <div className={own.card} data-testid="main-contacts">
          <div className={own.cardTitle} data-testid="main-contacts-title" {...tt('main-contacts-title')} />
          <div className={own.note} data-testid="ham-stations-note" {...tt('ham-stations.note')} />
          {p.contacts.length === 0 && <div data-testid="main-contacts-none" className={css.dim} {...(p.read ? tt('main-contacts-none') : tt('main-contacts-none.reading'))} />}
          {p.contacts.length > 0 && (
            <table className={own.table} data-testid="ham-stations">
              <thead>
                <tr>
                  <th data-testid="ham-stations-head-call" {...tt('ham-stations.head-call')} />
                  <th data-testid="ham-stations-head-signal" {...tt('ham-stations.head-signal')} />
                  <th data-testid="ham-stations-head-channel" {...tt('ham-stations.head-channel')} />
                  <th data-testid="ham-stations-head-last" {...tt('ham-stations.head-last')} />
                  <th data-testid="ham-stations-head-count" {...tt('ham-stations.head-count')} />
                </tr>
              </thead>
              <tbody>
                {p.contacts.map((c) => (
                  <tr key={c.address} data-testid="contact" data-id={c.address} data-selected={c.address === p.pickedId ? 'true' : 'false'} aria-selected={c.address === p.pickedId}
                    className={c.address === p.pickedId ? own.picked : undefined} onClick={() => p.onPick(c.address)} onDoubleClick={() => p.onCall(c)}>
                    <td data-testid="contact-call"><span className={own.call} data-testid="contact-address">{c.address.slice(0, 15)}</span>{c.name ? <span className={own.name} data-testid="contact-name">{c.name}</span> : null}</td>
                    <td data-testid="contact-signal"><Bars sinad={c.sinad} /><span data-testid="contact-sinad" {...(c.sinad === null ? tt('compose-dash') : tt('ham-stations.signal', { sinad: Math.round(c.sinad) }))} /></td>
                    <td data-testid="contact-channel">{c.channel || t('compose-dash')}</td>
                    <td data-testid="contact-last">{lastHeardText(c.last, p.now)}</td>
                    <td data-testid="contact-count" {...(c.heard24 === null ? tt('compose-dash') : tt('ham-stations.count', { n: c.heard24 }))} />
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className={own.card} data-testid="main-received">
          <div className={own.cardTitle} data-testid="main-received-title" {...tt('ham-came.title')} />
          {p.received.length === 0 && <div data-testid="main-received-none" className={css.dim} {...tt('ham-came.none')} />}
          {p.received.map((r) => (
            <div key={r.id} className={own.cameRow} data-testid={`recv-${r.source}`} data-id={r.id} onClick={() => p.onOpenReceived(r)}>
              <span className={css.dim} data-testid="came-time">{clockText(r.t).slice(0, 5)}</span>
              <span className={own.kind} data-testid="came-kind">{cameKind(r.source)}</span>
              <span data-testid="came-what"><b>{r.from.slice(0, 15)}</b> {r.what}</span>
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className={own.card} data-testid="main-station">
          {!picked && <div data-testid="main-station-hint" className={css.dim} {...tt('ham-station.hint')} />}
          {picked && (
            <>
              <div>
                <span className={own.bigCall} data-testid="main-station-picked">{picked.address}</span>
                <span className={css.dim} data-testid="main-station-heard" {...(picked.last === null ? tt('ham-stations.not-heard')
                  : tt(picked.channel ? 'ham-station.heard-on' : 'ham-station.heard', { name: picked.name ? t('ham-station.name', { name: picked.name }) : '', ago: lastHeardText(picked.last, p.now), channel: picked.channel, signal: picked.sinad === null ? t('compose-dash') : t('ham-stations.signal', { sinad: Math.round(picked.sinad) }) }))} />
              </div>
              <div className={own.note} data-testid="ham-station-straight" {...tt('ham-station.straight')} />
              {!box && (
                <div className={own.callRow}>
                  <button type="button" className={own.callButton} data-testid="main-station-call" onClick={() => p.onCall()}>{p.callLabel}</button>
                  <span className={css.dim} data-testid="main-station-call-hint" {...tt('main-station.call-hint', { max: AMD_MAX })} />
                </div>
              )}
              {box && (
                <div data-testid="main-call-box">
                  <div data-testid="main-call-box-title" className={css.panelTitle} {...tt('main-call-box.title', { to: box.to })} />
                  <div data-testid="main-call-box-where" className={own.note} {...where} />
                  <label>
                    <span data-testid="main-call-text-label" {...tt('main-call-box.text-label', { max: AMD_MAX })} />
                    <input autoFocus data-testid="main-call-text" className={css.input} style={{ width: '100%' }} value={box.text} spellCheck={false} autoComplete="off"
                      onChange={(e) => p.onText(amdText(e.target.value))} onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          e.stopPropagation();
                          p.onAsk();
                        }
                      }} />
                  </label>
                  <div data-testid="main-call-text-count" className={box.text.trim() && !amdOk(box.text.trim()) ? css.errorText : css.dim} {...tt('book-ale-text.count', { n: box.text.trim().length, max: AMD_MAX })} />
                  <div className={own.callRow} data-testid="main-call-box-buttons">
                    <button type="button" data-testid="main-call-ask" className={own.callButton} onClick={p.onAsk}>{p.askLabel}</button>
                    <button type="button" data-testid="main-call-close" className={own.plainButton} onClick={p.onClose}>{p.closeLabel}</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        <div className={own.card} data-testid="main-call">
          <div className={own.cardTitle} data-testid="main-call-title" {...tt('ham-now.title')} />
          {p.services !== null && <div data-text-id="main-services" data-testid="main-services">{t('main-services')}<b>{p.services || t('main-services.none')}</b></div>}
          <div data-testid="ham-now-tx"><span data-testid="ham-now-tx-label" {...tt('ham-now.tx')} /> <TxIndicator testid="main-tx-indicator" /></div>
          <div data-testid="ham-now-silence" className={p.silent ? css.errorText : own.good} {...tt(p.silent ? 'ham-now.silence-on' : 'ham-now.silence-off')} />
          <div data-testid="main-ale">
            {p.link.map((r, i) => <div key={i} data-testid={r.testid} data-text-id={textIdOf(r.text)}>{r.text}</div>)}
          </div>
          <div data-testid="ham-now-setup" className={css.dim} {...tt('ham-now.setup')} />
        </div>
      </div>
    </section>
  );
}
