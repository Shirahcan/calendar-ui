import { useId, useState } from 'react';
import { cx, useCalendarUi } from '../theme';
import { errorText } from '../errorText';

/**
 * The consent step a TEST person sees instead of Google, Microsoft or Zoom (Portify plan
 * simulated-calendar-video-2026-12-07, phase 11). calendar-service sends a test person's connect to the
 * product's own test consent screen; this is that screen's body. Approving hands the product an account
 * email, which it returns to the service's callback as `code=test:<email>`; declining returns
 * `error=access_denied`, exactly as a person who said no to Google would.
 *
 * Test-only by construction (only a test person is ever sent here), so its words are not in the label set.
 */
export interface TestCalendarConsentProps {
  /** google | microsoft | zoom, as the connect URL named it. */
  provider: string;
  /** The account to offer (the test person's own email). */
  suggestedEmail?: string | null;
  onApprove: (email: string) => Promise<void> | void;
  onDecline: () => Promise<void> | void;
  className?: string;
}

const PROVIDER_NAMES: Record<string, string> = { google: 'Google', microsoft: 'Microsoft', zoom: 'Zoom' };

export function providerName(provider: string): string {
  return PROVIDER_NAMES[provider] ?? provider;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function TestCalendarConsent({ provider, suggestedEmail, onApprove, onDecline, className }: TestCalendarConsentProps) {
  const { classNames } = useCalendarUi();
  const ids = useId();
  const [email, setEmail] = useState(suggestedEmail ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const name = providerName(provider);
  const what = provider === 'zoom' ? 'Zoom account' : `${name} calendar`;

  const act = async (work: () => Promise<void> | void) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (e) {
      setError(errorText(e, 'That did not go through. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  const approve = () => {
    const value = email.trim();
    if (!EMAIL.test(value)) {
      setError('Enter the account email to connect, like amelie@example.com.');
      return;
    }
    void act(() => onApprove(value));
  };

  return (
    <section className={cx('cal-testconsent', className)} aria-labelledby={`${ids}-t`}>
      <span className="cal-testconsent__badge">Test calendar</span>
      <h2 className="cal-testconsent__title" id={`${ids}-t`}>{`Connect a test ${what}`}</h2>
      <p className="cal-testconsent__intro">
        {`This is a test person, so no real ${name} account is used. Approving connects a simulated ${what} whose busy times you can set, and nothing is sent outside Portify's test tools.`}
      </p>
      <label className="cal-testconsent__label" htmlFor={`${ids}-e`}>Account email</label>
      <input
        id={`${ids}-e`}
        type="email"
        className="cal-input cal-testconsent__input"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={busy}
        autoComplete="off"
      />
      {error ? <p className="cal-conns__error" role="alert">{error}</p> : null}
      <div className="cal-testconsent__actions">
        <button type="button" className={cx('cal-btn', classNames.button)} disabled={busy} onClick={() => void act(onDecline)}>Decline</button>
        <button type="button" className={cx('cal-btn cal-btn--primary', classNames.button, classNames.buttonPrimary)} disabled={busy} onClick={approve}>Approve</button>
      </div>
    </section>
  );
}
