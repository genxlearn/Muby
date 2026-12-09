/* ============================================================
   TIME STEPPER — the "Chọn giờ…" affordance on B4, B9 and B10.

   Figma shows a chip labelled "Chọn giờ…" but not what opens. A wheel
   picker would mean a new native module and another prebuild, and a
   mother logging a feed is nudging a time by a few minutes, not
   scrubbing a calendar. So this steps: hours and five-minute jumps,
   clamped so a log can never land in the future.
   ============================================================ */
import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { Ic } from './Icon';

const MIN = 60 * 1000;

function Step({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const { colors, radii } = useTheme();
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={{
        minWidth: 52,
        height: 40,
        paddingHorizontal: 12,
        borderRadius: radii.sm,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.bgSurface,
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textPrimary }}>{label}</Txt>
    </Pressable>
  );
}

export function TimeStepper({
  value,
  onChange,
  max = Date.now(),
}: {
  value: number;
  onChange: (at: number) => void;
  /** Nothing may be logged later than this. */
  max?: number;
}) {
  const { colors, radii } = useTheme();
  const d = new Date(value);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const shift = (ms: number) => onChange(Math.min(max, value + ms));
  const ahead = (ms: number) => value + ms > max;

  return (
    <View style={{ gap: 12, padding: 16, borderRadius: radii.md, backgroundColor: colors.bgSurface }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Ic name="timer" size={20} color={colors.iconSecondary} />
        <Txt style={{ fontSize: 40, fontWeight: '600', letterSpacing: -0.8, color: colors.textPrimary }}>
          {hh}:{mm}
        </Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
        <Step label="−1 giờ" onPress={() => shift(-60 * MIN)} />
        <Step label="−5 phút" onPress={() => shift(-5 * MIN)} />
        <Step label="+5 phút" onPress={() => shift(5 * MIN)} disabled={ahead(5 * MIN)} />
        <Step label="+1 giờ" onPress={() => shift(60 * MIN)} disabled={ahead(60 * MIN)} />
      </View>
      <Pressable onPress={() => onChange(max)} hitSlop={8} accessibilityRole="button" style={{ alignSelf: 'center' }}>
        <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textBrand }}>Về bây giờ</Txt>
      </Pressable>
    </View>
  );
}
