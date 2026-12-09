/* ============================================================
   SCREEN 3 — LEAP TAB (3A Hôm nay · 3B Hành trình · 3C Lịch)
   SCREEN 4 — LEAP DETAIL
   Ported from project/screens/leap.jsx.
   ============================================================ */
import React, { useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import {
  AppBar,
  Banner,
  ButtonPrimary,
  Card,
  EmptyState,
  Ic,
  IntensityBadge,
  ListRow,
  MiniIntensityCurve,
  NAV_CLEARANCE,
  Sheet,
  SubTabs,
  /* MVP v2.1 kit — used by C4 v2 below */
  ChipV2,
  IconTile,
  PillButton,
  RowV2,
  Tag,
} from '../components';
import { intensityAtWeek } from '../data/leapEngine';
import * as D from '../data/sampleData';
import { LeapAction } from '../data/sampleData';
import { BongFace, BongIntensity } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTimers } from '../state/TimerContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { usePopIn, usePressScale } from '../theme/motion';
import { ActionCard, ForecastStrip, SunnyPlaySection, TabHeader } from './shared';

const clampLv = (n: number) => (Math.min(5, Math.max(1, n)) as 1 | 2 | 3 | 4 | 5);

/** Symptom pills that wrap onto multiple lines (v3 layout — no horizontal scroll). */
function WrapPills({ symptoms }: { symptoms: string[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {symptoms.map((s, i) => (
        <View
          key={i}
          style={{
            paddingVertical: 8,
            paddingHorizontal: 14,
            borderRadius: 999,
            backgroundColor: colors.bgAccentSoft,
            borderWidth: 1,
            borderColor: colors.borderSubtle,
          }}
        >
          <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textPrimary }}>{s}</Txt>
        </View>
      ))}
    </View>
  );
}

type Sub = 'today' | 'journey' | 'cal';
type DetailTab = 'now' | 'actions' | 'hist';

/* Fallback soothing action cards used when the current leap has no actions. */
const FALLBACK_SOOTHE: LeapAction[] = [
  { emoji: '🎵', title: 'Tiếng ồn trắng', why: '', what: 'Mô phỏng âm thanh trong bụng mẹ, giúp bé dịu lại.', hasSound: true },
  { emoji: '🤱', title: 'Da kề da', why: '', what: 'Đặt bé lên ngực mẹ, hơi ấm làm bé bình tĩnh.' },
];

/* ---- 3A Hôm nay ---- */
function LeapToday() {
  const { colors } = useTheme();
  const ctx = useApp();
  const { intensity } = ctx;
  const { state: st } = useBaby();
  const CURRENT_LEAP = st.leap;
  const inLeap = st.status === 'in-leap';
  const PHASE = D.leapPhase(Math.max(1, st.leapDay), st.leapTotal);
  const sunny = intensity <= 2;
  const actions = CURRENT_LEAP.actions;

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: NAV_CLEARANCE }}>
      <View style={{ paddingTop: 4, paddingHorizontal: 20, gap: 24 }}>
        {/* HERO — phase-based framing (Muby App Final) */}
        <Card pad={0} style={{ overflow: 'hidden' }}>
          <View style={{ height: 5, backgroundColor: colors.intensity[clampLv(intensity)] }} />
          <View style={{ flexDirection: 'row', gap: 6, paddingVertical: 18, paddingHorizontal: 16 }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <IntensityBadge level={intensity} size="md" />
              <Txt serif style={{ fontSize: 21, fontWeight: '600', lineHeight: 26, marginTop: 12, color: colors.textPrimary }}>
                {inLeap
                  ? `Bé đang ở ${PHASE.name} của Leap ${CURRENT_LEAP.n}`
                  : st.status === 'after-all'
                    ? 'Bé đã đi qua 10 leaps kỳ diệu'
                    : `Leap ${CURRENT_LEAP.n} · ${CURRENT_LEAP.world} sắp tới`}
              </Txt>
              <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 20, marginTop: 6 }}>
                {inLeap
                  ? PHASE.desc
                  : st.status === 'after-all'
                    ? 'Hành trình Wonder Weeks đã trọn vẹn. Tận hưởng từng khoảnh khắc lớn khôn của con nhé.'
                    : 'Bé đang ở tuần nắng giữa hai leap — thời điểm tuyệt vời để chơi và nghỉ ngơi cùng con.'}
              </Txt>
              <Txt style={{ fontSize: 12, color: colors.textMuted, fontWeight: '600', marginTop: 8 }}>
                {inLeap
                  ? `Ngày ${st.leapDay}/${st.leapTotal} · còn khoảng ${st.leapTotal - st.leapDay} ngày`
                  : st.status === 'after-all'
                    ? `Bé ${st.ageLabel}`
                    : `Dự kiến bắt đầu trong ~${st.daysUntilLeap} ngày`}
              </Txt>
            </View>
            <View style={{ alignSelf: 'flex-end' }}>
              <BongIntensity level={intensity} size={128} float />
            </View>
          </View>
        </Card>

        {/* FORECAST — swipeable strip */}
        <Card pad={14}>
          <Txt style={{ fontSize: 13.5, fontWeight: '700', color: colors.textSecondary, marginBottom: 12 }}>7 ngày tới</Txt>
          <ForecastStrip data={st.forecast} />
        </Card>

        {/* Symptoms — quan trọng, ngay sau dự báo; badge xuống dòng */}
        {st.status !== 'after-all' && CURRENT_LEAP.symptoms.length > 0 ? (
          <View>
            <Txt style={{ fontSize: 13, color: colors.textMuted, fontWeight: '600', marginBottom: 12, paddingHorizontal: 2 }}>
              {inLeap ? '📌 Biểu hiện thường thấy:' : `📌 Biểu hiện có thể gặp ở Leap ${CURRENT_LEAP.n}:`}
            </Txt>
            <WrapPills symptoms={CURRENT_LEAP.symptoms} />
          </View>
        ) : null}

        {/* "ĐANG XẢY RA GÌ?" — tap to open detail */}
        <Card onPress={() => ctx.go('leapdetail')}>
          <Txt style={{ fontSize: 11.5, fontWeight: '700', letterSpacing: 1, color: colors.accentPrimary }}>ĐANG XẢY RA GÌ?</Txt>
          <Txt serif style={{ fontSize: 19, fontWeight: '600', marginTop: 8, lineHeight: 25, color: colors.textPrimary }}>{CURRENT_LEAP.fullName}</Txt>
          <Txt style={{ fontSize: 14, color: colors.textSecondary, marginTop: 6, lineHeight: 22 }}>
            {CURRENT_LEAP.desc.split('\n')[0]}
          </Txt>
          <Pressable
            onPress={() => ctx.go('leapdetail')}
            style={{
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              marginTop: 12,
              minHeight: 44,
              paddingVertical: 10,
              paddingHorizontal: 16,
              borderRadius: 999,
              backgroundColor: colors.bgAccentSoft,
            }}
          >
            <Txt style={{ fontSize: 13, fontWeight: '700', color: colors.accentPrimary }}>Xem chi tiết</Txt>
            <Ic name="chevron" size={14} sw={2.4} color={colors.accentPrimary} />
          </Pressable>
        </Card>

        {/* CONTEXT-AWARE SECTION */}
        {st.status === 'after-all' ? (
          <Card pad={10}>
            <EmptyState
              size="sm"
              emotion="blissful"
              onesie="sage"
              heading="10 leaps đã trọn vẹn 🎉"
              helper="Bé đã đi qua mọi tuần kỳ diệu. Xem lại hành trình ở tab Hành trình nhé."
            />
          </Card>
        ) : sunny ? (
          <SunnyPlaySection leap={CURRENT_LEAP} />
        ) : actions.length > 0 ? (
          <View>
            <Txt style={{ fontSize: 15.5, fontWeight: '700', color: colors.textPrimary, marginBottom: 12, paddingHorizontal: 2 }}>
              {inLeap ? `Giúp bé hợp tác ở Leap ${CURRENT_LEAP.n}` : `Chuẩn bị cho Leap ${CURRENT_LEAP.n}`}
            </Txt>
            <View style={{ gap: 10 }}>
              {actions.map((a, i) => (
                <ActionCard key={i} action={a} intensity={intensity} onSound={a.hasSound ? () => ctx.openSheet('soothing') : null} />
              ))}
            </View>
          </View>
        ) : (
          <View>
            <Txt style={{ fontSize: 15.5, fontWeight: '700', color: colors.textPrimary, marginBottom: 12, paddingHorizontal: 2 }}>Cách dỗ bé hôm nay 🤍</Txt>
            <View style={{ gap: 10 }}>
              {FALLBACK_SOOTHE.map((a, i) => (
                <ActionCard key={i} action={a} intensity={intensity} onSound={a.hasSound ? () => ctx.openSheet('soothing') : null} />
              ))}
            </View>
          </View>
        )}

        <Banner icon="💛" tone="soft">
          <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 20 }}>
            Bé hôm nay thế nào rồi mama?{' '}
            <Txt onPress={() => ctx.openSheet('quicklog')} style={{ color: colors.accentPrimary, fontWeight: '700' }}>Ghi lại cảm xúc</Txt>
          </Txt>
        </Banner>
      </View>
    </ScrollView>
  );
}

/* ---- 3B Hành trình (timeline) ---- */
function LeapJourney() {
  const { colors } = useTheme();
  const ctx = useApp();
  const { LEAPS } = D;
  const { state: st } = useBaby();
  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: NAV_CLEARANCE }}>
      <View style={{ paddingTop: 16, paddingHorizontal: 20, position: 'relative' }}>
        {/* vertical line behind nodes */}
        <View style={{ position: 'absolute', left: 43, top: 24, bottom: 24, width: 2.5, backgroundColor: colors.borderSubtle }} />
        {LEAPS.map((lp) => {
          const past = lp.range[1] < st.ageWeeksFrac;
          const current = lp.n === st.leap.n && st.status === 'in-leap';
          return (
            <View key={lp.n} style={{ flexDirection: 'row', gap: 16, marginBottom: current ? 8 : 18 }}>
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: past ? colors.success : current ? colors.accentPrimary : colors.bgSunken,
                  borderWidth: 3,
                  borderColor: colors.bgCanvas,
                }}
              >
                {past ? (
                  <Ic name="check" size={22} sw={2.6} color="#fff" />
                ) : (
                  <Txt style={{ fontSize: 16, fontWeight: '700', color: current ? '#fff' : colors.textMuted }}>{lp.n}</Txt>
                )}
              </View>
              {current ? (
                <Card pad={15} style={{ flex: 1, borderWidth: 1.5, borderColor: colors.accentPrimary }} onPress={() => ctx.go('leapdetail')}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Txt style={{ fontSize: 11.5, fontWeight: '700', letterSpacing: 0.5, color: colors.accentPrimary }}>ĐANG DIỄN RA</Txt>
                      <Txt serif style={{ fontSize: 19, fontWeight: '600', marginTop: 3, color: colors.textPrimary }}>Leap {lp.n} · {lp.world}</Txt>
                      <Txt style={{ fontSize: 12.5, color: colors.textSecondary, marginTop: 4, lineHeight: 18 }}>Bé đang học: {lp.skill}</Txt>
                    </View>
                    <BongIntensity level={ctx.intensity} size={56} />
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
                    <IntensityBadge level={ctx.intensity} size="sm" />
                    <View style={{ marginLeft: 'auto', alignItems: 'flex-end' }}>
                      <MiniIntensityCurve w={92} h={28} />
                      <Txt style={{ fontSize: 10.5, color: colors.accentPrimary, fontWeight: '700' }}>▼ Hôm nay</Txt>
                    </View>
                  </View>
                </Card>
              ) : (
                <View style={{ flex: 1, paddingTop: 4 }}>
                  <Txt style={{ fontSize: 15.5, fontWeight: '700', color: past ? colors.textSecondary : colors.textPrimary }}>Leap {lp.n} · {lp.world}</Txt>
                  <Txt style={{ fontSize: 12.5, color: colors.textMuted, marginTop: 2 }}>Khoảng tuần {lp.wk} · {past ? 'Đã qua' : 'Sắp tới'}</Txt>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

/* ---- 3C Lịch (calendar — tuần/ngày + chi tiết 7 ngày trong tuần) ---- */
const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
type CalMode = 'week' | 'day';

function LeapCalendar() {
  const { colors, radii } = useTheme();
  const { state: st } = useBaby();
  /* Leap math anchors to the due date when set — the calendar shows leap weeks. */
  const curWeek = Math.min(77, Math.max(1, Math.floor(st.leapWeeksFrac)));
  const weeks = D.buildCalendar(curWeek);
  const [pick, setPick] = useState<D.CalendarWeek | null>(null);
  const [legend, setLegend] = useState(true);
  const [mode, setMode] = useState<CalMode>('week');
  const todayDow = (new Date().getDay() + 6) % 7; // 0 = T2
  /* Intensity for day `di` (0=T2) of calendar week `w` — real engine curve. */
  const dayN = (w: number, di: number) =>
    clampLv(intensityAtWeek(st.leapWeeksFrac + ((w - curWeek) * 7 + (di - todayDow)) / 7));
  /* Day mode: 14 ngày tới — real dates from today, engine intensity. */
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const wf = st.leapWeeksFrac + i / 7;
    return {
      d,
      n: clampLv(intensityAtWeek(wf)),
      today: i === 0,
      w: Math.min(77, Math.max(1, Math.floor(wf))),
    };
  });
  return (
    <View style={{ flex: 1 }}>
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: NAV_CLEARANCE }}>
      <View style={{ paddingTop: 16, paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Txt style={{ fontSize: 14.5, fontWeight: '700', color: colors.textPrimary }}>77 tuần kỳ diệu</Txt>
          <Pressable onPress={() => setLegend((l) => !l)} hitSlop={8} style={{ paddingVertical: 6 }}>
            <Txt style={{ fontSize: 12.5, color: colors.accentPrimary, fontWeight: '600' }}>{legend ? 'Ẩn chú thích' : 'Chú thích'}</Txt>
          </Pressable>
        </View>

        <SubTabs<CalMode>
          value={mode}
          onChange={setMode}
          style={{ marginBottom: 16 }}
          tabs={[
            { id: 'week', label: 'Theo tuần' },
            { id: 'day', label: 'Theo ngày' },
          ]}
        />

        {legend ? (
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            {([[1, 'Nắng'], [3, 'Hơi ấm'], [5, 'Cần mama']] as [number, string][]).map(([l, t]) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: colors.intensity[clampLv(l)] }} />
                <Txt style={{ fontSize: 12, color: colors.textSecondary }}>{t}</Txt>
              </View>
            ))}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: colors.bgElevated, borderWidth: 2.5, borderColor: colors.accentPrimary }} />
              <Txt style={{ fontSize: 12, color: colors.textSecondary }}>Hôm nay (bé đang ở đây)</Txt>
            </View>
          </View>
        ) : null}

        {mode === 'week' ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            {weeks.map((w) => (
              <Pressable
                key={w.w}
                onPress={() => setPick(w)}
                style={{
                  flexBasis: '14%',
                  flexGrow: 1,
                  aspectRatio: 0.9,
                  borderRadius: 9,
                  backgroundColor: colors.intensity[clampLv(w.n)],
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 2.5,
                  borderColor: w.current ? colors.accentPrimary : 'transparent',
                }}
              >
                <Txt style={{ fontSize: 12, fontWeight: '700', color: colors.intensityInk[clampLv(w.n)] }}>{w.w}</Txt>
              </Pressable>
            ))}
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
                  borderWidth: d.today ? 2 : 1,
                  borderColor: d.today ? colors.accentPrimary : colors.borderSubtle,
                }}
              >
                <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.intensity[d.n], alignItems: 'center', justifyContent: 'center' }}>
                  <BongFace emotion={D.FORECAST_EMO[d.n]} size={28} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt style={{ fontSize: 13.5, fontWeight: '700', color: colors.textPrimary }}>
                    {d.today ? 'Hôm nay' : `${DOW[(d.d.getDay() + 6) % 7]} · ${d.d.getDate()}/${d.d.getMonth() + 1}`}
                  </Txt>
                  <Txt style={{ fontSize: 11.5, color: colors.textMuted }}>Tuần {d.w} · {D.INTENSITY_COPY[d.n].label}</Txt>
                </View>
                {d.today ? (
                  <Txt style={{ fontSize: 11, fontWeight: '700', color: colors.accentPrimary }}>Bé đang ở đây</Txt>
                ) : null}
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>

      <Sheet
        open={!!pick}
        onClose={() => setPick(null)}
        height="58%"
        title={pick ? `Tuần ${pick.w}` : ''}
        sub={pick ? '7 ngày trong tuần này' : ''}
      >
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
                      borderWidth: 2,
                      borderColor: isToday ? colors.accentPrimary : 'transparent',
                    }}
                  >
                    <Txt style={{ fontSize: 10.5, fontWeight: '700', color: isToday ? colors.accentPrimary : colors.textMuted }}>{lbl}</Txt>
                    <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.intensity[n], alignItems: 'center', justifyContent: 'center' }}>
                      <BongFace emotion={D.FORECAST_EMO[n]} size={21} />
                    </View>
                  </View>
                );
              })}
            </View>
            {pick.current ? (
              <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.accentPrimary, textAlign: 'center' }}>▼ Bé đang ở {DOW[todayDow]} tuần này</Txt>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, justifyContent: 'center' }}>
              <BongIntensity level={pick.n} size={84} />
              <View>
                <IntensityBadge level={pick.n} size="md" />
                <Txt style={{ fontSize: 13.5, color: colors.textSecondary, maxWidth: 190, lineHeight: 20, marginTop: 8 }}>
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
  const [sub, setSub] = useState<Sub>(initialSub || 'today');
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingTop: 6, paddingBottom: 12 }}>
        <TabHeader title="Hành trình của bé" style={{ paddingHorizontal: 20, paddingBottom: 12 }} />
        <SubTabs<Sub>
          value={sub}
          onChange={setSub}
          style={{ marginHorizontal: 20 }}
          tabs={[
            { id: 'today', label: 'Hôm nay' },
            { id: 'cal', label: 'Lịch' },
            { id: 'journey', label: 'Hành trình' },
          ]}
        />
      </View>
      {sub === 'today' ? <LeapToday /> : sub === 'journey' ? <LeapJourney /> : <LeapCalendar />}
    </View>
  );
}

/* ============================================================
   SCREEN 4 — Leap Detail
   ============================================================ */
/* ============================================================
   C4 v2 · LEAP CHI TIẾT + BÉ ĐANG HỌC   (Figma node 42:2468)

   The tabbed detail screen becomes one scroll: what this leap is,
   three facts about it, the signs, and the new "Bé đang học" list.

   That list is the point of the rebuild. A leap used to be something
   that happened *to* the baby; the checklist turns it into skills the
   baby is picking up, which the mother ticks off and which keep the
   date they happened.

   The price below is the app's 199.000đ, not the 79.000đ drawn in the
   Figma frame. A price is a commercial decision, not a design one, so
   it is not something to change by matching a mock.
   ============================================================ */
export function LeapDetailScreen() {
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { state: st } = useBaby();
  const { milestones, toggleMilestone } = useTimers();
  const leap = st.leap;
  const locked = leap.n >= 4 && !ctx.premium;
  const inLeap = st.status === 'in-leap';
  const next = D.LEAPS.find((l) => l.n === leap.n + 1) ?? null;

  const skills = (leap.bloom ?? []).map((b, i) => ({ key: `leap${leap.n}-${i}`, text: b.sign }));
  const doneCount = skills.filter((s) => milestones[s.key]).length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <AppBar title={`Leap ${leap.n}`} onBack={ctx.back} />
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 20, paddingBottom: 48, gap: 24 }}
      >
        {/* hero */}
        <View
          style={{
            borderRadius: radii.lg,
            backgroundColor: colors.bgAccentSoft,
            paddingTop: 20,
            paddingBottom: 12,
            alignItems: 'center',
          }}
        >
          <BongIntensity level={st.todayIntensity} size={168} />
        </View>

        <View style={{ gap: 8 }}>
          <Tag
            label={inLeap ? `Đang diễn ra · ngày ${st.leapDay}/${st.leapTotal}` : `Sau khoảng ${st.daysUntilLeap} ngày`}
          />
          <Txt serif style={{ fontSize: 34, color: colors.textPrimary }}>{leap.fullName}</Txt>
          <Txt style={{ fontSize: 13, color: colors.textSecondary }}>
            Tuần {leap.range[0]}–{leap.range[1]} · cao điểm quanh tuần {leap.wk}
          </Txt>
        </View>

        {/* về leap này */}
        <View style={{ gap: 4 }}>
          <Txt style={{ fontSize: 17, fontWeight: '600', color: colors.textPrimary }}>Về leap này</Txt>
          <View
            style={[
              { backgroundColor: colors.bgElevated, borderRadius: radii.md, paddingHorizontal: 16 },
              shadows.card,
            ]}
          >
            <RowV2
              leading={<IconTile name="sparkle" bg={colors.activity.growth.bg} fg={colors.activity.growth.fg} size={40} icon={22} />}
              title="Bé đang học"
              sub={leap.skill}
            />
            <RowV2
              leading={<IconTile name="heart" bg={colors.bgAccentSoft} fg={colors.iconBrand} size={40} icon={22} />}
              title="Kéo dài"
              sub={`Khoảng ${Math.max(1, Math.round(leap.range[1] - leap.range[0]))} tuần`}
              trailing={
                <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>
                  {inLeap ? `~${Math.max(0, st.leapTotal - st.leapDay)} ngày` : '—'}
                </Txt>
              }
            />
            <RowV2
              leading={<IconTile name="leap" bg={colors.aiSubtle} fg={colors.iconAi} size={40} icon={22} />}
              title="Tiếp theo"
              sub={next ? `Leap ${next.n} · ${next.world}` : 'Đã qua hết 10 leap'}
              trailing={
                <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>
                  {next ? `~ tuần ${next.wk}` : '🎉'}
                </Txt>
              }
            />
          </View>
        </View>

        {/* dấu hiệu */}
        {leap.symptoms.length ? (
          <View style={{ gap: 12 }}>
            <Txt style={{ fontSize: 17, fontWeight: '600', color: colors.textPrimary }}>Dấu hiệu</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {leap.symptoms.map((sym) => (
                <ChipV2 key={sym} label={sym} />
              ))}
            </View>
          </View>
        ) : null}

        {/* bé đang học */}
        {skills.length ? (
          <View style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Txt style={{ flex: 1, fontSize: 17, fontWeight: '600', color: colors.textPrimary }}>Bé đang học</Txt>
              <Txt style={{ fontSize: 11, fontWeight: '600', color: colors.textSecondary }}>
                {doneCount}/{skills.length} đã làm được
              </Txt>
            </View>
            <Txt style={{ fontSize: 13, lineHeight: 20, color: colors.textSecondary }}>
              Leap này mở ra kỹ năng mới. Chạm khi bé làm được để lưu lại ngày đó.
            </Txt>
            <View
              style={[
                { backgroundColor: colors.bgElevated, borderRadius: radii.md, paddingVertical: 4, paddingHorizontal: 16 },
                shadows.card,
              ]}
            >
              {skills.map((sk) => (
                <MilestoneRow
                  key={sk.key}
                  text={sk.text}
                  at={milestones[sk.key] ?? null}
                  onToggle={() => void toggleMilestone(sk.key)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {/* paywall — never shown on Hôm nay, and not while the baby is at 4–5 */}
        {locked && st.todayIntensity < 4 ? (
          <View style={{ backgroundColor: colors.bgAccentSoft, borderRadius: radii.md, padding: 20, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ic name="lock" size={20} color={colors.iconBrand} />
              <Txt style={{ flex: 1, fontSize: 15, fontWeight: '600', lineHeight: 22, color: colors.textPrimary }}>
                Đọc đầy đủ dấu hiệu & cách đồng hành cùng bé qua Leap {leap.n}…
              </Txt>
            </View>
            <Txt style={{ fontSize: 13, color: colors.textSecondary }}>Mở khóa trọn đời — 199.000đ</Txt>
            <PillButton label="Mở khóa" onPress={() => ctx.openPaywall('Mở khóa Leap đầy đủ')} />
          </View>
        ) : null}
      </ScrollView>
    </View>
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
