/* The one place Muby offers its reminders without being asked: a line in the
   "Tuần này" card. It stays three days, comes back once when the next Leap is
   a week away, and never after she has turned them on. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { dateAt } from '../data/leapCalendar';
import { invites, Invited } from '../data/invite';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useReminders } from '../state/useReminders';
import { Txt } from '../theme/Txt';
import { useWonder } from '../theme/useWonder';

/* Goes with the baby's data: another baby is asked about afresh. */
const KEY = 'bww.invite.v1.local';

/** null when there is nothing to offer. `quiet`: a clock or a sound is on, and
 *  its bar needs the room; the offer waits. */
export function useInvite(quiet: boolean) {
  const ctx = useApp();
  const { state: s } = useBaby();
  const reminders = useReminders();
  const [seen, setSeen] = useState<Invited | null>(null);
  const next = s.sunny.nextLeap;
  const days = s.sunny.daysToNext;
  const today = new Date().toDateString();
  const on = !!reminders.on?.leaps;
  const asks = !quiet && !!seen && !!next && days != null && !!reminders.on && !on && !reminders.blocked && invites(seen, next.n, days);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then(raw => setSeen(raw ? (JSON.parse(raw) as Invited) : {}))
      .catch(() => {});
  }, []);
  /* What she has been shown is written down when she is shown it. */
  useEffect(() => {
    if (!asks || !seen || !next) return;
    const now = seen.first == null ? { ...seen, first: Date.now() } : invites({ ...seen, again: undefined }, next.n, 99) ? seen : { ...seen, again: next.n };
    if (now.first === seen.first && now.again === seen.again) return;
    setSeen(now);
    AsyncStorage.setItem(KEY, JSON.stringify(now)).catch(() => {});
  }, [asks, seen, next]);

  if (!next || days == null) return null;
  const soon = days <= 3;
  const done = on && seen?.on === today;
  if (quiet || (!asks && !done)) return null;

  const turnOn = async () => {
    if (await reminders.change({ leaps: true, weekly: true })) {
      const now = { ...seen, on: today };
      setSeen(now);
      AsyncStorage.setItem(KEY, JSON.stringify(now)).catch(() => {});
    } else
      ctx.toast('Chưa bật được. Mẹ cho phép Muby gửi thông báo trong Cài đặt nhé.', {
        label: 'Cài đặt',
        onPress: () => void Linking.openSettings(),
      });
  };
  return { next, days, soon, done, busy: reminders.busy, turnOn };
}

export function ReminderInvite({ next, days, soon, done, busy, turnOn }: NonNullable<ReturnType<typeof useInvite>>) {
  const c = useWonder();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        minHeight: 56,
        borderRadius: 16,
        paddingLeft: 12,
        paddingRight: 6,
        paddingVertical: 6,
        backgroundColor: c.lilac,
      }}
    >
      <View style={{ flex: 1 }}>
        <Txt style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: c.violet }}>
          {done
            ? soon
              ? 'Đã bật nhắc cho các Leap sau'
              : 'Đã hẹn ngày ' + dateAt(days - 3)
            : soon
              ? `Leap ${next.n} dự kiến ${dateAt(days)}`
              : `Nhắc mẹ 3 ngày trước Leap ${next.n} · ${dateAt(days - 3)}`}
        </Txt>
        <Txt style={{ fontSize: 13, lineHeight: 18, color: c.violet }}>
          {!done && soon ? 'Bật nhắc cho các Leap sau' : 'Kèm một trò chơi mỗi tuần'}
        </Txt>
      </View>
      {!done && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bật lời nhắc"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={() => void turnOn()}
          style={({ pressed }) => ({
            minWidth: 64,
            minHeight: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.violet,
            opacity: pressed || busy ? 0.7 : 1,
          })}
        >
          <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 15, fontWeight: '600', color: c.dark ? '#211C27' : '#FFFFFF' }}>
            Bật
          </Txt>
        </Pressable>
      )}
    </View>
  );
}
