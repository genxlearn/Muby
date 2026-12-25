import React from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import {
  CircleButton,
  Heading,
  Action,
  Link,
  Copy,
  Picture,
  Row,
  sceneFor,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { FlowerField, Ic } from '../components';
import { MubyMark } from '../components/Brand';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { clockOf, elapsedMs, useTick, useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';
import { useTheme } from '../theme/ThemeContext';
import { Bong, BongFace, Emotion } from '../mascot/Bong';
import { Leap, LeapAction, LEAPS, isSample, weekRange } from '../data/sampleData';
import { formatDobDisplay } from '../data/leapEngine';

import { dateAt, dateRange, forecast, nextLabel, leapDays } from '../data/leapCalendar';
const leap8: LeapAction[] = [
  {
    sign: 'Bám mẹ hơn',
    title: 'Bé khóc khi mẹ rời phòng',
    why: 'Có thể bé muốn biết mẹ vẫn ở gần.',
    what: 'Trước khi đi lấy đồ, mẹ nói với bé mình đi đâu. Khi quay lại, gọi tên con để bé nghe thấy mẹ.',
    crying: true,
  },
  { ...LEAPS[7].actions[1], sign: 'Dễ cáu', hasSound: true },
  LEAPS[7].actions[0],
];
function signs(leap: Leap) {
  return leap.n === 8 ? leap8 : leap.actions;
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
        <CircleButton label="Tin của bé" icon="bell" onPress={() => ctx.go('notifications')} />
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
      <Ic name="chevron" size={18} color={c.brown} />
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
        onPress={() => ctx.go('week')}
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
            {change
              ? change.offset === 2
                ? dateAt(1)
                : dateAt(1).slice(0, 2) + '–' + dateAt(change.offset - 1)
              : dateRange(1).replace(' – ', '–')}{' '}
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
    first = status === 'before-first';
  const ref = s.sunny.refLeap;
  const size = Math.min(212, width * 0.55, Math.max(154, height - (now ? 681 : 632)));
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
  const index = ref.n === 8 ? 2 : 0;
  const openGame = () => {
    const go = () => ctx.go('game', ref.n, index);
    if (ctx.premium || isSample(ref.n, index, ref.n)) go();
    else ctx.openPaywall('Chơi “' + ref.sunnyPlay[index].title + '”', go, 'Xem hướng dẫn');
  };
  return (
    <WonderPage
      tab
      header={<BabyHeader />}
      gap={8}
      inset={0}
      sky={now ? '#FFD8CA' : first ? '#EEE6FF' : finished ? '#FFEAB6' : '#D6F3EA'}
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
            <Txt
              style={{ color: now ? c.accent : first ? c.violet : c.teal, fontWeight: '700', fontSize: 13 }}
            >
              {tag}
            </Txt>
          </Pressable>
          <Heading center size={26}>
            {title}
          </Heading>
          {now && (
            <Copy center>{'Leap ' + l.n + ' dự kiến kết thúc ngày ' + dateAt(s.leapTotal - s.leapDay)}</Copy>
          )}
          {finished && (
            <Copy center>
              Lịch Leap dừng ở đây. Mẹ vẫn có thể xem lại từng giai đoạn và chọn trò bé thích.
            </Copy>
          )}
          <View style={{ width: '100%', paddingBottom: finished ? 0 : 26 }}>
            <FlowerField
              items={[
                { x: 26, y: 42, s: 38, c: '#EDAD4D' },
                { x: width - 112, y: size * 0.55, s: 29, c: '#68CDB6' },
              ]}
            />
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
                  <Pressable
                    accessibilityRole="button"
                    key={a.sign}
                    onPress={() => ctx.go('sign', l.n, i)}
                    style={{
                      flex: 1,
                      minHeight: 76,
                      borderRadius: 20,
                      gap: 3,
                      backgroundColor: [c.peach, c.pink, c.mint][i],
                      alignItems: 'center',
                      padding: 5,
                    }}
                  >
                    <BongFace size={43} emotion={(['uncertain', 'crying', 'curious'] as Emotion[])[i]} />
                    <Txt style={{ fontSize: 14, textAlign: 'center', fontWeight: '600', color: c.brown }}>
                      {a.sign}
                    </Txt>
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            <>
              <Copy center>
                {first
                  ? 'Khi bé thức, mẹ thử gọi khẽ tên con. Dừng một chút để xem bé có hướng về phía mẹ không.'
                  : ref.n === 8
                    ? 'Mẹ đặt sách và bóng trước mặt bé, rồi chờ xem con muốn chơi món nào trước.'
                    : ref.sunnyPlay[0].desc}
              </Copy>
              <Action onPress={first ? () => ctx.go('article', 1) : openGame}>
                {first ? 'Xem Leap 1' : 'Xem cách chơi'}
              </Action>
              <Link onPress={() => ctx.setTab('leap', first ? 'guide' : 'calendar')}>
                {first ? 'Đọc về 10 Leap' : 'Xem lịch Leap'}
              </Link>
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
      <Row title="Chơi cùng bé" icon="play" sub="Chọn trò theo kỹ năng" onPress={() => ctx.setTab('play')} />
      <Row
        title="Xem lại 10 Leap"
        icon="leap"
        sub="Từ tuần 5 đến tuần 79"
        onPress={() => ctx.setTab('leap', 'guide')}
      />
      <Row title="Cài đặt" icon="settings" sub="Xem và sửa thông tin" onPress={() => ctx.go('me')} />
    </View>
  );
}

export function AfterLeaps() {
  return (
    <WonderPage
      title="Sau tuần 79"
      hero={
        <View style={{ alignItems: 'center' }}>
          <Bong size={152} emotion="happy" onesie="orange" />
        </View>
      }
    >
      <Heading center>Bé đã qua 10 Leap</Heading>
      <Copy center>Lịch Leap dừng ở đây. Mẹ vẫn có thể xem lại từng giai đoạn và chọn trò bé thích.</Copy>
      <AfterLinks />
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
    else ctx.openPaywall('Chơi “' + l.sunnyPlay[0].title + '”', go, 'Xem hướng dẫn');
  };
  return (
    <WonderPage
      title={'Bé ' + a.sign.toLowerCase()}
      scene={[0, 2, 4][i]}
      sky={['#FFE1D8', '#EEE4FF', '#D4EFE7'][i]}
    >
      <Txt style={{ color: c.accent, fontSize: 13, fontWeight: '700' }}>LEAP {l.n} · MẸ QUAN SÁT</Txt>
      <Heading>{a.title}</Heading>
      <Copy>{a.why}</Copy>
      <View style={{ padding: 18, borderRadius: 21, backgroundColor: c.mint, gap: 12, marginVertical: 12 }}>
        <View style={{ flexDirection: 'row', gap: 9 }}>
          <Ic name="heart" size={20} color={c.teal} />
          <Txt style={{ fontSize: 16, fontWeight: '700', color: c.teal }}>Mẹ thử cách này</Txt>
        </View>
        <Copy>{a.what}</Copy>
      </View>
      <Action onPress={() => (sound ? ctx.openSheet('soothing') : openGame())}>
        {sound ? 'Thử âm thanh dỗ bé' : 'Chơi trò ' + l.sunnyPlay[0].title.toLowerCase()}
      </Action>
      <Link onPress={() => ctx.go('leapdetail', l.n)}>{'Xem bé đang học gì ở Leap ' + l.n}</Link>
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
  return (
    <WonderPage
      tab
      header={
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <CircleButton icon="back" label="Quay lại" onPress={ctx.back} />
          <View style={{ flex: 1, marginRight: 44 }}>
            <Heading center size={23}>
              Các mốc của bé
            </Heading>
          </View>
        </View>
      }
      sky="#E6DFFF"
      gap={10}
      hero={
        <View style={{ paddingVertical: 14 }}>
          <Copy center small color={c.violet}>
            {(baby?.dueDate ? 'Tính từ ngày dự sinh ' : 'Tạm tính theo ngày sinh ') +
              (baby ? formatDobDisplay(baby.dueDate ?? baby.dob) : '')}
          </Copy>
        </View>
      }
    >
      <Row
        title={'Leap ' + lp.n + '  ·  ' + weekRange(lp.range)}
        sub={
          dateAt(start(lp)) +
          ' – ' +
          dateAt(end(lp)) +
          '\n' +
          (current
            ? dateAt(0) + ' · Ngày ' + s.leapDay + ' trong Leap ' + lp.n
            : s.status === 'after-all'
              ? 'Đã qua'
              : 'Còn khoảng ' + s.daysUntilLeap + ' ngày')
        }
        art={<BongFace size={70} />}
        onPress={() => ctx.go('article', lp.n)}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Heading size={21}>{next.length ? 'Sắp tới' : 'Lịch của bé'}</Heading>
        <Pressable
          accessibilityRole="button"
          onPress={() => ctx.go('week')}
          style={{ backgroundColor: c.lilac, borderRadius: 24, padding: 13 }}
        >
          <Txt style={{ fontSize: 14, fontWeight: '600', color: c.violet }}>7 ngày tới</Txt>
        </Pressable>
      </View>
      {current && next.length > 0 && (
        <Row
          title="Giữa hai Leap"
          icon="sun"
          tint={c.mint}
          sub={dateAt(end(lp) + 1) + ' · Chơi lại trò bé vừa học'}
          onPress={() => ctx.setTab('play')}
        />
      )}
      {next.map(l => (
        <Row
          key={l.n}
          title={'Leap ' + l.n + '  ·  ' + weekRange(l.range)}
          sub={dateAt(start(l)) + ' · ' + l.fullName}
          onPress={() => ctx.go('article', l.n)}
        />
      ))}
      <Action onPress={() => ctx.setTab('leap', 'calendar')}>Xem lịch 79 tuần</Action>
      <Copy center small color={c.muted}>
        Mốc thời gian chỉ để tham khảo. Bé có thể thay đổi sớm hoặc muộn hơn.
      </Copy>
    </WonderPage>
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
      gap={18}
      hero={
        <View style={{ alignItems: 'center' }}>
          <Bong size={152} emotion="happy" onesie="orange" />
        </View>
      }
    >
      <Heading center>{dateRange(1)}</Heading>
      <View style={{ flexDirection: 'row', gap: 4, marginVertical: 12 }}>
        {days.map(d => {
          const color = d.leap ? c.accent : d.before ? c.violet : c.teal;
          return (
            <Pressable
              accessibilityRole="button"
              key={d.offset}
              accessibilityLabel={dateAt(d.offset) + ' · ' + d.label}
              onPress={() => (d.leap ? ctx.go('article', d.leap.n) : ctx.setTab('leap', 'calendar'))}
              style={{
                flex: 1,
                alignItems: 'center',
                backgroundColor: d.leap ? c.pink : d.before ? c.lilac : c.mint,
                gap: 9,
                paddingVertical: 15,
                borderRadius: 17,
              }}
            >
              <Txt style={{ color, fontSize: 13 }}>{d.weekday}</Txt>
              <Txt style={{ color: c.text, fontWeight: '700', fontSize: 18 }}>{d.date.getDate()}</Txt>
              <Ic name={d.leap ? 'leap' : 'sun'} color={color} size={18} />
            </Pressable>
          );
        })}
      </View>
      <Heading center size={21}>
        {same
          ? first.leap
            ? 'Cả tuần này trong ' + first.label
            : first.label
          : first.label + ' → ' + days[6].label}
      </Heading>
      <Copy center>
        {s.status === 'in-leap'
          ? 'Leap ' +
            s.leap.n +
            ' dự kiến kết thúc ngày ' +
            dateAt(s.leapTotal - s.leapDay) +
            '. Bé có thể học kỹ năng sớm hoặc muộn hơn.'
          : (nextLabel(s) ?? 'Bé đã qua 10 Leap.')}
      </Copy>
      <Action onPress={() => ctx.go('article', s.leap.n)}>Xem bé đang học gì</Action>
      <Link onPress={() => ctx.go('weeks')}>Xem đủ 79 tuần</Link>
    </WonderPage>
  );
}
