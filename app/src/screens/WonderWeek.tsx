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
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { clockOf, elapsedMs, useTick, useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';
import { useTheme } from '../theme/ThemeContext';
import { BongFace, Emotion } from '../mascot/Bong';
import { Leap, LeapAction, LEAPS, weekRange } from '../data/sampleData';
import { formatDobDisplay } from '../data/leapEngine';

export function dateAt(offset: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getDate(), d.getMonth() + 1].map(n => String(n).padStart(2, '0')).join('/');
}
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
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 }}>
      <Pressable
        accessibilityLabel="Hồ sơ của bé"
        accessibilityRole="button"
        onPress={() => ctx.go('me')}
        style={{ flexDirection: 'row', gap: 7, alignItems: 'center', maxWidth: '78%' }}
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
      <CircleButton label="Tin của bé" icon="bell" onPress={() => ctx.go('notifications')} />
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

export function WeekHome() {
  const { state: s } = useBaby();
  const c = useWonder();
  const ctx = useApp();
  const { shadows } = useTheme();
  const { height, width } = useWindowDimensions();
  const { leap: l, status } = s;
  const now = status === 'in-leap';
  const finished = status === 'after-all';
  const first = status === 'before-first';
  const ref = s.sunny.refLeap;
  const remain = s.leapTotal - s.leapDay;
  const size = Math.min(218, width * 0.58, Math.max(154, height - 627));
  const title = now
    ? l.n === 8
      ? 'Bé đang học cách tự làm'
      : l.fullName
    : finished
      ? 'Bé đã qua 10 Leap'
      : first
        ? 'Trước Leap đầu tiên'
        : 'Bé có thời gian tập lại';
  const desc = now
    ? l.n === 8
      ? 'Bé có thể muốn tự mở hộp hoặc tự mặc áo.'
      : l.desc
    : finished
      ? 'Mẹ vẫn có thể xem lại kỹ năng và chọn trò bé thích.'
      : first
        ? 'Khi bé thức, mẹ thử gọi khẽ tên con rồi chờ xem bé có quay về phía mẹ không.'
        : ref.play;
  const tag = now
    ? 'WONDER WEEKS   ·   LEAP ' + l.n
    : first || finished
      ? 'WONDER WEEKS'
      : 'GIỮA LEAP ' + ref.n + ' VÀ LEAP ' + l.n;
  const openLeap = () => ctx.go('leapdetail', l.n);
  return (
    <WonderPage
      tab
      header={<BabyHeader />}
      sky={now ? '#FFD8CA' : first ? '#EEE6FF' : '#FFEAB6'}
      hero={
        <View style={{ alignItems: 'center', gap: 6, paddingTop: 4 }}>
          <Pressable
            accessibilityRole="button"
            onPress={openLeap}
            style={{
              borderRadius: 24,
              minHeight: 44,
              justifyContent: 'center',
              backgroundColor: c.card,
              paddingHorizontal: 24,
            }}
          >
            <Txt style={{ color: c.accent, fontWeight: '700', fontSize: 13 }}>{tag}</Txt>
          </Pressable>
          <Heading center size={26}>
            {title}
          </Heading>
          <Copy center>{desc}</Copy>
          <View style={{ width: '100%' }}>
            <FlowerField
              items={[
                { x: 26, y: 42, s: 38, c: '#EDAD4D' },
                { x: width - 112, y: size * 0.55, s: 29, c: '#68CDB6' },
              ]}
            />
            <Picture size={size} index={first ? 1 : finished ? 5 : sceneFor(ref.n)} />
          </View>
        </View>
      }
    >
      {finished ? (
        <>
          <Row title="Chơi cùng bé" icon="play" sub="Chọn trò theo kỹ năng" onPress={() => ctx.go('catalog')} />
          <Row title="Xem lại 10 Leap" icon="leap" sub="Từ tuần 5 đến tuần 79" onPress={() => ctx.go('journey')} />
          <Row title="Hồ sơ của bé" icon="me" sub="Xem và sửa thông tin" onPress={() => ctx.go('me')} />
        </>
      ) : (
        <>
          <Pressable
            onPress={() => ctx.setTab('leap')}
            accessibilityRole="button"
            style={[
              shadows.card,
              {
                marginTop: -47,
                padding: 16,
                minHeight: 82,
                borderRadius: 23,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: c.card,
              },
            ]}
          >
            <View style={{ flex: 1, gap: 7 }}>
              <Txt style={{ fontSize: 16, fontWeight: '700', color: c.text }}>
                {now ? 'Dự kiến đến ' + dateAt(remain) : 'Leap ' + l.n + ' dự kiến từ ' + s.sunny.nextDate}
              </Txt>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Txt style={{ fontSize: 15, fontWeight: '600', color: c.accent }}>
                  {now
                    ? remain
                      ? 'Còn ' + remain + ' ngày'
                      : 'Ngày cuối dự kiến'
                    : 'Còn khoảng ' + s.daysUntilLeap + ' ngày'}
                </Txt>
                {now && (
                  <View style={{ height: 5, borderRadius: 4, backgroundColor: c.pink, flex: 1, maxWidth: 112 }}>
                    <View
                      style={{
                        height: 5,
                        borderRadius: 4,
                        width: `${(100 * s.leapDay) / s.leapTotal}%`,
                        backgroundColor: '#F45461',
                      }}
                    />
                  </View>
                )}
              </View>
            </View>
            <Txt style={{ fontSize: 14, fontWeight: '600', color: c.accent }}>Xem lịch</Txt>
            <Ic name="chevron" size={17} color={c.accent} />
          </Pressable>
          {now ? (
            <>
              <ActiveTimer />
              <Heading size={22}>Mẹ thấy bé thế nào?</Heading>
              <View style={{ flexDirection: 'row', gap: 9 }}>
                {signs(l).map((a, i) => (
                  <Pressable
                    accessibilityRole="button"
                    key={a.sign}
                    onPress={() => ctx.go('sign', l.n, i)}
                    style={{
                      flex: 1,
                      minHeight: 90,
                      borderRadius: 22,
                      gap: 4,
                      backgroundColor: [c.peach, c.pink, c.mint][i],
                      alignItems: 'center',
                      padding: 6,
                    }}
                  >
                    <BongFace size={52} emotion={(['uncertain', 'crying', 'curious'] as Emotion[])[i]} />
                    <Txt style={{ fontSize: 14, textAlign: 'center', fontWeight: '600', color: c.brown }}>
                      {a.sign}
                    </Txt>
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            <Action onPress={openLeap}>{'Xem Leap ' + l.n}</Action>
          )}
          <Pressable
            accessibilityRole="button"
            onPress={() => ctx.go('game', ref.n, 0)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              minHeight: 79,
              borderRadius: 23,
              backgroundColor: c.peach,
              padding: 9,
            }}
          >
            <Picture toy={ref.n === 8} index={ref.n === 8 ? 4 : sceneFor(ref.n)} size={62} />
            <View style={{ flex: 1, gap: 4 }}>
              <Txt style={{ color: c.accent, fontSize: 13, fontWeight: '600' }}>Chơi cùng bé hôm nay</Txt>
              <Txt style={{ fontSize: 17, fontWeight: '700', color: c.text }}>{ref.sunnyPlay[0].title}</Txt>
            </View>
            <Ic name="chevron" size={20} color={c.brown} />
          </Pressable>
        </>
      )}
      {!now && <ActiveTimer />}
    </WonderPage>
  );
}

export function SignScreen() {
  const ctx = useApp();
  const l = LEAPS[(ctx.route.leapNo ?? 1) - 1];
  const i = ctx.route.item ?? 0;
  const a = signs(l)[i];
  const c = useWonder();
  const sound = a.crying || a.hasSound;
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
      <Action onPress={() => (sound ? ctx.openSheet('soothing') : ctx.go('game', l.n, 0))}>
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
  const all = ctx.route.stack === 'journey';
  const d = baby?.dueDate ?? baby?.dob;
  const lp = s.leap;
  const start = (l: Leap) => Math.ceil(l.range[0] * 7) - Math.round(s.leapWeeksFrac * 7);
  const end = (l: Leap) => Math.floor(l.range[1] * 7) - Math.round(s.leapWeeksFrac * 7);
  const current = s.status === 'in-leap';
  const next = LEAPS.filter(l => l.n > lp.n);
  const list = all ? LEAPS : next;
  return (
    <WonderPage
      tab={!all}
      title={all ? 'Hành trình 10 Leap' : 'Lịch Leap của ' + (baby?.name || 'bé')}
      sky="#E6DFFF"
      gap={10}
      hero={
        <View style={{ gap: 20, paddingTop: 10 }}>
          <Copy small>
            {(baby?.dueDate ? 'Tính từ ngày dự sinh ' : 'Tạm tính theo ngày sinh ') +
              (d ? formatDobDisplay(d) : '')}
          </Copy>
          {!all && (
            <Row
              title={'Leap ' + lp.n + '  ·  ' + weekRange(lp.range)}
              sub={
                dateAt(start(lp)) +
                ' – ' +
                dateAt(end(lp)) +
                '\n' +
                (current
                  ? 'Hôm nay ' + dateAt(0) + ' · Ngày ' + s.leapDay
                  : s.status === 'after-all'
                    ? 'Đã qua'
                    : 'Còn khoảng ' + s.daysUntilLeap + ' ngày')
              }
              art={<BongFace size={62} />}
              onPress={() => ctx.go('leapdetail', lp.n)}
            />
          )}
        </View>
      }
    >
      {!all && (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Heading size={21}>{next.length ? 'Các mốc sắp tới' : 'Lịch của bé'}</Heading>
          <Pressable
            onPress={() => ctx.go('week')}
            style={{ backgroundColor: c.lilac, borderRadius: 24, padding: 13 }}
          >
            <Txt style={{ fontSize: 14, fontWeight: '600', color: c.violet }}>7 ngày tới</Txt>
          </Pressable>
        </View>
      )}
      {!all && current && next.length > 0 && (
        <Row
          title="Giữa hai Leap"
          tint={c.peach}
          sub={dateAt(end(lp) + 1) + ' · Chơi lại trò bé vừa học'}
          onPress={() => ctx.setTab('play')}
        />
      )}
      {list.map(l => (
        <Row
          key={l.n}
          title={'Leap ' + l.n + '  ·  ' + weekRange(l.range)}
          tint={l.n === lp.n ? c.mint : c.card}
          sub={(current && l.n === lp.n ? 'Hiện tại · ' : '') + dateAt(start(l)) + ' · ' + l.fullName}
          onPress={() => ctx.go('leapdetail', l.n)}
        />
      ))}
      {!all && <Action onPress={() => ctx.go('journey')}>Xem cả 10 Leap</Action>}
      <Link onPress={() => ctx.go('weeks')}>Xem lịch 79 tuần</Link>
      <Copy center small color={c.muted}>
        Mốc thời gian chỉ để tham khảo. Bé có thể học kỹ năng sớm hoặc muộn hơn.
      </Copy>
    </WonderPage>
  );
}

export function UpcomingWeek() {
  const { state: s } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const at = (i: number) =>
    LEAPS.find(
      l =>
        l.range[0] <= (Math.round(s.leapWeeksFrac * 7) + i) / 7 &&
        l.range[1] >= (Math.round(s.leapWeeksFrac * 7) + i) / 7,
    );
  return (
    <WonderPage title="7 ngày tới" scene={2}>
      <Heading center>
        {dateAt(0)} – {dateAt(6)}
      </Heading>
      <View style={{ flexDirection: 'row', gap: 3, marginVertical: 15 }}>
        {s.forecast.map((d, i) => {
          const l = at(i);
          return (
            <Pressable
              accessibilityRole="button"
              key={i}
              onPress={() => (l ? ctx.go('leapdetail', l.n) : ctx.go('weeks'))}
              style={{
                flex: 1,
                alignItems: 'center',
                backgroundColor: l ? c.lilac : c.mint,
                gap: 8,
                paddingVertical: 15,
                borderRadius: 18,
              }}
            >
              <Copy small>{d.day}</Copy>
              <Heading size={17}>{dateAt(i).slice(0, 2)}</Heading>
              <Ic name={l ? 'leap' : 'sun'} color={l ? c.violet : c.teal} size={18} />
            </Pressable>
          );
        })}
      </View>
      {LEAPS.filter(l => s.forecast.some((_, i) => at(i) === l)).map(l => (
        <Row key={l.n} title={'Leap ' + l.n} sub={l.fullName} onPress={() => ctx.go('leapdetail', l.n)} />
      ))}
      <Copy center small>
        Chạm vào từng ngày để xem mốc dự kiến. Biểu tượng mặt trời là ngày ngoài Leap.
      </Copy>
      <Action onPress={() => ctx.go('weeks')}>Xem lịch 79 tuần</Action>
    </WonderPage>
  );
}
