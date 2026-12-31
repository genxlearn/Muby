/* Nhật ký: one day at a time. The week she is looking at, a filter, and what
   was logged that day. */
import React, { useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { Ic } from '../components';
import { MainButton, MonthGrid, monthName, Pill, PlainPage, usePlain } from '../components/Plain';
import { Sheet } from '../components/Sheet';
import { Art, CircleButton, Heading, Link, Picture } from '../components/Wonder';
import { dayText, entryArt, entryLines, WEEKDAYS } from '../data/logText';
import { useApp } from '../navigation/AppContext';
import { useKept } from '../navigation/kept';
import { LogEntry, timeOf, useLogs } from '../state/LogContext';
import { Txt } from '../theme/Txt';

const SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const FILTERS = [
  ['all', 'Tất cả'],
  ['feed', 'Bú'],
  ['sleep', 'Ngủ'],
  ['diaper', 'Tã'],
  ['mood', 'Tâm trạng'],
] as const;
type Filter = (typeof FILTERS)[number][0];

const midnight = (at: number | Date, days = 0) => {
  const d = new Date(at);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
};

function EntryRow({ entry }: { entry: LogEntry }) {
  const c = usePlain();
  const ctx = useApp();
  const [title, sub] = entryLines(entry);
  const art = entryArt(entry);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => ctx.openLog('entry', entry.id)}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        minHeight: 76,
        borderRadius: 21,
        paddingLeft: 12,
        paddingRight: 19,
        paddingVertical: 8,
        backgroundColor: c.tile,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      {typeof art === 'number' ? <Picture toy index={art} size={48} /> : <Art name={art} size={48} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt style={{ fontSize: 16, lineHeight: 23, fontWeight: '600', color: c.text }}>{title}</Txt>
        {!!sub && <Txt style={{ fontSize: 14, lineHeight: 20, color: c.muted }}>{sub}</Txt>}
      </View>
      <Txt style={{ fontSize: 15, fontWeight: '600', color: c.muted }}>{timeOf(entry.at)}</Txt>
    </Pressable>
  );
}

export function HistoryScreen() {
  const ctx = useApp();
  const c = usePlain();
  const { logs, error, reload } = useLogs();
  /* The five fit between the margins of a small phone too. */
  const pad = useWindowDimensions().width < 400 ? 11 : 16;
  /* null is today, and moves on with it at midnight. */
  const [picked, setDay] = useKept<number | null>('day', null);
  const [filter, setFilter] = useKept<Filter>('filter', 'all');
  const [month, setMonth] = useState<Date | null>(null);
  const today = +midnight(Date.now());
  const day = picked ?? today;
  const go = (at: number) => setDay(at === today ? null : at);

  const monday = midnight(day, -((new Date(day).getDay() + 6) % 7));
  const week = SHORT.map((name, i) => ({ name, d: midnight(monday, i) }));
  const ofDay = logs.filter(e => +midnight(e.at) === day);
  const items = ofDay.filter(e => filter === 'all' || e.type === filter);
  const backToday = <Link onPress={() => setDay(null)}>Về hôm nay</Link>;

  const empty = !error && !ofDay.length;
  return (
    <PlainPage
      title="Nhật ký"
      right={<CircleButton icon="cal" label="Chọn ngày" bg={c.lilac} color={c.violet} onPress={() => setMonth(new Date(day))} />}
    >
      <Txt accessibilityRole="header" style={{ fontSize: 18, lineHeight: 26, fontWeight: '600', color: c.text }}>
        {dayText(day)}
      </Txt>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {week.map(({ name, d }) => {
          const on = +d === day;
          const off = +d > today;
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled: off }}
              accessibilityLabel={`${WEEKDAYS[d.getDay()]}, ngày ${d.getDate()} tháng ${d.getMonth() + 1}`}
              disabled={off}
              onPress={() => go(+d)}
              style={{
                flex: 1,
                minHeight: 66,
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? c.accent : c.tile,
                opacity: off ? 0.48 : 1,
              }}
            >
              <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 13, lineHeight: 20, fontWeight: '600', color: on ? c.ink : c.muted }}>
                {name}
              </Txt>
              <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 19, lineHeight: 27, fontWeight: '700', color: on ? c.ink : c.text }}>
                {d.getDate()}
              </Txt>
            </Pressable>
          );
        })}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, marginHorizontal: -16, marginTop: 8, marginBottom: 10 }}
        contentContainerStyle={{ gap: 5, paddingHorizontal: 16 }}
      >
        {FILTERS.map(([key, label]) => (
          <Pill key={key} pad={pad} label={label} on={key === filter} onPress={() => setFilter(key)} />
        ))}
      </ScrollView>
      {error ? (
        <View style={{ gap: 14, paddingTop: 30 }}>
          <Heading size={22} center>
            Chưa đọc được nhật ký
          </Heading>
          <Txt style={{ fontSize: 15, lineHeight: 21, textAlign: 'center', color: c.muted }}>Những gì mẹ đã ghi vẫn còn trên máy.</Txt>
          <MainButton onPress={reload}>Thử tải lại</MainButton>
        </View>
      ) : items.length ? (
        items.map(e => <EntryRow key={e.id} entry={e} />)
      ) : (
        <View style={{ alignItems: 'center', paddingTop: 30 }}>
          <Picture toy index={5} size={empty && day === today ? 171 : 125} />
          <View style={{ paddingTop: 16, paddingBottom: 12 }}>
            <Heading size={22} center>
              {empty && day === today ? 'Hôm nay mẹ chưa ghi gì' : 'Chưa có lần ghi nào'}
            </Heading>
          </View>
          {!empty ? (
            <Link onPress={() => setFilter('all')}>Xem tất cả lần ghi</Link>
          ) : day === today ? (
            <>
              <Txt style={{ fontSize: 15, lineHeight: 21, paddingHorizontal: 18, textAlign: 'center', color: c.muted }}>
                Mẹ có thể ghi cữ bú, giấc ngủ, lần thay tã hoặc tâm trạng của bé ở Ghi nhanh.
              </Txt>
              <View style={{ alignSelf: 'stretch', paddingTop: 28 }}>
                <MainButton onPress={() => ctx.setTab('tools')}>Về Ghi nhanh</MainButton>
              </View>
            </>
          ) : (
            backToday
          )}
        </View>
      )}
      <Sheet plain open={!!month} onClose={() => setMonth(null)} title={month ? monthName(month) : ''}>
        {close => (
          <>
            <MonthGrid
              hideTitle
              value={new Date(day)}
              max={new Date(today)}
              onMonth={setMonth}
              onPick={d => close(() => go(+d))}
            />
            <Link onPress={() => close(() => setDay(null))}>Về hôm nay</Link>
          </>
        )}
      </Sheet>
    </PlainPage>
  );
}
