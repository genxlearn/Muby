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

const DAY_MS = 24 * 60 * 60 * 1000;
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
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function atHour(base: Date, hour: number): Date {
  const d = new Date(base);
  d.setHours(hour, 0, 0, 0);
  return d;
}

/** Pure: what would be scheduled for this baby, soonest first. */
export function leapReminders(profile: BabyProfile, now: Date = new Date()): LeapReminder[] {
  const anchor = anchorOf(profile);
  if (!anchor) return [];
  const dateAtWeek = (w: number) => new Date(anchor.getTime() + w * 7 * DAY_MS);

  const out: LeapReminder[] = [];
  for (const lp of LEAPS) {
    const heads = atHour(new Date(dateAtWeek(lp.range[0]).getTime() - HEADS_UP_DAYS * DAY_MS), SEND_HOUR);
    if (heads.getTime() > now.getTime()) {
      out.push({
        title: `Leap ${lp.n} sắp tới rồi mama ơi`,
        body: `Khoảng ${HEADS_UP_DAYS} ngày nữa bé bước vào ${lp.fullName.toLowerCase()}. Mấy hôm tới bé hay bám mẹ và ngủ không yên, là bình thường nhé 💛`,
        at: heads,
      });
    }
    /* The other half of the story. A mother who only ever hears about
       the hard days does not get to see what they were for. */
    const sunny = atHour(dateAtWeek(lp.range[1]), SEND_HOUR);
    if (sunny.getTime() > now.getTime()) {
      out.push({
        title: `Leap ${lp.n} dịu dần rồi`,
        body: `Bé đang tập ${lp.skill}. Mama để ý xem con khoe gì mới nhé.`,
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
      name: 'Nhắc nhẹ nhàng',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  } catch {}
}

/** True when the app may post notifications. Asks only if undecided. */
export async function ensurePermission(): Promise<boolean> {
  try {
    await ensureChannel();
    const current = await Notifications.getPermissionsAsync();
    const ok = (s: Notifications.NotificationPermissionsStatus) =>
      s.granted || s.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
    if (ok(current)) return true;
    /* Asking again after she said no shows nothing, iOS only opens that
       prompt once. Settings is the only way back, so do not pretend. */
    if (!current.canAskAgain) return false;
    return ok(await Notifications.requestPermissionsAsync());
  } catch {
    return false;
  }
}

export async function cancelLeapReminders(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {}
}

/** Clears what was pending and lays down the schedule again. Called when
 *  she turns reminders on and whenever the baby's dates change, because a
 *  corrected due date moves every leap. */
export async function syncLeapReminders(profile: BabyProfile | null): Promise<void> {
  await cancelLeapReminders();
  if (!profile) return;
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
      /* One date failing is not a reason to drop the rest. */
    }
  }
}

export async function remindersEnabled(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(REMINDERS_KEY)) === '1';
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
  if (on) await syncLeapReminders(profile);
  else await cancelLeapReminders();
  return true;
}
