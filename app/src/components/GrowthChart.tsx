/* One measure of the baby from birth to 24 months, over the WHO range for
   that sex. Touching the chart names the nearest reading. */
import React, { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { BodyMetric, measureUnits } from '../data/measureUnits';
import { Sex, whoBand, WHO_MAX_MONTH, WhoBand } from '../data/who';
import { Txt } from '../theme/Txt';
import { usePlain } from './Plain';

export interface Reading {
  id: string;
  /** In months, the age to read the WHO table with. */
  months: number;
  value: number;
  /** "Đo ngày 19/10/2026" */
  day: string;
}

const PLOT = { left: 40, right: 19, top: 24, height: 144 };
const CARD = 224;

const TICKS: Record<BodyMetric, [number[], number[]]> = {
  weight: [[0, 4, 8, 12, 16], [0, 10, 20, 30, 40]],
  height: [[40, 55, 70, 85, 100], [15, 20, 25, 30, 35, 40]],
  head: [[30, 35, 40, 45, 50, 55], [12, 14, 16, 18, 20, 22]],
};

const MOST = 9;
/** The usual ticks, with more of the same above or below when a reading
 *  would otherwise fall off the chart. One that is still off it, most likely
 *  mistyped, does not stretch the scale: it is drawn at the edge. */
function ticksFor(metric: BodyMetric, imperial: boolean, all: number[]) {
  const ticks = [...TICKS[metric][imperial ? 1 : 0]];
  const step = ticks[1] - ticks[0];
  const values = all.filter(v => v <= ticks[0] + step * (MOST - 1));
  while (values.some(v => v > ticks[ticks.length - 1]) && ticks.length < MOST) ticks.push(ticks[ticks.length - 1] + step);
  while (values.some(v => v < ticks[0]) && ticks[0] >= step && ticks.length < MOST) ticks.unshift(ticks[0] - step);
  return ticks;
}

export function GrowthChart({
  metric,
  imperial,
  sex,
  readings,
  name,
}: {
  metric: BodyMetric;
  imperial: boolean;
  sex: Sex;
  /** Oldest first, inside 0 to 24 months. */
  readings: Reading[];
  name: string;
}) {
  const c = usePlain();
  const units = measureUnits(imperial);
  const width = useWindowDimensions().width - 32;
  const [picked, setPicked] = useState<string | null>(null);

  const shown = (metric_: number) => units.display(metric, metric_);
  const ticks = ticksFor(metric, imperial, readings.map(r => shown(r.value)));
  const bottom = ticks[0];
  const span = ticks[ticks.length - 1] - bottom;
  const plot = width - PLOT.left - PLOT.right;
  const x = (months: number) => PLOT.left + (months / WHO_MAX_MONTH) * plot;
  const y = (value: number) => PLOT.top + PLOT.height * (1 - Math.max(0, Math.min(1, (shown(value) - bottom) / span)));
  /** -1 below the scale, 1 above it, 0 on it. */
  const off = (value: number) => (shown(value) > bottom + span ? 1 : shown(value) < bottom ? -1 : 0);
  const pt = (months: number, value: number) => `${x(months).toFixed(1)} ${y(value).toFixed(1)}`;

  const ages = Array.from({ length: WHO_MAX_MONTH + 1 }, (_, i) => i);
  const bands = ages.map(m => whoBand(metric, sex, m)).filter((b): b is WhoBand => !!b);
  const range = bands.length === ages.length;
  const path = (key: keyof WhoBand) => ages.map(m => pt(m, bands[m][key]));

  const last = readings[readings.length - 1];
  const spot = readings.find(r => r.id === picked);
  const touch = (at: number) => {
    let near: Reading | undefined;
    for (const r of readings) if (!near || Math.abs(x(r.months) - at) <= Math.abs(x(near.months) - at)) near = r;
    if (near) setPicked(near.id === picked ? null : near.id);
  };
  const band = c.dark ? 'rgba(150,226,207,0.27)' : 'rgba(35,102,92,0.24)';
  const tip = 150;
  const small = { fontSize: 11, lineHeight: 18, color: c.muted } as const;
  return (
    <View style={{ borderRadius: 24, backgroundColor: c.tile }}>
      <Pressable
        accessible
        accessibilityRole="image"
        accessibilityLabel={
          'Biểu đồ của ' +
          name +
          '. ' +
          readings.map(r => `${Math.floor(r.months)} tháng, ${units.format(metric, r.value)}`).join('. ')
        }
        onPress={e => touch(e.nativeEvent.locationX)}
        style={{ height: CARD - 36 }}
      >
        <View pointerEvents="none">
          <Svg width={width} height={CARD - 36}>
            {ticks.map(t => {
              const at = PLOT.top + PLOT.height * (1 - (t - bottom) / span);
              return <Line key={t} x1={PLOT.left} x2={width - PLOT.right} y1={at} y2={at} stroke={c.line} strokeOpacity={0.8} strokeWidth={1} />;
            })}
            {range && (
              <>
                <Path d={`M${path('hi').join('L')}L${path('lo').reverse().join('L')}Z`} fill={band} />
                <Path d={'M' + path('med').join('L')} stroke={c.teal} strokeWidth={1.5} strokeDasharray="4 3" fill="none" />
              </>
            )}
            {readings.length > 1 && (
              <Path
                d={'M' + readings.map(r => pt(r.months, r.value)).join('L')}
                stroke={c.accent}
                strokeWidth={2}
                strokeLinejoin="round"
                fill="none"
              />
            )}
            {spot && <Line x1={x(spot.months)} x2={x(spot.months)} y1={50} y2={y(spot.value)} stroke={c.muted} strokeWidth={1} />}
            {readings.filter(r => off(r.value)).map(r => {
              const [cx, up] = [x(r.months), off(r.value)];
              const tip = y(r.value) - up * 19;
              return <Path key={'off' + r.id} d={`M${cx - 6} ${tip + up * 8}L${cx} ${tip}L${cx + 6} ${tip + up * 8}Z`} fill={c.accent} stroke={c.accent} strokeWidth={2} strokeLinejoin="round" />;
            })}
            {readings.map(r => (
              <Circle
                key={r.id}
                cx={x(r.months)}
                cy={y(r.value)}
                r={r === last || r === spot ? 6 : 4.5}
                fill={c.accent}
                stroke={c.paper}
                strokeWidth={2}
              />
            ))}
          </Svg>
          {ticks.map(t => (
            <Txt
              key={t}
              allowFontScaling={false}
              style={{
                ...small,
                position: 'absolute',
                left: 0,
                width: PLOT.left - 8,
                textAlign: 'right',
                fontWeight: '600',
                top: PLOT.top + PLOT.height * (1 - (t - bottom) / span) - 9,
              }}
            >
              {t}
            </Txt>
          ))}
          {[0, 6, 12, 18, 24].map(m => (
            <Txt
              key={m}
              allowFontScaling={false}
              style={{ ...small, position: 'absolute', left: x(m) - 16, width: 32, textAlign: 'center', fontWeight: '600', top: PLOT.top + PLOT.height + 3 }}
            >
              {m}
            </Txt>
          ))}
          {spot && (
            <View
              style={{
                position: 'absolute',
                top: 6,
                left: Math.max(8, Math.min(width - tip - 8, x(spot.months) - tip / 2)),
                width: tip,
                borderRadius: 14,
                paddingVertical: 5,
                alignItems: 'center',
                backgroundColor: c.paper,
              }}
            >
              <Txt allowFontScaling={false} style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: c.text }}>
                {Math.floor(spot.months)} tháng · {units.format(metric, spot.value)}
              </Txt>
              <Txt allowFontScaling={false} style={{ fontSize: 12, lineHeight: 17, color: c.muted }}>
                {spot.day}
              </Txt>
            </View>
          )}
        </View>
      </Pressable>
      <View style={{ minHeight: 36, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 10, paddingHorizontal: 14, paddingBottom: 8 }}>
        <Txt style={{ ...small, fontSize: 11 }}>{units.label(metric)} · tháng tuổi</Txt>
        {range && (
          <>
            <Key mark={<View style={{ width: 14, height: 10, borderRadius: 3, backgroundColor: band }} />} label="WHO" color={c.teal} />
            <Key
              mark={
                <Svg width={19} height={4}>
                  <Path d="M0 2H19" stroke={c.teal} strokeWidth={1.5} strokeDasharray="4 3" />
                </Svg>
              }
              label="Mức giữa"
              color={c.muted}
            />
          </>
        )}
        <Key
          mark={
            <Svg width={17} height={8}>
              <Path d="M0 4H17" stroke={c.accent} strokeWidth={2} />
              <Circle cx={8.5} cy={4} r={3} fill={c.accent} />
            </Svg>
          }
          label={name}
          color={c.text}
        />
      </View>
    </View>
  );
}

function Key({ mark, label, color }: { mark: React.ReactNode; label: string; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 }}>
      {mark}
      <Txt numberOfLines={1} style={{ flexShrink: 1, fontSize: 11.5, lineHeight: 18, fontWeight: '600', color }}>
        {label}
      </Txt>
    </View>
  );
}
