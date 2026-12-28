/* Nhật ký: everything she has logged, one card each. Tapping a card opens the
   form it was written with. */
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ic } from '../components';
import { Action, Copy, Heading, HeroArt, Picture, Row, useWonder, WonderPage } from '../components/Wonder';
import { WEEKDAYS } from '../data/logText';
import { useApp } from '../navigation/AppContext';
import { LogEntry, LogType, timeOf, useLogs } from '../state/LogContext';
import { Txt } from '../theme/Txt';
import { useMiniPlayerSpace } from '../components/MiniPlayer';
import { useKept } from '../navigation/kept';
import { openEntry } from './logging';

const FILTERS: ['all' | LogType, string][] = [
  ['all', 'Tất cả'],
  ['feed', 'Cữ ăn'],
  ['sleep', 'Giấc ngủ'],
  ['diaper', 'Thay tã'],
  ['mood', 'Tâm trạng'],
];
const TOY: Record<LogType, number> = { feed: 0, sleep: 1, diaper: 2, mood: 8, soothe: 3, milestone: 8 };
const SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/** Only what a form can open again leads anywhere. Older builds also filed
 *  sounds and milestones here. */
const canEdit = (e: LogEntry) => e.type !== 'soothe' && e.type !== 'milestone';

export function HistoryScreen() {
  const ctx = useApp();
  const c = useWonder();
  const logs = useLogs();
  const insets = useSafeAreaInsets();
  const bar = useMiniPlayerSpace();
  const [filter, setFilter] = useKept<'all' | LogType>('filter', 'all');
  const [day, setDay] = useKept<string | null>('day', null);
  const today = new Date();
  /* The seven days up to today. The frame draws Monday to Sunday, which
     would offer days that have not happened yet; Đức decides (BUG-09). */
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i);
    return { d, key: d.toDateString() };
  });
  const marked = day ?? today.toDateString();
  const groups = logs.history
    .map(g => ({
      ...g,
      items: g.items.filter(
        e => (filter === 'all' || e.type === filter) && (!day || new Date(e.at).toDateString() === day),
      ),
    }))
    .filter(g => g.items.length);
  return (
    <View style={{ flex: 1 }}>
      <WonderPage title="Nhật ký" sky={['#FFE1D7', '#FFF0D4']} hero={<HeroArt toy={5} />} inset={28} gap={12}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 }}>
          <Heading size={21}>7 ngày qua</Heading>
          {day && (
            <Pressable accessibilityRole="button" hitSlop={10} onPress={() => setDay(null)}>
              <Txt style={{ fontSize: 14, fontWeight: '600', color: c.accent }}>Tất cả ngày</Txt>
            </Pressable>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {days.map(({ d, key }) => {
            const on = key === marked;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${WEEKDAYS[d.getDay()]}, ngày ${d.getDate()} tháng ${d.getMonth() + 1}`}
                onPress={() => setDay(day === key ? null : key)}
                style={{
                  flex: 1,
                  minHeight: 68,
                  borderRadius: 17,
                  gap: 4,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? '#B63746' : c.dark ? c.pink : '#FFEFE9',
                }}
              >
                <Txt style={{ fontSize: 13, color: on ? '#FFFFFF' : c.muted }}>{SHORT[d.getDay()]}</Txt>
                <Txt style={{ fontSize: 16, fontWeight: '700', color: on ? '#FFFFFF' : c.text }}>{d.getDate()}</Txt>
              </Pressable>
            );
          })}
        </View>
        {/* Not in the frame. Kept until Đức decides (BUG-09). */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0, marginHorizontal: -18 }}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}
        >
          {FILTERS.map(([key, label]) => {
            const on = key === filter;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setFilter(key)}
                style={{
                  minHeight: 44,
                  borderRadius: 22,
                  paddingHorizontal: 17,
                  justifyContent: 'center',
                  backgroundColor: on ? (c.dark ? '#7A3440' : '#FFD8CC') : c.tile,
                }}
              >
                <Txt style={{ fontSize: 14, fontWeight: '600', color: on ? c.accent : c.text }}>{label}</Txt>
              </Pressable>
            );
          })}
        </ScrollView>
        {logs.error ? (
          <>
            <Copy center>Chưa đọc được nhật ký trên máy.</Copy>
            <Action onPress={logs.reload}>Thử tải lại</Action>
          </>
        ) : !groups.length ? (
          <View style={{ gap: 10, paddingTop: 26 }}>
            <Heading center size={21}>
              Chưa có lần ghi nào
            </Heading>
            <Copy center color={c.muted}>
              Bấm Ghi nhanh để thêm cữ ăn, giấc ngủ, lần thay tã hoặc tâm trạng của bé.
            </Copy>
          </View>
        ) : (
          groups.map(g => {
            const d = new Date(g.items[0].at);
            return (
              <View key={d.toDateString()} style={{ gap: 9, paddingTop: 8 }}>
                <Heading size={21}>
                  {`${WEEKDAYS[d.getDay()]}, ${d.getDate()}/${String(d.getMonth() + 1).padStart(2, '0')}`}
                </Heading>
                {g.items.map(e => (
                  <Row
                    key={e.id}
                    art={<Picture toy index={TOY[e.type]} size={46} />}
                    title={e.type === 'diaper' ? 'Thay tã' : e.type === 'mood' ? 'Tâm trạng' : e.label}
                    sub={`${timeOf(e.at)}  ·  ${e.detail}`}
                    onPress={canEdit(e) ? () => openEntry(ctx, e) : undefined}
                  />
                ))}
              </View>
            );
          })
        )}
        {/* Room for the button that floats over the list. */}
        <View style={{ height: 76 }} />
      </WonderPage>
      <Pressable
        accessibilityRole="button"
        onPress={() => ctx.openLog('quick')}
        style={({ pressed }) => ({
          position: 'absolute',
          left: 18,
          right: 18,
          bottom: insets.bottom + 14 + bar,
          minHeight: 52,
          borderRadius: 26,
          flexDirection: 'row',
          gap: 8,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed ? '#9F2F3D' : '#B63746',
          shadowColor: '#7A2430',
          shadowOpacity: 0.22,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 5 },
          elevation: 5,
        })}
      >
        <Ic name="plus" size={18} color="#FFFFFF" />
        <Txt style={{ fontSize: 16, fontWeight: '600', color: '#FFFFFF' }}>Ghi nhanh</Txt>
      </Pressable>
    </View>
  );
}
