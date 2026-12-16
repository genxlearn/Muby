/* ============================================================
   SCREEN 5 Growth · 6 Add Measurement · 7 Log History · 8 Library
   Ported from project/screens/growth.jsx to React Native.
   ============================================================ */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Polyline } from 'react-native-svg';
import {
  AppBar,
  Banner,
  ButtonPrimary,
  ButtonSecondary,
  ButtonText,
  Card,
  Chip,
  ChipV2,
  BongInsight,
  IconTile,
  RowV2,
  Tag,
  EmptyState,
  Flower,
  FlowerField,
  Ic,
  Input,
  ListRow,
  NAV_CLEARANCE,
  Sheet,
} from '../components';
import * as D from '../data/sampleData';
import { Bong, BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { dayLabel, timeOf, useLogs } from '../state/LogContext';
import { growthVerdict, percentileAt, sexOf, whoAt, whoMedian, whoSeries } from '../data/who';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { TabHeader } from './shared';
import { PREMIUM_PRICE, formatVnd } from '../data/pricing';

type Metric = 'weight' | 'height' | 'feed' | 'sleep' | 'diaper';

interface MetricSet {
  /** Reference band, evenly spaced across the full x range. */
  lo: number[];
  hi: number[];
  /** Baby's own readings. `t` is 0..1 across the same x range, so a reading
      lands at the age it was actually taken rather than at its index. */
  userPts: { t: number; v: number }[];
  unit: string;
  max: number;
  min: number;
}

/* ---- WHO-style growth chart ---- */
function GrowthChart({ set: d }: { set: MetricSet }) {
  const { colors } = useTheme();
  const W = 300,
    H = 180,
    padL = 8,
    padR = 8,
    padT = 12,
    padB = 18;
  const n = d.hi.length;
  const innerW = W - padL - padR;
  const xs = (i: number, len: number) => padL + (len > 1 ? i / (len - 1) : 0) * innerW;
  const xt = (t: number) => padL + Math.max(0, Math.min(1, t)) * innerW;
  const ys = (v: number) => H - padB - ((v - d.min) / (d.max - d.min)) * (H - padT - padB);
  const bandTop = d.hi.map((v, i) => `${xs(i, n).toFixed(1)},${ys(v).toFixed(1)}`).join(' ');
  const bandBot = d.lo.map((v, i) => `${xs(i, n).toFixed(1)},${ys(v).toFixed(1)}`).reverse().join(' ');
  const pts = d.userPts;
  const userPath = pts.map((p, i) => `${i ? 'L' : 'M'}${xt(p.t).toFixed(1)} ${ys(p.v).toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  return (
    <Svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H}>
      {[0.25, 0.5, 0.75].map((f) => (
        <Line
          key={f}
          x1={padL}
          x2={W - padR}
          y1={padT + f * (H - padT - padB)}
          y2={padT + f * (H - padT - padB)}
          stroke={colors.borderSubtle}
          strokeWidth={1}
          strokeDasharray="3 4"
        />
      ))}
      {/* The healthy band is a backdrop, so it takes the success tint that
          flips with the theme - not intensity[1], a leap-ramp green meant
          for a 4pt bar, which in dark mode painted a solid teal slab over
          the baby's own line. */}
      <Polygon points={`${bandTop} ${bandBot}`} fill={colors.successSoft} opacity={0.9} />
      <Polyline points={d.hi.map((v, i) => `${xs(i, n)},${ys(v)}`).join(' ')} fill="none" stroke={colors.success} strokeWidth={1.5} opacity={0.5} />
      <Polyline points={d.lo.map((v, i) => `${xs(i, n)},${ys(v)}`).join(' ')} fill="none" stroke={colors.success} strokeWidth={1.5} opacity={0.5} />
      {pts.length > 1 ? (
        <Path d={userPath} fill="none" stroke={colors.accentPrimary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {pts.map((p, i) => (
        <Circle key={i} cx={xt(p.t)} cy={ys(p.v)} r={3.5} fill={colors.accentPrimary} stroke={colors.bgElevated} strokeWidth={2} />
      ))}
      {last ? (
        <Circle cx={xt(last.t)} cy={ys(last.v)} r={6} fill={colors.accentPrimary} stroke={colors.bgElevated} strokeWidth={3} />
      ) : null}
    </Svg>
  );
}

const METRIC_TABS: { id: Metric; label: string }[] = [
  { id: 'weight', label: 'Cân nặng' },
  { id: 'height', label: 'Chiều cao' },
  { id: 'feed', label: 'Cữ ăn' },
  { id: 'sleep', label: 'Giấc ngủ' },
];

/** Per-metric empty-state copy (v3). */
const EMPTY_META: Record<Metric, { heading: string; helper: string; cta: string; measure?: boolean }> = {
  weight: { heading: 'Chưa có số đo nào', helper: 'Thêm số đo đầu tiên để bắt đầu vẽ đường lớn của bé nhé mama 💛', cta: '+ Thêm số đo đầu tiên', measure: true },
  height: { heading: 'Chưa có số đo nào', helper: 'Thêm số đo đầu tiên để bắt đầu vẽ đường lớn của bé nhé mama 💛', cta: '+ Thêm số đo đầu tiên', measure: true },
  feed: { heading: 'Chưa có cữ ăn nào', helper: 'Ghi cữ ăn đầu tiên để thấy nhịp bú của bé nhé mama 💛', cta: '+ Ghi cữ ăn' },
  sleep: { heading: 'Chưa có giấc ngủ nào', helper: 'Ghi giấc ngủ đầu tiên để thấy nhịp ngủ của bé 🌙', cta: '+ Ghi giấc ngủ' },
  diaper: { heading: 'Chưa có lần thay tã nào', helper: 'Tã ướt đều đặn là dấu hiệu bé bú đủ. Mama ghi lại để cùng theo dõi nhé 💛', cta: '+ Ghi tã' },
};

/** The screen's own header: "Lớn khôn" over the baby's age, as the D1
 *  frame has it. The tab title says which tab you are in; the avatar
 *  that used to sit beside it belongs on Hôm nay, which is where the
 *  mother opens her own screen from. */
function GrowthHeader() {
  const { colors } = useTheme();
  const { state: st, displayName } = useBaby();
  return (
    <View style={{ marginBottom: 16 }}>
      <Txt serif style={{ fontSize: 40, letterSpacing: -0.4, color: colors.textPrimary }}>Lớn khôn</Txt>
      <Txt style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>
        {displayName} · {st.ageLabel}
      </Txt>
    </View>
  );
}

/** Metric chip strip, shared by the normal and empty growth screens.
 *  ChipV2, not the filled Chip: the frame keeps the coral fill for
 *  things you press to act, and uses a tint for what is merely chosen. */
function MetricChips({ metric, onPick }: { metric: Metric; onPick: (m: Metric) => void }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -20, marginBottom: 20, flexGrow: 0 }}
      contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
    >
      {METRIC_TABS.map((t) => (
        <ChipV2 key={t.id} label={t.label} selected={metric === t.id} onPress={() => onPick(t.id)} />
      ))}
    </ScrollView>
  );
}

/** Today's date in Vietnamese dd/mm/yyyy format. */
function todayVN(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

const LOG_TITLE: Record<Metric, string> = {
  weight: 'đo lường',
  height: 'đo lường',
  feed: 'cữ ăn',
  sleep: 'giấc ngủ',
  diaper: 'tã',
};


/** Vietnamese writes decimals with a comma: 6,2 kg. */
/** Vietnamese writes 6,2, and to a fixed number of places when asked. */
const vn = (n: number, dp?: number) => (dp == null ? String(n) : n.toFixed(dp)).replace('.', ',');

/** dd/MM, built by hand: vi-VN's short date comes back with hyphens. */
const dateOf = (at: number) => {
  const d = new Date(at);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};

/* The two measurement tiles under the chart: the current figure and how
   far it moved since the measurement before it. */
function MeasureTiles({
  weight,
  height,
  dW,
  dH,
}: {
  weight: number | null;
  height: number | null;
  dW: number | null;
  dH: number | null;
}) {
  const { colors, radii, shadows } = useTheme();
  const tile = (icon: 'growth', label: string, value: string, delta: number | null, unit: string) => (
    <View style={[{ flex: 1, backgroundColor: colors.bgElevated, borderRadius: radii.lg, padding: 16, gap: 10 }, shadows.card]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <IconTile name={icon} bg={colors.activity.growth.bg} fg={colors.activity.growth.fg} />
        <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{label}</Txt>
      </View>
      <Txt style={{ fontSize: 24, fontWeight: '600', color: colors.textPrimary }}>{value}</Txt>
      {delta != null ? (
        <Txt style={{ fontSize: 13, color: delta >= 0 ? colors.success : colors.textSecondary }}>
          {delta >= 0 ? '↑' : '↓'} {vn(Math.abs(Math.round(delta * 10) / 10))} {unit}
        </Txt>
      ) : (
        <Txt style={{ fontSize: 13, color: colors.textMuted }}>Lần đo đầu</Txt>
      )}
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', gap: 12, marginBottom: 24 }}>
      {tile('growth', 'Cân nặng', weight != null ? `${vn(weight)} kg` : 'Chưa đo', dW, 'kg')}
      {tile('growth', 'Chiều cao', height != null ? `${vn(height)} cm` : 'Chưa đo', dH, 'cm')}
    </View>
  );
}

export function GrowthScreen({ initialMetric }: { initialMetric?: Metric } = {}) {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const [metric, setMetric] = useState<Metric>(initialMetric || 'weight');
  const { state: st, baby, displayName } = useBaby();
  const logs = useLogs();
  const isMeasure = metric === 'weight' || metric === 'height';
  const sex = sexOf(baby?.gender);

  const MEASURE_LOG = logs.measurements.map((r) => ({
    date: dayLabel(r.at),
    label: [
      r.weight != null ? `${vn(r.weight)} kg` : null,
      r.height != null ? `${vn(r.height)} cm` : null,
      r.head != null ? `${vn(r.head)} cm vòng đầu` : null,
    ]
      .filter(Boolean)
      .join(' · '),
  }));

  /* Latest body measurement, checked against the WHO band for the age the
     baby WAS when it was taken, never today's age. Checking a two-month
     weight against a four-month band invents a problem that is not there:
     it told mothers their healthy baby was under the WHO range purely
     because they had not weighed in a while. */
  const dobMs = baby?.dob ? new Date(baby.dob).getTime() : null;
  const ageAt = (at: number) =>
    dobMs == null ? st.ageMonthsFrac : Math.max(0, (at - dobMs) / AVG_MONTH_MS);
  const entryW = logs.latestEntryOf('weight');
  const entryH = logs.latestEntryOf('height');
  const latestW = entryW?.value ?? null;
  const latestH = entryH?.value ?? null;
  const wV = growthVerdict('weight', sex, entryW ? ageAt(entryW.at) : st.ageMonths, latestW);
  const hV = growthVerdict('height', sex, entryH ? ageAt(entryH.at) : st.ageMonths, latestH);
  /* A reading older than six weeks says more about the last weigh-in than
     about the baby, so the verdict says which day it describes. */
  const STALE_MS = 42 * 24 * 60 * 60 * 1000;
  const staleEntry = metric === 'weight' ? entryW : metric === 'height' ? entryH : null;
  const isStale = staleEntry != null && Date.now() - staleEntry.at > STALE_MS;

  /* D1 asks for a percentile. It is null for a baby whose sex we were
     not told, or who is past the 24 months the tables cover - cases
     where the only honest answer is to leave the line out. */
  const pct =
    metric === 'weight' || metric === 'height'
      ? percentileAt(
          metric,
          sex,
          staleEntry ? ageAt(staleEntry.at) : st.ageMonthsFrac,
          (metric === 'weight' ? latestW : latestH) ?? 0
        )
      : null;

  // "today" counts come from what mama actually logged; the typical range
  // still comes from the engine's age bracket.
  const engineStat = st.dailyStats.find((s) => s.id === metric);
  const stat =
    engineStat && !isMeasure
      ? { ...engineStat, num: logs.todayCount(metric as 'feed' | 'sleep' | 'diaper') }
      : undefined;

  const META: Record<Metric, { latest: string; sub: string; band: string }> = {
    weight: { latest: latestW != null ? `${vn(latestW)} kg` : 'Chưa đo', sub: wV.text, band: 'Vùng khoẻ mạnh theo WHO' },
    height: { latest: latestH != null ? `${vn(latestH)} cm` : 'Chưa đo', sub: hV.text, band: 'Vùng khoẻ mạnh theo WHO' },
    feed: { latest: `${logs.todayCount('feed')} cữ hôm nay`, sub: 'Bé đang bú đủ, yên tâm nhé mama 💚', band: 'Khoảng thường gặp ở bé cùng tuổi' },
    sleep: { latest: `${logs.todayCount('sleep')} giấc hôm nay`, sub: 'Ngủ ít hơn chút trong leap là bình thường 💛', band: 'Khoảng thường gặp ở bé cùng tuổi' },
    diaper: { latest: `${logs.todayCount('diaper')} tã hôm nay`, sub: 'Tã ướt đều đặn = bé bú đủ 💚', band: 'Khoảng thường gặp ở bé cùng tuổi' },
  };
  const m = META[metric];

  /* Everything the measurement blocks need, derived from the log rather
     than stored: the date of the last measurement, how far each figure
     moved since the one before it, and a one-line read on the trend. */
  const CHART_TITLE: Record<Metric, string> = {
    weight: 'Cân nặng theo tuổi',
    height: 'Chiều cao theo tuổi',
    feed: 'Cữ ăn 7 ngày qua',
    sleep: 'Giấc ngủ 7 ngày qua',
    diaper: 'Tã 7 ngày qua',
  };
  const lastMeasuredAt = logs.measurements[0]?.at;
  const measuredOn = lastMeasuredAt
    ? `${String(new Date(lastMeasuredAt).getDate()).padStart(2, '0')}/${String(new Date(lastMeasuredAt).getMonth() + 1).padStart(2, '0')}`
    : 'chưa có';
  const prevOf = (key: 'weight' | 'height') => {
    const vals = logs.measurements.filter((r) => r[key] != null);
    return vals.length > 1 ? (vals[1][key] as number) : null;
  };
  const prevW = prevOf('weight');
  const prevH = prevOf('height');
  const deltaW = latestW != null && prevW != null ? latestW - prevW : null;
  const deltaH = latestH != null && prevH != null ? latestH - prevH : null;

  const activeV = metric === 'height' ? hV : wV;
  const rising = metric === 'height' ? (deltaH ?? 0) > 0 : (deltaW ?? 0) > 0;
  const verdictTag =
    activeV.tone === 'good'
      ? rising
        ? { label: 'Đều đặn', bg: colors.successSoft, fg: colors.success }
        : { label: 'Trong vùng chuẩn', bg: colors.successSoft, fg: colors.success }
      : activeV.tone === 'unknown'
        ? null
        : { label: 'Hỏi bác sĩ', bg: colors.bgAccentSoft, fg: colors.textBrand };

  /* Only said once there is a trend to speak of - two points are a line,
     one is a dot. */
  const insight =
    logs.measurements.length >= 2 && activeV.tone === 'good'
      ? rising
        ? `${displayName} đang lớn đều trong vùng chuẩn. Đều đặn là điều đáng để ý hơn cả con số.`
        : `${displayName} vẫn ở trong vùng chuẩn. Một lần đo chững lại là bình thường; mama nhìn cả đường cong nhé.`
      : null;
  const inRange = stat ? stat.num >= stat.lo && stat.num <= stat.hi : false;
  const pos = stat ? Math.min(100, Math.max(0, ((stat.num - stat.lo) / (stat.hi - stat.lo)) * 60 + 20)) : 0;
  const dailyLog = !isMeasure
    ? logs.history
        .map((g) => ({ date: g.date, items: g.items.filter((it) => it.type === metric) }))
        .filter((g) => g.items.length)
    : null;

  const chartSet = buildSet(metric, {
    sex,
    ageMonths: st.ageMonths,
    dobMs: baby?.dob ? new Date(baby.dob).getTime() : null,
    measurements: logs.measurements,
    dailyCounts: (type) => lastSevenDays(logs.logs, type),
    lo: engineStat?.lo ?? 0,
    hi: engineStat?.hi ?? 1,
  });

  const noData = isMeasure
    ? !logs.measurements.some((r) => (metric === 'weight' ? r.weight != null : r.height != null))
    : !logs.logs.some((l) => l.type === metric);

  if (ctx.empty || noData) {
    const em = EMPTY_META[metric];
    return (
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: NAV_CLEARANCE }}>
        <View style={{ paddingTop: 6, paddingHorizontal: 20, paddingBottom: 16 }}>
          <GrowthHeader />
          <MetricChips metric={metric} onPick={setMetric} />
          <EmptyState emotion="curious" onesie="sage" heading={em.heading} helper={em.helper} />
          <ButtonPrimary onPress={() => (em.measure ? ctx.go('measure') : ctx.openSheet('quicklog'))}>{em.cta}</ButtonPrimary>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: NAV_CLEARANCE }}>
      <View style={{ paddingTop: 6, paddingHorizontal: 20 }}>
        <GrowthHeader />
        <MetricChips metric={metric} onPick={setMetric} />

        {/* HÔM NAY: chỉ số đối chiếu của tab đang chọn (cữ ăn / ngủ / tã) */}
        {stat ? (
          <Card pad={16} style={{ marginBottom: 24 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: radii.md, backgroundColor: colors.bgSunken, alignItems: 'center', justifyContent: 'center' }}>
                <Txt style={{ fontSize: 20 }}>{stat.icon}</Txt>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Txt style={{ fontSize: 13, color: colors.textMuted, fontWeight: '600' }}>{stat.label}</Txt>
                <Txt style={{ fontSize: 16.5, fontWeight: '700', color: colors.textPrimary, marginTop: 2 }}>{stat.value}</Txt>
              </View>
              {inRange ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, paddingHorizontal: 11, borderRadius: 999, backgroundColor: colors.successSoft }}>
                  <Ic name="check" size={13} sw={3} color={colors.success} />
                  <Txt style={{ fontSize: 12, fontWeight: '700', color: colors.success }}>Trong khoảng</Txt>
                </View>
              ) : null}
            </View>
            <View style={{ marginTop: 14 }}>
              <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.bgSunken }}>
                <View style={{ position: 'absolute', left: '20%', right: '20%', top: 0, bottom: 0, borderRadius: 4, backgroundColor: colors.successSoft }} />
                <View
                  style={{
                    position: 'absolute',
                    left: `${pos}%`,
                    top: -3,
                    width: 14,
                    height: 14,
                    borderRadius: 7,
                    backgroundColor: colors.accentPrimary,
                    borderWidth: 2.5,
                    borderColor: colors.bgElevated,
                    transform: [{ translateX: -7 }],
                  }}
                />
              </View>
              <Txt style={{ fontSize: 12, color: colors.textMuted, marginTop: 8, lineHeight: 17 }}>{stat.range}</Txt>
            </View>
            <Banner icon="💛" tone="soft" style={{ marginTop: 12 }}>
              <Txt style={{ fontSize: 12.5, color: colors.textSecondary, lineHeight: 18 }}>{stat.note}</Txt>
            </Banner>
          </Card>
        ) : (
          /* D1's opening: the date it was taken, the question a mother is
             actually asking, the figure, and what it means.

             The frame's "Bách phân vị 52" is computed from the WHO LMS
             parameters, not guessed: it says 52 out of 100 babies this
             age and sex weigh less than yours. Where we cannot work it
             out honestly - no sex on file, or a baby past 24 months -
             the line is simply absent. */
          <View style={{ marginBottom: 24, gap: 6 }}>
            <Txt style={{ fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: colors.textMuted }}>
              ĐO NGÀY {measuredOn}
            </Txt>
            <Txt serif style={{ fontSize: 22, lineHeight: 30, color: colors.textPrimary }}>
              {displayName} có đang lớn đều?
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 }}>
              <Txt style={{ fontSize: 40, fontWeight: '600', letterSpacing: -0.8, color: colors.textPrimary }}>
                {m.latest}
              </Txt>
              {verdictTag ? (
                <Tag label={verdictTag.label} bg={verdictTag.bg} fg={verdictTag.fg} />
              ) : null}
            </View>
            <Txt style={{ fontSize: 14, lineHeight: 22, color: colors.textSecondary }}>{m.sub}</Txt>
            {pct ? (
              <Txt style={{ fontSize: 13, color: colors.textMuted }}>
                Bách phân vị {pct.p} · {metric === 'weight' ? 'nặng' : 'cao'} hơn {pct.p}% bé cùng tuổi
              </Txt>
            ) : null}
            {/* Both lines above describe the day of the last measurement, not
                today. Say so, or she reads an old number as current. */}
            {isStale ? (
              <Txt style={{ fontSize: 13, lineHeight: 20, color: colors.textSecondary }}>
                Đây là số của lần đo trước. Mama đo lại để xem bé giờ thế nào nhé 💛
              </Txt>
            ) : null}
          </View>
        )}

        {/* CHART */}
        <Card pad={16} style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Txt style={{ flex: 1, fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>
              {CHART_TITLE[metric]}
            </Txt>
            <Pressable onPress={() => ctx.go('history')} hitSlop={8} accessibilityRole="button">
              <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textBrand }}>Tất cả biểu đồ</Txt>
            </Pressable>
          </View>
          <GrowthChart set={chartSet} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingHorizontal: 2 }}>
            <Txt style={{ fontSize: 11.5, color: colors.textMuted }}>Mới sinh</Txt>
            <Txt style={{ fontSize: 11.5, color: colors.textMuted }}>Hiện tại · {st.ageLabel}</Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 16, height: 3, borderRadius: 2, backgroundColor: colors.accentPrimary }} />
              <Txt style={{ fontSize: 12, color: colors.textSecondary }}>{displayName}</Txt>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: colors.intensity[1], opacity: 0.7 }} />
              <Txt style={{ fontSize: 12, color: colors.textSecondary }}>{m.band}</Txt>
            </View>
          </View>
        </Card>

        {isMeasure ? (
          <MeasureTiles weight={latestW} height={latestH} dW={deltaW} dH={deltaH} />
        ) : null}

        {isMeasure && insight ? (
          <View style={{ marginBottom: 24 }}>
            <BongInsight
              label={`BỐNG NHẬN THẤY · TỪ ${logs.measurements.length} LẦN ĐO`}
              quote={insight}
              source="Theo chuẩn tăng trưởng WHO"
              onPress={() => ctx.go('library')}
            />
          </View>
        ) : null}

        {/* NHẬT KÝ theo tab */}
        <View style={{ marginBottom: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, paddingHorizontal: 2 }}>
            <Txt serif style={{ fontSize: 22, color: colors.textPrimary }}>
              {isMeasure ? 'Các lần đo' : `Nhật ký ${LOG_TITLE[metric]}`}
            </Txt>
            <ButtonText onPress={() => ctx.go('history')} style={{ padding: 0 }}>Xem tất cả</ButtonText>
          </View>
          {dailyLog ? (
            dailyLog.length ? (
              dailyLog.map((g, gi) => (
                <View key={gi} style={{ marginBottom: 12 }}>
                  <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.textMuted, marginHorizontal: 2, marginBottom: 8 }}>{g.date}</Txt>
                  <Card pad={6}>
                    {g.items.map((it, i) => (
                      <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: colors.borderSubtle }}>
                        <ListRow icon={it.icon} title={`${it.label} · ${it.detail}`} right={<Txt style={{ fontSize: 13, color: colors.textMuted, fontWeight: '600' }}>{timeOf(it.at)}</Txt>} />
                      </View>
                    ))}
                  </Card>
                </View>
              ))
            ) : (
              <Card pad={10}>
                <EmptyState
                  size="sm"
                  emotion="snug"
                  onesie="cream"
                  heading="Chưa có ghi chép hôm nay"
                  helper="Cứ thong thả mama 💛 Một chạm là ghi xong."
                  action={<ButtonSecondary onPress={() => ctx.openSheet('quicklog')}>＋ Ghi nhanh</ButtonSecondary>}
                />
              </Card>
            )
          ) : (
            <Card pad={0} style={{ paddingHorizontal: 16 }}>
              {MEASURE_LOG.map((r, i) => (
                <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: colors.borderSubtle }}>
                  <RowV2
                    leading={<IconTile name="growth" bg={colors.activity.growth.bg} fg={colors.activity.growth.fg} />}
                    title={r.label}
                    sub={r.date}
                    chevron
                  />
                </View>
              ))}
            </Card>
          )}
        </View>
      </View>
      <View style={{ paddingHorizontal: 20, gap: 24 }}>
        <Card pad={0} style={{ paddingHorizontal: 16 }}>
          <RowV2
            leading={<IconTile name="sparkle" bg={colors.aiTonal} fg={colors.ai} />}
            title="Thư viện cho mama"
            sub={`Bài viết theo đúng tuổi của ${displayName}`}
            chevron
            onPress={() => ctx.go('library')}
          />
        </Card>
        <ButtonPrimary onPress={() => (isMeasure ? ctx.go('measure') : ctx.openSheet('quicklog'))}>
          {isMeasure ? '+ Thêm lần đo' : '+ Ghi nhanh'}
        </ButtonPrimary>
      </View>
    </ScrollView>
  );
}

/* ---- SCREEN 6 Add Measurement ---- */
function Petal({ index }: { index: number }) {
  const { colors } = useTheme();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: 1000 + (index % 5) * 200,
      delay: index * 50,
      useNativeDriver: true,
    }).start();
  }, [t, index]);
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [-10, 720] });
  const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${index % 2 ? 360 : -360}deg`] });
  const opacity = t.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] });
  const petalColors = [colors.warning, colors.accentPrimary, colors.success];
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: `${(index * 7 + 5) % 95}%`,
        top: 0,
        transform: [{ translateY }, { rotate }],
        opacity,
      }}
    >
      <Flower size={14 + (index % 3) * 6} color={petalColors[index % 3]} />
    </Animated.View>
  );
}

export function MeasureScreen() {
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const logs = useLogs();
  const { state: st, baby } = useBaby();

  /* D2 asks for one measurement at a time. A mother holding a baby has
     one hand: a stepper she can thumb beats three keyboard fields, and
     the number stays tappable for the exact figure off a scale. */
  type Metric = 'weight' | 'height' | 'head';
  const METRICS: { id: Metric; label: string; unit: string; step: number; dp: number }[] = [
    { id: 'weight', label: 'Cân nặng', unit: 'kg', step: 0.1, dp: 2 },
    { id: 'height', label: 'Chiều cao', unit: 'cm', step: 0.5, dp: 1 },
    { id: 'head', label: 'Vòng đầu', unit: 'cm', step: 0.1, dp: 1 },
  ];
  const [metric, setMetric] = useState<Metric>('weight');
  const M = METRICS.find(m => m.id === metric)!;

  const sex = sexOf(baby?.gender);
  const whoKey = metric === 'head' ? 'height' : metric;
  const med = whoAt(whoKey as 'weight' | 'height', sex, st.ageMonths).med;

  const prev = logs.measurements.find(m => m[metric] != null);
  const prevVal = prev?.[metric] as number | undefined;

  /** Each metric keeps its own value, so switching chips loses nothing. */
  const [vals, setVals] = useState<Record<Metric, string>>({ weight: '', height: '', head: '' });
  const [place, setPlace] = useState('Ở nhà');
  const [note, setNote] = useState('');
  const [petals, setPetals] = useState(false);

  const num = (v: string) => {
    const n = parseFloat(v.replace(',', '.'));
    return isFinite(n) && n > 0 ? n : undefined;
  };
  /* The starting figure: her last one, else the WHO median for this
     baby's age and sex - head circumference included, now that the LMS
     tables carry it. Falls back to the band median, then to 40 cm, for
     a baby whose sex we were not told. */
  const shown =
    num(vals[metric]) ?? prevVal ?? whoMedian(metric, sex, st.ageMonthsFrac) ?? (metric === 'head' ? 40 : med);
  const setShown = (n: number) =>
    setVals(v => ({ ...v, [metric]: String(Math.max(0, Number(n.toFixed(M.dp)))) }));

  /* Only a figure she stands behind gets saved. The stepper starts from
     the WHO median when she has no history, and the old code counted that
     starting figure as entered: tapping Lưu without touching anything
     wrote the median down as her baby's real weight, and the verdict then
     read it back as "in the normal range". Agreeing with her OWN last
     measurement still counts, since that is a real reading. */
  const touched = num(vals[metric]) != null || prevVal != null;
  const entered = {
    weight: num(vals.weight),
    height: num(vals.height),
    head: num(vals.head),
    ...(touched ? { [metric]: Number(shown.toFixed(M.dp)) } : null),
  } as { weight?: number; height?: number; head?: number };
  const canSave = Object.values(entered).some((v) => typeof v === 'number' && v > 0);

  /* "Lần trước: 5,7 kg ngày 20/10 · +540 g" - the change is what a
     mother came for, so it is spelled out rather than left to subtract. */
  const delta = prevVal != null ? shown - prevVal : null;
  const deltaLabel =
    delta == null || Math.abs(delta) < 0.001
      ? null
      : metric === 'weight'
        ? `${delta > 0 ? '+' : '−'}${Math.round(Math.abs(delta) * 1000)} g`
        : `${delta > 0 ? '+' : '−'}${vn(Math.abs(delta), 1)} cm`;

  const save = () => {
    if (!canSave) {
      ctx.toast('Mama nhập ít nhất một số đo nhé 💛');
      return;
    }
    setPetals(true);
    logs
      .addMeasurement({ ...entered, place, note: note.trim() || undefined })
      .then(() => {
        const v = growthVerdict('weight', sex, st.ageMonths, entered.weight ?? null);
        setTimeout(() => {
          ctx.back();
          ctx.toast(entered.weight != null ? `Đã lưu. ${v.text}` : 'Đã lưu số đo mới 💚');
        }, 900);
      })
      .catch(() => {
        setPetals(false);
        ctx.toast('Chưa lưu được. Mama thử lại giúp mình nhé 💛');
      });
  };

  const field = {
    flex: 1,
    borderRadius: radii.md,
    backgroundColor: colors.bgElevated,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 3,
  };

  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <AppBar title="Thêm lần đo" onBack={ctx.back} />
      {petals ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20 }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <Petal key={i} index={i} />
          ))}
        </View>
      ) : null}
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 44, gap: 16 }}>
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 4 }}>
          {METRICS.map(m => (
            <View key={m.id} style={{ flex: 1 }}>
              <ChipV2 label={m.label} selected={metric === m.id} onPress={() => setMetric(m.id)} />
            </View>
          ))}
        </View>

        <View
          style={[
            { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.bgElevated, borderRadius: radii.xl, paddingVertical: 20, paddingHorizontal: 16 },
            shadows.card,
          ]}
        >
          <StepBtn icon="−" onPress={() => setShown(shown - M.step)} />
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6 }}>
            <Txt style={{ fontSize: 42, fontWeight: '700', letterSpacing: -1, color: colors.textPrimary }}>
              {vn(shown, M.dp)}
            </Txt>
            <Txt style={{ fontSize: 17, fontWeight: '600', color: colors.textSecondary }}>{M.unit}</Txt>
          </View>
          <StepBtn icon="+" onPress={() => setShown(shown + M.step)} />
        </View>

        <Txt style={{ fontSize: 13, textAlign: 'center', color: colors.textSecondary }}>
          {prev && prevVal != null
            ? `Lần trước: ${vn(prevVal, M.dp)} ${M.unit} ngày ${dateOf(prev.at)}${deltaLabel ? ` · ${deltaLabel}` : ''}`
            : 'Chưa có lần đo nào trước đó'}
        </Txt>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={field}>
            <Txt style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>Ngày đo</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ic name="cal" size={17} color={colors.iconSecondary} />
              <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>Hôm nay</Txt>
            </View>
          </View>
          <Pressable
            onPress={() => setPlace(p => (p === 'Ở nhà' ? 'Phòng khám' : 'Ở nhà'))}
            accessibilityRole="button"
            style={field}
          >
            <Txt style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>Ở đâu</Txt>
            <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{place}</Txt>
          </Pressable>
        </View>

        <Input label="Ghi chú" value={note} onChange={setNote} placeholder="vd: sau khi tắm, không mặc đồ" />

        <ButtonPrimary disabled={!canSave} onPress={save}>Lưu lần đo</ButtonPrimary>
      </ScrollView>
    </View>
  );
}

/** The round − / + of D2's stepper. */
function StepBtn({ icon, onPress }: { icon: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={icon === '+' ? 'Tăng' : 'Giảm'}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.bgSunken,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Txt style={{ fontSize: 24, fontWeight: '600', color: colors.textPrimary, lineHeight: 28 }}>{icon}</Txt>
    </Pressable>
  );
}

/* ---- SCREEN 7 Log History ---- */
export function HistoryScreen() {
  const { colors } = useTheme();
  const ctx = useApp();
  const logs = useLogs();
  const [filter, setFilter] = useState('all');
  const chips: [string, string][] = [
    ['all', 'Tất cả'],
    ['feed', 'Cữ ăn'],
    ['sleep', 'Giấc ngủ'],
    ['diaper', 'Tã'],
    ['mood', 'Cảm xúc'],
  ];
  const groups = (ctx.empty ? [] : logs.history).map((g) => ({ ...g, items: g.items.filter((it) => filter === 'all' || it.type === filter) })).filter((g) => g.items.length);
  return (
    <View style={{ flex: 1 }}>
      <AppBar title="Nhật ký của bé" onBack={ctx.back} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingBottom: 14 }} style={{ flexGrow: 0 }}>
        {chips.map(([id, label]) => (
          <Chip key={id} active={filter === id} onPress={() => setFilter(id)}>{label}</Chip>
        ))}
      </ScrollView>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {groups.length === 0 ? (
          <EmptyState emotion="snug" onesie="cream" heading="Chưa có ghi chép nào" helper="Cứ thong thả mama 💛 Mọi khoảnh khắc sẽ được lưu ở đây." />
        ) : (
          groups.map((g, gi) => (
            <View key={gi} style={{ marginBottom: 24 }}>
              <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.textMuted, marginTop: 4, marginBottom: 8, marginHorizontal: 2, letterSpacing: 0.3 }}>{g.date}</Txt>
              <Card pad={6}>
                {g.items.map((it, i) => (
                  <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: colors.borderSubtle }}>
                    <ListRow icon={it.icon} title={`${it.label} · ${it.detail}`} right={<Txt style={{ fontSize: 13, color: colors.textMuted, fontWeight: '600' }}>{timeOf(it.at)}</Txt>} />
                  </View>
                ))}
              </Card>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

/* ---- SCREEN 8 Library ---- */
function resolveColorKey(colors: ReturnType<typeof useTheme>['colors'], key: string): string {
  switch (key) {
    case 'intensity1':
      return colors.intensity[1];
    case 'intensity2':
      return colors.intensity[2];
    case 'intensity3':
      return colors.intensity[3];
    case 'intensity4':
      return colors.intensity[4];
    case 'intensity5':
      return colors.intensity[5];
    case 'accentSoftBg':
      return colors.accentSoftBg;
    default:
      return colors.bgSunken;
  }
}

interface Article {
  /** The topic as the list names it; "Giấc ngủ", not "LEAP 4". */
  tag: string;
  title: string;
  mins: number;
  locked: boolean;
}

const FEATURED = { tag: 'LEAP 4', title: 'Vì sao bé bám mẹ hơn trong Leap 4', mins: 5 };

/** D3's filters are the topics a mother looks by, not the ways the app
 *  could sort. 'Tất cả' first, then the topics that have articles. */
const LIB_TOPICS = ['Tất cả', 'Giấc ngủ', 'Ăn uống', 'Leap', 'Gắn kết', 'Lớn khôn'] as const;

export function LibraryScreen() {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const { state: st } = useBaby();
  const [tab, setTab] = useState<string>('Tất cả');
  const [art, setArt] = useState<Article | null>(null);
  const openArt = (a: { tag: string; topic?: string; title: string; mins: number }, locked: boolean) =>
    setArt({ tag: a.topic ?? a.tag, title: a.title, mins: a.mins, locked });
  const shown = D.LIBRARY.filter(a => tab === 'Tất cả' || a.topic === tab);
  return (
    <View style={{ flex: 1 }}>
      <AppBar title="Thư viện" onBack={ctx.back} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {/* D3's hero is a soft card with Bống looking out of it, not a
            block of coral: the library is a calm place, and the article
            titles have to stay the loudest thing on the screen. */}
        <Pressable
          onPress={() => openArt(FEATURED, false)}
          style={{ borderRadius: radii.xl, overflow: 'hidden', backgroundColor: colors.bgAccentSoft, padding: 20, marginBottom: 20 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.textBrand }}>Nổi bật · Leap {st.leap.n}</Txt>
              <Txt serif style={{ fontSize: 22, color: colors.textPrimary, marginTop: 8, lineHeight: 29 }}>{FEATURED.title}</Txt>
              <Txt style={{ fontSize: 13, color: colors.textSecondary, marginTop: 10 }}>{FEATURED.mins} phút đọc</Txt>
            </View>
            <BongFace emotion="curious" size={64} />
          </View>
        </Pressable>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ flexGrow: 0, marginBottom: 20 }}>
          {LIB_TOPICS.map(t => (
            <ChipV2 key={t} label={t} selected={tab === t} onPress={() => setTab(t)} />
          ))}
        </ScrollView>

        {shown.length === 0 ? (
          <EmptyState size="sm" emotion="happy" onesie="sage" heading="Chưa có bài nào ở mục này" helper="Mình đang viết thêm, mama quay lại sau nhé." />
        ) : (
          /* One card holding rows, as the frame draws it: a list of
             articles reads as a list, not as five separate objects. */
          <Card pad={6}>
            {shown.map(a => {
              const locked = D.LIBRARY.indexOf(a) >= 3 && !ctx.premium;
              return (
                <RowV2
                  key={a.title}
                  leading={
                    <IconTile
                      name={a.icon}
                      bg={a.tint === 'ai' ? colors.aiTonal : colors.activity[a.tint].bg}
                      fg={a.tint === 'ai' ? colors.ai : colors.activity[a.tint].fg}
                    />
                  }
                  title={a.title}
                  sub={`${a.topic} · ${a.mins} phút${locked ? ' · Premium' : ''}`}
                  trailing={<Ic name={locked ? 'lock' : 'chevron'} size={18} color={colors.textMuted} />}
                  onPress={() => openArt(a, locked)}
                />
              );
            })}
          </Card>
        )}
      </ScrollView>

      {/* ---- Article reader sheet ---- */}
      {/* D4 keeps the title inside the article rather than in a sheet
          header, with the topic and the length as a tag beneath it. */}
      <Sheet open={!!art} onClose={() => setArt(null)} height="82%">
        {art ? (
          <View style={{ gap: 14, paddingTop: 4 }}>
            <Txt serif style={{ fontSize: 22, lineHeight: 30, color: colors.textPrimary }}>{art.title}</Txt>
            <View style={{ alignSelf: 'flex-start' }}>
              <Tag label={`${art.tag} · ${art.mins} phút đọc`} bg={colors.aiTonal} fg={colors.textAi} />
            </View>
            <Txt style={{ fontSize: 14.5, lineHeight: 25, color: colors.textPrimary }}>
              Tuần này, não bé đang mở ra một cách nhìn thế giới hoàn toàn mới. Những điều quen thuộc bỗng trở nên lạ lẫm, và người con thấy an toàn lúc này là mẹ.
            </Txt>
            <Txt style={{ fontSize: 14.5, lineHeight: 25, color: colors.textPrimary }}>
              Đó là lý do bé bám mẹ hơn, khóc khi mẹ rời phòng, và đòi bế nhiều hơn hẳn. Đó chưa phải thói quen xấu. Một bộ não đang lớn nhanh như vậy thì cần mẹ thật.
            </Txt>
            {art.locked ? (
              <>
                {/* The frame shows the next paragraph starting and fading:
                    a wall is easier to accept when you can see what is
                    behind it. */}
                <Txt style={{ fontSize: 14.5, lineHeight: 25, color: colors.textMuted }}>
                  Ví dụ: lắc xúc xắc → dừng lại → đưa cho bé. Lặp lại vài lần và để ý xem con có…
                </Txt>
                <Card pad={16} style={{ backgroundColor: colors.bgAccentSoft, borderWidth: 1, borderColor: colors.accentPrimary }}>
                <Txt style={{ fontSize: 14, lineHeight: 22, color: colors.textPrimary, marginBottom: 12 }}>
                  Đọc đầy đủ bài này và toàn bộ thư viện với Muby Premium {formatVnd(PREMIUM_PRICE)} trọn đời 💛
                </Txt>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <ButtonPrimary
                    full={false}
                    onPress={() => {
                      setArt(null);
                      ctx.openPaywall('Mở khóa toàn bộ thư viện');
                    }}
                    style={{ flex: 1, minHeight: 48 }}
                  >
                    Mở khóa
                  </ButtonPrimary>
                  <ButtonSecondary full={false} onPress={() => setArt(null)} style={{ flex: 1, minHeight: 48 }}>
                    Để sau
                  </ButtonSecondary>
                </View>
                </Card>
              </>
            ) : (
              <>
                <Txt style={{ fontSize: 14.5, lineHeight: 25, color: colors.textPrimary }}>
                  Điều mẹ có thể làm: giữ nhịp sinh hoạt quen thuộc, ôm con nhiều hơn, và nhớ rằng giai đoạn này sẽ qua. Sau mỗi leap, bé lại biết thêm một kỹ năng mới, và nụ cười của con sẽ cho mẹ biết ngay.
                </Txt>
                <Banner icon="💛" tone="soft">
                  Mẹo nhỏ: đọc xong bài này, thử ôm con thêm 5 phút trước giờ ngủ, cả hai mẹ con đều sẽ dễ chịu hơn.
                </Banner>
              </>
            )}
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}


/* ---------- chart data builders ---------- */

const DAY_MS = 86400000;
const AVG_MONTH_MS = 30.4375 * DAY_MS;

/** Count of one log type per day for the last 7 days, oldest first. */
function lastSevenDays(all: { type: string; at: number }[], type: string): number[] {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const out: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const from = start - i * DAY_MS;
    out.push(all.filter((l) => l.type === type && l.at >= from && l.at < from + DAY_MS).length);
  }
  return out;
}

interface BuildArgs {
  sex: ReturnType<typeof sexOf>;
  ageMonths: number;
  dobMs: number | null;
  measurements: { at: number; weight?: number; height?: number }[];
  dailyCounts: (type: string) => number[];
  lo: number;
  hi: number;
}

/** Pad a [min,max] pair so the band and the baby's line both sit inside. */
function padded(values: number[], fallback: [number, number]): { min: number; max: number } {
  const vals = values.filter((v) => isFinite(v));
  if (!vals.length) return { min: fallback[0], max: fallback[1] };
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = Math.max((hi - lo) * 0.15, hi * 0.05, 0.5);
  return { min: lo - pad, max: hi + pad };
}

function buildSet(metric: Metric, a: BuildArgs): MetricSet {
  if (metric === 'weight' || metric === 'height') {
    const span = Math.max(3, Math.ceil(a.ageMonths));
    const band = whoSeries(metric, a.sex, 0, span, 7);
    const key = metric === 'weight' ? 'weight' : 'height';
    const userPts = a.measurements
      .filter((r) => r[key] != null)
      .map((r) => ({
        t: a.dobMs ? Math.max(0, (r.at - a.dobMs) / AVG_MONTH_MS) / span : 1,
        v: r[key] as number,
      }))
      .sort((x, y) => x.t - y.t);
    const { min, max } = padded(
      [...band.lo, ...band.hi, ...userPts.map((p) => p.v)],
      metric === 'weight' ? [2.5, 15] : [45, 95]
    );
    return { lo: band.lo, hi: band.hi, userPts, unit: metric === 'weight' ? 'kg' : 'cm', min, max };
  }

  const counts = a.dailyCounts(metric);
  const lo = new Array(7).fill(a.lo);
  const hi = new Array(7).fill(a.hi);
  const userPts = counts.map((v, i) => ({ t: i / 6, v }));
  const { min, max } = padded([...lo, ...hi, ...counts, 0], [0, 12]);
  const unit = metric === 'feed' ? 'cữ/ngày' : metric === 'sleep' ? 'giấc/ngày' : 'tã/ngày';
  return { lo, hi, userPts, unit, min, max };
}
