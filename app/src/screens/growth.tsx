/* ============================================================
   SCREEN 5 Growth · 6 Add Measurement · 7 Log History · 8 Library
   Ported from project/screens/growth.jsx to React Native.
   ============================================================ */
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Polyline } from 'react-native-svg';
import {
  AppBar,
  DateField,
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
  Ic,
  Input,
  ListRow,
  useNavClearance,
  Sheet,
} from '../components';
import { Article, featured, library, readArticle, topics, topicStyle } from '../data/library';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { dayLabel, timeOf, useLogs } from '../state/LogContext';
import { growthVerdict, percentileAt, sexOf, whoSeries } from '../data/who';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { measureUnits } from '../data/measureUnits';
import { parseDobInput } from '../data/leapEngine';
import { Action, Copy, Heading, Link, Picture, Row, sceneFor, useWonder, WonderPage } from '../components/Wonder';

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
      {n > 0 && (
        <>
          <Polygon points={`${bandTop} ${bandBot}`} fill={colors.successSoft} opacity={0.9} />
          <Polyline points={d.hi.map((v, i) => `${xs(i, n)},${ys(v)}`).join(' ')} fill="none" stroke={colors.success} strokeWidth={1.5} opacity={0.5} />
          <Polyline points={d.lo.map((v, i) => `${xs(i, n)},${ys(v)}`).join(' ')} fill="none" stroke={colors.success} strokeWidth={1.5} opacity={0.5} />
        </>
      )}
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
  weight: { heading: 'Chưa có số đo nào', helper: 'Nhập số đo và ngày đo để xem biểu đồ.', cta: '+ Thêm số đo đầu tiên', measure: true },
  height: { heading: 'Chưa có số đo nào', helper: 'Nhập số đo và ngày đo để xem biểu đồ.', cta: '+ Thêm số đo đầu tiên', measure: true },
  feed: { heading: 'Chưa có cữ ăn nào', helper: 'Ghi giờ bé ăn và lượng sữa hoặc thời gian bú.', cta: '+ Ghi cữ ăn' },
  sleep: { heading: 'Chưa có giấc ngủ nào', helper: 'Ghi giờ bé ngủ và thời lượng mỗi giấc.', cta: '+ Ghi giấc ngủ' },
  diaper: { heading: 'Chưa có lần thay tã nào', helper: 'Chọn tã ướt, tã bẩn hoặc cả hai khi thay tã.', cta: '+ Ghi tã' },
};

function LogIcon({ type }: { type: import('../state/LogContext').LogType }) {
  const c = useWonder();
  const icons = {
    feed: 'bottle',
    sleep: 'moon',
    diaper: 'diaper',
    mood: 'heart',
    soothe: 'music',
    milestone: 'sparkle',
  } as const;
  return <Ic name={icons[type] ?? 'heart'} size={22} color={c.violet} />;
}

function GrowthHeader() {
  const { colors } = useTheme();
  const { state: st, displayName } = useBaby();
  return (
    <View style={{ marginBottom: 16 }}>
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
  const units = measureUnits(useApp().imperial);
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
      {tile('growth', 'Cân nặng', weight != null ? units.format('weight', weight) : 'Chưa đo', dW == null ? null : units.display('weight', dW), units.label('weight'))}
      {tile('growth', 'Chiều cao', height != null ? units.format('height', height) : 'Chưa đo', dH == null ? null : units.display('height', dH), units.label('height'))}
    </View>
  );
}

export function MeasuresOverview() {
  const ctx = useApp();
  const logs = useLogs();
  const { displayName } = useBaby();
  const units = measureUnits(ctx.imperial);
  const latest = logs.latestMeasurement;
  const c = useWonder();
  const article = library.findIndex(a => a.topic === 'Lớn khôn');
  return (
    <WonderPage
      title="Số đo của bé"
      sky="#D9EFE4"
      hero={
        <View style={{ alignItems: 'center', gap: 5, paddingBottom: 16 }}>
          <Picture index={2} size={145} />
          <Heading center>{displayName}</Heading>
          {latest && <Copy small>Lần đo ngày {dateOf(latest.at)}</Copy>}
        </View>
      }
    >
      {logs.error ? (
        <Action onPress={logs.reload}>Thử tải lại số đo</Action>
      ) : (
        <>
          {measures.map(([key, label], i) => {
            const entry = logs.latestEntryOf(key);
            const value = entry ? units.format(key, entry.value) : 'Chưa đo';
            const sub = entry && latest?.at !== entry.at ? value + ' · ' + dateOf(entry.at) : value;
            return (
              <Row
                key={key}
                icon="growth"
                title={label}
                sub={sub}
                tint={[c.peach, c.mint, c.lilac][i]}
                onPress={() => ctx.go('chart', undefined, i)}
              />
            );
          })}
          <Row
            icon="sparkle"
            title="Cách đọc biểu đồ"
            sub="Xem bài trong Thư viện"
            onPress={() => ctx.go('library', undefined, article)}
          />
          <Action onPress={() => ctx.go('measure')}>Thêm số đo</Action>
        </>
      )}
    </WonderPage>
  );
}

export function GrowthScreen({ initialMetric }: { initialMetric?: Metric } = {}) {
  const navClearance = useNavClearance();
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const [metric, setMetric] = useState<Metric>(initialMetric || 'weight');
  const { state: st, baby, displayName } = useBaby();
  const logs = useLogs();
  const isMeasure = metric === 'weight' || metric === 'height';
  const sex = sexOf(baby?.gender);

  const units = measureUnits(ctx.imperial);
  const MEASURE_LOG = logs.measurements.map((r) => ({
    date: dayLabel(r.at),
    label: [
      r.weight != null ? units.format('weight', r.weight) : null,
      r.height != null ? units.format('height', r.height) : null,
      r.head != null ? units.format('head', r.head) + ' vòng đầu' : null,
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

  const stat = metric === 'weight' || metric === 'height' ? null : {
    feed: { icon: '🍼', label: 'Cữ ăn hôm nay', value: `${logs.todayCount('feed')} cữ` },
    sleep: { icon: '🌙', label: 'Giấc ngủ hôm nay', value: `${logs.todayCount('sleep')} giấc` },
    diaper: { icon: '💧', label: 'Thay tã hôm nay', value: `${logs.todayCount('diaper')} lần` },
  }[metric];
  const m = metric === 'height'
    ? { latest: latestH != null ? units.format('height', latestH) : 'Chưa đo', sub: hV.text }
    : { latest: latestW != null ? units.format('weight', latestW) : 'Chưa đo', sub: wV.text };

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
  const lastMeasuredAt = staleEntry?.at;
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

  const compareKey = metric === 'height' ? 'height' : 'weight';
  const comparison = logs.measurements.filter(r => r[compareKey] != null);
  const insight = comparison.length >= 2
    ? `Mỗi chấm là một lần đo. So các chấm theo ngày để biết ${metric === 'height' ? 'chiều cao' : 'cân nặng'} của ${displayName} thay đổi ra sao.`
    : null;
  const dailyLog = !isMeasure
    ? logs.history
        .map((g) => ({ date: g.date, items: g.items.filter((it) => it.type === metric) }))
        .filter((g) => g.items.length)
    : null;

  const chartSet = buildSet(metric, {
    sex,
    ageMonths: st.ageMonthsFrac,
    dobMs: baby?.dob ? new Date(baby.dob).getTime() : null,
    measurements: logs.measurements,
    dailyCounts: (type) => lastSevenDays(logs.logs, type),
  });

  const noData = isMeasure
    ? !logs.measurements.some((r) => (metric === 'weight' ? r.weight != null : r.height != null))
    : !logs.logs.some((l) => l.type === metric);

  if (ctx.route.item===2) return <ScrollView contentContainerStyle={{padding:20,gap:15}}>
    <Heading>Vòng đầu</Heading>
    {logs.measurements.filter(m=>m.head!=null).map(m=><ListRow key={m.id} title={units.format('head',m.head!)} sub={dayLabel(m.at)}/>)}
    {!logs.latestEntryOf('head') && <Copy>Chưa có lần đo vòng đầu nào.</Copy>}
    <Action onPress={()=>ctx.go('measure')}>Thêm số đo</Action>
  </ScrollView>;

  if (ctx.empty || noData) {
    const em = EMPTY_META[metric];
    return (
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: navClearance }}>
        <View style={{ paddingTop: 6, paddingHorizontal: 20 }}>
          <GrowthHeader />
          <MetricChips metric={metric} onPick={setMetric} />
          <EmptyState emotion="curious" onesie="sage" heading={em.heading} helper={em.helper} />
          <ButtonPrimary onPress={() => (em.measure ? ctx.go('measure') : ctx.openSheet('quicklog'))}>{em.cta}</ButtonPrimary>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: navClearance }}>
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
            </View>
            <Txt style={{ marginTop: 12, fontSize: 13, color: colors.textSecondary }}>
              Chỉ tính những lần mẹ đã ghi trong ngày.
            </Txt>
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
              {metric === 'height' ? 'Chiều cao' : 'Cân nặng'} của {displayName}
            </Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 }}>
              <Txt style={{ fontSize: 40, fontWeight: '600', letterSpacing: -0.8, color: colors.textPrimary }}>
                {m.latest}
              </Txt>
            </View>
            <Txt style={{ fontSize: 14, lineHeight: 22, color: colors.textSecondary }}>{m.sub}</Txt>
            {pct ? (
              <Txt style={{ fontSize: 13, color: colors.textMuted }}>
                Khoảng {pct.p} trong 100 bé cùng tuổi và giới có {metric === 'weight' ? 'cân nặng' : 'chiều cao'} thấp hơn mức này.
              </Txt>
            ) : null}
            {/* Both lines above describe the day of the last measurement, not
                today. Say so, or she reads an old number as current. */}
            {isStale ? (
              <Txt style={{ fontSize: 13, lineHeight: 20, color: colors.textSecondary }}>
                Đã hơn 6 tuần từ lần đo này. Chọn Thêm lần đo để cập nhật.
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
              <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textBrand }}>Xem nhật ký</Txt>
            </Pressable>
          </View>
          <GrowthChart set={chartSet} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, paddingHorizontal: 2 }}>
            <Txt style={{ fontSize: 11.5, color: colors.textMuted }}>{isMeasure ? 'Mới sinh' : '6 ngày trước'}</Txt>
            <Txt style={{ fontSize: 11.5, color: colors.textMuted }}>{isMeasure ? `Hiện tại · ${st.ageLabel}` : 'Hôm nay'}</Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 16, height: 3, borderRadius: 2, backgroundColor: colors.accentPrimary }} />
              <Txt style={{ fontSize: 12, color: colors.textSecondary }}>{displayName}</Txt>
            </View>
            {chartSet.hi.length > 0 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: colors.intensity[1], opacity: 0.7 }} />
                <Txt style={{ fontSize: 12, color: colors.textSecondary }}>Khoảng tham khảo WHO</Txt>
              </View>
            )}
          </View>
        </Card>

        {isMeasure ? (
          <MeasureTiles weight={latestW} height={latestH} dW={deltaW} dH={deltaH} />
        ) : null}

        {isMeasure && insight ? (
          <View style={{ marginBottom: 24 }}>
            <BongInsight
              label="CÁCH ĐỌC BIỂU ĐỒ"
              quote={insight}
              source="Từ nhật ký của bé" action="Thư viện"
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
            {!isMeasure && <ButtonText onPress={() => ctx.go('history')} style={{ padding: 0 }}>Xem tất cả</ButtonText>}
          </View>
          {dailyLog ? (
            dailyLog.length ? (
              dailyLog.map((g, gi) => (
                <View key={gi} style={{ marginBottom: 12 }}>
                  <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.textMuted, marginHorizontal: 2, marginBottom: 8 }}>{g.date}</Txt>
                  <Card pad={6}>
                    {g.items.map((it, i) => (
                      <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: colors.borderSubtle }}>
                        <ListRow icon={<LogIcon type={it.type}/>} title={`${it.label} · ${it.detail}`} right={<Txt style={{ fontSize: 13, color: colors.textMuted, fontWeight: '600' }}>{timeOf(it.at)}</Txt>} />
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
                  helper="Chọn Ghi nhanh để thêm vào nhật ký."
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
            title="Thư viện"
            sub={'Bài theo Leap và chủ đề'}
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
const measures = [
  ['weight', 'Cân nặng'],
  ['height', 'Chiều cao'],
  ['head', 'Vòng đầu'],
] as const;

export function MeasureScreen() {
  const ctx = useApp();
  const { baby } = useBaby();
  const logs = useLogs();
  const units = measureUnits(ctx.imperial);
  const [values, setValues] = useState({ weight: '', height: '', head: '' });
  const [place, setPlace] = useState('Ở nhà');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState(() => todayVN());
  const iso = parseDobInput(date);
  const valid = iso && (!baby?.dob || iso >= baby.dob);
  const entered = {
    weight: units.parse('weight', values.weight),
    height: units.parse('height', values.height),
    head: units.parse('head', values.head),
  };
  const invalid = (key: keyof typeof values) => !!values[key] && entered[key] == null;
  const canSave = valid && !busy && measures.some(([key]) => entered[key] != null)
    && !measures.some(([key]) => invalid(key));

  async function save() {
    if (!canSave) return;
    setBusy(true);
    try {
      const now = new Date();
      const at = new Date(iso + 'T00:00:00');
      at.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
      await logs.addMeasurement({ ...entered, at: at.getTime(), place, note: note.trim() || undefined });
      ctx.back();
      ctx.toast('Đã lưu số đo mới.');
    } catch {
      setBusy(false);
      ctx.toast('Chưa lưu được số đo. Hãy thử lại.');
    }
  }

  return <WonderPage title="Thêm số đo" sky="#D6F3E6" gap={16}>
    <DateField label="Ngày đo" value={date} onChange={setDate} maxDate={new Date()}
      minDate={baby?.dob ? new Date(baby.dob + 'T00:00:00') : undefined}
      error={valid ? undefined : 'Chọn ngày từ khi bé sinh đến hôm nay.'}/>
    {measures.map(([key, label]) => {
      const previous = logs.measurements.find(m => m[key] != null);
      return <Input key={key} type="decimal" label={label} value={values[key]}
        placeholder="Nhập số đo" rightSlot={<Copy>{units.label(key)}</Copy>}
        onChange={v => setValues(old => ({ ...old, [key]: v }))}
        error={invalid(key) ? 'Nhập số lớn hơn 0, tối đa 2 chữ số sau dấu phẩy.' : undefined}
        hint={previous ? 'Lần gần nhất · ' + units.format(key, previous[key]!) + ' ngày ' + dateOf(previous.at) : undefined}/>;
    })}
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {['Ở nhà', 'Phòng khám'].map(p => <ChipV2 key={p} label={p} selected={place === p} onPress={()=>setPlace(p)}/>)}
    </View>
    <Input label="Ghi chú" value={note} onChange={setNote} placeholder="Không bắt buộc"/>
    <Action disabled={!canSave} onPress={save}>{busy ? 'Đang lưu…' : 'Lưu số đo'}</Action>
  </WonderPage>;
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
  const [day, setDay] = useState<number | null>(null);
  const c = useWonder();
  const days = Array.from({length:7}, (_,i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return d;
  });
  const groups = (ctx.empty ? [] : logs.history).map((g) => ({ ...g, items: g.items.filter((it) => (filter === 'all' || it.type === filter) && (day==null || new Date(it.at).toDateString() === days[day].toDateString())) })).filter((g) => g.items.length);
  return (
    <View style={{ flex: 1 }}>
      <AppBar title="Nhật ký của bé" onBack={ctx.back} />
      <View style={{paddingHorizontal:18,gap:8,paddingBottom:16}}>
        <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
          <Heading size={19}>7 ngày qua</Heading>
          <ButtonText onPress={()=>setDay(null)}>Tất cả ngày</ButtonText>
        </View>
        <View style={{flexDirection:'row',gap:4}}>
          {days.map((d,i)=><Pressable key={i} accessibilityRole="button" accessibilityState={{selected:day===i}}
            style={{flex:1,borderRadius:17,alignItems:'center',backgroundColor:i===day?c.pink:c.mint,paddingVertical:10}}
            onPress={()=>setDay(i===day?null:i)}>
            <Copy small>{['CN','T2','T3','T4','T5','T6','T7'][d.getDay()]}</Copy>
            <Heading size={17}>{d.getDate()}</Heading>
          </Pressable>)}
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingBottom: 14 }} style={{ flexGrow: 0 }}>
        {chips.map(([id, label]) => (
          <Chip key={id} active={filter === id} onPress={() => setFilter(id)}>{label}</Chip>
        ))}
      </ScrollView>
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        {groups.length === 0 ? (
          <EmptyState emotion="snug" onesie="cream" heading="Chưa có ghi chép nào" helper="Các lần ghi cữ ăn, giấc ngủ, tã và cảm xúc sẽ hiện ở đây." />
        ) : (
          groups.map((g, gi) => (
            <View key={gi} style={{ marginBottom: 24 }}>
              <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.textMuted, marginTop: 4, marginBottom: 8, marginHorizontal: 2, letterSpacing: 0.3 }}>{g.date}</Txt>
              <Card pad={6}>
                {g.items.map((it, i) => (
                  <View key={i} style={{ borderTopWidth: i ? 1 : 0, borderTopColor: colors.borderSubtle }}>
                    <ListRow icon={<LogIcon type={it.type}/>} title={`${it.label} · ${it.detail}`} right={<Txt style={{ fontSize: 13, color: colors.textMuted, fontWeight: '600' }}>{timeOf(it.at)}</Txt>} />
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
export function LibraryScreen() {
  const { colors } = useTheme();
  const ctx = useApp();
  const { state: st } = useBaby();
  const [tab, setTab] = useState<typeof topics[number]>('Tất cả');
  const [art, setArt] = useState<Article | null>(()=>library[ctx.route.item ?? -1] ?? null);
  const reading = art && readArticle(art, ctx.premium);
  const hero = featured[st.sunny.refLeap.n];
  const c = useWonder();
  const shown = library.filter(a => tab === 'Tất cả' || a.topic === tab);
  return (
    <View style={{ flex: 1 }}>
      <WonderPage title="Thư viện" sky="#FFDECF" hero={
        <Pressable accessibilityRole="button" onPress={() => setArt(hero)} style={{ gap: 6, paddingBottom: 14 }}>
          <Picture index={sceneFor(st.sunny.refLeap.n)} size={174}/>
          <Txt style={{textAlign:'center',fontWeight:'700',fontSize:13,color:c.accent}}>GỢI Ý CHO LEAP {st.sunny.refLeap.n}</Txt>
          <Heading center>{hero.title}</Heading>
          <Copy center small color={c.teal}>Đọc trong 1 phút ›</Copy>
        </Pressable>}>
        <Row icon="book" tint={c.lilac} title="Đọc về cả 10 Leap" onPress={() => ctx.setTab('leap','guide')} />
        <Heading size={21}>Mẹ muốn đọc gì?</Heading>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ flexGrow: 0 }}>
          {topics.map(t => (
            <ChipV2 key={t} label={t} selected={tab === t} onPress={() => setTab(t)} />
          ))}
        </ScrollView>
        {shown.map(a => <Row key={a.title} title={a.title} icon={topicStyle[a.topic].icon}
          sub={a.topic + (a.premium && !ctx.premium ? ' · Premium' : '')} onPress={()=>setArt(a)}/>)}
      </WonderPage>

      {/* ---- Article reader sheet ---- */}
      <Sheet key={art?.title ?? 'closed'} open={!!art} onClose={() => setArt(null)} height="83%" title="Thư viện">
        {art && reading && (
          <View style={{ gap: 14, paddingTop: 4 }}>
            <Txt serif style={{ fontSize: 22, lineHeight: 30 }}>{art.title}</Txt>
            <View style={{ alignSelf: 'flex-start' }}>
              <Tag label={art.topic + ' · 1 phút đọc'} bg={colors.aiTonal} fg={colors.textAi} />
            </View>
            {reading.paragraphs.map((paragraph, i) => (
              <Txt key={i} style={{ fontSize: 15, lineHeight: 24, color: reading.locked && i > 0 ? colors.textSecondary : colors.textPrimary }}>
                {paragraph}
              </Txt>
            ))}
            {!reading.locked && <>
              {art.topic==='Lớn khôn' && <Action onPress={()=>ctx.route.previous?.stack==='growth'?ctx.back():ctx.go('growth')}>Xem số đo của bé</Action>}
              <Link onPress={()=>setArt(null)}>Về Thư viện</Link>
            </>}
            {reading.locked && (
              <Card pad={16} style={{ backgroundColor: colors.bgAccentSoft, borderWidth: 1, borderColor: colors.accentPrimary }}>
                <Txt style={{ fontSize: 14, fontWeight: '600', lineHeight: 22, marginBottom: 12 }}>
                  {ctx.canTry ? 'Dùng thử Premium 7 ngày để đọc trọn bài.' : 'Đọc trọn bài với Muby Premium.'}
                </Txt>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <ButtonPrimary full={false} onPress={() => ctx.openPaywall('Đọc trọn bài “' + art.title + '”', undefined, 'Đọc tiếp bài viết')}
                    style={{ flex: 1.35, minHeight: 48, paddingHorizontal: 8 }}>
                    Xem Premium
                  </ButtonPrimary>
                  <ButtonSecondary full={false} onPress={() => setArt(null)} style={{ flex: 1, minHeight: 48 }}>
                    Để sau
                  </ButtonSecondary>
                </View>
              </Card>
            )}
          </View>
        )}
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
    const span = Math.max(1 / 30, a.ageMonths);
    const band = a.ageMonths <= 24 && a.sex !== 'unknown'
      ? whoSeries(metric, a.sex, 0, span, 7)
      : { lo: [], hi: [] };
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
  const lo: number[] = [], hi: number[] = [];
  const userPts = counts.map((v, i) => ({ t: i / 6, v }));
  const { min, max } = padded([...lo, ...hi, ...counts, 0], [0, 12]);
  const unit = metric === 'feed' ? 'cữ/ngày' : metric === 'sleep' ? 'giấc/ngày' : 'tã/ngày';
  return { lo, hi, userPts, unit, min, max };
}
