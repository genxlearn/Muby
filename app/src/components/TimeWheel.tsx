/* "Đổi giờ": a few times just gone, or any day, hour and minute. One body for
   every time in the app, so it opens on the time she already has and never
   offers one that has not come yet. */
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { dayPair, shortDay, timeAndDay, timeOn } from '../data/logText';
import { Txt } from '../theme/Txt';
import { MainButton, Pill, usePlain } from './Plain';
import { Link } from './Wonder';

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
  const c = usePlain();
  const list = useRef<ScrollView>(null);
  const at = value * ROW;
  const [first] = useState({ x: 0, y: at });
  /** Where the list stands, or is on its way to. */
  const shown = useRef(at);
  /** Her finger set it going, so the row in the middle is the one she wants. */
  const mine = useRef(false);
  const [, look] = useState(0);
  useEffect(() => {
    if (mine.current || shown.current === at) return;
    shown.current = at;
    list.current?.scrollTo({ y: at, animated: true });
  });
  const rowAt = (y: number) => Math.max(0, Math.min(count - 1, Math.round(y / ROW)));
  const follow = (y: number) => {
    if (!mine.current) return;
    const n = rowAt(y);
    if (n !== value && allowed(n)) onPick(n);
  };
  const settle = (y: number) => {
    if (!mine.current) return;
    mine.current = false;
    shown.current = y;
    const n = rowAt(y);
    /* A time that has not come yet moves back to the nearest one she can
       have, and the list with it. */
    if (n !== value) onPick(n);
    look(k => k + 1);
  };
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
        scrollEventThrottle={32}
        onScrollBeginDrag={() => {
          mine.current = true;
        }}
        onScroll={e => follow(e.nativeEvent.contentOffset.y)}
        /* Let go without a throw, on a row: nothing more is coming. */
        onScrollEndDrag={e => {
          const { y } = e.nativeEvent.contentOffset;
          if (Math.abs(y - rowAt(y) * ROW) < 1 && Math.abs(e.nativeEvent.velocity?.y ?? 0) < 0.05) settle(y);
        }}
        onMomentumScrollEnd={e => settle(e.nativeEvent.contentOffset.y)}
        contentContainerStyle={{ paddingVertical: (VIEW - ROW) / 2 }}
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
              onPress={() => {
                mine.current = false;
                onPick(n);
              }}
              style={({ pressed }) => ({
                height: ROW,
                marginHorizontal: 8,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? c.mint : undefined,
                opacity: off ? 0.3 : pressed ? 0.6 : 1,
              })}
            >
              <Txt
                maxFontSizeMultiplier={1.4}
                style={{ fontSize: 22, fontWeight: '600', fontVariant: ['tabular-nums'], color: on ? c.teal : c.text }}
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

const down = (at: number, minutes: number) => {
  const d = new Date(at);
  d.setMinutes(Math.floor(d.getMinutes() / minutes) * minutes, 0, 0);
  return d.getTime();
};
/** Six times just gone, the last of them now: 8:00 8:30 9:00 9:10 9:30 9:41. */
function recent(now: number, min: number, max: number) {
  const found: number[] = [];
  for (const [ago, round] of [[90, 30], [60, 30], [30, 30], [30, 10], [10, 10], [0, 1], [20, 10], [45, 5], [5, 5]]) {
    const at = down(now - ago * MIN, round);
    if (found.length < 6 && !found.includes(at) && at >= min && at <= max) found.push(at);
  }
  return found.sort((a, b) => a - b);
}
const clockText = (at: number) => `${new Date(at).getHours()}:${two(new Date(at).getMinutes())}`;

export function TimeBody({ value, from = value, min = -Infinity, max = Infinity, must = false, onUse }: TimeRange & { onUse: (at: number) => void; /** The time it opens on is no answer: she has to choose one. */ must?: boolean }) {
  const c = usePlain();
  const [now] = useState(() => Date.now());
  const latest = Math.min(max, now);
  const days = dayPair(from, latest);
  /* A clock forgotten for three days ends on neither of the two days. */
  const [at, setPicked] = useState(() => {
    const v = new Date(value);
    const inside = days.some(x => new Date(x).toDateString() === v.toDateString());
    return inside ? value : timeOn(days[1], v.getHours(), v.getMinutes(), min, latest);
  });
  const [chosen, setChosen] = useState(!must);
  const setAt = (t: number) => {
    setPicked(t);
    setChosen(true);
  };
  const [quick] = useState(() => recent(now, min, latest));
  /* A time further back than the six opens on the columns. */
  const [any, setAny] = useState(() => must || quick.length < 3 || value < quick[0] || value > now);
  const d = new Date(at);
  const hour = d.getHours();
  const minute = d.getMinutes();
  const day = days.find(x => new Date(x).toDateString() === d.toDateString()) ?? days[1];
  /** Some minute between these two is one she can have. */
  const fits = (start: number, end: number) => end > Math.floor(min / MIN) * MIN && start <= latest;
  const clock = (h: number, m: number) => {
    const x = new Date(day);
    return new Date(x.getFullYear(), x.getMonth(), x.getDate(), h, m).getTime();
  };
  const pick = (h: number, m: number, on = day) => setAt(timeOn(on, h, m, min, latest));
  const today = shortDay(at) === 'Hôm nay';
  return (
    <>
      {any ? (
        <>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {days.map((x, i) => {
              const off = !fits(x, i ? Infinity : days[1]);
              return (
                <View key={x} style={{ flex: 1, flexDirection: 'row', opacity: off ? 0.4 : 1 }} pointerEvents={off ? 'none' : 'auto'}>
                  <Pill flex tone="violet" label={shortDay(x)} on={x === day} onPress={() => pick(hour, minute, x)} />
                </View>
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
        </>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
          {quick.map(t => (
            <View key={t} style={{ flexDirection: 'row', width: '31.4%', flexGrow: 1 }}>
              <Pill
                flex
                label={clockText(t)}
                accessibilityLabel={timeAndDay(t)}
                on={false}
                onPress={() => setAt(t)}
              />
            </View>
          ))}
        </View>
      )}
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${chosen ? 'Đã chọn' : 'Chưa chọn, đang ở'} ${shortDay(at)}, ${hour} giờ ${minute} phút`}
        style={{ minHeight: 44, marginTop: 6, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.mint }}
      >
        <Txt style={{ fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'], color: c.teal }}>
          {!chosen ? 'Mẹ chọn giờ bé dậy' : today ? clockText(at) : `${shortDay(at)}, ${clockText(at)}`}
        </Txt>
      </View>
      {!any && <Link onPress={() => setAny(true)}>Chọn ngày giờ khác</Link>}
      <View style={{ height: 2 }} />
      <MainButton disabled={!chosen} onPress={() => onUse(at)}>Xong</MainButton>
    </>
  );
}
