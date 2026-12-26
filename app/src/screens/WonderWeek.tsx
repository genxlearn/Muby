import React from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import {
  CircleButton,
  Heading,
  Action,
  Link,
  Copy,
  Decor,
  Eyebrow,
  HeroBong,
  Picture,
  Row,
  sceneFor,
  SKILL_ART,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { Ic } from '../components';
import { MubyMark } from '../components/Brand';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { clockOf, elapsedMs, useTick, useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';
import { useTheme } from '../theme/ThemeContext';
import { BongFace, Emotion } from '../mascot/Bong';
import { Leap, LeapAction, LEAPS, isSample, weekRange } from '../data/sampleData';
import { formatDobDisplay } from '../data/leapEngine';

import { dateAt, forecast, nextLabel, leapDays, shortRange, spokenRange } from '../data/leapCalendar';
const leap8: LeapAction[] = [
  {
    sign: 'Bám mẹ hơn',
    title: 'Bé khóc khi mẹ rời phòng',
    why: 'Có thể bé muốn biết mẹ vẫn ở gần.',
    what: 'Trước khi đi lấy đồ, mẹ nói với bé mình đi đâu. Khi quay lại, gọi tên con để bé nghe thấy mẹ.',
    crying: true,
  },
  {
    ...LEAPS[7].actions[1],
    sign: 'Dễ cáu',
    why: 'Bé biết mình muốn gì nhưng có thể chưa nói được cách nhờ mẹ.',
    hasSound: true,
  },
  {
    ...LEAPS[7].actions[0],
    why: 'Có thể con muốn tự luồn tay vào tay áo.',
    what: 'Mẹ giữ rộng ống tay áo rồi chờ bé đưa tay vào. Nếu con bị vướng, kéo nhẹ phần vải qua khuỷu tay.',
  },
];
function signs(leap: Leap) {
  return leap.n === 8 ? leap8 : leap.actions;
}

/** One of the three tiles under the question on Tuần này. */
function WeekTile({
  i,
  label,
  art,
  onPress,
}: {
  i: number;
  label: string;
  art: React.ReactNode;
  onPress: () => void;
}) {
  const c = useWonder();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flex: 1,
        minHeight: 76,
        borderRadius: 22,
        gap: 3,
        backgroundColor: [c.dark ? c.tile : '#FFF0CF', c.pink, c.mint][i],
        alignItems: 'center',
        paddingVertical: 5,
        paddingHorizontal: 2,
      }}
    >
      {art}
      <Txt style={{ fontSize: 14, textAlign: 'center', fontWeight: '600', color: c.brown }}>{label}</Txt>
    </Pressable>
  );
}

function BabyHeader() {
  const c = useWonder();
  const ctx = useApp();
  const { baby, state } = useBaby();
  return (
    /* 05D: the M sits between the baby's profile and the two buttons.
       Both sides take an equal share so the M stays centred whatever the
       name's length; a long name truncates before it reaches the M. */
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 49 }}>
      <Pressable
        accessibilityLabel="Cài đặt và hồ sơ của bé"
        accessibilityRole="button"
        onPress={() => ctx.go('me')}
        style={{ flexDirection: 'row', gap: 7, alignItems: 'center', flex: 1, flexBasis: 0 }}
      >
        <BongFace size={43} />
        <View style={{ flexShrink: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Txt numberOfLines={1} style={{ fontSize: 17, fontWeight: '700', color: c.brown, flexShrink: 1 }}>
              {baby?.name || 'Bé'}
            </Txt>
            <Ic name="chevron" size={16} color={c.brown} />
          </View>
          <Txt style={{ fontSize: 13, color: c.brown }}>
            {state.ageWeeks ? state.ageWeeks + ' tuần tuổi' : state.ageLabel}
          </Txt>
        </View>
      </Pressable>
      <MubyMark size={49} />
      <View style={{ flex: 1, flexBasis: 0, flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
        <CircleButton label="Cài đặt" icon="settings" onPress={() => ctx.go('me')} />
        <CircleButton label="Tin của bé" icon="bell" bg={c.dark ? c.tile : 'rgba(245,245,245,0.8)'} onPress={() => ctx.go('notifications')} />
      </View>
    </View>
  );
}

export function ActiveTimer() {
  const { timer } = useTimers();
  const ctx = useApp();
  useTick(!!timer);
  if (!timer) return null;
  const sleep = timer.kind === 'sleep';
  return (
    <Row
      icon="timer"
      title={(sleep ? 'Đang ngủ · ' : 'Đang bú · ') + clockOf(elapsedMs(timer))}
      sub="Mở đồng hồ đang chạy"
      onPress={() => ctx.go(sleep ? 'sleeptimer' : 'feedtimer')}
    />
  );
}

export function GameTip({ leap, home = false }: { leap: Leap; home?: boolean }) {
  const c = useWonder();
  const ctx = useApp();
  const box = leap.n === 8;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => ctx.go('game', leap.n, 0)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        minHeight: 74,
        borderRadius: 22,
        backgroundColor: c.peach,
        paddingHorizontal: 10,
        paddingVertical: 6,
      }}
    >
      <Picture toy={box} index={box ? 4 : sceneFor(leap.n)} size={59} />
      <View style={{ flex: 1, gap: 4 }}>
        <Txt style={{ color: c.dark ? c.brown : '#874F23', fontSize: 13, fontWeight: '600' }}>
          {home ? 'Mẹ thử hôm nay' : 'Chơi cùng bé hôm nay'}
        </Txt>
        <Txt style={{ fontSize: 16, fontWeight: '700', color: c.text }}>
          {home && box ? 'Cho bé tự mở hộp lấy bóng' : leap.sunnyPlay[0].title}
        </Txt>
      </View>
      <Ic name="chevron" size={18} color={home ? c.brown : c.accent} />
    </Pressable>
  );
}

function ForecastCard() {
  const { state: s } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const { shadows } = useTheme();
  const days = forecast(s, 1);
  const first = days[0];
  const change = days.find(d => d.label !== first.label);
  const label = first.leap
    ? (change || s.status !== 'in-leap' ? 'Leap ' : 'Vẫn trong Leap ') + first.leap.n
    : first.next && !first.before
      ? 'Giữa hai Leap'
      : first.label;
  const next = nextLabel(s);
  return (
    <View
      style={[
        shadows.card,
        { marginTop: -43, backgroundColor: c.card, padding: 12, gap: 7, borderRadius: 24 },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'7 ngày tới. ' + days.map(d => dateAt(d.offset) + ', ' + d.label).join('. ')}
        /* Outside a leap the week itself has little to say, so the card opens
           what comes next. The seven days are still under Leap → Lịch. */
        onPress={() => (s.status === 'in-leap' ? ctx.go('week') : ctx.go('leapdetail', s.leap.n))}
        style={{ gap: 10 }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 3,
          }}
        >
          <Txt style={{ fontSize: 17, fontWeight: '700', color: c.brown }}>7 ngày tới</Txt>
          <Txt
            style={{
              fontSize: 13,
              fontWeight: '600',
              color: first.leap ? c.accent : first.before ? c.violet : c.teal,
            }}
          >
            {shortRange(1, change ? change.offset - 1 : 7)}{' '}
            · {label}
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {days.map(d => {
            const color = d.before ? c.violet : d.leap ? c.accent : c.teal;
            return (
              <View
                key={d.offset}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 53,
                  gap: 2,
                  borderRadius: 12,
                  backgroundColor: d.before ? c.lilac : d.leap ? c.pink : c.mint,
                }}
              >
                <Txt style={{ fontSize: 12, color, fontWeight: '600' }}>{d.weekday}</Txt>
                <Txt style={{ fontSize: 18, color, fontWeight: '700' }}>{d.date.getDate()}</Txt>
              </View>
            );
          })}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => ctx.setTab('leap', 'calendar')}
        style={{
          backgroundColor: c.paper,
          minHeight: 44,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 6,
          borderRadius: 14,
        }}
      >
        <Txt style={{ flex: 1, color: c.brown, fontSize: 14, fontWeight: '600' }}>
          {next ?? 'Leap 10 là Leap cuối · Xem lịch 79 tuần'}
        </Txt>
        <Ic name="chevron" size={17} color={c.accent} />
      </Pressable>
    </View>
  );
}

export function WeekHome() {
  const { state: s } = useBaby();
  const c = useWonder();
  const ctx = useApp();
  const { height, width } = useWindowDimensions();
  const { leap: l, status } = s;
  const now = status === 'in-leap',
    finished = status === 'after-all',
    first = status === 'before-first',
    between = status === 'between';
  const ref = s.sunny.refLeap;
  const size = Math.min(212, width * 0.55, Math.max(154, height - (first ? 632 : 681)));
  const title = now
    ? l.n === 8
      ? 'Bé tìm cách lấy đồ chơi'
      : l.fullName
    : finished
      ? 'Bé đã qua 10 Leap'
      : first
        ? 'Bé bắt đầu nghe giọng mẹ'
        : 'Bé tập lại điều vừa học';
  const tag = now
    ? 'WONDER WEEKS   ·   LEAP ' + l.n
    : first
      ? 'WONDER WEEKS   ·   TRƯỚC LEAP 1'
      : finished
        ? 'SAU TUẦN 79'
        : 'GIỮA LEAP ' + ref.n + ' VÀ LEAP ' + l.n;
  return (
    <WonderPage
      tab
      header={<BabyHeader />}
      gap={8}
      inset={0}
      sky={
        now
          ? ['#FFD9CB', '#FFECDE']
          : first
            ? ['#EEE7FF', '#EEE7FF']
            : finished
              ? AFTER_SKY
              : ['#E4F5EF', '#E4F5EF']
      }
      hero={
        <View style={{ alignItems: 'center', gap: 3 }}>
          <Pressable
            accessibilityRole="button"
            onPress={() => ctx.setTab('leap')}
            style={{
              borderRadius: 24,
              minHeight: 42,
              justifyContent: 'center',
              backgroundColor: now ? c.pink : undefined,
              paddingHorizontal: 20,
            }}
          >
            <Eyebrow center color={now ? c.accent : first ? c.violet : c.teal}>
              {tag}
            </Eyebrow>
          </Pressable>
          <Heading center size={26}>
            {title}
          </Heading>
          {now && (
            <Copy center>{'Leap ' + l.n + ' dự kiến kết thúc ngày ' + dateAt(s.leapTotal - s.leapDay)}</Copy>
          )}
          {between && <Copy center>{'Đây là quãng nghỉ trước khi vào Leap ' + l.n}</Copy>}
          {finished && (
            <Copy center>
              Lịch Leap dừng ở đây. Mẹ vẫn có thể xem lại từng giai đoạn và chọn trò bé thích.
            </Copy>
          )}
          <View style={{ width: '100%', paddingBottom: finished ? 0 : 26 }}>
            {now && <Decor items={[['gold', '9%', 42, 32], ['mint', '80%', size * 0.55, 26]]} />}
            <Picture size={size} index={first ? 1 : finished ? 5 : now ? sceneFor(l.n) : 2} />
          </View>
        </View>
      }
    >
      {finished ? (
        <AfterLinks />
      ) : (
        <>
          <ForecastCard />
          {now ? (
            <>
              <GameTip home leap={l} />
              <Heading size={21}>Mẹ thấy bé thế nào?</Heading>
              <View style={{ flexDirection: 'row', gap: 9 }}>
                {signs(l).map((a, i) => (
                  <WeekTile
                    key={a.sign}
                    i={i}
                    label={a.sign}
                    art={<BongFace size={43} emotion={(['uncertain', 'crying', 'curious'] as Emotion[])[i]} />}
                    onPress={() => ctx.go('sign', l.n, i)}
                  />
                ))}
              </View>
            </>
          ) : first ? (
            <>
              <View style={{ paddingTop: 12, paddingBottom: 10, paddingHorizontal: 8 }}>
                <Copy center>
                  Khi bé thức, mẹ thử gọi khẽ tên con. Dừng một chút để xem bé có hướng về phía mẹ không.
                </Copy>
              </View>
              <Action onPress={() => ctx.go('leapdetail', 1)}>Xem Leap 1</Action>
              <Link onPress={() => ctx.setTab('leap', 'guide')}>Đọc về 10 Leap</Link>
            </>
          ) : (
            /* 03.5: same layout as during a Leap, so nothing seems to go
               missing; only what the tiles are about changes. The game is
               the free one here too, never the paywall. */
            <>
              <GameTip home leap={ref} />
              <Heading size={21}>Bé vừa học được gì?</Heading>
              <View style={{ flexDirection: 'row', gap: 9 }}>
                {ref.learned.map((label, i) => (
                  <WeekTile
                    key={label}
                    i={i}
                    label={label}
                    art={<Picture toy index={SKILL_ART[i]} size={43} />}
                    onPress={() => ctx.go('skills', ref.n)}
                  />
                ))}
              </View>
            </>
          )}
        </>
      )}
      <ActiveTimer />
    </WonderPage>
  );
}
function AfterLinks() {
  const ctx = useApp();
  return (
    <View style={{ gap: 10, paddingTop: 14 }}>
      <Row
        title="Chơi cùng bé"
        art={<Picture toy index={4} size={46} />}
        sub="Chọn trò theo kỹ năng"
        onPress={() => ctx.setTab('play')}
      />
      <Row
        title="Xem lại 10 Leap"
        icon="book"
        tone="red"
        sub="Từ tuần 5 đến tuần 79"
        onPress={() => ctx.setTab('leap', 'guide')}
      />
      <Row title="Cài đặt" icon="me" tone="red" sub="Xem và sửa thông tin" onPress={() => ctx.go('me')} />
    </View>
  );
}

const AFTER_SKY = ['#FFEDB7', '#FFE1CA'] as const;

export function AfterLeaps() {
  return (
    <WonderPage title="Sau tuần 79" sky={AFTER_SKY} hero={<HeroBong />} inset={34} gap={18}>
      <Heading center>Bé đã qua 10 Leap</Heading>
      <Copy center>Lịch Leap dừng ở đây. Mẹ vẫn có thể xem lại từng giai đoạn và chọn trò bé thích.</Copy>
      <View style={{ paddingTop: 34 }}>
        <AfterLinks />
      </View>
    </WonderPage>
  );
}

export function SignScreen() {
  const ctx = useApp();
  const { state: s } = useBaby();
  const l = LEAPS[(ctx.route.leapNo ?? 1) - 1];
  const i = ctx.route.item ?? 0;
  const a = signs(l)[i];
  const c = useWonder();
  const sound = a.crying || a.hasSound;
  /* Same rule as the Sunny Play tab: the first game is free only for the
     baby's current leap (and Leap 8). Any other leap opens the paywall,
     which carries her straight into the game once she has bought it. */
  const openGame = () => {
    const go = () => ctx.go('game', l.n, 0);
    if (ctx.premium || isSample(l.n, 0, s.sunny.refLeap.n)) go();
    else ctx.openPaywall('Chơi “' + l.sunnyPlay[0].title + '”', go);
  };
  return (
    <WonderPage
      title={'Bé ' + a.sign.toLowerCase()}
      scene={[0, 2, 4][i]}
      sky={([['#FFE2D9', '#FFF4E8'], ['#EEE5FE', '#FCF5F0'], ['#D5EFE7', '#F7F7EB']] as const)[i]}
      inset={26}
      gap={16}
      footer={
        <>
          <Action onPress={() => (sound ? ctx.go('sounds') : openGame())}>
            {a.hasSound
              ? 'Xem cách dỗ bé'
              : sound
                ? 'Thử âm thanh dỗ bé'
                : 'Chơi trò ' + l.sunnyPlay[0].title.toLowerCase()}
          </Action>
          <Link onPress={() => ctx.go('leapdetail', l.n)}>{'Xem bé đang học gì ở Leap ' + l.n}</Link>
        </>
      }
    >
      <View style={{ gap: 6 }}>
        <Eyebrow>LEAP {l.n}  ·  MẸ QUAN SÁT</Eyebrow>
        <Heading>{a.title}</Heading>
      </View>
      <View style={{ paddingVertical: 8 }}>
        <Copy>{a.why}</Copy>
      </View>
      <View style={{ padding: 18, paddingBottom: 30, borderRadius: 21, backgroundColor: c.mint, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 9 }}>
          <Ic name="heart" size={20} color={c.teal} />
          <Txt style={{ fontSize: 16, fontWeight: '700', color: c.teal }}>Mẹ thử cách này</Txt>
        </View>
        <Copy>{a.what}</Copy>
      </View>
    </WonderPage>
  );
}

export function LeapDates() {
  const { baby, state: s } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const lp = s.leap;
  const start = (l: Leap) => Math.ceil(l.range[0] * 7) - leapDays(s);
  const end = (l: Leap) => Math.floor(l.range[1] * 7) - leapDays(s);
  const next = LEAPS.slice(lp.n);
  const current = s.status === 'in-leap';
  const between = current && next.length > 0;
  return (
    <WonderPage
      tab
      flat
      header={
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
          <CircleButton icon="back" label="Quay lại" onPress={ctx.back} />
          <View style={{ flex: 1, marginRight: 44 }}>
            <Heading center size={22}>
              Các mốc của bé
            </Heading>
          </View>
        </View>
      }
      sky={['#DBD4FD', '#F0E5F9']}
      gap={10}
      inset={34}
      hero={
        <View style={{ paddingTop: 10, paddingBottom: 14 }}>
          <Copy center small color={c.violet}>
            {(baby?.dueDate ? 'Tính từ ngày dự sinh ' : 'Tạm tính theo ngày sinh ') +
              (baby ? formatDobDisplay(baby.dueDate ?? baby.dob) : '')}
          </Copy>
        </View>
      }
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => ctx.go('leapdetail', lp.n)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          minHeight: 98,
          borderRadius: 22,
          paddingHorizontal: 14,
          paddingVertical: 10,
          backgroundColor: c.card,
          opacity: pressed ? 0.75 : 1,
        })}
      >
        <BongFace size={72} emotion="curious" />
        <View style={{ flex: 1, gap: 5 }}>
          <Txt style={{ fontSize: 17, fontWeight: '700', color: c.violet }}>
            {'Leap ' + lp.n + '  ·  ' + weekRange(lp.range)}
          </Txt>
          <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>
            {dateAt(start(lp)) + ' – ' + dateAt(end(lp))}
          </Txt>
          <Txt style={{ fontSize: 13, color: c.muted }}>
            {current
              ? dateAt(0) + ' · Ngày ' + s.leapDay + ' trong Leap ' + lp.n
              : s.status === 'after-all'
                ? 'Đã qua'
                : 'Còn khoảng ' + s.daysUntilLeap + ' ngày'}
          </Txt>
        </View>
        <Ic name="chevron" size={18} color={c.violet} />
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6 }}>
        <Heading size={21}>{next.length ? 'Sắp tới' : 'Lịch của bé'}</Heading>
        <Pressable
          accessibilityRole="button"
          onPress={() => ctx.go('week')}
          style={{
            flexDirection: 'row',
            gap: 7,
            alignItems: 'center',
            backgroundColor: c.lilac,
            borderRadius: 22,
            minHeight: 44,
            paddingHorizontal: 17,
          }}
        >
          <Ic name="cal" size={17} color={c.violet} />
          <Txt style={{ fontSize: 14, fontWeight: '600', color: c.violet }}>7 ngày tới</Txt>
        </Pressable>
      </View>
      {between && (
        <Mark
          dot={c.dark ? '#96E2CF' : '#6FB49A'}
          title="Giữa hai Leap"
          date={dateAt(end(lp) + 1)}
          sub="Chơi lại trò bé vừa học"
          onPress={() => ctx.setTab('play')}
        />
      )}
      {next.map(l => (
        <Mark
          key={l.n}
          dot={c.violet}
          title={'Leap ' + l.n + '  ·  ' + weekRange(l.range)}
          date={dateAt(start(l))}
          sub={l.fullName}
          onPress={() => ctx.go('leapdetail', l.n)}
        />
      ))}
      <View style={{ flex: 1 }} />
      <Action tone="violet" icon="cal" onPress={() => ctx.setTab('leap', 'calendar')}>
        Xem lịch 79 tuần
      </Action>
      <Copy center small color={c.muted}>
        Mốc thời gian chỉ để tham khảo. Bé có thể thay đổi sớm hoặc muộn hơn.
      </Copy>
    </WonderPage>
  );
}

/** One line of "Sắp tới": a dot, what starts, and the day it does. */
function Mark({
  dot,
  title,
  date,
  sub,
  onPress,
}: {
  dot: string;
  title: string;
  date: string;
  sub: string;
  onPress: () => void;
}) {
  const c = useWonder();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: 18,
        minHeight: 66,
        paddingHorizontal: 18,
        paddingVertical: 8,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View style={{ width: 11, height: 11, borderRadius: 6, marginTop: 6, backgroundColor: dot }} />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <Txt style={{ flexShrink: 1, fontSize: 16, fontWeight: '600', color: c.text }}>{title}</Txt>
          <Txt style={{ fontSize: 15, fontWeight: '600', color: c.violet }}>{date}</Txt>
        </View>
        <Txt style={{ fontSize: 14, lineHeight: 20, color: c.muted }}>{sub}</Txt>
      </View>
    </Pressable>
  );
}

export function UpcomingWeek() {
  const { state: s } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const days = forecast(s, 1);
  const same = days.every(d => d.label === days[0].label);
  const first = days[0];
  return (
    <WonderPage
      title="7 ngày tới"
      sky={['#FFE1C3', '#FFE6E3']}
      inset={30}
      gap={14}
      hero={<HeroBong emotion="excited" />}
      footer={
        <>
          <Action onPress={() => ctx.go('leapdetail', s.leap.n)}>Xem bé đang học gì</Action>
          <Link onPress={() => ctx.go('weeks')}>Xem đủ 79 tuần</Link>
        </>
      }
    >
      <Heading center>{spokenRange(1)}</Heading>
      <View style={{ flexDirection: 'row', gap: 4, marginVertical: 12 }}>
        {days.map(d => {
          const color = d.leap || d.before ? c.violet : c.teal;
          return (
            <Pressable
              accessibilityRole="button"
              key={d.offset}
              accessibilityLabel={dateAt(d.offset) + ' · ' + d.label}
              onPress={() => (d.leap ? ctx.go('leapdetail', d.leap.n) : ctx.setTab('leap', 'calendar'))}
              style={{
                flex: 1,
                alignItems: 'center',
                backgroundColor: d.leap ? c.pink : d.before ? c.lilac : c.mint,
                gap: 9,
                paddingVertical: 15,
                borderRadius: 17,
              }}
            >
              <Txt style={{ color, fontSize: 13, fontWeight: '700' }}>{d.weekday}</Txt>
              <Txt style={{ color: c.text, fontWeight: '700', fontSize: 18 }}>{d.date.getDate()}</Txt>
              <Ic name={d.leap ? 'leap' : 'sun'} color={color} size={18} />
            </Pressable>
          );
        })}
      </View>
      <Txt style={{ fontSize: 19, lineHeight: 26, fontWeight: '700', textAlign: 'center', color: c.text }}>
        {same
          ? first.leap
            ? 'Cả tuần này ' + (s.status === 'in-leap' ? 'vẫn ' : '') + 'trong ' + first.label
            : first.label
          : first.label + ' → ' + days[6].label}
      </Txt>
      <Copy center>
        {s.status === 'in-leap'
          ? 'Leap ' +
            s.leap.n +
            ' dự kiến kết thúc ngày ' +
            dateAt(s.leapTotal - s.leapDay) +
            '. Bé có thể học mỗi kỹ năng sớm hoặc muộn hơn.'
          : (nextLabel(s) ?? 'Bé đã qua 10 Leap.')}
      </Copy>
    </WonderPage>
  );
}
