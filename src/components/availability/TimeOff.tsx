import { useState } from 'react';
import type { AvailabilitySpec } from '../../types';
import type { EditorAction } from '../../hooks/useAvailabilityEditor';
import { cx, useCalendarUi } from '../../theme';
import { clockText } from '../../time';
import { TimeSelect } from '../TimeSelect';
import { dateLabel } from './DateChanges';

/** "Mon, Oct 12, 2026, 14:00" for a partial block's wall-clock times. */
function wallLabel(local: string, hourCycle: 12 | 24): string {
  const [d = '', t = ''] = local.split('T');

  return `${dateLabel(d)}, ${clockText(t, hourCycle)}`;
}

/** One end of the time away: its day, and with `partial` its time ("2026-10-12T14:00", kept only once both are there). */
function End({ label, partial, value, onChange, disabled }: { label: string; partial: boolean; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  const { labels } = useCalendarUi();
  const [day = '', time = ''] = value.split('T');

  return (
    <>
      <label className="cal-avail__field">
        {label}
        <input className="cal-input" type="date" value={day} disabled={disabled} onChange={(e) => onChange(partial && e.target.value ? `${e.target.value}T${time || '09:00'}` : e.target.value)} />
      </label>
      {partial ? <TimeSelect aria-label={`${label}, ${labels.availTimeOfDay}`} value={time} disabled={disabled || !day} onChange={(at) => onChange(`${day}T${at}`)} /> : null}
    </>
  );
}

/** Days (or part of one) the person is away: nothing can be booked in them. */
export function TimeOff({ spec, edit, disabled }: { spec: AvailabilitySpec; edit: (a: EditorAction) => void; disabled?: boolean }) {
  const { labels, classNames, hourCycle } = useCalendarUi();
  const [partial, setPartial] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const btn = cx('cal-btn', classNames.button);
  const blocks = spec.blocks ?? [];

  const valid = partial ? Boolean(from && to && to > from) : Boolean(from && (!to || to >= from));
  const add = () => {
    if (!valid) return;
    edit({ type: 'addBlock', block: partial ? { start: from, end: to } : { from, to: to || from } });
    setFrom('');
    setTo('');
  };

  return (
    <div className="cal-avail__section">
      <p className="cal-avail__intro">{labels.availTimeOffIntro}</p>

      <div className="cal-avail__form">
        <label className="cal-avail__check">
          <input type="checkbox" checked={partial} disabled={disabled} onChange={(e) => { setPartial(e.target.checked); setFrom(''); setTo(''); }} />
          {labels.availPartDay}
        </label>
        <End label={labels.availFrom} partial={partial} value={from} onChange={setFrom} disabled={disabled} />
        <End label={labels.availTo} partial={partial} value={to} onChange={setTo} disabled={disabled} />
        <button type="button" className={btn} disabled={disabled || !valid} onClick={add}>
          {labels.availAddTimeOff}
        </button>
      </div>

      {blocks.length === 0 ? (
        <p className="cal-avail__empty">{labels.availNoTimeOff}</p>
      ) : (
        <ul className="cal-avail__list">
          {blocks.map((b, i) => (
            <li key={i} className="cal-avail__item">
              <span className="cal-avail__item-date">
                {'from' in b ? (b.from === b.to ? dateLabel(b.from) : `${dateLabel(b.from)} - ${dateLabel(b.to)}`) : `${wallLabel(b.start, hourCycle)} - ${wallLabel(b.end, hourCycle)}`}
              </span>
              <button type="button" className={cx(btn, 'cal-btn--ghost')} disabled={disabled} onClick={() => edit({ type: 'removeBlock', index: i })}>
                {labels.availRemove}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
