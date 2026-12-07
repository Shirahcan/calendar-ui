import { useId, useState } from 'react';
import { cx, useCalendarUi } from '../theme';
import { errorText } from '../errorText';
import { instantToWallTime, wallTimeToInstant } from '../zoned';

/**
 * A TEST calendar's busy times, set the way a person's real calendar would already hold them (Portify plan
 * simulated-calendar-video-2026-12-07, phase 11). Each busy time carries its OWN time zone, because a real
 * calendar holds events entered in other zones (a flight booked on Lagos time in a Toronto calendar): the
 * service stores the instant in UTC and keeps the zone for reading back. Saving replaces every busy time,
 * and the slots offered reflect them at once.
 */
export interface TestBusyBlock {
  /** ISO 8601 instants. */
  start: string;
  end: string;
  /** The zone the busy time was entered in. */
  zone?: string | null;
  summary?: string | null;
}

export interface TestBusyEditorProps {
  blocks: TestBusyBlock[];
  /** The zone a new busy time starts in (the person's own). */
  zone: string;
  onSave: (blocks: TestBusyBlock[]) => Promise<void> | void;
  className?: string;
}

interface Row {
  key: number;
  day: string;
  start: string;
  end: string;
  zone: string;
  summary: string;
}

let nextKey = 1;

function toRow(b: TestBusyBlock, fallbackZone: string): Row {
  const zone = b.zone || fallbackZone;
  const s = instantToWallTime(b.start, zone);
  const e = instantToWallTime(b.end, zone);
  return { key: nextKey++, day: s.slice(0, 10), start: s.slice(11), end: e.slice(11), zone, summary: b.summary ?? '' };
}

/** A row as the block the service stores, or why it cannot be one. An end at or before the start runs past midnight. */
export function rowToBlock(row: { day: string; start: string; end: string; zone: string; summary?: string }): TestBusyBlock | string {
  if (!row.zone.trim()) return 'Each busy time needs its time zone.';
  const start = wallTimeToInstant(`${row.day}T${row.start}`, row.zone);
  let end = wallTimeToInstant(`${row.day}T${row.end}`, row.zone);
  if (!start || !end) return 'Each busy time needs a day, a start and an end.';
  if (end <= start) {
    // 22:00 to 01:00: the end is on the next day.
    const next = new Date(`${row.day}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    end = wallTimeToInstant(`${next.toISOString().slice(0, 10)}T${row.end}`, row.zone);
    if (!end || end <= start) return 'Each busy time must end after it starts.';
  }
  return { start, end, zone: row.zone, summary: row.summary?.trim() || null };
}

function zoneList(): string[] {
  try {
    return (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone') ?? [];
  } catch {
    return [];
  }
}

export function TestBusyEditor({ blocks, zone, onSave, className }: TestBusyEditorProps) {
  const { classNames } = useCalendarUi();
  const ids = useId();
  const [rows, setRows] = useState<Row[]>(() => blocks.map((b) => toRow(b, zone)));
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [zones] = useState(zoneList);

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const add = () => {
    const today = instantToWallTime(new Date().toISOString(), zone).slice(0, 10);
    setRows((rs) => [...rs, { key: nextKey++, day: today, start: '09:00', end: '10:00', zone, summary: '' }]);
  };

  const save = async () => {
    const out: TestBusyBlock[] = [];
    for (const r of rows) {
      const b = rowToBlock(r);
      if (typeof b === 'string') {
        setNote({ ok: false, text: b });
        return;
      }
      out.push(b);
    }
    setBusy(true);
    setNote(null);
    try {
      await onSave(out);
      setNote({ ok: true, text: out.length ? `Saved ${out.length} busy time${out.length === 1 ? '' : 's'}.` : 'This calendar has no busy times now.' });
    } catch (e) {
      setNote({ ok: false, text: errorText(e, 'The busy times were not saved. Try again.') });
    } finally {
      setBusy(false);
    }
  };

  const btn = cx('cal-btn', classNames.button);

  return (
    <section className={cx('cal-testbusy', className)} aria-labelledby={`${ids}-t`}>
      <h4 className="cal-testbusy__title" id={`${ids}-t`}>Busy times on this test calendar</h4>
      <p className="cal-conns__note">Times already on the calendar, as a real one would hold them. Each keeps the time zone it was entered in.</p>
      <datalist id={`${ids}-zones`}>{zones.map((z) => <option key={z} value={z} />)}</datalist>
      {rows.length === 0 ? <p className="cal-conns__note">No busy times yet.</p> : null}
      <ul className="cal-testbusy__list">
        {rows.map((r, i) => (
          <li key={r.key} className="cal-testbusy__row">
            <label className="cal-testbusy__field">
              <span>Day</span>
              <input type="date" className="cal-input" value={r.day} onChange={(e) => update(r.key, { day: e.target.value })} disabled={busy} />
            </label>
            <label className="cal-testbusy__field">
              <span>Starts</span>
              <input type="time" className="cal-input" value={r.start} onChange={(e) => update(r.key, { start: e.target.value })} disabled={busy} />
            </label>
            <label className="cal-testbusy__field">
              <span>Ends</span>
              <input type="time" className="cal-input" value={r.end} onChange={(e) => update(r.key, { end: e.target.value })} disabled={busy} />
            </label>
            <label className="cal-testbusy__field cal-testbusy__field--zone">
              <span>Time zone</span>
              <input className="cal-input" list={`${ids}-zones`} value={r.zone} onChange={(e) => update(r.key, { zone: e.target.value })} disabled={busy} />
            </label>
            <label className="cal-testbusy__field cal-testbusy__field--grow">
              <span>Title</span>
              <input className="cal-input" value={r.summary} placeholder="Busy" onChange={(e) => update(r.key, { summary: e.target.value })} disabled={busy} />
            </label>
            <button type="button" className={cx('cal-btn cal-btn--quiet', classNames.button)} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} disabled={busy}>
              {`Remove busy time ${i + 1}`}
            </button>
          </li>
        ))}
      </ul>
      {note ? <p className={note.ok ? 'cal-conns__note' : 'cal-conns__error'} role={note.ok ? 'status' : 'alert'}>{note.text}</p> : null}
      <div className="cal-testbusy__actions">
        <button type="button" className={btn} onClick={add} disabled={busy}>Add a busy time</button>
        <button type="button" className={cx('cal-btn cal-btn--primary', classNames.button, classNames.buttonPrimary)} onClick={() => void save()} disabled={busy}>Save busy times</button>
      </div>
    </section>
  );
}
