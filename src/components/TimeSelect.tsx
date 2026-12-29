import { clockText } from '../time';
import { cx, useCalendarUi } from '../theme';

const QUARTERS = Array.from({ length: 96 }, (_, i) => `${String(Math.floor(i / 4)).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')}`);

export interface TimeSelectProps {
  /** 'HH:mm', as the service keeps it. '' is not chosen yet. */
  value: string;
  onChange: (hhmm: string) => void;
  id?: string;
  'aria-label'?: string;
  disabled?: boolean;
  className?: string;
  /** Without it, the provider's. */
  hourCycle?: 12 | 24;
}

/**
 * A time of day, written the same way for everybody.
 *
 * ⚠ Never `<input type="time">`: the browser draws that one by the device's own settings, so the same page read 9:00 AM on one
 * computer and 09:00 on the next, whatever the provider said, and a narrow box cut "AM" down to "A".
 */
export function TimeSelect({ value, onChange, hourCycle, className, ...rest }: TimeSelectProps) {
  const ui = useCalendarUi();
  const cycle = hourCycle ?? ui.hourCycle;
  // One already kept that is not on a quarter stays as it is.
  const times = value === '' || QUARTERS.includes(value) ? QUARTERS : [...QUARTERS, value].sort();

  return (
    <select {...rest} className={className ?? cx('cal-input', 'cal-time')} value={value} onChange={(e) => onChange(e.target.value)}>
      {value === '' ? <option value="" /> : null}
      {times.map((time) => (
        <option key={time} value={time}>{clockText(time, cycle)}</option>
      ))}
    </select>
  );
}
