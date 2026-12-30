/* ============================================================
   LEAP REMINDERS (local only, no server)

   Every leap date is a fixed number of weeks from the due date, so the
   whole schedule is known the moment mama types that date in. That is
   why this needs no backend: the notifications are handed to iOS once
   and it delivers them, even if the app is never opened again.

   API per the SDK 57 docs:
   https://docs.expo.dev/versions/v57.0.0/sdk/notifications/
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { BabyProfile, computeBabyState } from './leapEngine';
import { LEAPS } from './sampleData';
import { suggestedGame } from './today';

/** The one notice of the feed clock. The reminders are laid down again on
 *  every launch, and must leave it alone. */
const FEED_ID = 'muby.feed.switch';
export const REMINDERS_KEY = 'bww.reminders.v1';
const WEEKLY_KEY = 'bww.reminders.weekly.v1';

/** Before and after each Leap, and one game a week. Both are hers to turn on. */
export interface ReminderChoice {
  leaps: boolean;
  weekly: boolean;
}
export const NO_REMINDERS: ReminderChoice = { leaps: false, weekly: false };

/** How much warning a mother gets before the fussy days start. */
const HEADS_UP_DAYS = 3;
/** 9am local. A leap warning at 3am helps nobody. */
const SEND_HOUR = 9;

/** Banner + list, no sound: this is a heads-up, not an alarm. With the app
 *  open the bar at the bottom already says "Đổi bên". */
Notifications.setNotificationHandler({
  handleNotification: async n => {
    const show = n.request.identifier !== FEED_ID;
    return { shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: show, shouldShowList: show };
  },
});

/** Where a tap on the reminder leads. */
export type ReminderTarget = { to: 'leap'; leap: number } | { to: 'today' } | { to: 'game'; leap: number; game: number };

export interface LeapReminder {
  title: string;
  body: string;
  at: Date;
  data: ReminderTarget;
}

/** Leap weeks count from the due date; brain development starts in the womb. */
function anchorOf(profile: BabyProfile): Date | null {
  const iso = profile.dueDate || profile.dob;
  if (!iso) return null;
  const d = new Date(iso + 'T00:00:00');
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Pure: what would be scheduled for this baby, soonest first. */
export function leapReminders(profile: BabyProfile, now: Date = new Date()): LeapReminder[] {
  const anchor = anchorOf(profile);
  if (!anchor) return [];
  const reminderAtDay = (days: number) => {
    const d = new Date(anchor);
    d.setDate(d.getDate() + days);
    d.setHours(SEND_HOUR, 0, 0, 0);
    return d;
  };

  const name = profile.name?.trim() || 'Bé';
  const out: LeapReminder[] = [];
  for (const lp of LEAPS) {
    const heads = reminderAtDay(Math.ceil(lp.range[0] * 7) - HEADS_UP_DAYS);
    if (heads.getTime() > now.getTime()) {
      out.push({
        title: `Leap ${lp.n} · Còn khoảng ${HEADS_UP_DAYS} ngày`,
        body: `${name} có thể sắp vào Leap ${lp.n}. Mẹ xem trước 3 điều có thể thấy nhé.`,
        at: heads,
        data: { to: 'leap', leap: lp.n },
      });
    }
    /* The other half of the story. A mother who only ever hears about
       the hard days does not get to see what they were for. The day after
       the last one, when Tuần này shows what the baby has learned. */
    const after = reminderAtDay(Math.floor(lp.range[1] * 7) + 1);
    if (after.getTime() > now.getTime()) {
      out.push({
        title: `Leap ${lp.n} dự kiến đã qua`,
        body: lp.n < LEAPS.length ? `Mẹ xem ${name} vừa học được gì nhé.` : `${name} đã qua cả 10 Leap. Mẹ chọn một trò để chơi cùng con nhé.`,
        at: after,
        data: { to: 'today' },
      });
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
}

const DAY_MS = 86400000;
/** How many weekly ones are laid down at a time. Every launch lays them down
 *  again, so the list keeps moving ahead of her. With the 20 for the Leaps it
 *  stays well under the 64 that iOS keeps. */
const WEEKS_AHEAD = 10;

/** Pure: one game for each week the baby completes, until Leap 10 is over. A
 *  week that already has a reminder about a Leap goes without. */
export function weeklyReminders(profile: BabyProfile, leaps: readonly LeapReminder[], now: Date = new Date()): LeapReminder[] {
  const dob = new Date(profile.dob + 'T00:00:00');
  if (Number.isNaN(dob.getTime())) return [];
  const name = profile.name?.trim() || 'Bé';
  const out: LeapReminder[] = [];
  const lived = Math.floor((now.getTime() - dob.getTime()) / (7 * DAY_MS));
  for (let week = Math.max(1, lived); out.length < WEEKS_AHEAD; week++) {
    const at = new Date(dob);
    at.setDate(at.getDate() + week * 7);
    at.setHours(SEND_HOUR, 0, 0, 0);
    const state = computeBabyState(profile.dob, profile.dueDate, at);
    if (state.status === 'after-all') break;
    if (at.getTime() <= now.getTime()) continue;
    if (leaps.some(l => Math.abs(l.at.getTime() - at.getTime()) < 3.5 * DAY_MS)) continue;
    const { leap, index, title } = suggestedGame(state);
    out.push({
      title: `${name} tròn ${week} tuần`,
      body: `Tuần này mẹ thử trò “${title}” nhé.`,
      at,
      data: { to: 'game', leap: leap.n, game: index },
    });
  }
  return out;
}

/** Android 13 shows no permission prompt until a channel exists. */
async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync('leap', {
      name: 'Nhắc lịch Leap',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  } catch {}
}

const allowed = (s: Notifications.NotificationPermissionsStatus) =>
  s.granted || s.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

/** True when the app may post notifications. Asks only if undecided. */
export async function ensurePermission(): Promise<boolean> {
  try {
    await ensureChannel();
    const current = await Notifications.getPermissionsAsync();
    if (allowed(current)) return true;
    /* Asking again after she said no shows nothing, iOS only opens that
       prompt once. Settings is the only way back, so do not pretend. */
    if (!current.canAskAgain) return false;
    return allowed(await Notifications.requestPermissionsAsync());
  } catch {
    return false;
  }
}

/** She said no once: iOS will not ask again, only its Settings can undo it. */
export async function remindersBlocked(): Promise<boolean> {
  try {
    const s = await Notifications.getPermissionsAsync();
    return !allowed(s) && !s.canAskAgain;
  } catch {
    return false;
  }
}

async function cancelLeapReminders(): Promise<boolean> {
  try {
    const waiting = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
      waiting.filter(n => n.identifier !== FEED_ID).map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)),
    );
    return true;
  } catch { return false; }
}

/** Clears what was pending and lays down the schedule again. Called on every
 *  launch, when she changes a choice and whenever the baby's dates change,
 *  because a corrected due date moves every leap. */
async function replaceSchedule(profile: BabyProfile | null, choice: ReminderChoice): Promise<boolean> {
  if (!await cancelLeapReminders()) return false;
  if (!profile) return true;
  let complete = true;
  const leaps = choice.leaps ? leapReminders(profile) : [];
  const items = [...leaps, ...(choice.weekly ? weeklyReminders(profile, leaps) : [])];
  for (const r of items) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: { title: r.title, body: r.body, data: { ...r.data } },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: r.at,
          channelId: 'leap',
        },
      });
    } catch {
      complete = false;
    }
  }
  return complete;
}

// A date edit and a settings change must never interleave two schedules.
let pending = Promise.resolve(true);
function inTurn(work: () => Promise<boolean>): Promise<boolean> {
  const next = pending.then(work).catch(() => false);
  pending = next;
  return next;
}
const lay = (profile: BabyProfile | null, choice: ReminderChoice) => inTurn(() => replaceSchedule(profile, choice));

/** "Đổi bên" for when she has left the app, or null to take it back. It
 *  buzzes and does not ring: quiet.wav is a second of silence, because iOS only
 *  buzzes for a notice that has a sound. */
export function setFeedNotice(notice: { at: Date; body: string } | null): Promise<boolean> {
  return inTurn(async () => {
    await Notifications.cancelScheduledNotificationAsync(FEED_ID).catch(() => {});
    await Notifications.dismissNotificationAsync(FEED_ID).catch(() => {});
    if (!notice || !allowed(await Notifications.getPermissionsAsync())) return true;
    if (Platform.OS === 'android')
      await Notifications.setNotificationChannelAsync('feed', {
        name: 'Nhắc đổi bên khi bú',
        importance: Notifications.AndroidImportance.HIGH,
        sound: null,
        enableVibrate: true,
        vibrationPattern: [0, 250],
      });
    await Notifications.scheduleNotificationAsync({
      identifier: FEED_ID,
      content: { body: notice.body, sound: 'quiet.wav', data: { to: 'feed' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: notice.at, channelId: 'feed' },
    });
    return true;
  });
}

/** Brings what is pending in line with the stored choice. */
export function syncReminders(profile: BabyProfile | null): Promise<boolean> {
  return inTurn(async () => {
    const choice = await reminderChoice();
    return choice.leaps || choice.weekly ? replaceSchedule(profile, choice) : true;
  });
}

/** On only when they can arrive. The choice travels to a new phone in its
 *  backup, the permission does not, and "Bật" there would be a promise
 *  nobody keeps. */
export async function reminderChoice(): Promise<ReminderChoice> {
  try {
    const [leaps, weekly] = await Promise.all([AsyncStorage.getItem(REMINDERS_KEY), AsyncStorage.getItem(WEEKLY_KEY)]);
    const choice = { leaps: leaps === '1', weekly: weekly === '1' };
    if (!choice.leaps && !choice.weekly) return NO_REMINDERS;
    return allowed(await Notifications.getPermissionsAsync()) ? choice : NO_REMINDERS;
  } catch {
    return NO_REMINDERS;
  }
}

const store = async (choice: ReminderChoice) => {
  for (const [key, on] of [[REMINDERS_KEY, choice.leaps], [WEEKLY_KEY, choice.weekly]] as const) {
    if (on) await AsyncStorage.setItem(key, '1');
    else await AsyncStorage.removeItem(key);
  }
};

/** Persists the choice and brings the schedule in line with it. */
export async function setReminders(choice: ReminderChoice, profile: BabyProfile | null): Promise<boolean> {
  const any = choice.leaps || choice.weekly;
  if (any && !(await ensurePermission())) return false;
  try {
    await store(choice);
  } catch {
    return false;
  }
  const ok = await lay(any ? profile : null, choice);
  if (any && !ok) {
    await store(NO_REMINDERS).catch(() => {});
    await lay(null, NO_REMINDERS);
  }
  return ok;
}
