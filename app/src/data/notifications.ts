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
import { BabyProfile } from './leapEngine';
import { LEAPS } from './sampleData';

export const REMINDERS_KEY = 'bww.reminders.v1';

/** How much warning a mother gets before the fussy days start. */
const HEADS_UP_DAYS = 3;
/** 9am local. A leap warning at 3am helps nobody. */
const SEND_HOUR = 9;

/** Banner + list, no sound: this is a heads-up, not an alarm. */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface LeapReminder {
  title: string;
  body: string;
  at: Date;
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

  const out: LeapReminder[] = [];
  for (const lp of LEAPS) {
    const heads = reminderAtDay(Math.ceil(lp.range[0] * 7) - HEADS_UP_DAYS);
    if (heads.getTime() > now.getTime()) {
      out.push({
        title: `Leap ${lp.n} · Còn khoảng ${HEADS_UP_DAYS} ngày`,
        body: lp.fullName + '. ' + lp.desc,
        at: heads,
      });
    }
    /* The other half of the story. A mother who only ever hears about
       the hard days does not get to see what they were for. */
    const sunny = reminderAtDay(Math.floor(lp.range[1] * 7));
    if (sunny.getTime() > now.getTime()) {
      out.push({
        title: `Chơi cùng bé · Leap ${lp.n}`,
        body: lp.play,
        at: sunny,
      });
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime());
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
    await Notifications.cancelAllScheduledNotificationsAsync();
    return true;
  } catch { return false; }
}

/** Clears what was pending and lays down the schedule again. Called when
 *  she turns reminders on and whenever the baby's dates change, because a
 *  corrected due date moves every leap. */
async function replaceSchedule(profile: BabyProfile | null): Promise<boolean> {
  if (!await cancelLeapReminders()) return false;
  if (!profile) return true;
  let complete = true;
  const items = leapReminders(profile);
  for (const r of items) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: { title: r.title, body: r.body },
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
export function syncLeapReminders(profile: BabyProfile | null): Promise<boolean> {
  const next = pending.then(() => replaceSchedule(profile)).catch(() => false);
  pending = next;
  return next;
}

/** On only when they can arrive. The choice travels to a new phone in its
 *  backup, the permission does not, and "Bật" there would be a promise
 *  nobody keeps. */
export async function remindersEnabled(): Promise<boolean> {
  try {
    if ((await AsyncStorage.getItem(REMINDERS_KEY)) !== '1') return false;
    return allowed(await Notifications.getPermissionsAsync());
  } catch {
    return false;
  }
}

/** Persists the choice and brings the schedule in line with it. */
export async function setRemindersEnabled(on: boolean, profile: BabyProfile | null): Promise<boolean> {
  if (on && !(await ensurePermission())) return false;
  try {
    if (on) await AsyncStorage.setItem(REMINDERS_KEY, '1');
    else await AsyncStorage.removeItem(REMINDERS_KEY);
  } catch {
    return false;
  }
  const ok = await syncLeapReminders(on ? profile : null);
  if (on && !ok) {
    await AsyncStorage.removeItem(REMINDERS_KEY).catch(() => {});
    await syncLeapReminders(null);
  }
  return ok;
}
