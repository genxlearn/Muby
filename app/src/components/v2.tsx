/* ============================================================
   MVP v2.1 BUILDING BLOCKS

   The pieces that repeat across B1, B4, B9, B10, C4 and F1, built to
   the measurements in app/design/figma-mvp-v2.1-spec.txt. The v1
   primitives are left alone: screens that have not been rebuilt yet
   still use them.

   Sizes here are Figma's, not rounded: a 40pt tile with a 20pt icon, a
   36pt chip, a 52pt pill, a 64pt row. Links are text/brand (#E5565D),
   not the coral fill — the fill is reserved for things you press.
   ============================================================ */
import React from 'react';
import { Animated, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { Ic, IconName } from './Icon';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { usePressScale } from '../theme/motion';
import type { ActivityKind } from '../theme/tokens';

/* ---------- Section header: Fraunces 22/400 + a way deeper ---------- */
export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 28 }}>
      <Txt serif style={{ fontSize: 22, color: colors.textPrimary }}>{title}</Txt>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Txt style={{ fontSize: 15, fontWeight: '500', color: colors.textBrand }}>{action}</Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------- Tag: small status label, r8 ---------- */
export function Tag({ label, bg, fg }: { label: string; bg?: string; fg?: string }) {
  const { colors, radii } = useTheme();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingVertical: 3,
        paddingHorizontal: 8,
        borderRadius: radii.sm,
        backgroundColor: bg ?? colors.accentSoftBg,
      }}
    >
      <Txt style={{ fontSize: 13, fontWeight: '500', color: fg ?? colors.textPrimary }}>{label}</Txt>
    </View>
  );
}

/* ---------- Chip: 36pt tall, r8; selected is brand-tonal ---------- */
export function ChipV2({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  const { colors, radii } = useTheme();
  const press = usePressScale(!!onPress);
  return (
    <Pressable onPress={onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} accessibilityRole="button" accessibilityState={{ selected: !!selected }}>
      <Animated.View
        style={[
          {
            height: 36,
            paddingHorizontal: 16,
            borderRadius: radii.sm,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: selected ? colors.accentSoftBg : colors.bgSurface,
          },
          press.style,
        ]}
      >
        <Txt style={{ fontSize: 13, fontWeight: '500', color: colors.textPrimary }}>{label}</Txt>
      </Animated.View>
    </Pressable>
  );
}

/* ---------- Icon tile: the tinted square that leads a row ---------- */
export function IconTile({
  name,
  bg,
  fg,
  size = 40,
  icon,
}: {
  name: IconName;
  bg: string;
  fg: string;
  size?: number;
  icon?: number;
}) {
  const { radii } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radii.md - 4,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ic name={name} size={icon ?? Math.round(size / 2)} color={fg} />
    </View>
  );
}

/** Icon + the two colours Figma assigns each activity. */
export const ACTIVITY_ICON: Record<ActivityKind, IconName> = {
  feed: 'bottle',
  sleep: 'moon',
  diaper: 'diaper',
  growth: 'growth',
};

export function ActivityTile({ kind, size = 40 }: { kind: ActivityKind; size?: number }) {
  const { colors } = useTheme();
  const a = colors.activity[kind];
  return <IconTile name={ACTIVITY_ICON[kind]} bg={a.bg} fg={a.fg} size={size} icon={size >= 40 ? 22 : 20} />;
}

/* ---------- A card you can press, with the 0.97 dent ---------- */
export function PressCard({
  onPress,
  style,
  children,
  accessibilityLabel,
}: {
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
  children: React.ReactNode;
  accessibilityLabel?: string;
}) {
  const { colors, radii, shadows } = useTheme();
  const press = usePressScale(!!onPress);
  const base: ViewStyle = {
    backgroundColor: colors.bgElevated,
    borderRadius: radii.md,
    ...(shadows.card as ViewStyle),
  };
  const inner = (
    <Animated.View style={[base, style as ViewStyle, onPress ? press.style : null]}>{children}</Animated.View>
  );
  if (!onPress) return inner;
  /* The Pressable is the outer box, so it — not the Animated.View inside it —
     is what the parent row lays out. Without copying the sizing props up, a
     `flex: 1` card sizes to its text and a row of three overflows. */
  const flat = (StyleSheet.flatten(style) || {}) as ViewStyle;
  return (
    <Pressable
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={{ flex: flat.flex, flexGrow: flat.flexGrow, flexBasis: flat.flexBasis, width: flat.width, alignSelf: flat.alignSelf, minWidth: 0 }}
    >
      {inner}
    </Pressable>
  );
}

/* ---------- List row: tile · title/sub · trailing ---------- */
export function RowV2({
  leading,
  title,
  sub,
  trailing,
  chevron,
  onPress,
}: {
  leading?: React.ReactNode;
  title: string;
  sub?: string;
  trailing?: React.ReactNode;
  chevron?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const press = usePressScale(!!onPress);
  const body = (
    <Animated.View
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
        onPress ? press.style : null,
      ]}
    >
      {leading}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Txt numberOfLines={1} style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{title}</Txt>
        {sub ? (
          <Txt numberOfLines={1} style={{ fontSize: 13, color: colors.textSecondary }}>{sub}</Txt>
        ) : null}
      </View>
      {trailing}
      {chevron ? <Ic name="chevron" size={20} color={colors.iconSecondary} /> : null}
    </Animated.View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} accessibilityRole="button">
      {body}
    </Pressable>
  );
}

/* ---------- Stat tile: the three on "Hôm nay đến giờ" ---------- */
export function StatTile({
  kind,
  label,
  value,
  sub,
  onPress,
}: {
  kind: ActivityKind;
  label: string;
  value: string;
  sub: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <PressCard onPress={onPress} accessibilityLabel={`${label}: ${value}. ${sub}`} style={{ width: 164, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <ActivityTile kind={kind} size={32} />
        <Txt numberOfLines={1} style={{ flex: 1, fontSize: 15, fontWeight: '500', color: colors.textPrimary }}>{label}</Txt>
      </View>
      <View style={{ gap: 2 }}>
        <Txt style={{ fontSize: 20, fontWeight: '600', letterSpacing: -0.2, color: colors.textPrimary }}>{value}</Txt>
        <Txt numberOfLines={2} style={{ fontSize: 13, color: colors.textSecondary }}>{sub}</Txt>
      </View>
    </PressCard>
  );
}

/* ---------- Pill button: 52pt, fully round ---------- */
export function PillButton({
  label,
  variant = 'primary',
  disabled,
  onPress,
}: {
  label: string;
  variant?: 'primary' | 'ghost' | 'muted';
  disabled?: boolean;
  onPress?: () => void;
}) {
  const { colors, radii, shadows } = useTheme();
  const press = usePressScale(!disabled && !!onPress);
  const bg =
    variant === 'primary' ? (disabled ? colors.bgDisabled : colors.accentPrimary)
    : variant === 'muted' ? colors.bgDisabled
    : 'transparent';
  const fg =
    variant === 'primary' ? (disabled ? colors.textMuted : colors.textOnAccent)
    : variant === 'muted' ? colors.textPrimary
    : colors.textPrimary;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
    >
      <Animated.View
        style={[
          {
            height: 52,
            borderRadius: radii.full,
            paddingHorizontal: 24,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: bg,
          },
          variant === 'primary' && !disabled ? (shadows.fab as ViewStyle) : null,
          press.style,
        ]}
      >
        <Txt style={{ fontSize: 15, fontWeight: '600', color: fg }}>{label}</Txt>
      </Animated.View>
    </Pressable>
  );
}
