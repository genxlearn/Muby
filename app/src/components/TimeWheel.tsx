/* "Chọn giờ": a day, an hour and a minute. One sheet for every time in the
   app, so it opens on the time she already has and never offers one that has
   not come yet. */
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { dayPair, shortDay, timeOn } from '../data/logText';
import { Txt } from '../theme/Txt';
import { useWonder } from '../theme/useWonder';
import { Sheet } from './Sheet';
import { Action, Copy } from './Wonder';

const two = (n: number) => String(n).padStart(2, '0');
const MIN = 60 * 1000;
const ROW = 48;
/** Three rows, and a sliver at each end to show that it scrolls. */
const VIEW = 158;

function Column({
  label,
  unit,
  count,
  value,
  allowed,
  onPick,
}: {
  label: string;
  unit: string;
  count: number;
  value: number;
  allowed: (n: number) => boolean;
  onPick: (n: number) => void;
}) {
  const c = useWonder();
  const list = useRef<ScrollView>(null);
  /* The chosen row in the middle, or as near as the ends allow. */
  const at = Math.max(0, Math.min(count - 3, value - 1)) * ROW;
  const [first] = useState({ x: 0, y: at });
  const shown = useRef(at);
  useEffect(() => {
    if (shown.current === at) return;
    shown.current = at;
    list.current?.scrollTo({ y: at, animated: true });
  }, [at]);
  return (
    <View style={{ flex: 1, gap: 8 }}>
      <Txt style={{ fontSize: 14, fontWeight: '600', textAlign: 'center', color: c.muted }}>{label}</Txt>
      <ScrollView
        ref={list}
        nestedScrollEnabled
        contentOffset={first}
        snapToInterval={ROW}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        style={{ height: VIEW, borderRadius: 20, backgroundColor: c.tile }}
        contentContainerStyle={{ paddingVertical: (VIEW - 3 * ROW) / 2 }}
      >
        {Array.from({ length: count }, (_, n) => {
          const on = n === value;
          const off = !allowed(n);
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={n + ' ' + unit}
              accessibilityState={{ selected: on, disabled: off }}
              disabled={off}
              onPress={() => onPick(n)}
              style={({ pressed }) => ({
                height: ROW,
                marginHorizontal: 8,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? c.lilac : undefined,
                opacity: off ? 0.3 : pressed ? 0.6 : 1,
              })}
            >
              <Txt
                maxFontSizeMultiplier={1.4}
                style={{ fontSize: 22, fontWeight: '600', fontVariant: ['tabular-nums'], color: on ? c.violet : c.text }}
              >
                {two(n)}
              </Txt>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export interface TimeRange {
  value: number;
  /** The day the two pills start from, when it is not the one of `value`:
   *  the end of a sleep is on the day it started or the next. */
  from?: number;
  min?: number;
  max?: number;
}

export function TimeBody({ value, from = value, min = -Infinity, max = Infinity, onUse }: TimeRange & { onUse: (at: number) => void }) {
  const c = useWonder();
  const [now] = useState(() => Date.now());
  const latest = Math.min(max, now);
  const [at, setAt] = useState(value);
  const d = new Date(at);
  const hour = d.getHours();
  const minute = d.getMinutes();
  const days = dayPair(from, latest);
  const day = days.find(x => new Date(x).toDateString() === d.toDateString()) ?? days[1];
  /** Some minute between these two is one she can have. */
  const fits = (start: number, end: number) => end > Math.floor(min / MIN) * MIN && start <= latest;
  const clock = (h: number, m: number) => {
    const x = new Date(day);
    return new Date(x.getFullYear(), x.getMonth(), x.getDate(), h, m).getTime();
  };
  const pick = (h: number, m: number, on = day) => setAt(timeOn(on, h, m, min, latest));
  return (
    <>
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${shortDay(at)}, ${hour} giờ ${minute} phút`}
        style={{
          minHeight: 68,
          borderRadius: 20,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 26,
          backgroundColor: c.lilac,
        }}
      >
        <Txt style={{ fontSize: 17, fontWeight: '600', color: c.violet }}>{shortDay(at)}</Txt>
        <Txt style={{ fontSize: 34, lineHeight: 42, fontWeight: '700', fontVariant: ['tabular-nums'], color: c.violet }}>
          {two(hour)} : {two(minute)}
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {days.map((x, i) => {
          const on = x === day;
          const off = !fits(x, i ? Infinity : days[1]);
          return (
            <Pressable
              key={x}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled: off }}
              disabled={off}
              onPress={() => pick(hour, minute, x)}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: 17,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? '#634999' : c.tile,
                opacity: off ? 0.4 : 1,
              }}
            >
              <Txt style={{ fontSize: 16, fontWeight: '600', color: on ? '#FFFFFF' : c.text }}>{shortDay(x)}</Txt>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Column
          label="Giờ"
          unit="giờ"
          count={24}
          value={hour}
          allowed={h => fits(clock(h, 0), clock(h + 1, 0))}
          onPick={h => pick(h, minute)}
        />
        <Column
          label="Phút"
          unit="phút"
          count={60}
          value={minute}
          allowed={m => fits(clock(hour, m), clock(hour, m + 1))}
          onPick={m => pick(hour, m)}
        />
      </View>
      <Copy center small color={c.muted}>
        Cuộn rồi chạm vào giờ và phút để chọn.
      </Copy>
      <Action tone="violet" onPress={() => onUse(at)}>
        Dùng giờ này
      </Action>
    </>
  );
}

export function TimeSheet({
  open,
  onClose,
  onUse,
  ...range
}: TimeRange & { open: boolean; onUse: (at: number) => void; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Chọn giờ">
      {close => <TimeBody {...range} onUse={at => close(() => onUse(at))} />}
    </Sheet>
  );
}
