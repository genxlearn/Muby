import React, { useEffect, useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import {
  Action,
  Art,
  Baby,
  CircleButton,
  Copy,
  Decor,
  Heading,
  HeroBaby,
  Link,
  Picture,
  Row,
  SkillArt,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { Ic } from '../components';
import { MubyMark } from '../components/Brand';
import { GameArt } from '../components/GameArt';
import { useMiniPlayerSpace, useQuickSound } from '../components/MiniPlayer';
import { ReminderInvite, useInvite } from '../components/ReminderInvite';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { lastCares, useLogs } from '../state/LogContext';
import { useTimers } from '../state/TimerContext';
import { useTodayGame } from '../state/tried';
import { Txt } from '../theme/Txt';
import { useTheme } from '../theme/ThemeContext';
import { leapArt } from '../data/leapArt';
import { isSample, Leap, LEAPS, skillGame, weekRange } from '../data/sampleData';
import { dateAt, firstDay, fullDateAt, leapDays, thisWeek, WeekDay } from '../data/leapCalendar';
import { dueAge } from '../data/leapEngine';
import { todayLabel, weekHeading } from '../data/today';
import { Open, PageSheets } from './sheets';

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

function SkillTileArt({ leap, i }: { leap: number; i: number }) {
  const drawn = leapArt[leap].skills;
  return drawn ? <SkillArt name={drawn[i]} size={43} /> : <GameArt leap={leap} index={skillGame(leap, i)} width={64} height={43} />;
}

function BabyHeader() {
  const c = useWonder();
  const ctx = useApp();
  const { baby, state } = useBaby();
  const due = dueAge(baby, state);
  const quick = useQuickSound();
  return (
    /* 05D: the M sits between the baby's profile and the buttons.
       Both sides take an equal share so the M stays centred whatever the
       name's length; a long name truncates before it reaches the M. */
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 49 }}>
      <Pressable
        accessibilityLabel="Hồ sơ của bé"
        accessibilityRole="button"
        onPress={() => ctx.go('profile')}
        style={{ flexDirection: 'row', gap: 7, alignItems: 'center', flex: 1, flexBasis: 0 }}
      >
        <Art name="smile" size={43} />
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
          {due && <Txt style={{ fontSize: 12, lineHeight: 16, color: c.brown }}>{due.short}</Txt>}
        </View>
      </Pressable>
      <MubyMark size={49} />
      <View style={{ flex: 1, flexBasis: 0, flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }}>
        <CircleButton label={quick.name} icon={quick.playing ? 'pause' : 'music'} color={c.violet} onPress={quick.press} />
        <CircleButton label="Cài đặt" icon="settings" onPress={() => ctx.go('settings')} />
        <CircleButton label="Tin của bé" icon="bell" bg={c.dark ? c.tile : 'rgba(245,245,245,0.8)'} onPress={() => ctx.go('notifications')} />
      </View>
    </View>
  );
}

/** How long ago she last logged a feed, a sleep and a nappy, if any of it was
 *  within a day. It leads to where the next one is logged. */
function LastCares({ words }: { words: string[] }) {
  const c = useWonder();
  const ctx = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={words.join(', ') + '. Mở Tiện ích'}
      onPress={() => ctx.setTab('tools')}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        minHeight: 50,
        borderRadius: 20,
        paddingLeft: 14,
        paddingRight: 12,
        paddingVertical: 8,
        backgroundColor: c.tile,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Ic name="timer" size={19} color={c.violet} />
      <Txt style={{ flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600', color: c.text }}>{words.map(w => w.replace(/ /g, '\u00a0')).join(' · ')}</Txt>
      <Ic name="chevron" size={17} color={c.muted} />
    </Pressable>
  );
}

/** In the last three days before a Leap the game steps aside for it. */
function LeapSoon({ leap }: { leap: Leap }) {
  const c = useWonder();
  const ctx = useApp();
  return (
    <Row
      tint={c.lilac}
      iconBg={c.card}
      subColor={c.violet}
      chevron={c.violet}
      icon="leap"
      title={`Leap ${leap.n} sắp tới`}
      sub="Xem 3 điều mẹ có thể thấy"
      onPress={() => ctx.go('article', leap.n)}
    />
  );
}

/** The game for today, on Tuần này and on Leap → Hôm nay. */
export function GameTip({ home = false }: { home?: boolean }) {
  const c = useWonder();
  const ctx = useApp();
  const { leap, index, title, tried } = useTodayGame();
  const open = () => ctx.go('game', leap.n, index);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        ctx.premium || isSample(leap.n, index, leap.n) ? open() : ctx.openPaywall('Chơi “' + title + '”', open)
      }
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 68,
        borderRadius: 22,
        backgroundColor: c.peach,
        paddingLeft: 12,
        paddingRight: 14,
        paddingVertical: 8,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <GameArt leap={leap.n} index={index} width={66} height={44} />
      <View style={{ flex: 1, gap: 2 }}>
        <Txt style={{ color: c.dark ? c.brown : '#874F23', fontSize: 13.5, fontWeight: '600' }}>{tried ? 'Mẹ thử hôm nay · Đã thử' : 'Mẹ thử hôm nay'}</Txt>
        <Txt style={{ fontSize: 16.5, lineHeight: 22, fontWeight: '700', color: c.text }}>
          {home && leap.n === 8 && !index ? 'Cho bé tự mở hộp lấy bóng' : title}
        </Txt>
      </View>
      <Ic name={tried ? 'check' : 'chevron'} size={18} color={tried ? c.teal : c.dark ? c.brown : '#874F23'} />
    </Pressable>
  );
}

/** Monday to Sunday, today filled in. The days open what this week is about,
 *  the line under them opens today in the Leap tab. */
function WeekCard({ onWeek, invite }: { onWeek: () => void; invite: ReturnType<typeof useInvite> }) {
  const { state: s } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const { shadows } = useTheme();
  const days = thisWeek(s);
  const look = (d: WeekDay) =>
    d.leap ? [c.accent, c.pink, '#B63746'] : d.before ? [c.violet, c.lilac, '#634999'] : [c.teal, c.mint, '#23665C'];
  return (
    <View
      style={[
        shadows.card,
        { marginTop: -43, backgroundColor: c.card, paddingTop: 12, paddingBottom: 8, paddingHorizontal: 8, gap: 6, borderRadius: 24 },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          'Tuần này. ' + days.map(d => (d.offset ? '' : 'Hôm nay ') + dateAt(d.offset) + ', ' + d.label).join('. ')
        }
        onPress={onWeek}
        style={({ pressed }) => ({ gap: 9, paddingHorizontal: 8, opacity: pressed ? 0.8 : 1 })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 3 }}>
          <Txt style={{ fontSize: 17, fontWeight: '700', color: c.brown }}>Tuần này</Txt>
          <Txt style={{ fontSize: 14, fontWeight: '600', color: c.brown }}>{'Hôm nay · ' + todayLabel()}</Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {days.map(d => {
            const [ink, soft, solid] = look(d);
            const on = !d.offset;
            const color = on ? '#FFFFFF' : ink;
            return (
              <View
                key={d.offset}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  minHeight: 52,
                  gap: 1,
                  borderRadius: 12,
                  backgroundColor: on ? solid : soft,
                  borderWidth: on && c.dark ? 1.5 : 0,
                  borderColor: '#FFFFFF',
                }}
              >
                <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 12, color, fontWeight: '600' }}>{d.weekday}</Txt>
                <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 18, color, fontWeight: '700' }}>{d.date.getDate()}</Txt>
              </View>
            );
          })}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => ctx.setTab('leap', 'today')}
        style={({ pressed }) => ({
          backgroundColor: c.paper,
          minHeight: 46,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 8,
          borderRadius: 14,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Txt style={{ flex: 1, color: c.accent, fontSize: 15, fontWeight: '600' }}>Xem chi tiết ngày đó</Txt>
        <Ic name="chevron" size={17} color={c.accent} />
      </Pressable>
      {invite && <ReminderInvite {...invite} />}
    </View>
  );
}

const QUICK = [
  ['feed', 'Bú'],
  ['sleep', 'Ngủ'],
  ['diaper', 'Thay tã'],
] as const;

const SKY = {
  'in-leap': ['#FFD9CB', '#FFF3E3'],
  'before-first': ['#E9E1FF', '#F1EBFF'],
  between: ['#DDF2EA', '#E8F6F1'],
  'after-all': ['#FFEDB7', '#FFE1CA'],
} as const;

export function WeekHome() {
  const { state: s } = useBaby();
  const c = useWonder();
  const ctx = useApp();
  const { height } = useWindowDimensions();
  const [sheet, setSheet] = useState<Open>(null);
  const bars = useMiniPlayerSpace();
  const playing = bars > 0;
  const { leap: l, status } = s;
  const now = status === 'in-leap',
    finished = status === 'after-all',
    first = status === 'before-first';
  const ref = s.sunny.refLeap;
  const { title, sub, pill } = weekHeading(s);
  /* The three tiles have to be on the first screen, so the picture gives way
     to the bars of a sound and a clock, to the offer of reminders and to what
     was last logged. */
  const invite = useInvite(playing);
  /* "2 giờ trước" moves on while the page is open. */
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick(n => n + 1), 30000);
    return () => clearInterval(id);
  }, []);
  const { timer } = useTimers();
  const { logs } = useLogs();
  const cares = lastCares(logs, timer?.kind);
  const size = Math.min(152, Math.max(72, height - 706 - Math.max(0, bars - 10) - (invite ? 66 : 0) - (cares.length ? 54 : 0)));
  const soon = !now && !finished && s.daysUntilLeap <= 3;
  const ink = now ? c.accent : first ? c.violet : c.teal;
  const pillBg = c.dark
    ? 'rgba(33,28,39,0.35)'
    : now
      ? '#FFE3DF'
      : first
        ? '#F3EEFF'
        : '#E9F7F2';
  return (
    <WonderPage
      tab
      header={<BabyHeader />}
      gap={finished ? 10 : 12}
      inset={finished ? 32 : 0}
      sky={SKY[status]}
      hero={
        finished ? (
          <HeroBaby feeling="basket" />
        ) : (
          <View style={{ alignItems: 'center', paddingTop: 6 }}>
            <Pressable
              accessibilityRole="button"
              onPress={() => ctx.setTab('leap')}
              style={({ pressed }) => ({ alignItems: 'center', gap: 5, opacity: pressed ? 0.7 : 1 })}
            >
              <Heading center size={26} color={c.brown}>
                {title}
              </Heading>
              <Copy center>{sub}</Copy>
              {pill && (
                <View
                  style={{
                    minHeight: 32,
                    minWidth: 280,
                    justifyContent: 'center',
                    borderRadius: 16,
                    marginTop: 2,
                    paddingHorizontal: 16,
                    paddingVertical: 5,
                    backgroundColor: pillBg,
                  }}
                >
                  <Txt style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', textAlign: 'center', color: ink }}>{pill}</Txt>
                </View>
              )}
            </Pressable>
            <View style={{ width: '100%', paddingTop: 12, paddingBottom: 28 }}>
              {now && (
                <Decor
                  items={
                    playing
                      ? [['gold', '13%', 34, 34]]
                      : [['gold', '12%', 34, 36], ['mint', '77%', size * 0.62, 28]]
                  }
                />
              )}
              {now ? <Baby feeling={l.n <= 5 ? 'crying' : 'angry'} size={size} /> : first ? <Art name="listen" size={size} /> : <Picture size={size} index={2} />}
            </View>
          </View>
        )
      }
    >
      {finished ? (
        <>
          <Heading center size={26} color={c.brown}>
            {title}
          </Heading>
          <View style={{ paddingTop: 4, paddingBottom: 22, paddingHorizontal: 12 }}>
            <Copy center>{sub}</Copy>
          </View>
          <AfterLinks />
        </>
      ) : (
        <>
          <WeekCard invite={invite} onWeek={() => setSheet({ kind: 'week' })} />
          {soon ? <LeapSoon leap={l} /> : <GameTip home />}
          {first ? (
            <>
              <View style={{ gap: 9, paddingTop: 2 }}>
                <Heading size={21} color={c.brown}>Mẹ ghi nhanh cho bé</Heading>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {QUICK.map(([kind, label], i) => (
                    <WeekTile key={kind} i={i} label={label} art={<Picture toy index={i} size={43} />} onPress={() => ctx.openLog(kind)} />
                  ))}
                </View>
              </View>
              <View style={{ paddingTop: 6, paddingBottom: 4, paddingHorizontal: 10 }}>
                <Copy center>
                  Khi bé nhìn mẹ, mẹ cười rồi nhắc lại âm con vừa ê a. Nếu bé quay đi, mẹ ngừng nói cho con nghỉ.
                </Copy>
              </View>
              <Action onPress={() => ctx.go('leapdetail', 1)}>Xem Leap 1</Action>
              <Link onPress={() => ctx.setTab('leap', 'guide')}>Đọc về 10 Leap</Link>
            </>
          ) : (
            <>
              <View style={{ gap: 9, paddingTop: 2 }}>
                <Heading size={21} color={c.brown}>{now ? 'Mẹ làm gì khi bé…' : 'Bé vừa học được gì?'}</Heading>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {now
                    ? l.actions.map((a, i) => (
                        <WeekTile
                          key={a.sign}
                          i={i}
                          label={a.sign}
                          art={<Art name={leapArt[l.n].signs[i]} size={43} />}
                          onPress={() => setSheet({ kind: 'sign', leap: l, i })}
                        />
                      ))
                    : ref.learned.map((label, i) => (
                        <WeekTile
                          key={label}
                          i={i}
                          label={label}
                          art={<SkillTileArt leap={ref.n} i={i} />}
                          onPress={() => setSheet({ kind: 'skill', leap: ref, i })}
                        />
                      ))}
                </View>
              </View>
            </>
          )}
        </>
      )}
      {cares.length > 0 && <LastCares words={cares} />}
      <PageSheets open={sheet} onClose={() => setSheet(null)} />
    </WonderPage>
  );
}

function AfterLinks() {
  const ctx = useApp();
  return (
    <>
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
      <Row title="Cài đặt" icon="me" tone="red" sub="Xem và sửa thông tin" onPress={() => ctx.go('settings')} />
    </>
  );
}

export function LeapDates() {
  const { state: s } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const [sheet, setSheet] = useState<Open>(null);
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
            {'Tuần 1 trên lịch bắt đầu ngày ' + fullDateAt(firstDay(1) - leapDays(s))}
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
        <Art name="calendar" size={82} />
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
          onPress={() => setSheet({ kind: 'week' })}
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
          <Txt style={{ fontSize: 14, fontWeight: '600', color: c.violet }}>Tuần này</Txt>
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
      <PageSheets open={sheet} onClose={() => setSheet(null)} />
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
