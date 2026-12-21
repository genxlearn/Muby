import { Action, Heading, Copy, Row, Link, WonderPage, sceneFor, useWonder } from '../components/Wonder';
/* ============================================================
   SCREEN 3: LEAP TAB (C1 Hôm nay · C2 Lịch · C3 Hành trình)
   SCREEN 4: LEAP DETAIL (C4 v2)

   Rebuilt from the Figma frames 18:1195, 18:1463 and 18:1628. Read
   as rendered PNGs, because the node tree hides which layers the
   designer switched off.

   What changed from v1, and why: the tab is headed "Leap", not
   "Hành trình của bé", so the title says which tab you are in rather
   than restating the app's purpose. The leap itself is one card that
   leads to the detail screen, instead of a hero whose copy repeated
   what the detail screen says. The symptom chips are neutral, not
   coral: they are not warnings. And emoji are gone from the headings.
   ============================================================ */
import React, { useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import {
  BongInsight,
  AppBar,
  ChipV2,
  ForecastRowV2,
  Ic,
  IconTile,
  IntensityPill,
  useNavClearance,
  PillButton,
  PressCard,
  RowV2,
  SectionHeader,
  Sheet,
  SubTabs,
  Tag,
} from '../components';
import { LeapSigns } from './shared';
import { intensityAtWeek } from '../data/leapEngine';
import * as D from '../data/sampleData';
import { BongFace, BongIntensity } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTimers } from '../state/TimerContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { usePopIn, usePressScale } from '../theme/motion';
import { PREMIUM_PRICE, formatVnd } from '../data/pricing';

const clampLv = (n: number) => (Math.min(5, Math.max(1, n)) as 1 | 2 | 3 | 4 | 5);

type Sub = 'today' | 'journey' | 'cal';

/* ---- C1 · Hôm nay ---- */
function LeapToday() {
  const navClearance = useNavClearance();
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { state: st } = useBaby();
  const { leap, todayIntensity: intensity } = st;
  const inLeap = st.status === 'in-leap';
  const finished = st.status === 'after-all';

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 20, paddingBottom: navClearance, gap: 28 }}
    >
      <View style={{ gap: 12 }}>
        {/* The leap, as one card that opens the detail screen. */}
        <PressCard onPress={() => ctx.go('leapdetail')} style={{ padding: 20, borderRadius: radii.lg, gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
              <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textBrand }}>
                {finished ? 'Xem lại Leap 10' : `Leap ${leap.n} · ${inLeap ? 'Tuần này' : 'Sắp tới'}`}
              </Txt>
              <Txt serif style={{ fontSize: 22, lineHeight: 30, color: colors.textPrimary }}>
                {leap.fullName}
              </Txt>
            </View>
            {/* A face in a tinted circle, as the frame draws it: the full
                standing figure at this size left a hole beside the copy. */}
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
              <BongFace emotion={D.FORECAST_EMO[clampLv(intensity)]} size={54} />
            </View>
          </View>

          <Txt style={{ fontSize: 14, lineHeight: 22, color: colors.textSecondary }}>
            {finished ? 'Lịch kết thúc ở Leap 10. Mẹ vẫn có thể xem lại và ghi thêm kỹ năng.' : leap.desc}
          </Txt>

          {st.status !== 'after-all' ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Tag label={D.weekRange(leap.range)} bg={colors.bgSunken} fg={colors.textSecondary} />
              {inLeap ? <IntensityPill level={intensity} compact /> :
                <Tag label={`Còn khoảng ${st.daysUntilLeap} ngày`} bg={colors.bgSunken} fg={colors.textSecondary} />}
            </View>
          ) : null}

          <View
            style={{
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              marginTop: 4,
              paddingVertical: 10,
              paddingHorizontal: 16,
              borderRadius: radii.full,
              backgroundColor: colors.bgAccentSoft,
            }}
          >
            <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textBrand }}>Xem kỹ năng</Txt>
            <Ic name="chevron" size={14} sw={2.4} color={colors.textBrand} />
          </View>
        </PressCard>

        {!finished && (
          <View style={[{ backgroundColor: colors.bgElevated, borderRadius: radii.lg, padding: 20, gap: 14 }, shadows.card]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Txt style={{ flex: 1, fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>Dự kiến 7 ngày tới</Txt>
              {inLeap ? (
                <Txt style={{ fontSize: 13, color: colors.textSecondary }}>Ngày {st.leapDay}/{st.leapTotal}</Txt>
              ) : null}
            </View>
            <ForecastRowV2 data={st.forecast} />
          </View>
        )}
      </View>

      {!finished && <LeapSigns key={leap.n} leap={leap} sound={() => ctx.openSheet('soothing')} />}
      <View style={{ gap: 12 }}>
        <SectionHeader title="Chơi cùng bé" />
        <BongInsight
          label="THỬ KHI BÉ ĐANG TỈNH"
          quote={st.sunny.refLeap.play}
          source={`Gợi ý cho Leap ${st.sunny.refLeap.n}`}
          action="Xem trò chơi"
          onPress={() => ctx.go('sunnyplay')}
        />
      </View>
    </ScrollView>
  );
}

/* ---- C3 · Hành trình ---- */
function LeapJourney() {
  const navClearance = useNavClearance();
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const { LEAPS } = D;
  const { state: st } = useBaby();
  const pct = st.leapTotal > 0 ? Math.min(1, Math.max(0, st.leapDay / st.leapTotal)) : 0;

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 20, paddingBottom: navClearance }}
    >
      <Txt serif style={{ fontSize: 28, lineHeight: 36, color: colors.textPrimary }}>
        10 giai đoạn học kỹ năng mới
      </Txt>
      <Txt style={{ fontSize: 13, color: colors.textSecondary, marginTop: 6, marginBottom: 20 }}>
        Tuần chỉ để tham khảo. Bé có thể làm được sớm hoặc muộn hơn.
      </Txt>

      {LEAPS.map((lp) => {
        const past = lp.range[1] < st.leapWeeksFrac;
        const current = lp.n === st.leap.n && st.status === 'in-leap';
        return (
          <View key={lp.n} style={{ flexDirection: 'row', gap: 14, marginBottom: 12 }}>
            {/* The rail: a filled dot for what is done, a ring for what is not. */}
            <View style={{ width: 14, alignItems: 'center', paddingTop: 22 }}>
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  backgroundColor: past ? colors.success : current ? colors.accentPrimary : 'transparent',
                  borderWidth: past || current ? 0 : 1.5,
                  borderColor: colors.borderDefault,
                }}
              />
            </View>
            <PressCard
              onPress={() => ctx.go('leapdetail',lp.n)}
              style={{
                flex: 1,
                padding: 14,
                gap: 4,
                borderWidth: current ? 1.5 : 1,
                borderColor: current ? colors.accentPrimary : colors.borderSubtle,
                backgroundColor: current ? colors.bgElevated : colors.bgSurface,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Txt style={{ fontSize: 13, fontWeight: '600', color: current ? colors.textBrand : colors.textSecondary }}>
                  Leap {lp.n}
                </Txt>
                <Tag
                  label={current ? 'Tuần này' : past ? 'Đã qua' : 'Sắp tới'}
                  bg={current ? colors.bgAccentSoft : past ? colors.activity.sleep.bg : colors.bgSunken}
                  fg={current ? colors.textBrand : past ? colors.success : colors.textSecondary}
                />
              </View>
              <Txt style={{ fontSize: 17, fontWeight: '600', color: colors.textPrimary }}>{lp.fullName}</Txt>
              <Txt style={{ fontSize: 13, color: colors.textMuted }}>
                {current
                  ? `${D.weekRange(lp.range)} · ngày ${st.leapDay}/${st.leapTotal}`
                  : D.weekRange(lp.range)}
              </Txt>
              {current ? (
                <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.bgSunken, marginTop: 8 }}>
                  <View
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${pct * 100}%`,
                      borderRadius: 3,
                      backgroundColor: colors.accentPrimary,
                    }}
                  />
                </View>
              ) : null}
            </PressCard>
          </View>
        );
      })}
    </ScrollView>
  );
}

/* ---- C2 · Lịch ---- */
const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
type CalMode = 'week' | 'day';

/** dd/MM, built by hand: the vi-VN short date comes back as "06-12". */
const dmy = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

export function LeapCalendar() {
  const navClearance = useNavClearance();
  const { colors, radii, shadows } = useTheme();
  const { state: st, displayName } = useBaby();
  const curWeek = Math.floor(st.leapWeeksFrac);
  const weeks = D.buildCalendar(curWeek);
  const [pick, setPick] = useState<D.CalendarWeek | null>(null);
  const [mode, setMode] = useState<CalMode>('week');
  const todayDow = (new Date().getDay() + 6) % 7;
  const dayN = (w: number, di: number) =>
    clampLv(intensityAtWeek(st.leapWeeksFrac + ((w - curWeek) * 7 + (di - todayDow)) / 7));

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const wf = st.leapWeeksFrac + i / 7;
    return { d, n: clampLv(intensityAtWeek(wf)), today: i === 0, w: Math.floor(wf) };
  });

  const dateAtWeek = (week: number, start: boolean) => {
    const d = new Date();
    const target = start ? Math.ceil(week * 7) : Math.floor(week * 7);
    d.setDate(d.getDate() + target - Math.round(st.leapWeeksFrac * 7));
    return d;
  };
  const upcoming = D.LEAPS.flatMap(lp => [
    { icon: 'sparkle' as const, tint: colors.activity.growth, title: `Bắt đầu Leap ${lp.n}`, sub: lp.world, at: dateAtWeek(lp.range[0], true) },
    { icon: 'heart' as const, tint: colors.activity.feed, title: `Cuối Leap ${lp.n}`, sub: lp.skill, at: dateAtWeek(lp.range[1], false) },
  ]).filter(u => u.at.getTime() >= new Date().setHours(0, 0, 0, 0)).slice(0, 3);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 20, paddingBottom: navClearance, gap: 24 }}
      >
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <ChipV2 label="Theo tuần" selected={mode === 'week'} onPress={() => setMode('week')} />
          <ChipV2 label="Theo ngày" selected={mode === 'day'} onPress={() => setMode('day')} />
        </View>

        {mode === 'week' ? (
          <View style={[{ backgroundColor: colors.bgElevated, borderRadius: radii.lg, padding: 16, gap: 14 }, shadows.card]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Txt style={{ flex: 1, fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>
                Tuần 1-{weeks.length}
              </Txt>
              <Txt style={{ fontSize: 13, color: colors.textSecondary }}>Lịch của {displayName}</Txt>
            </View>

            {/* alignItems flex-start, or the wrapped line stretches each
                cell to the line's height and aspectRatio never applies. */}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 7 }}>
              {weeks.map((w) => (
                <Pressable
                  key={w.w}
                  onPress={() => setPick(w)}
                  accessibilityRole="button"
                  accessibilityLabel={`Tuần ${w.w}`}
                  style={{
                    flexBasis: '14%',
                    flexGrow: 1,
                    aspectRatio: 1,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: w.current ? colors.bgElevated : colors.intensityCell[clampLv(w.n)].bg,
                    borderWidth: w.current ? 1.5 : 0,
                    borderColor: colors.accentPrimary,
                  }}
                >
                  <Txt
                    style={{
                      fontSize: 13,
                      fontWeight: w.current ? '600' : '500',
                      color: w.current ? colors.textBrand : colors.intensityCell[clampLv(w.n)].fg,
                    }}
                  >
                    {w.w}
                  </Txt>
                </Pressable>
              ))}
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
              {([[1, 'Ít quấy'], [3, 'Đòi bế'], [5, 'Hay khóc']] as [number, string][]).map(([l, t]) => (
                <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: colors.intensityCell[clampLv(l)].bg }} />
                  <Txt style={{ fontSize: 12, color: colors.textSecondary }}>{t}</Txt>
                </View>
              ))}
              {weeks.some(w => w.current) && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 4, borderWidth: 1.5, borderColor: colors.accentPrimary }} />
                  <Txt style={{ fontSize: 12, color: colors.textBrand }}>Tuần này</Txt>
                </View>
              )}
            </View>
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            {days.map((d, i) => (
              <View
                key={i}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  minHeight: 52,
                  borderRadius: radii.md,
                  backgroundColor: colors.bgElevated,
                  borderWidth: d.today ? 1.5 : 1,
                  borderColor: d.today ? colors.accentPrimary : colors.borderSubtle,
                }}
              >
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.intensity[d.n], alignItems: 'center', justifyContent: 'center' }}>
                  <BongFace emotion={D.FORECAST_EMO[d.n]} size={28} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt style={{ fontSize: 14, fontWeight: '600', color: colors.textPrimary }}>
                    {d.today ? 'Hôm nay' : `${DOW[(d.d.getDay() + 6) % 7]} · ${dmy(d.d)}`}
                  </Txt>
                  <Txt style={{ fontSize: 12, color: colors.textMuted }}>{d.w < 1 ? 'Trước tuần đầu' : d.w > weeks.length ? 'Đã qua lịch Leap' : `Tuần ${d.w} · ${D.INTENSITY_COPY[d.n].label}`}</Txt>
                </View>

              </View>
            ))}
          </View>
        )}

        {upcoming.length > 0 ? (
          <View style={{ gap: 12 }}>
            <SectionHeader title="Mốc dự kiến" />
            <View style={[{ backgroundColor: colors.bgElevated, borderRadius: radii.lg, paddingHorizontal: 16 }, shadows.card]}>
              {upcoming.map((u, i) => (
                <View key={i} style={{ borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.borderSubtle }}>
                  <RowV2
                    leading={<IconTile name={u.icon} bg={u.tint.bg} fg={u.tint.fg} />}
                    title={u.title}
                    sub={u.sub}
                    trailing={<Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{dmy(u.at)}</Txt>}
                  />
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <Sheet open={!!pick} onClose={() => setPick(null)} height="58%" title={pick ? `Tuần ${pick.w}` : ''} sub={pick ? '7 ngày trong tuần này' : ''}>
        {pick ? (
          <View style={{ gap: 16, paddingTop: 8 }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {DOW.map((lbl, di) => {
                const n = dayN(pick.w, di);
                const isToday = pick.current && di === todayDow;
                return (
                  <View
                    key={di}
                    style={{
                      flex: 1,
                      alignItems: 'center',
                      gap: 5,
                      paddingVertical: 8,
                      paddingHorizontal: 2,
                      borderRadius: radii.md,
                      backgroundColor: isToday ? colors.bgAccentSoft : colors.bgSunken,
                      borderWidth: isToday ? 1.5 : 0,
                      borderColor: colors.accentPrimary,
                    }}
                  >
                    <Txt style={{ fontSize: 11, fontWeight: '600', color: isToday ? colors.textBrand : colors.textMuted }}>{lbl}</Txt>
                    <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.intensity[n], alignItems: 'center', justifyContent: 'center' }}>
                      <BongFace emotion={D.FORECAST_EMO[n]} size={21} />
                    </View>
                  </View>
                );
              })}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, justifyContent: 'center' }}>
              <BongIntensity level={pick.n} size={84} />
              <View style={{ gap: 8 }}>
                <IntensityPill level={pick.n} />
                <Txt style={{ fontSize: 13.5, color: colors.textSecondary, maxWidth: 190, lineHeight: 20 }}>
                  {D.INTENSITY_COPY[pick.n].copy}
                </Txt>
              </View>
            </View>
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

export function LeapScreen({ initialSub }: { initialSub?: Sub }) {
  const { colors } = useTheme();
  const { baby } = useBaby();
  const [sub, setSub] = useState<Sub>(initialSub || 'today');
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingTop: 12, paddingHorizontal: 20, paddingBottom: 12 }}>
        <Txt serif style={{ fontSize: 40, letterSpacing: -0.4, color: colors.textPrimary }}>Leap</Txt>
        <Txt style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>
          {baby?.dueDate ? 'Lịch dự kiến theo ngày dự sinh' : 'Lịch tạm tính theo ngày sinh'}
        </Txt>
      </View>
      <SubTabs<Sub>
        value={sub}
        onChange={setSub}
        style={{ marginHorizontal: 20, marginBottom: 16 }}
        tabs={[
          { id: 'today', label: 'Hôm nay' },
          { id: 'cal', label: 'Lịch' },
          { id: 'journey', label: '10 Leap' },
        ]}
      />
      {sub === 'today' ? <LeapToday /> : sub === 'journey' ? <LeapJourney /> : <LeapCalendar />}
    </View>
  );
}

/* ============================================================
   SCREEN 4: Leap Detail
   ============================================================ */
/* ============================================================
   C4 v2 · LEAP CHI TIẾT + BÉ ĐANG HỌC   (Figma node 42:2468)

   The tabbed detail screen becomes one scroll: what this leap is,
   three facts about it, the signs, and the new "Bé đang học" list.

   That list is the point of the rebuild. A leap used to be something
   that happened *to* the baby; the checklist turns it into skills the
   baby is picking up, which the mother ticks off and which keep the
   date they happened.

   The price below comes from PREMIUM_PRICE, so every screen that
   quotes it moves together when the figure changes.
   ============================================================ */
export function LeapDetailScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const { milestones, toggleMilestone } = useTimers();
  const leap = ctx.route.leapNo ? D.LEAPS[ctx.route.leapNo - 1] : state.leap;
  const n = leap.n;
  const skills = ctx.route.stack === 'skills';
  return (
    <WonderPage title={skills ? 'Kỹ năng ở Leap ' + n : 'Leap ' + n} sky="#D9F1E7" scene={sceneFor(n)}>
      {skills ? (
        <>
          <Heading center>Bé đã thử cách nào?</Heading>
          <Copy center>Mỗi bé có nhịp riêng. Chạm để lưu ngày mẹ thấy bé làm được, chạm lại để bỏ dấu.</Copy>
          {leap.milestones.map((text, i) => {
            const key = 'leap' + n + '-' + i;
            return (
              <View key={key} style={{ backgroundColor: c.card, borderRadius: 18, paddingHorizontal: 15 }}>
                <MilestoneRow
                  text={text}
                  at={milestones[key] ?? null}
                  onToggle={() => void toggleMilestone(key)}
                />
              </View>
            );
          })}
        </>
      ) : (
        <>
          <Copy small color={c.accent}>
            {D.weekRange(leap.range)} · Mốc dự kiến
          </Copy>
          <Heading size={26}>{leap.fullName}</Heading>
          <Copy>{leap.desc}</Copy>
          <LeapSigns leap={leap} />
          <Row
            title="Bé đang học gì?"
            icon="sparkle"
            sub={leap.skill}
            tint={c.mint}
            onPress={() => ctx.go('skills', n)}
          />
        </>
      )}
      {skills && (D.isSample(n, 0, state.sunny.refLeap.n) || ctx.premium) ? (
        <Action onPress={() => ctx.go('game', n, 0)}>{'Chơi trò ' + leap.sunnyPlay[0].title.toLowerCase()}</Action>
      ) : (
        <Action onPress={() => ctx.go('games', n)}>Xem trò chơi ở Leap {n}</Action>
      )}
      <Link onPress={() => ctx.setTab('leap')}>Về lịch Leap</Link>
    </WonderPage>
  );
}

/** One checklist line: a 26pt tick that springs in when it is earned. */
function MilestoneRow({ text, at, onToggle }: { text: string; at: number | null; onToggle: () => void }) {
  const { colors } = useTheme();
  const done = at != null;
  const pop = usePopIn(done);
  const press = usePressScale();
  return (
    <Pressable
      onPress={onToggle}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={text}
    >
      <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }, press.style]}>
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: done ? colors.success : 'transparent',
            borderWidth: done ? 0 : 1.5,
            borderColor: colors.borderStrong,
          }}
        >
          {done ? (
            <Animated.View style={pop}>
              <Ic name="check" size={16} sw={2.6} color={colors.textOnAccent} />
            </Animated.View>
          ) : null}
        </View>
        <Txt style={{ flex: 1, fontSize: 15, lineHeight: 21, color: colors.textPrimary }}>{text}</Txt>
        <Txt style={{ fontSize: 11, fontWeight: '500', color: done ? colors.textSuccess : colors.textSecondary }}>
          {done ? `${String(new Date(at!).getDate()).padStart(2, '0')}/${String(new Date(at!).getMonth() + 1).padStart(2, '0')}` : 'Chưa'}
        </Txt>
      </Animated.View>
    </Pressable>
  );
}
