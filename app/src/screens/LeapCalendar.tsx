import React, { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Ic } from '../components';
import { Copy, Heading, useWonder } from '../components/Wonder';
import {
  calendar,
  dateAt,
  leapDays,
  phaseAt,
  plainRange,
  thisWeek,
  weekCount,
} from '../data/leapCalendar';
import { daysTo } from '../data/today';
import { BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';
import { Open, PageSheets } from './sheets';

const labels = ['Ngoài Leap', 'Trong Leap', 'Có thể quấy hơn'];
function useCalendarColors() {
  const { dark } = useWonder();
  return dark
    ? { bg: ['#1B4943', '#614523', '#913948'], fg: ['#96E2CF', '#FFE7AD', '#FFF5F2'], ring: '#E7D9FF' }
    : { bg: ['#D9F4E9', '#FFE1A1', '#FF9A91'], fg: ['#23665C', '#714307', '#721F2C'], ring: '#542D91' };
}

function Legend() {
  const c = useWonder();
  const colors = useCalendarColors();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 4,
        paddingVertical: 6,
        paddingHorizontal: 4,
      }}
    >
      {labels.map((label, i) => (
        <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <View style={{ height: 16, width: 16, borderRadius: 4, backgroundColor: colors.bg[i] }} />
          <Txt style={{ fontSize: 12, color: c.text, fontWeight: '500' }}>{label}</Txt>
        </View>
      ))}
    </View>
  );
}

function WeekGrid({ onWeek }: { onWeek: (week: number) => void }) {
  const { state: s } = useBaby();
  const { width, fontScale } = useWindowDimensions();
  const c = useWonder();
  const colors = useCalendarColors();
  const current = phaseAt(leapDays(s)).week;
  const columns = width < 365 || fontScale > 1.2 ? 8 : 10;
  return (
    <>
      <Legend />
      <View style={{ gap: 4 }}>
        {Array.from({ length: Math.ceil(weekCount / columns) }, (_, row) => (
          <View key={row} style={{ flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: columns }, (_, i) => {
              const cell = calendar[row * columns + i];
              if (!cell) return <View key={i} style={{ flex: 1 }} />;
              const { week, tone, label } = cell;
              const selected = week === current;
              return (
                <Pressable
                  key={week}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={
                    'Tuần ' +
                    week +
                    ', ' +
                    label +
                    (tone === 2 ? ', ' + labels[tone] : '') +
                    (selected ? ', tuần này' : '')
                  }
                  onPress={() => onWeek(week)}
                  style={({ pressed }) => ({
                    flex: 1,
                    minHeight: 40,
                    borderRadius: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: pressed ? 0.68 : 1,
                    backgroundColor: colors.bg[tone],
                    borderWidth: selected ? 2.7 : 0,
                    borderColor: colors.ring,
                  })}
                >
                  <Txt
                    maxFontSizeMultiplier={1.35}
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    style={{ fontSize: 14, fontWeight: selected ? '800' : '600', color: colors.fg[tone] }}
                  >
                    {week}
                  </Txt>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </>
  );
}
function CalendarHint() {
  const { state: s } = useBaby();
  const c = useWonder();
  const w = phaseAt(leapDays(s)).week;
  return (
    <Txt
      style={{
        fontSize: 12,
        color: c.muted,
        textAlign: 'center',
      }}
    >
      {w > 0 && w <= weekCount ? 'Viền tím là tuần này. ' : ''}Chạm từng ô để xem ngày.
    </Txt>
  );
}

function Days({ onOpen }: { onOpen: (open: Open) => void }) {
  const ctx = useApp();
  const { state: s } = useBaby();
  const c = useWonder();
  const colors = useCalendarColors();
  const days = thisWeek(s);
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt style={{ fontSize: 14, color: c.violet, fontWeight: '600' }}>
          {plainRange(days[0].offset, days[6].offset)}
        </Txt>
        <Pressable
          accessibilityRole="button"
          onPress={() => onOpen({ kind: 'week' })}
          style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 18 }}
        >
          <Txt style={{ fontSize: 13, color: c.violet, fontWeight: '600' }}>Chi tiết</Txt>
          <Ic name="chevron" size={16} color={c.violet} />
        </Pressable>
      </View>
      <View style={{ gap: 4 }}>
        {days.map(d => {
          const { week, tone } = d;
          const inGrid = week >= 1 && week <= weekCount;
          return (
            <Pressable
              key={d.offset}
              accessibilityRole="button"
              onPress={() => (inGrid ? onOpen({ kind: 'oneWeek', week }) : ctx.go('dates'))}
              style={{
                flexDirection: 'row',
                gap: 8,
                minHeight: 54,
                alignItems: 'center',
                paddingLeft: 16,
                paddingRight: 14,
                paddingVertical: 5,
                borderRadius: 14,
                backgroundColor: !d.offset ? c.lilac : d.leap ? 'transparent' : c.mint,
                borderWidth: d.offset ? 0 : 1.5,
                borderColor: c.violet,
              }}
            >
              <View
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: colors.bg[tone],
                  width: 43,
                  minHeight: 42,
                  borderRadius: 12,
                }}
              >
                <Txt style={{ fontSize: 17, fontWeight: '700', color: colors.fg[tone] }}>
                  {String(d.date.getDate()).padStart(2, '0')}
                </Txt>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt style={{ fontSize: 14, fontWeight: '600', color: c.text }}>
                  {d.offset
                    ? ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][
                        d.date.getDay()
                      ]
                    : 'Hôm nay'}
                </Txt>
                <Txt style={{ fontSize: 12, color: c.muted }}>
                  {(inGrid ? 'Tuần ' + week + ' · ' : '') + (d.leap || d.before || !d.next ? d.label : 'Giữa hai Leap')}
                </Txt>
              </View>
              <Txt
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  maxWidth: '34%',
                  color: [c.teal, c.brown, c.accent][tone],
                }}
              >
                {d.leap || !d.next || d.before ? labels[tone] : 'Tập lại kỹ năng'}
              </Txt>
              <Ic name="chevron" color={c.violet} size={15} />
            </Pressable>
          );
        })}
      </View>
      <Copy center small color={c.muted}>
        Các mốc chỉ để tham khảo. Mẹ hãy để ý biểu hiện thực tế của bé.
      </Copy>
    </>
  );
}

export function LeapCalendar() {
  const { state: s } = useBaby();
  const [sheet, setSheet] = useState<Open>(null);
  const ctx = useApp();
  const c = useWonder();
  const daily = ctx.route.leapView === 'days';
  const phase = phaseAt(leapDays(s));
  const title = (phase.week > 0 && phase.week <= weekCount ? 'Tuần thứ ' + phase.week + ' · ' : '') + phase.label;
  const { next } = phase;
  const until = next && daysTo(next, s);
  return (
    <>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 5,
        }}
      >
        <Heading size={19}>{daily ? 'Tuần này' : '79 tuần của bé'}</Heading>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.tile,
            borderRadius: 16,
            padding: 3,
            gap: 4,
          }}
        >
          {['Theo tuần', 'Theo ngày'].map((label, i) => {
            const selected = Number(daily) === i;
            return (
              <Pressable
                key={label}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => ctx.setTab('leap', i ? 'days' : 'calendar')}
                style={{
                  minHeight: 42,
                  minWidth: 89,
                  paddingHorizontal: 6,
                  borderRadius: 13,
                  backgroundColor: selected ? c.lilac : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Txt
                  style={{
                    fontSize: 13,
                    color: selected ? c.violet : c.muted,
                    fontWeight: selected ? '700' : '500',
                  }}
                >
                  {label}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      </View>
      {daily ? (
        <Days onOpen={setSheet} />
      ) : (
        <>
          <WeekGrid onWeek={week => setSheet({ kind: 'oneWeek', week })} />
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Xem các mốc của bé"
            onPress={() => ctx.go('dates')}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 86,
              backgroundColor: c.lilac,
              borderRadius: 18,
              padding: 11,
              gap: 8,
              marginTop: 4,
            }}
          >
            <BongFace size={54} emotion="curious" />
            <View style={{ flex: 1, gap: 5 }}>
              <Txt style={{ fontSize: 15, fontWeight: '700', color: c.violet }}>
                {title}
              </Txt>
              <Txt style={{ fontSize: 12, color: c.text }}>
                {next && until != null
                  ? 'Leap ' + next.n + ' dự kiến từ ' + dateAt(until) + ' · Còn ' + until + ' ngày'
                  : (phase.leap
                    ? 'Leap 10 dự kiến kết thúc ngày ' + dateAt(s.leapTotal - s.leapDay)
                    : 'Bé đã qua 10 Leap')}
              </Txt>
            </View>
            <Ic name="chevron" color={c.violet} size={20} />
          </Pressable>
          <CalendarHint />
        </>
      )}
      <PageSheets open={sheet} onClose={() => setSheet(null)} />
    </>
  );
}
