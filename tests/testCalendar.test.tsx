import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CalendarConnectionsPanel, type CalendarConnection } from '../src/components/CalendarConnectionsPanel';
import { rowToBlock, TestBusyEditor } from '../src/components/TestBusyEditor';
import { TestCalendarConsent } from '../src/components/TestCalendarConsent';

describe('TestCalendarConsent', () => {
  it('approves with the account email and declines', async () => {
    const onApprove = vi.fn();
    const onDecline = vi.fn();
    render(<TestCalendarConsent provider="google" suggestedEmail="amelie@example.com" onApprove={onApprove} onDecline={onDecline} />);

    expect(screen.getByText('Test calendar')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    await waitFor(() => expect(onApprove).toHaveBeenCalledWith('amelie@example.com'));
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    await waitFor(() => expect(onDecline).toHaveBeenCalled());
  });

  it('asks for an email before approving', () => {
    const onApprove = vi.fn();
    render(<TestCalendarConsent provider="zoom" onApprove={onApprove} onDecline={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(onApprove).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toContain('Enter the account email');
  });
});

describe('TestBusyEditor', () => {
  it('saves a busy time entered in Europe/London as UTC with its zone', async () => {
    const onSave = vi.fn();
    render(<TestBusyEditor blocks={[{ start: '2026-07-01T09:00:00.000Z', end: '2026-07-01T10:00:00.000Z', zone: 'Europe/London', summary: 'Dentist' }]} zone="America/Toronto" onSave={onSave} />);

    // 09:00 UTC is 10:00 in London in July (BST), and the row shows the London clock.
    expect((screen.getByLabelText('Starts') as HTMLInputElement).value).toBe('10:00');
    fireEvent.click(screen.getByRole('button', { name: 'Save busy times' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith([
      { start: '2026-07-01T09:00:00.000Z', end: '2026-07-01T10:00:00.000Z', zone: 'Europe/London', summary: 'Dentist' },
    ]));
  });

  it('runs an end before the start past midnight, and refuses a missing zone', () => {
    expect(rowToBlock({ day: '2026-12-10', start: '22:00', end: '01:00', zone: 'UTC' })).toEqual({
      start: '2026-12-10T22:00:00.000Z', end: '2026-12-11T01:00:00.000Z', zone: 'UTC', summary: null,
    });
    expect(rowToBlock({ day: '2026-12-10', start: '09:00', end: '10:00', zone: ' ' })).toBe('Each busy time needs its time zone.');
  });

  it('adds and removes a busy time by name', () => {
    render(<TestBusyEditor blocks={[]} zone="UTC" onSave={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add a busy time' }));
    expect(screen.getByRole('button', { name: 'Remove busy time 1' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Remove busy time 1' }));
    expect(screen.queryByRole('button', { name: 'Remove busy time 1' })).toBeNull();
  });
});

describe('CalendarConnectionsPanel with a test connection', () => {
  it('offers the busy-time editor from the row menu', async () => {
    const conn: CalendarConnection = { id: 7, provider: 'google', account_email: 'amelie@example.com', status: 'active', busy_calendars: [], write_calendar: null, last_synced_at: null, last_error: null, is_test: true };
    const busy = vi.fn(async () => []);
    render(<CalendarConnectionsPanel adapter={{ list: async () => [conn], connect: vi.fn(), disconnect: vi.fn(), test: { zone: 'UTC', busy, saveBusy: vi.fn() } }} />);

    expect(await screen.findByText('Test calendar')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Actions for Google Calendar' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Set busy times' }));
    await waitFor(() => expect(busy).toHaveBeenCalledWith(7));
    expect(await screen.findByText('Busy times on this test calendar')).toBeTruthy();
  });
});
