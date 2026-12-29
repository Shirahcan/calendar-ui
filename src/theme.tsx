import { createContext, useContext, useMemo, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import type { DayPeriod } from './periods';

/**
 * Customisation for every product (owner 2026-10-05: "the UI package should be built to be
 * used by all products with styling/customization options").
 *
 * Four levers, from lightest to heaviest. A product reaches for the next one only when the
 * previous cannot say what it needs:
 *   1. theme tokens  (colours, radius, font, grid height) -> CSS variables on one wrapper
 *   2. labels        (every sentence a person reads, for a product's voice or language)
 *   3. classNames    (extra classes per part, for Tailwind products)
 *   4. render props  (renderSlot / renderItem, when a part must look entirely different)
 * and `colorScheme`, so a product with its own dark-mode switch drives ours instead of the OS.
 *
 * Without a provider every component behaves exactly as before: defaults below, OS dark mode.
 */

/** Design tokens. Each maps to one `--cal-*` CSS variable. */
export interface CalendarTheme {
  accent: string;
  accentInk: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  ink: string;
  inkMuted: string;
  busy: string;
  danger: string;
  radius: string;
  radiusPill: string;
  font: string;
  hourHeight: string;
}

const TOKEN_VARS: Record<keyof CalendarTheme, string> = {
  accent: '--cal-accent',
  accentInk: '--cal-accent-ink',
  surface: '--cal-surface',
  surfaceMuted: '--cal-surface-muted',
  border: '--cal-border',
  ink: '--cal-ink',
  inkMuted: '--cal-ink-muted',
  busy: '--cal-busy',
  danger: '--cal-danger',
  radius: '--cal-radius',
  radiusPill: '--cal-radius-pill',
  font: '--cal-font',
  hourHeight: '--cal-hour-height',
};

/** Tokens as a style object of CSS variables, for a product that sets them on its own wrapper. */
export function themeStyle(theme: Partial<CalendarTheme> | undefined): CSSProperties {
  const style: Record<string, string> = {};
  for (const [key, value] of Object.entries(theme ?? {})) {
    const cssVar = TOKEN_VARS[key as keyof CalendarTheme];
    if (cssVar && typeof value === 'string' && value !== '') style[cssVar] = value;
  }

  return style as CSSProperties;
}

/** Every sentence the components show. Functions take what the sentence needs. */
export interface CalendarLabels {
  timesIn: (zone: string) => string;
  /** The line above times that show two clocks: the big time's zone, and the small one under it. */
  timesInWith: (zone: string, other: string) => string;
  /* The meetings calendar (MeetingCalendar). */
  today: string;
  previousPeriod: (view: 'month' | 'week' | 'day') => string;
  nextPeriod: (view: 'month' | 'week' | 'day') => string;
  weekRange: (from: string, to: string) => string;
  calendarView: string;
  viewName: (view: 'month' | 'week' | 'day') => string;
  loadingCalendar: string;
  busyElsewhere: string;
  busyElsewhereLegend: string;
  busyStale: string;
  statusLegend: string;
  meetingStatus: (status: string) => string;
  /** MeetingStatusFilter: its (screen-reader) label and the "every status" choice. */
  statusFilterLabel: string;
  statusFilterAll: string;
  /* The booking month (AvailabilityMonth). */
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  chooseMonth: string;
  openTimes: (count: number) => string;
  openTimesShort: (count: number) => string;
  availabilityLegend: string;
  availabilityLevel: (level: 'none' | 'low' | 'medium' | 'high') => string;
  loadingMonth: string;
  noOpenDays: string;
  tryAgain: string;
  noTimes: string;
  /** The heading over a part of the day's open times (SlotPicker). */
  dayPeriod: (period: DayPeriod) => string;
  findingTimes: string;
  holdingFor: (minutes: number, seconds: string) => string;
  pickAnother: string;
  confirm: string;
  confirming: string;
  bookedFor: (when: string) => string;
  slotTaken: string;
  holdExpired: string;
  bookingFailed: string;
  staleCalendars: string;
  moreItems: (count: number) => string;
  /** Collapses a day that "+N more" opened back to its first few items. */
  fewerItems: string;
  allDay: string;
  weekOf: (date: string) => string;
  zonePromptAria: string;
  zonePromptTitle: (profile: string, profileZone: string) => string;
  zonePromptBody: (booked: string, bookedZone: string) => string;
  zonePromptKeep: (profile: string) => string;
  zonePromptUse: (booked: string) => string;
  zonePromptSaving: string;
  zonePromptDone: (booked: string, bookedZone: string) => string;
  zonePromptFailed: string;
  scratchpadTitle: string;
  scratchpadHint: string;
  scratchpadPlaceholder: string;
  scratchpadLoading: string;
  scratchpadSaving: string;
  scratchpadSaved: string;
  scratchpadUnsaved: string;
  scratchpadFailed: string;
  scratchpadCommit: string;
  scratchpadCommitting: string;
  scratchpadCommitted: string;
  scratchpadShow: string;
  scratchpadHide: string;
  scratchpadHasText: string;
  wrapUpTitle: string;
  wrapUpHint: string;
  wrapUpKeep: string;
  wrapUpDiscard: string;
  wrapUpDiscardConfirm: string;
  wrapUpDiscardYes: string;
  wrapUpDiscardNo: string;
  /* A pad action's proposal (plan N5) */
  proposalTitle: (action: string) => string;
  proposalYours: string;
  proposalTheirs: string;
  proposalAccept: string;
  proposalDismiss: string;
  proposalWorking: string;
  /* Unsettled pads (plan N4) */
  pendingPadsTitle: (count: number) => string;
  pendingPadsHint: string;
  pendingPadsReview: string;
  pendingPadsDismiss: string;
  padReviewTitle: (meeting: string) => string;
  padReviewHint: string;
  padReviewClose: string;
  padReviewDiscard: string;
  padReviewDiscardAsk: string;
  padReviewOpenMeeting: string;
  /* The meeting page's panels (plan MP1) */
  meetingDate: string;
  meetingTime: string;
  meetingWhere: string;
  meetingLink: string;
  meetingAbout: string;
  meetingCancelReason: string;
  meetingPeople: string;
  /** A person's answer before the call (`accepted`, `declined`, `pending`). */
  meetingResponse: (response: string) => string | null;
  /** Whether a person came (`attended`, `no_show`). */
  meetingAttendance: (attendance: string) => string | null;
  meetingDetails: string;
  meetingActions: string;
  meetingLength: string;
  meetingMinutes: (minutes: number) => string;
  meetingTimesShownIn: string;
  meetingBooked: string;
  meetingBookedZone: string;
  /** Under a person: the meeting on their clock (PersonLocalTime). */
  meetingTheirTime: (when: string) => string;
  /* What happened to a meeting (MeetingHistory) */
  meetingHistory: string;
  /** The service's event in a person's words; null hides it. */
  meetingHistoryEvent: (event: string) => string | null;
  /** "Rescheduled on Tue, Oct 20, 2:05 PM by Maria Garcia" (`by` null: nobody named). */
  meetingHistoryLine: (what: string, when: string, by: string | null) => string;
  meetingHistoryMoved: (from: string, to: string) => string;
  meetingHistoryReason: (reason: string) => string;
  /* The quick look at one meeting, and moving or cancelling it (plan M2) */
  quickViewClose: string;
  quickViewJoin: string;
  quickViewOpenPage: string;
  /** The kebab's first item while Join is the main action: the meeting page (every detail, notes). */
  quickViewDetails: string;
  /** The quick look while the meeting is still being fetched. */
  quickViewLoading: string;
  quickViewMore: string;
  /* Linking a meeting to the record it serves */
  linkTitle: (noun: string) => string;
  linkWhy: (noun: string) => string;
  linkNone: (noun: string) => string;
  linkConfirm: (noun: string) => string;
  linkBusy: string;
  linkKeep: string;
  linkCurrent: string;
  linkSuggested: string;
  linkMeetingFailed: string;
  linkAction: (noun: string) => string;
  cancelTitle: string;
  /** Who hears about it, in the reader's words ("Maria Garcia", "your consultant"). */
  cancelWhoIsTold: (who: string) => string;
  cancelReason: string;
  cancelReasonHint: string;
  cancelKeep: string;
  cancelConfirm: string;
  cancelFailed: string;
  /** Too late to cancel, still in time to move it: the offer and its button. */
  cancelLateOffer: string;
  cancelRescheduleInstead: string;
  rescheduleTitle: string;
  /* Booking a missed call again (RebookDialog) */
  rebookTitle: string;
  rebookMissed: (when: string) => string;
  rebookConfirm: (time: string) => string;
  rebookAction: string;
  rescheduleNow: (when: string) => string;
  reschedulePrevDay: string;
  rescheduleNextDay: string;
  rescheduleNoTimes: string;
  rescheduleLoading: string;
  rescheduleReason: string;
  rescheduleConfirm: (time: string) => string;
  reschedulePick: string;
  rescheduleFailed: string;
  rescheduleChooseDay: string;
  rescheduleOtherDay: string;
  meetingLinkNone: string;
  meetingLinkNoneHint: string;
  meetingLinkClosed: string;
  meetingLinkOpen: string;
  meetingLinkOpenHint: string;
  meetingLinkOpensAt: (time: string) => string;
  meetingLinkOpensHint: (leadMinutes: number) => string;
  /* Meeting notes (plan N2) */
  notesTitle: string;
  notesEmpty: string;
  notesLoading: string;
  notesPlaceholder: string;
  notesPrivate: string;
  notesPrivateHint: string;
  notesAdd: string;
  notesAdding: string;
  notesSave: string;
  notesCancel: string;
  notesMenu: string;
  notesEdit: string;
  notesCopy: string;
  notesCopied: string;
  notesDelete: string;
  notesDeleteAsk: string;
  notesPrivateBadge: string;
  notesSomeone: string;
  /* The participants panel (MeetingParticipantsPanel). */
  participantsTitle: string;
  participantsLoading: string;
  participantsEmpty: string;
  participantKind: (kind: 'organizer' | 'host' | 'booker' | 'attendee' | 'guest') => string;
  participantsMenu: (name: string) => string;
  participantsCopyEmail: string;
  participantsCopied: string;
  participantsRemove: string;
  participantsRemoveAsk: (name: string) => string;
  participantsInvite: string;
  participantsEmail: string;
  participantsName: string;
  participantsOptional: string;
  participantsOptionalHint: string;
  participantsAdd: string;
  participantsAdding: string;
  participantsBadEmail: string;
  participantsFailed: string;
  notesFailed: string;
  holidayTitle: string;
  holidayRegion: string;
  holidayYear: string;
  holidayPrevYear: string;
  holidayNextYear: string;
  holidayWaiting: string;
  holidayWaitingHint: string;
  holidayList: string;
  holidayRemoved: string;
  holidayEmpty: string;
  holidayLoading: string;
  holidayEstimated: string;
  holidayConfirm: string;
  holidayReject: string;
  holidayRemove: string;
  holidayRemoveAsk: (name: string, date: string) => string;
  holidayPutBack: string;
  holidayRejected: string;
  holidayAddTitle: string;
  holidayAddDate: string;
  holidayAddName: string;
  holidayAdd: string;
  holidaySourceManual: string;
  holidaySourceComputed: string;
  holidayFailed: string;
  // Booking reminder times (ReminderPolicyEditor)
  reminderTitle: string;
  reminderIntro: string;
  reminderNone: string;
  reminderLead: (minutes: number) => string;
  reminderRemove: (lead: string) => string;
  reminderAddAmount: string;
  reminderAddUnit: string;
  reminderUnitMinutes: string;
  reminderUnitHours: string;
  reminderUnitDays: string;
  reminderAdd: string;
  reminderSave: string;
  reminderSaved: string;
  reminderUseDefault: string;
  reminderIsDefault: string;
  reminderLoading: string;
  reminderTooMany: (max: number) => string;
  reminderOutOfRange: string;
  reminderFailed: string;
  // Scheduling policy (SchedulingPolicyEditor)
  policyTitle: string;
  policyIntro: string;
  policyLoading: string;
  policyBuffers: string;
  policyMinBuffer: string;
  policyDefaultBuffer: string;
  policyMaxBuffer: string;
  policyBufferChoices: string;
  policyAddChoice: string;
  policyRemoveChoice: (minutes: number) => string;
  policyBooking: string;
  policyNotice: string;
  policyNoticeHint: string;
  policyHorizon: string;
  policyHold: string;
  policySeedWeek: string;
  policySeedWeekHint: string;
  policyObserveHolidays: string;
  /** The policy setting `weekly_hours_need_dates`. */
  policyWeeklyNeedDates: string;
  policyWeeklyNeedDatesHint: string;
  policyRecords: string;
  policyWait: string;
  policyWaitHint: string;
  policyWaitField: (event: string) => string;
  policyEraseAfter: string;
  policyEraseAfterHint: string;
  policySave: string;
  policySaved: string;
  policyUseDefault: string;
  policyIsDefault: string;
  policyFailed: string;
  /** Which call tools people may connect, and the backup when a call's own room fails. */
  policyCalls: string;
  policyCallToolsOffered: string;
  policyCallToolsHint: string;
  policyCallTool: (tool: 'zoom' | 'google_meet') => string;
  policyBackupCall: string;
  policyBackupCallOff: string;
  policyBackupCallHint: string;
  policyBackupNotReady: (reason: string) => string;
  policyBackupReady: string;
  /** BackupCallAccountPanel: the product's own Google account that makes backup Meets. */
  backupTitle: string;
  backupIntro: string;
  backupLoading: string;
  backupNone: string;
  backupActive: string;
  backupNeedsReauth: string;
  backupConnect: string;
  backupReconnect: string;
  backupDisconnect: string;
  backupActionsFor: (email: string) => string;
  backupConfirmDisconnect: (email: string | null) => string;
  backupOpenAccess: string;
  backupFailed: string;
  // Holiday places and rules (HolidayRulesEditor)
  rulesTitle: string;
  rulesIntro: string;
  rulesLoading: string;
  rulesPlace: string;
  rulesPlaceCode: string;
  rulesPlaceName: string;
  rulesAddPlace: string;
  rulesNone: string;
  rulesNoDate: string;
  rulesEdit: string;
  rulesActionsFor: (name: string) => string;
  rulesRemove: string;
  rulesConfirmRemove: (name: string) => string;
  rulesAdd: string;
  rulesChange: string;
  rulesSave: string;
  rulesName: string;
  rulesKind: string;
  rulesKindName: (kind: 'fixed' | 'nth_weekday' | 'last_weekday' | 'weekday_on_or_before' | 'easter_offset') => string;
  rulesNth: string;
  rulesWeekday: string;
  rulesMonth: string;
  rulesDay: string;
  rulesEasterDays: string;
  rulesActive: string;
  rulesWeekdayName: (isoDay: number) => string;
  rulesMonthName: (month: number) => string;
  rulesDescribe: (kind: string, params: { month?: number; day?: number; weekday?: number; n?: number; days?: number }) => string;
  rulesPreview: (year: number) => string;
  rulesFailed: string;
  // Calendar connections (CalendarConnectionsPanel)
  connTitle: string;
  connIntro: string;
  connLoading: string;
  connNone: string;
  connProvider: (provider: 'google' | 'microsoft') => string;
  connNoEmail: string;
  connNeedsReauth: string;
  connSynced: (iso: string) => string;
  connNotSyncedYet: string;
  connReconnect: string;
  connActionsFor: (provider: string) => string;
  connDisconnect: string;
  connConfirmDisconnect: (provider: string, email: string | null) => string;
  connConnect: (provider: string) => string;
  connFailed: string;
  /* Which tool runs a person's calls, and whether they approve bookings (plan P6e) */
  callToolsTitle: string;
  callToolsIntro: string;
  callToolsLoading: string;
  /** The product's own video room ("Portify video"). */
  callToolProductRoom: string;
  callToolProductRoomHint: string;
  callToolZoom: string;
  callToolZoomHint: string;
  callToolZoomConnectedAs: (email: string | null) => string;
  callToolMeet: string;
  callToolMeetHint: string;
  callToolMeetNeedsCalendar: string;
  callToolInUse: string;
  callToolUse: string;
  callToolConnect: string;
  /** Not connected yet: connect the account, then switch calls to it in one step. */
  callToolConnectAndUse: string;
  /** Google Meet before the Google calendar is connected. */
  callToolMeetConnectHint: string;
  callToolActionsFor: (tool: string) => string;
  callToolCopyEmail: string;
  callToolDisconnect: string;
  callToolConfirmDisconnect: (email: string | null) => string;
  callToolFailed: string;
  approvalTitle: string;
  approvalHint: string;
  approvalOn: string;
  approvalOff: string;
  waitLoading: string;
  waitStandard: (hours: number) => string;
  waitOwn: string;
  waitHours: string;
  waitRange: (maxHours: number) => string;
  waitSave: string;
  waitSaved: string;
  waitFailed: string;
  /** BookingWaitField: the hours label, the usual wait it starts from, and the way back to it. */
  waitCaseHours: string;
  waitCaseUsual: (hours: number, own: boolean) => string;
  waitCaseDiffers: string;
  waitCaseReset: (hours: number) => string;
  policyWaitLimit: (who: string) => string;
  policyWaitLimitHint: string;
  // Booking links (BookingLinksManager, BookingLinkEditor)
  linksTitle: string;
  linksIntro: string;
  linksLoading: string;
  linksNone: string;
  linkNew: string;
  linkEdit: string;
  linkCopy: string;
  linkCopied: string;
  linkCopyFailed: string;
  linkMakeDefault: string;
  linkSwitchOff: string;
  linkSwitchOn: string;
  linkDelete: string;
  linkConfirmDelete: (name: string) => string;
  linkDeleted: string;
  linkSaved: string;
  linkCreated: string;
  linkFailed: string;
  linkSaveFailed: string;
  linkActionsFor: (name: string) => string;
  linkDefaultBadge: string;
  linkOffBadge: string;
  linkDaysAheadShort: (days: number) => string;
  linkDailyCapShort: (n: number) => string;
  /** A capped link's count, e.g. "3 of 10 booked". */
  linkUsedShort: (used: number, max: number) => string;
  /** An expiring link's last day, already formatted for the viewer. */
  linkUntilShort: (date: string) => string;
  linkExpiredBadge: string;
  linkFullBadge: string;
  linkExpires: string;
  linkMaxBookings: string;
  linkEndHelp: string;
  linkCreateTitle: string;
  linkEditTitle: string;
  linkClose: string;
  linkName: string;
  linkSlug: string;
  linkSlugPlaceholder: string;
  linkSlugHelp: string;
  linkDescription: string;
  linkDuration: string;
  linkColor: string;
  linkBufferBefore: string;
  linkBufferAfter: string;
  linkBufferHelp: (min: number, max: number) => string;
  linkDaysAhead: string;
  linkDailyCap: string;
  linkUsual: string;
  linkUnlimited: string;
  linkActive: string;
  linkDefault: string;
  linkCancel: string;
  linkSave: string;
  linkCreate: string;
  linkExternal: string;
  linkExternalHelp: string;
  linkExternalUrl: string;
  linkExternalCallUrl: string;
  linkExternalBadge: string;
  linkOpenExternal: string;
  // Availability (AvailabilityEditor)
  availTitle: string;
  availIntro: (zone: string) => string;
  availTabWeekly: string;
  availTabDates: string;
  availTabTimeOff: string;
  availTabHolidays: string;
  availRibbon: string;
  availDayNames: Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', string>;
  availDayOff: string;
  availAddHours: string;
  availRemoveHours: (day: string, start: string, end: string) => string;
  availBuffer: string;
  availBufferHelp: string;
  availDayBuffer: string;
  availDayBufferFor: (day: string) => string;
  availLengthFor: (day: string, start: string, end: string) => string;
  availLengthUsual: string;
  availBufferSameAsDefault: (minutes: number) => string;
  availMinutes: (minutes: number) => string;
  availOpenDay: (day: string) => string;
  availDatesIntro: string;
  availDate: string;
  availClosedAllDay: string;
  availAddChange: string;
  availNoChanges: string;
  availTimeOffIntro: string;
  /** After "From" or "To", the name of the time beside the day, for a screen reader. */
  availTimeOfDay: string;
  availFrom: string;
  availTo: string;
  availPartDay: string;
  availAddTimeOff: string;
  availNoTimeOff: string;
  availRemove: string;
  /** A period listed as one entry (several sets of hours over the same dates): remove all of it. */
  availRemoveAll: string;
  /** The accessible name of the button that removes one set of hours inside a period. */
  availRemovePeriodHours: (what: string) => string;
  availHolidaysIntro: string;
  availObserve: string;
  availRegion: string;
  availWorking: string;
  availNoHolidays: string;
  availZone: string;
  availSave: string;
  availSaved: string;
  availDiscard: string;
  availUnsaved: string;
  availLoading: string;
  availFailed: string;
  availNoHours: string;
  /** Weekly hours that start or stop on a date (SeasonalHours). */
  availSeasonTitle: string;
  availSeasonIntro: string;
  availSeasonNone: string;
  availSeasonDays: string;
  availSeasonStarts: string;
  availSeasonEnds: string;
  availSeasonLength: string;
  availSeasonAdd: string;
  /** The button that opens the form for hours for a set time. */
  availSeasonOpen: string;
  availSeasonEnded: string;
  availSeasonNeedsDate: string;
  availSeasonBackwards: string;
  /** The dates a row applies for, each already formatted; either may be open. */
  availSeasonWhen: (from: string | null, until: string | null) => string;
  availSeasonHours: (days: string, start: string, end: string, length: number | null) => string;
  /**
   * Weekly hours only for a set period (the product's policy `weekly_hours_need_dates`): the tab,
   * the section and its empty state, the button, the "both dates" hint, the label on a row left
   * with no end date, the problem that blocks a save while one is left, and the ribbon's title.
   */
  availTabPeriods: string;
  availPeriodTitle: string;
  availPeriodIntro: string;
  availPeriodNone: string;
  availPeriodOpen: string;
  availPeriodNeedsDates: string;
  availPeriodNoEnd: string;
  availPeriodOpenEnded: string;
  availRibbonThisWeek: string;
  /** A date with extra hours added to its usual ones (a `dates` row), in Date changes. */
  availExtraHours: (windows: string) => string;
}

/** "1 day", "2 hours", "1 hour 30 minutes", "15 minutes". */
export function reminderLeadLabel(minutes: number): string {
  if (minutes >= 1440 && minutes % 1440 === 0) {
    const d = minutes / 1440;
    return `${d} ${d === 1 ? 'day' : 'days'}`;
  }
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h > 0 ? `${h} ${h === 1 ? 'hour' : 'hours'}` : '', m > 0 ? `${m} ${m === 1 ? 'minute' : 'minutes'}` : ''].filter(Boolean).join(' ');
}

export const DEFAULT_LABELS: CalendarLabels = {
  timesIn: (zone) => `Times in ${zone}`,
  timesInWith: (zone, other) => `Times in ${zone}, with ${other} under each`,
  today: 'Today',
  previousPeriod: (v) => `Previous ${v}`,
  nextPeriod: (v) => `Next ${v}`,
  weekRange: (from, to) => `Week of ${from} to ${to}`,
  calendarView: 'Calendar view',
  viewName: (v) => ({ month: 'Month', week: 'Week', day: 'Day' })[v],
  loadingCalendar: 'Loading the calendar…',
  busyElsewhere: 'Busy elsewhere',
  busyElsewhereLegend: 'Busy elsewhere: your other products and your connected calendar',
  busyStale: 'Your connected calendar has not been read recently, so some busy time may be missing.',
  statusLegend: 'Status',
  meetingStatus: (s) => ({ pending_approval: 'Awaiting approval', scheduled: 'Scheduled', confirmed: 'Confirmed', in_progress: 'In progress', completed: 'Completed', cancelled: 'Cancelled', no_show: 'No-show', rescheduled: 'Rescheduled' } as Record<string, string>)[s] ?? s,
  statusFilterLabel: 'Status',
  statusFilterAll: 'All statuses',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  chooseMonth: 'Choose a month',
  openTimes: (n) => (n === 0 ? 'no open times' : n === 1 ? '1 open time' : `${n} open times`),
  openTimesShort: (n) => (n === 1 ? '1 time' : `${n} times`),
  availabilityLegend: 'How many times are open',
  availabilityLevel: (level) => ({ high: 'Many', medium: 'Some', low: 'A few', none: 'None' })[level],
  loadingMonth: 'Finding open days…',
  noOpenDays: 'No open times this month. Try the next one.',
  tryAgain: 'Try again',
  noTimes: 'No times are open in this range.',
  dayPeriod: (p) => ({ early_morning: 'Early morning', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' })[p],
  findingTimes: 'Finding open times…',
  holdingFor: (m, s) => `We are holding this time for ${m}:${s}.`,
  pickAnother: 'Pick another time',
  confirm: 'Confirm booking',
  confirming: 'Booking…',
  bookedFor: (when) => `Booked for ${when}.`,
  slotTaken: 'That time was just taken. Please pick another.',
  holdExpired: 'We held that time for you, but the hold ran out. Please pick a time again.',
  bookingFailed: 'Something went wrong while booking. Please try again.',
  staleCalendars: 'Some calendars have not synced recently, so a time shown here may already be taken. We check again when you book.',
  moreItems: (n) => `+${n} more`,
  fewerItems: 'Show fewer',
  allDay: 'all day',
  weekOf: (date) => `Week of ${date}`,
  zonePromptAria: 'Timezone for your emails',
  zonePromptTitle: (profile, zone) => `Your emails use ${profile} (${zone})`,
  zonePromptBody: (booked, zone) =>
    `You booked on ${booked} (${zone}). Your emails and calendar invites use the timezone on your profile. Switch them to ${booked}?`,
  zonePromptKeep: (profile) => `Keep ${profile}`,
  zonePromptUse: (booked) => `Use ${booked}`,
  zonePromptSaving: 'Saving…',
  zonePromptDone: (booked, zone) => `Done. Your emails and calendar invites now use ${booked} (${zone}).`,
  zonePromptFailed: 'Your profile could not be updated. Please try again.',
  scratchpadTitle: 'Scratchpad',
  scratchpadHint: 'Only you see this. It is kept as you type.',
  scratchpadPlaceholder: 'Jot things down as the call goes…',
  scratchpadLoading: 'Loading…',
  scratchpadSaving: 'Saving…',
  scratchpadSaved: 'Saved',
  scratchpadUnsaved: 'Not saved yet',
  scratchpadFailed: 'Your scratchpad could not be saved. Please try again.',
  scratchpadCommit: 'Save',
  scratchpadCommitting: 'Saving…',
  scratchpadCommitted: 'Saved.',
  scratchpadShow: 'Scratchpad',
  scratchpadHide: 'Hide scratchpad',
  scratchpadHasText: 'Has notes',
  wrapUpTitle: 'You have notes in your scratchpad',
  wrapUpHint: 'The call is over. Save them, keep them for next time, or let them go.',
  wrapUpKeep: 'Keep as a draft',
  wrapUpDiscard: 'Discard',
  wrapUpDiscardConfirm: 'Discard these notes for good?',
  wrapUpDiscardYes: 'Discard',
  wrapUpDiscardNo: 'Keep them',
  proposalTitle: (action) => action,
  proposalYours: 'Your notes',
  proposalTheirs: 'Suggested',
  proposalAccept: 'Use this version',
  proposalDismiss: 'Keep mine',
  proposalWorking: 'Working on it…',
  pendingPadsTitle: (count) =>
    count === 1
      ? 'Your scratchpad from a call is not saved to the meeting notes yet'
      : `Your scratchpads from ${count} calls are not saved to the meeting notes yet`,
  pendingPadsHint: 'Only you can see a scratchpad. Review it, then save it to the meeting notes or discard it.',
  pendingPadsReview: 'Review',
  pendingPadsDismiss: 'Hide for now',
  padReviewTitle: (meeting) => `Scratchpad: ${meeting}`,
  padReviewHint: 'Only you see these. Changes are kept as you type.',
  padReviewClose: 'Close',
  padReviewDiscard: 'Discard scratchpad',
  padReviewDiscardAsk: 'Discard this scratchpad for good? This cannot be undone.',
  padReviewOpenMeeting: 'Open meeting',
  meetingDate: 'Date',
  meetingTime: 'Time',
  meetingWhere: 'Where',
  meetingLink: 'Meeting link',
  meetingAbout: 'About',
  meetingCancelReason: 'Cancellation reason',
  meetingPeople: 'People',
  meetingResponse: (r) => ({ accepted: 'Confirmed', declined: 'Declined', pending: 'Awaiting answer' } as Record<string, string>)[r] ?? null,
  meetingAttendance: (a) => ({ attended: 'Joined the call', no_show: 'Did not join' } as Record<string, string>)[a] ?? null,
  meetingDetails: 'Details',
  meetingActions: 'Actions',
  meetingLength: 'Length',
  meetingMinutes: (minutes) => `${minutes} minutes`,
  meetingTimesShownIn: 'Times shown in',
  meetingBooked: 'Booked on',
  meetingBookedZone: 'Timezone booked in',
  meetingTheirTime: (when) => `Their time: ${when}`,
  meetingHistory: 'History',
  meetingHistoryEvent: (e) => ({
    created: 'Booked', confirmed: 'Booked', approved: 'Approved', declined: 'Declined', rescheduled: 'Rescheduled',
    proposal_accepted: 'Moved to a new time', cancelled: 'Cancelled', rebooked: 'Booked again',
  } as Record<string, string>)[e] ?? null,
  meetingHistoryLine: (what, when, by) => `${what} on ${when}${by ? ` by ${by}` : ''}`,
  meetingHistoryMoved: (from, to) => `From ${from} to ${to}`,
  meetingHistoryReason: (reason) => `Reason: ${reason}`,
  quickViewClose: 'Close',
  quickViewJoin: 'Join meeting',
  quickViewOpenPage: 'Open meeting page',
  quickViewDetails: 'View details',
  quickViewLoading: 'Loading the meeting…',
  quickViewMore: 'More actions',
  linkTitle: (noun) => `Link to a ${noun}`,
  linkWhy: (noun) => `What this call decides is filed on the ${noun}, and the ${noun}'s next step can move on once the call has happened.`,
  linkNone: (noun) => `This person has no ${noun} with you to link it to.`,
  linkConfirm: (noun) => `Link to ${noun}`,
  linkBusy: 'Linking…',
  linkKeep: 'Not now',
  linkCurrent: 'linked now',
  linkSuggested: 'waiting on this call',
  linkMeetingFailed: 'The meeting could not be linked. Please try again.',
  linkAction: (noun) => `Link to ${noun}`,
  cancelTitle: 'Cancel this meeting?',
  cancelWhoIsTold: (who) => `${who} will be told it is cancelled, with your reason. This cannot be undone.`,
  cancelReason: 'Reason',
  cancelReasonHint: 'At least 5 characters.',
  cancelKeep: 'Keep meeting',
  cancelConfirm: 'Cancel meeting',
  cancelFailed: 'The meeting could not be cancelled.',
  cancelLateOffer: 'You can still move it to another time instead.',
  cancelRescheduleInstead: 'Reschedule instead',
  rescheduleTitle: 'Move this meeting',
  rebookTitle: 'Book a new time',
  rebookMissed: (when) => `Missed: ${when}`,
  rebookConfirm: (time) => `Book ${time}`,
  rebookAction: 'Book a new time',
  rescheduleNow: (when) => `Now: ${when}`,
  reschedulePrevDay: 'Previous day',
  rescheduleNextDay: 'Next day',
  rescheduleNoTimes: 'No open times on this day. Try another day.',
  rescheduleLoading: 'Finding open times…',
  rescheduleReason: 'Reason (optional)',
  rescheduleConfirm: (time) => `Move to ${time}`,
  reschedulePick: 'Pick a new time',
  rescheduleFailed: 'The meeting could not be moved.',
  rescheduleChooseDay: 'Choose a day',
  rescheduleOtherDay: 'Choose another day',
  meetingLinkNone: 'No video link',
  meetingLinkNoneHint: 'This meeting is not a video call.',
  meetingLinkClosed: 'Closed',
  meetingLinkOpen: 'Open now',
  meetingLinkOpenHint: 'Join from this page.',
  meetingLinkOpensAt: (time) => `Opens at ${time}`,
  meetingLinkOpensHint: (lead) => (lead > 0 ? `${lead} minutes before the start. Join from this page then.` : 'Join from this page then.'),
  notesTitle: 'Notes',
  notesEmpty: 'No notes yet.',
  notesLoading: 'Loading notes…',
  notesPlaceholder: 'Write a note about this meeting…',
  notesPrivate: 'Only visible to me',
  notesPrivateHint: 'Private notes are never shown to anyone else.',
  notesAdd: 'Add note',
  notesAdding: 'Adding…',
  notesSave: 'Save',
  notesCancel: 'Cancel',
  notesMenu: 'Note actions',
  notesEdit: 'Edit',
  notesCopy: 'Copy text',
  notesCopied: 'Copied.',
  notesDelete: 'Delete',
  notesDeleteAsk: 'Delete this note? This cannot be undone.',
  notesPrivateBadge: 'Private',
  notesSomeone: 'Someone',
  participantsTitle: 'Participants',
  participantsLoading: 'Loading who is on this meeting…',
  participantsEmpty: 'Nobody else is on this meeting yet. Invite someone below.',
  participantKind: (k) => ({ organizer: 'Host', host: 'Co-host', booker: 'Client', attendee: 'Invited', guest: 'Optional' })[k],
  participantsMenu: (name) => `Actions for ${name}`,
  participantsCopyEmail: 'Copy email',
  participantsCopied: 'Email copied.',
  participantsRemove: 'Remove from meeting',
  participantsRemoveAsk: (name) => `Remove ${name} from this meeting? They will no longer get its details or the link.`,
  participantsInvite: 'Invite someone',
  participantsEmail: 'Email address',
  participantsName: 'Name (optional)',
  participantsOptional: 'Optional',
  participantsOptionalHint: 'Invited people are expected to attend; optional people may join.',
  participantsAdd: 'Invite',
  participantsAdding: 'Inviting…',
  participantsBadEmail: 'Enter a valid email address.',
  participantsFailed: 'That did not work. Please try again.',
  notesFailed: 'That did not work. Please try again.',
  holidayTitle: 'Public holidays',
  holidayRegion: 'Country or province',
  holidayYear: 'Year',
  holidayPrevYear: 'Previous year',
  holidayNextYear: 'Next year',
  holidayWaiting: 'Waiting for review',
  holidayWaitingHint: "Researched dates that close nobody's calendar until you confirm them.",
  holidayList: 'Holidays',
  holidayRemoved: 'Removed or rejected',
  holidayEmpty: 'No holidays for this year yet.',
  holidayLoading: 'Loading…',
  holidayEstimated: 'Estimated',
  holidayConfirm: 'Confirm',
  holidayReject: 'Reject',
  holidayRemove: 'Remove',
  holidayRemoveAsk: (name, date) => `Remove ${name} (${date})? Calendars open on that day again, and the yearly update will not put it back.`,
  holidayPutBack: 'Put back',
  holidayRejected: 'Rejected',
  holidayAddTitle: 'Add a holiday',
  holidayAddDate: 'Date',
  holidayAddName: 'Name',
  holidayAdd: 'Add',
  holidaySourceManual: 'Added by an admin',
  holidaySourceComputed: 'Official calendar',
  holidayFailed: 'That change did not save. Please try again.',
  reminderTitle: 'Meeting reminders',
  reminderIntro: 'Everyone a meeting is for gets a reminder at each of these times before it starts. A meeting booked later than a reminder time skips that one.',
  reminderNone: 'No reminders are sent.',
  reminderLead: (minutes) => `${reminderLeadLabel(minutes)} before`,
  reminderRemove: (lead) => `Remove the reminder ${lead}`,
  reminderAddAmount: 'How long before',
  reminderAddUnit: 'Unit',
  reminderUnitMinutes: 'minutes',
  reminderUnitHours: 'hours',
  reminderUnitDays: 'days',
  reminderAdd: 'Add',
  reminderSave: 'Save reminder times',
  reminderSaved: 'Saved',
  reminderUseDefault: 'Use the standard times',
  reminderIsDefault: 'These are the standard times.',
  reminderLoading: 'Loading reminder times...',
  reminderTooMany: (max) => `Up to ${max} reminders.`,
  reminderOutOfRange: 'A reminder must be between 1 minute and 7 days before.',
  reminderFailed: 'Those reminder times did not save. Please try again.',
  policyTitle: 'Scheduling rules',
  policyIntro: 'How every booking on this platform is scheduled. Changes apply to new bookings straight away.',
  policyLoading: 'Loading the scheduling rules...',
  policyBuffers: 'Time kept free around meetings',
  policyMinBuffer: 'Smallest allowed (minutes)',
  policyDefaultBuffer: 'Usual (minutes)',
  policyMaxBuffer: 'Largest allowed (minutes)',
  policyBufferChoices: 'Choices people pick from',
  policyAddChoice: 'Add choice',
  policyRemoveChoice: (minutes) => `Remove ${minutes} minutes`,
  policyBooking: 'Booking',
  policyNotice: 'Least notice (minutes)',
  policyNoticeHint: 'The soonest a time can be booked, counted from now.',
  policyHorizon: 'How far ahead (days)',
  policyHold: 'Hold a picked time for (minutes)',
  policySeedWeek: 'The week a new person starts with',
  policySeedWeekHint: 'Also the hours a day gets when someone turns it on.',
  policyObserveHolidays: "Close on a person's public holidays unless they choose otherwise",
  policyWeeklyNeedDates: 'Weekly hours only for a set period',
  policyWeeklyNeedDatesHint: 'People set weekly hours with a start and an end date, such as two weeks for interviews, instead of hours that run every week. Hours already saved without dates must be given dates before they can be saved again.',
  policyRecords: 'Meeting records',
  policyWait: 'Wait before booking',
  policyWaitHint: 'Times open only this long after the event, for the person it happened to. 0 means no wait.',
  policyWaitField: (event) => `${event} (hours)`,
  policyEraseAfter: 'Erase ended meetings after (days)',
  policyEraseAfterHint: 'Their notes, pads and attendee details are erased for good. Leave empty to keep them; a regulated practice may have to keep records for years. 30 to 3650.',
  policySave: 'Save rules',
  policySaved: 'Saved',
  policyUseDefault: 'Use the standard rules',
  policyIsDefault: 'Using the standard rules',
  policyFailed: 'Those scheduling rules did not save. Please try again.',
  policyCalls: 'Calls',
  policyCallToolsOffered: 'Call tools people may use instead of the built-in room',
  policyCallToolsHint: 'Each person connects their own account. Google Meet runs on their connected Google calendar.',
  policyCallTool: (tool) => (tool === 'zoom' ? 'Zoom' : 'Google Meet'),
  policyBackupCall: 'Backup when a call cannot be rescued',
  policyBackupCallOff: 'No backup',
  policyBackupCallHint: 'When the call room cannot be fixed, the people in the call can switch to a matching meeting made on the backup account below.',
  policyBackupNotReady: (reason) => `Not available yet: ${reason}`,
  policyBackupReady: 'Ready: the backup account is connected.',
  backupTitle: 'Backup call account',
  backupIntro: 'A Google account the platform owns. When a call room cannot be fixed, the backup Google Meet is made on this account, with everyone in the call invited.',
  backupLoading: 'Loading the backup account...',
  backupNone: 'No backup account connected yet.',
  backupActive: 'Connected',
  backupNeedsReauth: 'Needs reconnecting: backup calls cannot be made until it is.',
  backupConnect: 'Connect a Google account',
  backupReconnect: 'Reconnect',
  backupDisconnect: 'Disconnect',
  backupActionsFor: (email) => `Actions for ${email}`,
  backupConfirmDisconnect: (email) => `Disconnect ${email ?? 'the backup account'}? Backup calls stop until another account is connected.`,
  backupOpenAccess: 'Use a Google Workspace account whose Meet access is set to "Open" in the Workspace admin console. Otherwise nobody is in the meeting to let the guests in, and they wait at "Asking to join".',
  backupFailed: 'That did not work. Please try again.',
  rulesTitle: 'Public holidays by place',
  rulesIntro: 'The places people can observe holidays for, and the rule that gives each holiday its date. Every product uses these.',
  rulesLoading: 'Loading the places...',
  rulesPlace: 'Place',
  rulesPlaceCode: 'Code (e.g. KE or CA-ON)',
  rulesPlaceName: 'Place name',
  rulesAddPlace: 'Add place',
  rulesNone: 'No holidays yet.',
  rulesNoDate: 'Not this year',
  rulesEdit: 'Edit',
  rulesActionsFor: (name) => `Actions for ${name}`,
  rulesRemove: 'Remove',
  rulesConfirmRemove: (name) => `Remove ${name}? Its dates stop closing calendars.`,
  rulesAdd: 'Add holiday',
  rulesChange: 'Change holiday',
  rulesSave: 'Save holiday',
  rulesName: 'Name',
  rulesKind: 'Falls on',
  rulesKindName: (kind) => ({ fixed: 'The same date every year', nth_weekday: 'A weekday of the month (e.g. 2nd Monday)', last_weekday: 'The last weekday of the month', weekday_on_or_before: 'A weekday on or before a date', easter_offset: 'Days from Easter Sunday' })[kind],
  rulesNth: 'Which one (1 to 5)',
  rulesWeekday: 'Weekday',
  rulesMonth: 'Month',
  rulesDay: 'Day',
  rulesEasterDays: 'Days from Easter (Good Friday is -2)',
  rulesActive: 'In use',
  rulesWeekdayName: (d) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][d - 1] ?? String(d),
  rulesMonthName: (m) => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1] ?? String(m),
  rulesDescribe: (kind, p) => {
    const day = (d?: number) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][(d ?? 1) - 1];
    const month = (m?: number) => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][(m ?? 1) - 1];
    const nth = ['', 'first', 'second', 'third', 'fourth', 'fifth'][p.n ?? 1];
    switch (kind) {
      case 'fixed': return `${month(p.month)} ${p.day}`;
      case 'nth_weekday': return `The ${nth} ${day(p.weekday)} of ${month(p.month)}`;
      case 'last_weekday': return `The last ${day(p.weekday)} of ${month(p.month)}`;
      case 'weekday_on_or_before': return `The ${day(p.weekday)} on or before ${month(p.month)} ${p.day}`;
      case 'easter_offset': return p.days === 0 ? 'Easter Sunday' : `${Math.abs(p.days ?? 0)} days ${(p.days ?? 0) < 0 ? 'before' : 'after'} Easter Sunday`;
      default: return kind;
    }
  },
  rulesPreview: (year) => `Dates in ${year}`,
  rulesFailed: 'That holiday change did not save. Please try again.',
  connTitle: 'Connected calendars',
  connIntro: 'Busy time on a connected calendar keeps you from being double-booked, in every product you use.',
  connLoading: 'Loading your calendars...',
  connNone: 'No calendar connected yet.',
  connProvider: (p) => (p === 'google' ? 'Google Calendar' : 'Outlook Calendar'),
  connNoEmail: 'Connected account',
  connNeedsReauth: 'Needs reconnecting: busy time is not being read.',
  connSynced: (iso) => `Busy time read ${new Date(iso).toLocaleString()}`,
  connNotSyncedYet: 'Reading busy time for the first time...',
  connReconnect: 'Reconnect',
  connActionsFor: (provider) => `Actions for ${provider}`,
  connDisconnect: 'Disconnect',
  connConfirmDisconnect: (provider, email) => `Disconnect ${provider}${email ? ` (${email})` : ''}? Its busy time stops counting.`,
  connConnect: (provider) => `Connect ${provider}`,
  connFailed: 'That did not work. Please try again.',
  callToolsTitle: 'How your calls happen',
  callToolsIntro: 'People still book with you here. Choose which tool runs the actual call. It applies to new bookings; meetings already booked keep their links.',
  callToolsLoading: 'Loading your call tools...',
  callToolProductRoom: 'Built-in video',
  callToolProductRoomHint: 'Nothing to set up: the call link is made for you.',
  callToolZoom: 'Zoom',
  callToolZoomHint: 'Calls run on your own Zoom account.',
  callToolZoomConnectedAs: (email) => `Connected as ${email ?? 'your Zoom account'}`,
  callToolMeet: 'Google Meet',
  callToolMeetHint: 'Calls run on your own Google account, added to the booking in your Google calendar.',
  /** @deprecated replaced by callToolMeetConnectHint and the "Connect and use" button. */
  callToolMeetNeedsCalendar: 'Connect your Google calendar first: Google Meet runs on it.',
  callToolInUse: 'In use',
  callToolUse: 'Use this',
  callToolConnect: 'Connect',
  callToolConnectAndUse: 'Connect and use',
  callToolMeetConnectHint: 'Calls run on your own Google account. Connecting also adds your Google calendar, so busy time there keeps you from being double-booked.',
  callToolActionsFor: (tool) => `Actions for ${tool}`,
  callToolCopyEmail: 'Copy email',
  callToolDisconnect: 'Disconnect',
  callToolConfirmDisconnect: (email) => `Disconnect Zoom${email ? ` (${email})` : ''}? Its access is revoked in every product you use, and new bookings use built-in video. Meetings already booked keep their links.`,
  callToolFailed: 'That did not work. Please try again.',
  approvalTitle: 'Approve each booking',
  approvalHint: 'When on, a new booking waits for you to approve it before it is confirmed, and the person is told it is pending.',
  approvalOn: 'On',
  approvalOff: 'Off',
  waitLoading: 'Loading your wait...',
  waitStandard: (hours) => (hours === 0 ? 'Use the standard wait (none)' : `Use the standard wait (${hours} ${hours === 1 ? 'hour' : 'hours'})`),
  waitOwn: 'Set my own',
  waitHours: 'Hours',
  waitRange: (maxHours) => `0 (none) to ${maxHours % 24 === 0 ? `${maxHours / 24} ${maxHours === 24 ? 'day' : 'days'}` : `${maxHours} hours`}.`,
  waitSave: 'Save wait',
  waitSaved: 'Saved',
  waitFailed: 'That wait did not save. Please try again.',
  waitCaseHours: 'Hours before their first times open',
  waitCaseUsual: (hours, own) => `${own ? 'Your usual wait' : 'The standard wait you follow'} is ${hours === 0 ? 'none' : `${hours} ${hours === 1 ? 'hour' : 'hours'}`}. Change it here for this booking only.`,
  waitCaseDiffers: 'Different from your usual wait, for this booking only.',
  waitCaseReset: (hours) => `Use my usual (${hours === 0 ? 'none' : `${hours} ${hours === 1 ? 'hour' : 'hours'}`})`,
  policyWaitLimit: (who) => `Most ${who} may choose (hours)`,
  policyWaitLimitHint: 'People may set their own wait up to this. Others choose any wait up to 90 days.',
  linksTitle: 'Booking links',
  linksIntro: 'Each link is a way to book time with you, with its own length and rules.',
  linksLoading: 'Loading your links...',
  linksNone: 'No booking links yet. Create one to start taking bookings.',
  linkNew: 'Create link',
  linkEdit: 'Edit',
  linkCopy: 'Copy reference',
  linkCopied: 'Reference copied',
  linkCopyFailed: 'The reference could not be copied. Select it and copy it instead.',
  linkMakeDefault: 'Make default',
  linkSwitchOff: 'Switch off',
  linkSwitchOn: 'Switch on',
  linkDelete: 'Delete',
  linkConfirmDelete: (name) => `Delete "${name}"? It stops taking bookings. Meetings already booked through it stay booked.`,
  linkDeleted: 'Link deleted',
  linkSaved: 'Link saved',
  linkCreated: 'Link created',
  linkFailed: 'That did not work. Please try again.',
  linkSaveFailed: 'The link could not be saved.',
  linkActionsFor: (name) => `Actions for ${name}`,
  linkDefaultBadge: 'Default',
  linkOffBadge: 'Off',
  linkDaysAheadShort: (days) => `up to ${days} days ahead`,
  linkDailyCapShort: (n) => `at most ${n} a day`,
  linkUsedShort: (used, max) => `${used} of ${max} booked`,
  linkUntilShort: (date) => `until ${date}`,
  linkExpiredBadge: 'Expired',
  linkFullBadge: 'Fully booked',
  linkExpires: 'Last day to book',
  linkMaxBookings: 'Total bookings allowed',
  linkEndHelp: 'Leave both empty to keep the link open. When the last day passes or the total is reached, the link stops offering times.',
  linkCreateTitle: 'Create booking link',
  linkEditTitle: 'Edit booking link',
  linkClose: 'Close',
  linkName: 'Name',
  linkSlug: 'Reference',
  linkSlugPlaceholder: 'Made from the name',
  linkSlugHelp: 'Your own short reference for this link. Lowercase letters, numbers and dashes.',
  linkDescription: 'Description',
  linkDuration: 'Length',
  linkColor: 'Colour',
  linkBufferBefore: 'Break before (minutes)',
  linkBufferAfter: 'Break after (minutes)',
  linkBufferHelp: (min, max) => `Leave empty to keep your usual break, or set ${min} to ${max} minutes for this link.`,
  linkDaysAhead: 'Bookable up to (days ahead)',
  linkDailyCap: 'Most bookings a day',
  linkUsual: 'Usual',
  linkUnlimited: 'No limit',
  linkActive: 'Taking bookings',
  linkDefault: 'Default link',
  linkCancel: 'Cancel',
  linkSave: 'Save changes',
  linkCreate: 'Create link',
  linkExternal: 'Booked elsewhere (optional)',
  linkExternalHelp: 'Use your own scheduler instead: people book on that page and meet in that room.',
  linkExternalUrl: 'Booking page address',
  linkExternalCallUrl: 'Call room address',
  linkExternalBadge: 'External',
  linkOpenExternal: 'Open booking page',
  availTitle: 'Availability',
  availIntro: (zone) => `When people can book time with you. Times are on ${zone} time.`,
  availTabWeekly: 'Weekly hours',
  availTabDates: 'Date changes',
  availTabTimeOff: 'Time off',
  availTabHolidays: 'Public holidays',
  availRibbon: 'Your week at a glance',
  availDayNames: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },
  availDayOff: 'Unavailable',
  availAddHours: 'Add hours',
  availRemoveHours: (day, start, end) => `Remove ${start} to ${end} on ${day}`,
  availBuffer: 'Time kept free around each meeting',
  availBufferHelp: 'A day can keep a different break: set it on that day.',
  availDayBuffer: 'Break',
  availDayBufferFor: (day) => `Break around meetings on ${day}`,
  availLengthFor: (day, start, end) => `Meeting length from ${start} to ${end} on ${day}`,
  availLengthUsual: 'Usual length',
  availBufferSameAsDefault: (minutes) => `Usual (${minutes} min)`,
  availMinutes: (minutes) => `${minutes} min`,
  availOpenDay: (day) => `Take meetings on ${day}`,
  availDatesIntro: "Change one date's hours without touching your weekly pattern, or close it for the day.",
  availDate: 'Date',
  availClosedAllDay: 'Closed all day',
  availAddChange: 'Add change',
  availNoChanges: 'No date changes. Your weekly hours apply every week.',
  availTimeOfDay: 'time',
  availTimeOffIntro: 'Days or hours you are away. Nothing can be booked in them.',
  availFrom: 'From',
  availTo: 'To',
  availPartDay: 'Part of a day',
  availAddTimeOff: 'Add time off',
  availNoTimeOff: 'No time off planned.',
  availRemove: 'Remove',
  availRemoveAll: 'Remove all',
  availRemovePeriodHours: (what) => `Remove ${what}`,
  availHolidaysIntro: 'Close on the public holidays where you work. Pick any you will work anyway.',
  availObserve: 'Close on public holidays',
  availRegion: 'Where',
  availWorking: 'Working this day',
  availNoHolidays: 'No public holidays found for that place and year.',
  availZone: 'Time zone',
  availSave: 'Save availability',
  availSaved: 'Saved',
  availDiscard: 'Discard changes',
  availUnsaved: 'Unsaved changes',
  availLoading: 'Loading availability...',
  availFailed: 'Your availability did not save. Please try again.',
  availNoHours: 'No hours yet. Add the hours you can take meetings.',
  availSeasonTitle: 'Hours for a set time',
  availSeasonIntro: 'Weekly hours that start or stop on a date, such as a busy season or a temporary schedule. While they last, they add to the hours above.',
  availSeasonNone: 'No hours for a set time.',
  availSeasonDays: 'Days',
  availSeasonStarts: 'Starts on',
  availSeasonEnds: 'Ends on',
  availSeasonLength: 'Meeting length',
  availSeasonAdd: 'Add these hours',
  availSeasonOpen: 'Add hours for a set time',
  availSeasonEnded: 'ended',
  availSeasonNeedsDate: 'Pick a start date, an end date or both. Hours with neither belong in the week above.',
  availSeasonBackwards: 'The end date is before the start date.',
  availSeasonWhen: (from, until) => (from && until ? `${from} to ${until}` : from ? `From ${from}` : `Until ${until}`),
  availSeasonHours: (days, start, end, length) => `${days}: ${start} to ${end}${length ? `, ${length} min meetings` : ''}`,
  availTabPeriods: 'Weekly hours',
  availPeriodTitle: 'Weekly hours for a set period',
  availPeriodIntro: 'Pick the days and hours you can take calls, and the dates they run from and to, such as two weeks set aside for interviews. Outside a period, nobody can book time with you.',
  availPeriodNone: 'No periods yet. Nobody can book time with you until you add one.',
  availPeriodOpen: 'Add a period',
  availPeriodNeedsDates: 'Pick a start date and an end date.',
  availPeriodNoEnd: 'no end date: remove it and add it again with dates',
  availPeriodOpenEnded: 'Some weekly hours have no start or end date. Remove them, or add them again with dates, before saving.',
  availRibbonThisWeek: 'The next 7 days at a glance',
  availExtraHours: (windows) => `Extra hours: ${windows}`,
};

/** Extra classes per part, appended to the package's own (never replacing them). */
export interface CalendarClassNames {
  week: string;
  month: string;
  item: string;
  slots: string;
  slot: string;
  slotSelected: string;
  flow: string;
  button: string;
  buttonPrimary: string;
  zonePrompt: string;
  editor: string;
  scratchpad: string;
  scratchpadDock: string;
  holidayEditor: string;
  reminderEditor: string;
  availabilityEditor: string;
  policyEditor: string;
  holidayRulesEditor: string;
  connectionsPanel: string;
  backupAccountPanel: string;
  statusFilter: string;
  linksManager: string;
  linkEditor: string;
  input: string;
  notes: string;
  meeting: string;
  pendingPads: string;
  padReview: string;
  proposal: string;
}

export type ColorScheme = 'light' | 'dark' | 'auto';

export interface CalendarUiConfig {
  theme?: Partial<CalendarTheme>;
  /** Tokens laid over `theme` when the scheme resolves to dark. */
  darkTheme?: Partial<CalendarTheme>;
  /** 'auto' follows the OS; a product with its own dark-mode switch passes 'light' or 'dark'. */
  colorScheme?: ColorScheme;
  labels?: Partial<CalendarLabels>;
  classNames?: Partial<CalendarClassNames>;
  /** 24 (default, '14:30') or 12 ('2:30 PM') for the compact times on buttons and the grid. */
  hourCycle?: 12 | 24;
}

export interface ResolvedCalendarUi {
  labels: CalendarLabels;
  classNames: Partial<CalendarClassNames>;
  hourCycle: 12 | 24;
  /** date-fns pattern for a compact time: 'HH:mm' or 'h:mm a'. */
  timePattern: string;
}

const RESOLVED_DEFAULT: ResolvedCalendarUi = { labels: DEFAULT_LABELS, classNames: {}, hourCycle: 24, timePattern: 'HH:mm' };

const CalendarUiContext = createContext<ResolvedCalendarUi>(RESOLVED_DEFAULT);

/** The resolved labels, classes and hour cycle; the defaults when there is no provider. */
export function useCalendarUi(): ResolvedCalendarUi {
  return useContext(CalendarUiContext);
}

/** Join class names, skipping empties. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

const DARK_QUERY = '(prefers-color-scheme: dark)';

function subscribeToScheme(onChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => undefined;
  const mql = window.matchMedia(DARK_QUERY);
  mql.addEventListener('change', onChange);

  return () => mql.removeEventListener('change', onChange);
}

const osPrefersDark = (): boolean => typeof window !== 'undefined' && !!window.matchMedia?.(DARK_QUERY).matches;

export interface CalendarUiProviderProps extends CalendarUiConfig {
  children: ReactNode;
  className?: string;
}

/**
 * One wrapper around a product's calendar surfaces. It renders a `div.cal-root`, a normal block box
 * (since 0.39.0; it was `display: contents`, which swallowed every margin a product gave it), and
 * carries the theme as CSS variables plus `data-cal-scheme` (the resolved 'light' or 'dark'). Space
 * it like any other block: a `space-y` stack, a margin, or a flex or grid gap all apply.
 */
export function CalendarUiProvider({ theme, darkTheme, colorScheme = 'auto', labels, classNames, hourCycle = 24, className, children }: CalendarUiProviderProps) {
  const osDark = useSyncExternalStore(subscribeToScheme, osPrefersDark, () => false);
  const scheme: 'light' | 'dark' = colorScheme === 'auto' ? (osDark ? 'dark' : 'light') : colorScheme;

  const value = useMemo<ResolvedCalendarUi>(() => ({
    labels: { ...DEFAULT_LABELS, ...labels },
    classNames: classNames ?? {},
    hourCycle,
    timePattern: hourCycle === 12 ? 'h:mm a' : 'HH:mm',
  }), [labels, classNames, hourCycle]);

  const style = useMemo(
    () => themeStyle(scheme === 'dark' ? { ...theme, ...darkTheme } : theme),
    [scheme, theme, darkTheme],
  );

  return (
    <CalendarUiContext.Provider value={value}>
      <div className={cx('cal-root', className)} data-cal-scheme={scheme} style={style}>
        {children}
      </div>
    </CalendarUiContext.Provider>
  );
}
