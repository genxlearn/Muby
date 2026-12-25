import React from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { Ic } from '../components';
import { Action, Copy, Eyebrow, Heading, HeroBong, Link, WonderPage, useWonder } from '../components/Wonder';
import {
  calendar,
  dateAt,
  dateRange,
  dayAt,
  firstDay,
  forecast,
  leapDays,
  nextLabel,
  phaseAt,
  weekCount,
} from '../data/leapCalendar';
import { leapGuide } from '../data/leapGuide';
import { BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';

const labels = ['Ngoài Leap', 'Trong Leap', 'Có thể quấy hơn'];
const weekdays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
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

function WeekGrid({ large = false }: { large?: boolean }) {
  const ctx = useApp();
  const { state: s } = useBaby();
  const { width, fontScale } = useWindowDimensions();
  const c = useWonder();
  const colors = useCalendarColors();
  const current = phaseAt(leapDays(s)).week;
  const columns = large || width < 365 || fontScale > 1.2 ? 8 : 10;
  return (
    <>
      {!large && <Legend />}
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
                  onPress={() => ctx.go('weekDetail', undefined, week)}
                  style={({ pressed }) => ({
                    flex: 1,
                    minHeight: large ? 42 : 40,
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
function CalendarHint({ large = false }: { large?: boolean }) {
  const { state: s } = useBaby();
  const c = useWonder();
  const w = phaseAt(leapDays(s)).week;
  return (
    <Txt
      style={{
        fontSize: large ? 13 : 12,
        fontWeight: large ? '600' : '400',
        color: large ? c.violet : c.muted,
        textAlign: 'center',
      }}
    >
      {w > 0 && w <= weekCount ? 'Viền tím là tuần này. ' : ''}{large ? 'Chạm một tuần để xem ngày.' : 'Chạm từng ô để xem ngày.'}
    </Txt>
  );
}

function Days() {
  const ctx = useApp();
  const { state: s } = useBaby();
  const c = useWonder();
  const colors = useCalendarColors();
  const days = forecast(s, 0);
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt style={{ fontSize: 14, color: c.violet, fontWeight: '600' }}>
          {dateRange(0, undefined, true)}
          {days[0].leap && days[6].leap === days[0].leap ? '  ·  ' + days[0].label : ''}
        </Txt>
        <Pressable
          accessibilityRole="button"
          onPress={() => ctx.go('dates')}
          style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 18 }}
        >
          <Txt style={{ fontSize: 13, color: c.violet, fontWeight: '600' }}>Các mốc</Txt>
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
              onPress={() => (inGrid ? ctx.go('weekDetail', undefined, week) : ctx.go('dates'))}
              style={{
                flexDirection: 'row',
                gap: 8,
                minHeight: 54,
                alignItems: 'center',
                paddingLeft: 16,
                paddingRight: 14,
                paddingVertical: 5,
                borderRadius: 14,
                backgroundColor: d.offset ? c.tile : c.lilac,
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
                  {d.date.getDate()}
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
                  {(inGrid ? 'Tuần ' + week + ' · ' : '') + d.label}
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
                {labels[tone]}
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

export function LeapCalendar({ large = false }: { large?: boolean }) {
  const { state: s, baby } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const daily = ctx.route.leapView === 'days';
  const phase = phaseAt(leapDays(s));
  const title = (phase.week > 0 && phase.week <= weekCount ? 'Tuần ' + phase.week + ' · ' : '') + phase.label;
  if (large)
    return (
      <WonderPage
        title="79 tuần đầu"
        flat
        sky={['#FFE0CF', '#FFF9EA']}
        gap={12}
        inset={4}
        hero={
          <View style={{ gap: 4 }}>
            <Copy center small>
              {title + '  /  ' + (baby?.dueDate ? 'Theo ngày dự sinh' : 'Tạm tính theo ngày sinh')}
            </Copy>
            <Legend />
          </View>
        }
        footer={
          <>
            <Action onPress={() => ctx.setTab('leap', 'guide')}>Xem 10 Leap</Action>
            <Link onPress={() => ctx.go('afterLeaps')}>Sau tuần 79</Link>
          </>
        }
      >
        <WeekGrid large />
        <CalendarHint large />
      </WonderPage>
    );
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
        <Heading size={19}>{daily ? '7 ngày của bé' : '79 tuần của bé'}</Heading>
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
        <Days />
      ) : (
        <>
          <WeekGrid />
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
                {phase.week > 0 && phase.week <= weekCount ? 'Bé ở t' + title.slice(1) : title}
              </Txt>
              <Txt style={{ fontSize: 12, color: c.text }}>
                {nextLabel(s, true) ??
                  (phase.leap
                    ? 'Leap 10 dự kiến kết thúc ngày ' + dateAt(s.leapTotal - s.leapDay)
                    : 'Bé đã qua 10 Leap')}
              </Txt>
            </View>
            <Ic name="chevron" color={c.violet} size={20} />
          </Pressable>
          <CalendarHint />
        </>
      )}
    </>
  );
}

export function WeekDetail() {
  const ctx = useApp();
  const c = useWonder();
  const { state: s } = useBaby();
  const d = calendar[(ctx.route.item ?? 1) - 1];
  const start = firstDay(d.week) - leapDays(s);
  const reference = d.leap?.n ?? Math.max(1, (d.next?.n ?? 11) - 1);
  const status = d.leap
    ? d.tone === 2
      ? 'Bé có thể cần mẹ ở gần hơn'
      : 'Bé đang tập kỹ năng mới'
    : d.next
      ? 'Leap ' + d.next.n + ' dự kiến từ ' + dateAt(Math.ceil(d.next.range[0] * 7) - leapDays(s))
      : 'Bé đã qua 10 Leap';
  return (
    <WonderPage
      title={'Tuần ' + d.week + ' · ' + d.label}
      sky={['#FFE1C3', '#FFE6E3']}
      inset={28}
      gap={14}
      hero={<HeroBong emotion="excited" />}
      footer={
        <>
          <Copy center small color={c.muted}>
            Ngày dự kiến có thể sớm hoặc muộn hơn.
          </Copy>
          <Action onPress={() => ctx.setTab('leap', 'guide')}>Đọc về 10 Leap</Action>
          <Link onPress={ctx.back}>Quay lại lịch</Link>
        </>
      }
    >
      <Heading center size={23}>
        {dateRange(start, undefined, true, true)}
      </Heading>
      <View style={{ flexDirection: 'row', gap: 4, marginVertical: 8 }}>
        {Array.from({ length: 7 }, (_, i) => {
          const date = dayAt(start + i);
          return (
            <View
              key={i}
              style={{
                flex: 1,
                minHeight: 74,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                backgroundColor: c.lilac,
                borderRadius: 12,
              }}
            >
              <Txt style={{ fontSize: 12, fontWeight: '600', color: c.violet }}>
                {weekdays[date.getDay()]}
              </Txt>
              <Txt style={{ fontSize: 19, fontWeight: '700', color: c.text }}>{date.getDate()}</Txt>
            </View>
          );
        })}
      </View>
      <Txt style={{ fontSize: 19, lineHeight: 26, fontWeight: '700', textAlign: 'center', color: c.text }}>
        {status}
      </Txt>
      <Eyebrow center color={c.teal}>
        MẸ THỬ TUẦN NÀY
      </Eyebrow>
      <Copy center>{leapGuide[reference - 1].weekTip}</Copy>
    </WonderPage>
  );
}
