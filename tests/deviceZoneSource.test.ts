import { afterEach, describe, expect, it } from 'vitest';
import { deviceTimezone, setDeviceZoneSource } from '../src';

describe('setDeviceZoneSource (0.48.0)', () => {
  const browser = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const other = browser === 'Asia/Tokyo' ? 'Europe/London' : 'Asia/Tokyo';

  afterEach(() => setDeviceZoneSource(null));

  it("is the browser's zone with no source", () => {
    expect(deviceTimezone()).toBe(browser);
  });

  it("reads the product's source, so kit screens match the product's pages", () => {
    setDeviceZoneSource(() => other);
    expect(deviceTimezone()).toBe(other);
  });

  it("falls back to the browser's zone for nothing, a bad zone, or a failing source", () => {
    setDeviceZoneSource(() => null);
    expect(deviceTimezone()).toBe(browser);
    setDeviceZoneSource(() => 'Mars/Olympus');
    expect(deviceTimezone()).toBe(browser);
    setDeviceZoneSource(() => {
      throw new Error('no storage');
    });
    expect(deviceTimezone()).toBe(browser);
  });
});
