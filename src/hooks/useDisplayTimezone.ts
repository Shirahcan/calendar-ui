import { useSyncExternalStore } from 'react';

/**
 * The ONE answer, in every product, to "which clock does this screen show times in?".
 *
 * Estate rule (2026-10-04): on the platform, the clock of the device the person is using right
 * now; emails and calendar files use the profile zone (server side). The viewer may pick another
 * zone with a "Show times in" control, to explore the times in another zone. That choice is NOT
 * saved anywhere (owner, 2026-10-24): it lasts while the tab is open, across pages, and a reload
 * goes back to the device. It never writes a profile. (A selector that wrote the profile once also
 * rewrote a consultant's scheduling zone, moving their bookable hours because they changed how a
 * screen reads.)
 */

/** Where 0.45 and earlier kept the pick. Only read to clear it, so an old pick does not linger. */
const LEGACY_STORAGE_KEY = 'shirah.display-timezone';

let picked: string | null = null;
const listeners = new Set<() => void>();

function clearLegacyPick(): void {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Storage blocked: there is nothing stored to clear either.
  }
}

/**
 * Where the product reads "the device's zone" (0.48.0). A product whose walks can set a TEST zone for one browser tab
 * (Portify's `browserZone()`, plan simulated-calendar-video-2026-12-07) registers its reader once at boot, so every
 * kit screen renders in the same zone as the product's own pages. Unset: the browser's own zone.
 */
let deviceSource: (() => string | null | undefined) | null = null;

export function setDeviceZoneSource(source: (() => string | null | undefined) | null): void {
  deviceSource = source;
  listeners.forEach((notify) => notify());
}

export function deviceTimezone(): string {
  if (deviceSource) {
    try {
      const zone = deviceSource();
      if (zone && isZone(zone)) return zone;
    } catch {
      // The product's reader failed: the browser's own zone below.
    }
  }
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function isZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });

    return true;
  } catch {
    return false;
  }
}

function readPicked(): string | null {
  return picked;
}

/** Show times in `zone` until the tab reloads. The device's own zone, or null, clears the choice. */
export function setDisplayTimezone(zone: string | null): void {
  const next = !zone || zone === deviceTimezone() || !isZone(zone) ? null : zone;
  if (next === picked) return;
  picked = next;
  listeners.forEach((notify) => notify());
}

function subscribe(onChange: () => void): () => void {
  clearLegacyPick();
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
  };
}

export interface DisplayTimezone {
  /** The zone the screen renders in. Always a non-empty IANA id. */
  timezone: string;
  /** The device's own zone, for a "Use detected" shortcut. */
  deviceTimezone: string;
  /** True when the viewer picked a zone other than the device's. */
  isPicked: boolean;
}

export function useDisplayTimezone(): DisplayTimezone {
  const picked = useSyncExternalStore(subscribe, readPicked, () => null);
  const device = deviceTimezone();

  return { timezone: picked ?? device, deviceTimezone: device, isPicked: picked !== null };
}
