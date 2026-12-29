import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CalendarUiProvider, TimeSelect, clockSpan, clockText } from '../src';

describe('a time of day', () => {
  it('is written with AM or PM, whole, on a 12-hour clock', () => {
    expect(['00:00', '09:00', '12:00', '12:30', '17:15', '23:59', '24:00'].map((t) => clockText(t))).toEqual(['12:00 AM', '9:00 AM', '12:00 PM', '12:30 PM', '5:15 PM', '11:59 PM', '12:00 AM']);
    expect(clockSpan(['09:00', '17:00'])).toBe('9:00 AM to 5:00 PM');
    expect(clockSpan(['09:00', '17:00'], 24)).toBe('09:00-17:00');
    expect(clockText('')).toBe('');
  });

  it('is chosen by those words and kept as the service keeps it, whatever the device prefers', () => {
    const onChange = vi.fn();
    render(<CalendarUiProvider hourCycle={12}><TimeSelect aria-label="From" value="08:10" onChange={onChange} /></CalendarUiProvider>);
    const box = screen.getByLabelText('From') as HTMLSelectElement;
    expect(box.selectedOptions[0]!.textContent).toBe('8:10 AM');
    expect(box.options).toHaveLength(97);
    fireEvent.change(box, { target: { value: '17:00' } });
    expect(onChange).toHaveBeenCalledWith('17:00');
  });
});
