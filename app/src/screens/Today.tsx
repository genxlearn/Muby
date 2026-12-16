/* ============================================================
   SCREEN 1: HÔM NAY (B1 v2)

   Rebuilt from Figma "B1 v2 · Hôm nay (trong leap)" (node 39:2152).
   v1 carried 14 blocks over roughly 4-5 screens; this is the six the
   IA page keeps, and it lands at about 1.8 screens.

   The six, in order: live status · the leap card (progress and the
   7-day forecast folded in) · one thing to do today · three stat
   tiles · the two most recent entries. Everything that used to live
   here and does not answer "how is the baby?" or "what do I do next?"
   now sits behind a link in the tab that owns it.

   Two rules from the IA page constrain what may be added later: six
   blocks is the ceiling, and nothing is ever sold on this screen.
   ============================================================ */
import React, { useMemo } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ButtonPrimary,
  EmptyState,
  Ic,
  NAV_CLEARANCE,
  PressCard,
  RowV2,
  SectionHeader,
  StatTile,
  ActivityTile,
  IconTile,
  IntensityPill,
  ForecastRowV2,
} from '../components';
import { NOTIFS } from '../data/sampleData';
import { INTENSITY_BONG, BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { agoOf, timeOf, useLogs } from '../state/LogContext';
import { elapsedMs, useTick, useTimers } from '../state/TimerContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { useEnter } from '../theme/motion';
import { MamaAvatarButton } from './shared';
import type { ActivityKind } from '../theme/tokens';

export { EasyScreen } from './easy';

const VN_DOW = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function greeting(h = new Date().getHours()): string {
  if (h < 11) return 'Chào buổi sáng, mama 💛';
  if (h < 14) return 'Chào buổi trưa, mama 💛';
  if (h < 18) return 'Chào buổi chiều, mama 💛';
  return 'Chào buổi tối, mama 💛';
}

/* ---------- Glow: the warm wash behind the header ---------- */
/** #RRGGBB plus an alpha, as the rgba() string LinearGradient wants. */
function alpha(hex: string, a: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/* The warm wash behind the header. Figma gives it its own value per mode
   - peach over white, a near-black warm tint over the dark canvas - so it
   reads from the tokens rather than carrying the light colours in code,
   where in dark mode they turned the whole top band muddy and swallowed
   the greeting. */
function Glow() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  /* Reaches up past the safe area so the warm wash runs behind the clock
     and the battery. It used to start at the top of the content, which
     left the status bar sitting on bare canvas: a hard horizontal seam
     across the top of the screen, pale cream over peach in light mode. */
  return (
    <LinearGradient
      colors={[alpha(colors.glowPeach, 0.65), alpha(colors.glowPink, 0.18), alpha(colors.glowPink, 0)]}
      locations={[0, 0.55, 1]}
      style={{ position: 'absolute', top: -insets.top, left: 0, right: 0, height: 280 + insets.top }}
      pointerEvents="none"
    />
  );
}

/* ---------- Header ---------- */
function Header() {
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { state, displayName } = useBaby();
  const dow = VN_DOW[new Date().getDay()];
  const unreadCount = [...NOTIFS.today, ...NOTIFS.earlier].filter(n => n.unread).length;
  return (
    <View style={{ paddingTop: 8, paddingHorizontal: 20, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <MamaAvatarButton size={44} />
        <Txt numberOfLines={1} style={{ flex: 1, fontSize: 13, fontWeight: '500', color: colors.textSecondary }}>
          {greeting()}
        </Txt>
        <Pressable
          onPress={() => ctx.go('notifications')}
          accessibilityRole="button"
          accessibilityLabel={unreadCount > 0 ? 'Thông báo, có tin mới' : 'Thông báo'}
          style={[
            {
              width: 44,
              height: 44,
              borderRadius: radii.full,
              backgroundColor: colors.bgElevated,
              alignItems: 'center',
              justifyContent: 'center',
            },
            shadows.card,
          ]}
        >
          <Ic name="bell" size={24} color={colors.iconPrimary} />
          {/* The dot was drawn unconditionally, so the bell always looked
              like it had something waiting. Show it only when something
              really is unread. */}
          {unreadCount > 0 ? (
            <View
              style={{
                position: 'absolute',
                top: 4,
                right: 4,
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: colors.accentPrimary,
              }}
            />
          ) : null}
        </Pressable>
      </View>

      <Pressable
        onPress={() => ctx.go('history')}
        accessibilityRole="button"
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
      >
        <Txt serif style={{ fontSize: 34, color: colors.textPrimary }}>
          {dow} của {displayName}
        </Txt>
        <Ic name="chevron" size={20} color={colors.iconSecondary} style={{ transform: [{ rotate: '90deg' }] }} />
      </Pressable>

      <Txt style={{ fontSize: 13, color: colors.textSecondary }}>
        {displayName} · {state.ageLabel}
      </Txt>
    </View>
  );
}

/* ---------- Block 1 · Live status ----------
   Answers "how is the baby right now?" from the running timer when
   there is one, and from the last logged entries otherwise. */
function StatusStrip() {
  const { colors } = useTheme();
  const ctx = useApp();
  const { logs } = useLogs();
  const { timer } = useTimers();
  const running = !!timer;
  useTick(running);

  const lastOf = (type: string) => logs.find(l => l.type === type) ?? null;
  const lastSleep = lastOf('sleep');
  const lastFeed = lastOf('feed');
  const lastDiaper = lastOf('diaper');

  let icon: 'sun' | 'moon' | 'timer' = 'sun';
  let title: string;
  if (timer?.kind === 'sleep') {
    icon = 'moon';
    title = `Đang ngủ · ${Math.max(1, Math.round(elapsedMs(timer) / 60000))} phút`;
  } else if (timer?.kind === 'feed') {
    icon = 'timer';
    title = `Đang bú · ${Math.max(1, Math.round(elapsedMs(timer) / 60000))} phút`;
  } else if (lastSleep) {
    icon = 'sun';
    title = `Đang thức · ${agoOf(lastSleep.at).replace(' trước', '')}`;
  } else {
    icon = 'sun';
    title = 'Đang thức';
  }

  const bits: string[] = [];
  if (lastFeed) bits.push(`Bú lần cuối ${agoOf(lastFeed.at)}`);
  if (lastDiaper) bits.push(`Tã ${agoOf(lastDiaper.at)}`);
  const sub = bits.length ? bits.join(' · ') : 'Chưa có ghi chép nào hôm nay';

  const tint = timer?.kind === 'feed' ? colors.activity.feed : colors.activity.sleep;

  return (
    <PressCard
      onPress={() => ctx.go('history')}
      accessibilityLabel={`${title}. ${sub}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14 }}
    >
      <IconTile name={icon} bg={tint.bg} fg={tint.fg} size={40} icon={20} />
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt numberOfLines={1} style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{title}</Txt>
        <Txt numberOfLines={1} style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>{sub}</Txt>
      </View>
      <Ic name="chevron" size={18} color={colors.iconSecondary} />
    </PressCard>
  );
}

/* ---------- Block 2 · The leap card ---------- */
function LeapCard() {
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { state } = useBaby();
  const pct = state.leapTotal > 0 ? Math.min(1, Math.max(0, state.leapDay / state.leapTotal)) : 0;
  /* Figma labels the rail with the dates the leap opened and is due to
     close, not week numbers; a date is something a mother can place
     against her own week. Both are derived from how far into the leap
     today is. */
  const dayMs = 24 * 60 * 60 * 1000;
  /* Built by hand rather than with toLocaleDateString: the vi-VN short date
     comes back as "06-12", and the design writes 16/11. */
  const dmy = (t: number) => {
    const d = new Date(t);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  };
  const startLabel = dmy(Date.now() - (state.leapDay - 1) * dayMs);
  const endLabel = dmy(Date.now() + Math.max(0, state.leapTotal - state.leapDay) * dayMs);

  return (
    <View style={[{ backgroundColor: colors.bgElevated, borderRadius: radii.lg, padding: 20, gap: 16 }, shadows.card]}>
      {/* headline */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Txt style={{ fontSize: 15, fontWeight: '500', color: colors.textSecondary }}>Leap {state.leap.n}</Txt>
            <IntensityPill level={state.todayIntensity} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Txt style={{ fontSize: 40, fontWeight: '600', letterSpacing: -0.8, color: colors.textPrimary }}>
              Ngày {state.leapDay}
            </Txt>
            <Txt style={{ fontSize: 17, fontWeight: '600', color: colors.textSecondary }}>/ {state.leapTotal}</Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ic name="cloud" size={16} color={colors.textBrand} />
            <Txt numberOfLines={1} style={{ flex: 1, fontSize: 13, fontWeight: '500', color: colors.textBrand }}>
              {state.leapDay >= state.leapTotal / 2 ? 'Cao điểm' : 'Đang lên'} · còn khoảng{' '}
              {Math.max(0, state.leapTotal - state.leapDay)} ngày
            </Txt>
          </View>
        </View>
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: colors.bgAccentSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BongFace emotion={INTENSITY_BONG[state.todayIntensity]?.emotion ?? 'uncertain'} size={54} />
        </View>
      </View>

      {/* progress */}
      <View style={{ gap: 8 }}>
        <View style={{ height: 14, borderRadius: 7, backgroundColor: colors.bgSurface, justifyContent: 'center' }}>
          <LinearGradient
            colors={[colors.accentSoftBg, colors.accentPrimary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct * 100}%`, borderRadius: 7 }}
          />
          <View
            style={{
              position: 'absolute',
              left: `${pct * 100}%`,
              width: 3,
              height: 22,
              marginLeft: -1.5,
              borderRadius: 2,
              backgroundColor: colors.textPrimary,
            }}
          />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Txt style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>Bắt đầu {startLabel}</Txt>
          <Txt style={{ fontSize: 11, fontWeight: '600', color: colors.textPrimary }}>Hôm nay</Txt>
          <Txt style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>~{endLabel}</Txt>
        </View>
      </View>

      <View style={{ height: 1, backgroundColor: colors.borderDefault }} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>7 ngày tới</Txt>
        <Pressable onPress={() => ctx.go('leapdetail')} hitSlop={8} accessibilityRole="button">
          <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textBrand }}>Xem chi tiết</Txt>
        </Pressable>
      </View>

      {/* forecast */}
      <ForecastRowV2 data={state.forecast} />
    </View>
  );
}

/* ---------- Block 3 · One thing to do ---------- */
function TodayAction() {
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { state } = useBaby();
  const action = state.leap.actions[0];
  if (!action) return null;
  return (
    <View style={{ gap: 12 }}>
      <SectionHeader title="Việc nên làm hôm nay" action="Thêm ở Leap" onAction={() => ctx.setTab('leap')} />
      <View style={[{ backgroundColor: colors.bgElevated, borderRadius: radii.md, padding: 20, gap: 12 }, shadows.card]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconTile name="heart" bg={colors.bgAccentSoft} fg={colors.iconBrand} size={40} icon={22} />
          <Txt style={{ flex: 1, fontSize: 17, fontWeight: '600', color: colors.textPrimary }}>{action.title}</Txt>
        </View>
        <Txt style={{ fontSize: 15, lineHeight: 22, color: colors.textSecondary }}>Vì sao? {action.why}</Txt>
        <View style={{ backgroundColor: colors.bgAccentSoft, borderRadius: radii.md - 4, paddingVertical: 12, paddingHorizontal: 14 }}>
          <Txt style={{ fontSize: 13, lineHeight: 20, color: colors.textPrimary }}>Nên làm: {action.what}</Txt>
        </View>
      </View>
    </View>
  );
}

/* ---------- Block 4 · Three stat tiles ----------
   Figma shows a count, then one line of context: "5 cữ" over
   "470 ml · 2g15 trước". The engine's own stat strings are a sentence
   long and were written for the old full-width rows, so the numbers
   here come from the logs and the normal range is the fallback when
   nothing has been recorded yet. */
const H_MIN = /(\d+)\s*gi[ờo]/i;
const M_MIN = /(\d+)\s*ph[uú]t/i;

/** Minutes encoded in a sleep entry's detail, e.g. "1 giờ 30 phút". */
function minutesOf(detail: string): number {
  const h = H_MIN.exec(detail);
  const m = M_MIN.exec(detail);
  if (!h && !m) return 0;
  return (h ? parseInt(h[1], 10) * 60 : 0) + (m ? parseInt(m[1], 10) : 0);
}

function StatsRow() {
  const ctx = useApp();
  const { state } = useBaby();
  const { todayCount, logs } = useLogs();

  const tiles = useMemo(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const today = logs.filter(l => l.at >= startOfDay.getTime());
    const lastAgo = (type: string) => {
      const l = logs.find(e => e.type === type);
      return l ? agoOf(l.at) : null;
    };

    const r = state.statRanges;
    const feedN = todayCount('feed');
    const sleepMin = today.filter(l => l.type === 'sleep').reduce((n, l) => n + minutesOf(l.detail), 0);
    const diaperN = todayCount('diaper');
    const feedAgo = lastAgo('feed');
    const diaperAgo = lastAgo('diaper');

    return [
      {
        kind: 'feed' as ActivityKind,
        label: 'Cữ ăn',
        value: `${feedN} cữ`,
        sub: feedAgo ? `Gần nhất ${feedAgo}` : `Thường ${r.feed.lo}-${r.feed.hi} cữ`,
      },
      {
        kind: 'sleep' as ActivityKind,
        label: 'Giấc ngủ',
        value: sleepMin > 0 ? `${Math.floor(sleepMin / 60)}g${String(sleepMin % 60).padStart(2, '0')}` : `${todayCount('sleep')} giấc`,
        sub: `Thường ${r.sleep.lo}-${r.sleep.hi} giờ`,
      },
      {
        kind: 'diaper' as ActivityKind,
        label: 'Tã',
        value: `${diaperN} lần`,
        sub: diaperAgo ? `Gần nhất ${diaperAgo}` : `Thường ${r.diaper.lo}-${r.diaper.hi} lần`,
      },
    ];
  }, [state.statRanges, todayCount, logs]);

  return (
    <View style={{ gap: 12 }}>
      <SectionHeader title="Hôm nay đến giờ" action="Xem tất cả" onAction={() => ctx.go('history')} />
      {/* Three 164pt tiles do not fit 350pt of screen, and the Figma frame
          shows the third one cut off at the edge: the row scrolls. Squeezing
          them to a third each left no room beside a 32pt icon for the word
          "Giấc ngủ". */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingRight: 20 }}
        style={{ marginHorizontal: -20, paddingHorizontal: 20 }}
      >
        {tiles.map(t => (
          <StatTile
            key={t.kind}
            kind={t.kind}
            label={t.label}
            value={t.value}
            sub={t.sub}
            onPress={() => ctx.openSheet('quicklog')}
          />
        ))}
      </ScrollView>
    </View>
  );
}

/* ---------- Block 5 · The last two entries ---------- */
const LOG_KIND: Record<string, ActivityKind> = {
  feed: 'feed', sleep: 'sleep', diaper: 'diaper', milestone: 'growth', mood: 'growth', soothe: 'growth',
};

function RecentList() {
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { recent } = useLogs();
  const items = recent.slice(0, 2);
  if (!items.length) return null;
  return (
    <View style={{ gap: 12 }}>
      <SectionHeader title="Vừa ghi" action="Xem tất cả" onAction={() => ctx.go('history')} />
      {items.map(l => (
        <View
          key={l.id}
          style={[{ backgroundColor: colors.bgElevated, borderRadius: radii.md, paddingHorizontal: 16 }, shadows.card]}
        >
          <RowV2
            leading={<ActivityTile kind={LOG_KIND[l.type] ?? 'growth'} size={40} />}
            title={`${l.label} · ${l.detail}`}
            sub="bởi mama"
            trailing={<Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{timeOf(l.at)}</Txt>}
            onPress={() => ctx.go('history')}
          />
        </View>
      ))}
    </View>
  );
}

/* ---------- Screen ----------
   Blocks fade up 10px, 50ms apart, exactly once per mount, per the spec's
   "vào màn". Reduce Motion is handled inside useEnter. */
function Block({ i, children }: { i: number; children: React.ReactNode }) {
  const enter = useEnter(i);
  return <Animated.View style={enter}>{children}</Animated.View>;
}


export function TodayScreen() {
  const { colors } = useTheme();
  const ctx = useApp();
  const { state } = useBaby();
  const logs = useLogs();
  const inLeap = state.status === 'in-leap';
  /* E4 - the first day. Before a mother has written anything at all,
     the screen is one invitation rather than five cards of zeroes.
     It is her first record that ends this, not the clock, so it never
     comes back on a later quiet day. */
  const firstDay = logs.logs.length === 0;

  if (firstDay) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
        <Glow />
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: NAV_CLEARANCE + 24, flexGrow: 1 }}
        >
          <Header />
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 20 }}>
            <EmptyState
              emotion="snug"
              onesie="lavender"
              heading="Chưa có gì hôm nay"
              helper="Cứ thong thả mama. Khi nào sẵn sàng, mình ghi lại khoảnh khắc đầu tiên nhé."
              /* The frame sizes this to its words, not to the screen: it is
                 an invitation, not the only thing she can do. */
              action={
                <View style={{ alignSelf: 'center', minWidth: 150 }}>
                  <ButtonPrimary onPress={() => ctx.openSheet('quicklog')}>Ghi nhanh</ButtonPrimary>
                </View>
              }
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <Glow />
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: NAV_CLEARANCE + 24 }}
      >
        <Header />
        <View style={{ paddingTop: 20, paddingHorizontal: 20, gap: 28 }}>
          <Block i={0}><StatusStrip /></Block>
          <Block i={1}>{inLeap ? <LeapCard /> : <BetweenLeaps />}</Block>
          <Block i={2}><TodayAction /></Block>
          <Block i={3}><StatsRow /></Block>
          <Block i={4}><RecentList /></Block>
        </View>
      </ScrollView>
    </View>
  );
}

/* ---------- Between leaps: the same slot, calmer ----------
   B1 v2 draws the in-leap case. Between leaps the card would be a
   countdown rather than a progress bar, so the block keeps its place
   and its weight instead of vanishing and shifting everything up. */
function BetweenLeaps() {
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { state } = useBaby();
  const next = state.sunny.nextLeap;
  return (
    <View style={[{ backgroundColor: colors.bgElevated, borderRadius: radii.lg, padding: 20, gap: 16 }, shadows.card]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0, gap: 8 }}>
          <Txt style={{ fontSize: 15, fontWeight: '500', color: colors.textSecondary }}>Giữa hai leap</Txt>
          <Txt style={{ fontSize: 40, fontWeight: '600', letterSpacing: -0.8, color: colors.textPrimary }}>
            Ngày nắng
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ic name="sun" size={16} color={colors.textSuccess} />
            <Txt numberOfLines={1} style={{ flex: 1, fontSize: 13, fontWeight: '500', color: colors.textSuccess }}>
              {next && state.sunny.daysToNext != null
                ? `Leap ${next.n} còn khoảng ${state.sunny.daysToNext} ngày`
                : 'Bé đang ổn định'}
            </Txt>
          </View>
        </View>
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: colors.successSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <BongFace emotion="happy" size={54} />
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: colors.borderDefault }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>7 ngày tới</Txt>
        <Pressable onPress={() => ctx.setTab('leap')} hitSlop={8} accessibilityRole="button">
          <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textBrand }}>Xem chi tiết</Txt>
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', gap: 2 }}>
        {state.forecast.slice(0, 7).map((d, i) => (
          <View key={i} style={{ flex: 1, height: 92, paddingTop: 8, alignItems: 'center', gap: 10 }}>
            <Txt style={{ fontSize: 11, fontWeight: '500', color: d.today ? colors.textBrand : colors.textSecondary }}>
              {d.today ? 'Nay' : d.day}
            </Txt>
            <BongFace emotion={INTENSITY_BONG[d.n]?.emotion ?? 'happy'} size={32} />
            <View style={{ width: 20, height: 4, borderRadius: 2, backgroundColor: colors.intensity[(d.n as 1) || 1] }} />
          </View>
        ))}
      </View>
    </View>
  );
}
