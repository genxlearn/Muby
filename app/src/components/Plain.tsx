/* The plain look of 3.4, sections 24 to 33: a paper page with a round back
   button and a serif title, cards in soft colours, and short tasks in sheets.
   The older pages keep WonderPage. */
import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useOptionalApp } from '../navigation/AppContext';
import { useKeep } from '../navigation/kept';
import { useSwipeBack } from '../navigation/SwipeBack';
import { Txt } from '../theme/Txt';
import { useWonder } from '../theme/useWonder';
import { Ic, IconName } from './Icon';
import { useMiniPlayerSpace } from './MiniPlayer';
import { useNavClearance } from './nav';
import { CircleButton, Heading } from './Wonder';

/** The two tints and the ink the older palette does not have. */
export function usePlain() {
  const c = useWonder();
  return {
    ...c,
    line: c.dark ? '#6B5560' : '#EDE2DE',
    peach: c.dark ? '#48313C' : '#FFE9E0',
    yellow: c.dark ? '#48313C' : '#FFF0CF',
    rust: c.dark ? '#FF9A9D' : '#973F25',
    /** Text on a button filled with accent, teal or violet. */
    ink: c.dark ? '#211C27' : '#FFFCF9',
  };
}

/** `tab`: the page behind the bar at the bottom, with a coloured sky. The
 *  title and the footer stay in place while the rest scrolls. */
export function PlainPage({
  title,
  children,
  right,
  footer,
  onBack,
  gap = 10,
  tab,
  sky = ['#D2EDE3', '#FFFDF9'],
}: {
  title: string;
  children?: React.ReactNode;
  right?: React.ReactNode;
  footer?: React.ReactNode;
  onBack?: () => void;
  gap?: number;
  tab?: boolean;
  sky?: readonly [string, string];
}) {
  const c = useWonder();
  const ctx = useOptionalApp();
  const insets = useSafeAreaInsets();
  const nav = useNavClearance();
  const bar = useMiniPlayerSpace();
  const kept = useKeep();
  const place = 'y:' + title;
  const [start] = useState(() => ({ x: 0, y: (kept[place] as number) ?? 0 }));
  const bottom = insets.bottom + 14 + bar;
  useSwipeBack(tab ? undefined : onBack);
  return (
    <View style={{ flex: 1, marginTop: -insets.top, backgroundColor: c.paper }}>
      {tab && (
        <LinearGradient
          pointerEvents="none"
          colors={c.dark ? ['#224540', '#211C27'] : sky}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 296 }}
        />
      )}
      <View style={{ paddingTop: insets.top + 5, paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 4 }}>
          {!tab && <CircleButton icon="back" label="Quay lại" onPress={() => (onBack ?? ctx?.back)?.()} />}
          <View style={{ flex: 1, paddingHorizontal: tab ? 2 : 0 }}>
            <Heading size={tab ? 28 : 23} center={!tab} color={c.text}>
              {title}
            </Heading>
          </View>
          {!tab && (right ?? <View style={{ width: 44 }} />)}
        </View>
      </View>
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentOffset={start}
        scrollEventThrottle={32}
        onScroll={e => {
          kept[place] = e.nativeEvent.contentOffset.y;
        }}
        contentContainerStyle={{
          flexGrow: 1,
          gap,
          paddingTop: 8,
          paddingHorizontal: 16,
          /* Over a footer the last line needs air, or it reads as cut off. */
          paddingBottom: tab ? nav + 8 : footer ? 32 : bottom,
        }}
      >
        {children}
      </ScrollView>
      {footer && <View style={{ paddingHorizontal: 16, paddingTop: 6, paddingBottom: bottom, gap: 6 }}>{footer}</View>}
    </View>
  );
}

type Fill = 'red' | 'teal' | 'violet' | 'mint' | 'lilac' | 'paper';

/** The full-width button of these pages. */
export function MainButton({
  children,
  onPress,
  tone = 'red',
  disabled,
}: {
  children: string;
  onPress: () => void;
  tone?: Fill;
  disabled?: boolean;
}) {
  const c = usePlain();
  const [bg, ink] = disabled
    ? [c.dark ? c.tile : c.line, c.muted]
    : {
        red: [c.accent, c.ink],
        teal: [c.teal, c.ink],
        violet: [c.violet, c.ink],
        mint: [c.mint, c.teal],
        lilac: [c.lilac, c.violet],
        paper: [c.paper, c.accent],
      }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 52,
        borderRadius: 26,
        paddingHorizontal: 18,
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Txt style={{ fontSize: 16, fontWeight: '600', textAlign: 'center', color: ink }}>{children}</Txt>
    </Pressable>
  );
}

/** Two or three views of one thing, on one track. */
export function Segmented<T extends string>({
  options,
  value,
  onPick,
}: {
  options: readonly (readonly [T, string])[];
  value: T;
  onPick: (value: T) => void;
}) {
  const c = usePlain();
  return (
    <View style={{ flexDirection: 'row', padding: 3, borderRadius: 24, backgroundColor: c.tile }}>
      {options.map(([key, label]) => {
        const on = key === value;
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onPick(key)}
            style={{
              flex: 1,
              minHeight: 44,
              borderRadius: 22,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? c.paper : undefined,
            }}
          >
            <Txt
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontSize: 14, fontWeight: '600', color: on ? c.accent : c.muted }}
            >
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One pill of a set. `on` fills it with the colour of the set. */
export function Pill({
  label,
  on,
  tone = 'red',
  flex,
  height = 44,
  pad = 16,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  on: boolean;
  tone?: 'red' | 'violet' | 'mint';
  /** Shares the row with the others instead of hugging its label. */
  flex?: boolean;
  height?: number;
  pad?: number;
  accessibilityLabel?: string;
  onPress: () => void;
}) {
  const c = usePlain();
  const [bg, ink] = !on
    ? [c.tile, c.text]
    : { red: [c.accent, c.ink], violet: [c.violet, c.ink], mint: [c.mint, c.teal] }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: flex ? 1 : undefined,
        minHeight: height,
        borderRadius: height / 2,
        paddingHorizontal: flex ? 4 : pad,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Txt
        numberOfLines={1}
        adjustsFontSizeToFit={flex}
        style={{ fontSize: height > 46 ? 16 : 14, fontWeight: '600', color: ink }}
      >
        {label}
      </Txt>
    </Pressable>
  );
}

/** A card of lines, each with a rule above it but the first. */
export function ListCard({ children, inset = 16 }: { children: React.ReactNode; inset?: number }) {
  const c = usePlain();
  const lines = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ borderRadius: 23, overflow: 'hidden', backgroundColor: c.tile }}>
      {lines.map((line, i) => (
        <View key={i}>
          {i > 0 && <View style={{ position: 'absolute', zIndex: 1, top: 0, left: inset, right: 16, height: 1, backgroundColor: c.line }} />}
          {line}
        </View>
      ))}
    </View>
  );
}

/** One line of a ListCard. */
export function Line({
  label,
  value,
  sub,
  icon,
  strong,
  height = 50,
  color,
  right,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  value?: string;
  sub?: string;
  icon?: IconName;
  /** The value is what counts, the label only says which one it is. */
  strong?: boolean;
  height?: number;
  color?: string;
  right?: React.ReactNode;
  accessibilityLabel?: string;
  onPress?: () => void;
}) {
  const c = usePlain();
  return (
    <Pressable
      // Without a press of its own the row must step aside, or VoiceOver reads
      // it as one disabled thing and never reaches the switch inside.
      accessible={!!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: height,
        paddingHorizontal: 16,
        paddingVertical: 6,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {icon && <Ic name={icon} size={20} color={c.violet} />}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt accessible={right && !onPress ? false : undefined} style={{ fontSize: icon ? 15 : strong ? 15 : 16, fontWeight: strong ? '400' : '600', color: color ?? c.text }}>{label}</Txt>
        {sub && <Txt style={{ fontSize: 13, lineHeight: 18, color: c.muted }}>{sub}</Txt>}
      </View>
      {value != null && (
        <Txt
          style={{
            flexShrink: 1,
            fontSize: strong ? 16 : icon ? 14 : 15,
            fontWeight: strong ? '600' : '400',
            textAlign: 'right',
            color: strong ? c.text : c.muted,
          }}
        >
          {value}
        </Txt>
      )}
      {right ?? (onPress && <Ic name="chevron" size={18} color={c.muted} />)}
    </Pressable>
  );
}

/** A row of its own: a drawing, a name, a line under it. */
export function ArtRow({
  art,
  title,
  sub,
  tint,
  subColor,
  height = 66,
  right,
  accessibilityLabel,
  onPress,
}: {
  art?: React.ReactNode;
  title: string;
  sub?: string;
  tint?: string;
  subColor?: string;
  height?: number;
  right?: React.ReactNode;
  accessibilityLabel?: string;
  onPress: () => void;
}) {
  const c = usePlain();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        minHeight: height,
        borderRadius: 21,
        paddingHorizontal: 12,
        paddingVertical: height < 66 ? 4 : 8,
        backgroundColor: tint ?? c.tile,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      {art}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{title}</Txt>
        {!!sub && <Txt style={{ fontSize: 13, lineHeight: 18, color: subColor ?? c.muted }}>{sub}</Txt>}
      </View>
      {right ?? <Ic name="chevron" size={18} color={c.muted} />}
    </Pressable>
  );
}

/** "Giờ bú  9:41  Đổi giờ" */
export function TimeRow({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  const c = usePlain();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${value}, đổi giờ`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        minHeight: 54,
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: c.tile,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Txt style={{ flex: 1, fontSize: 15, fontWeight: '600', color: c.text }}>{label}</Txt>
      <Txt style={{ fontSize: 15, fontWeight: '600', color: c.text }}>{value}</Txt>
      <Txt style={{ fontSize: 15, fontWeight: '600', color: c.accent }}>Đổi giờ</Txt>
    </Pressable>
  );
}

/** The round minus and plus beside an amount. */
export function StepButton({
  sign,
  label,
  width = 60,
  disabled,
  onPress,
}: {
  sign: 1 | -1;
  label: string;
  width?: number;
  disabled?: boolean;
  onPress: () => void;
}) {
  const c = usePlain();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width,
        minHeight: 54,
        borderRadius: 27,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.tile,
        opacity: disabled ? 0.4 : pressed ? 0.6 : 1,
      })}
    >
      <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 24, fontWeight: '600', color: c.text }}>
        {sign < 0 ? '−' : '+'}
      </Txt>
    </Pressable>
  );
}

export function Stepper({
  value,
  less,
  more,
  onLess,
  onMore,
}: {
  value: string;
  less: string;
  more: string;
  onLess?: () => void;
  onMore?: () => void;
}) {
  const c = usePlain();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 }}>
      <StepButton sign={-1} label={less} disabled={!onLess} onPress={() => onLess?.()} />
      <Txt
        accessibilityLiveRegion="polite"
        style={{ flex: 1, fontSize: 29, lineHeight: 38, fontWeight: '700', textAlign: 'center', fontVariant: ['tabular-nums'], color: c.text }}
      >
        {value}
      </Txt>
      <StepButton sign={1} label={more} disabled={!onMore} onPress={() => onMore?.()} />
    </View>
  );
}

/** One answer of a short list, with a tick on the chosen one. */
export function Choice({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const c = usePlain();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: on, checked: on }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 52,
        borderRadius: 26,
        paddingHorizontal: 48,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: on ? c.mint : c.tile,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{label}</Txt>
      {on && (
        <View style={{ position: 'absolute', right: 20, top: 0, bottom: 0, justifyContent: 'center' }}>
          <Ic name="check" size={20} color={c.teal} />
        </View>
      )}
    </Pressable>
  );
}

export function Toggle({ on, label, disabled, onPress }: { on: boolean; label: string; disabled?: boolean; onPress: () => void }) {
  const c = usePlain();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={{ top: 6, bottom: 6, left: 8, right: 8 }}
      style={{
        width: 53,
        height: 32,
        borderRadius: 16,
        padding: 3,
        alignItems: on ? 'flex-end' : 'flex-start',
        backgroundColor: on ? c.accent : c.line,
      }}
    >
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFFFFF' }} />
    </Pressable>
  );
}

/** A small coloured box with a sentence or two in it. */
export function Note({ children, tint, color }: { children: React.ReactNode; tint?: string; color?: string }) {
  const c = usePlain();
  return (
    <View style={{ borderRadius: 20, paddingHorizontal: 14, paddingVertical: 13, gap: 6, backgroundColor: tint ?? c.mint }}>
      {typeof children === 'string' ? (
        <Txt style={{ fontSize: 15, lineHeight: 21, color: color ?? c.text }}>{children}</Txt>
      ) : (
        children
      )}
    </View>
  );
}

const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const dayOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** One month, with arrows to the ones beside it. Days outside `min` and
 *  `max` are faint and cannot be chosen. */
export function MonthGrid({
  value,
  initial,
  min,
  max,
  onPick,
  onMonth,
  hideTitle,
}: {
  value: Date | null;
  /** The month to open on when nothing is chosen. */
  initial?: Date;
  min?: Date;
  max?: Date;
  onPick: (day: Date) => void;
  onMonth?: (first: Date) => void;
  /** The sheet already carries the month as its title. */
  hideTitle?: boolean;
}) {
  const c = usePlain();
  const [first, setFirst] = useState(() => {
    const d = value ?? initial ?? new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const move = (n: number) => {
    const next = new Date(first.getFullYear(), first.getMonth() + n, 1);
    setFirst(next);
    onMonth?.(next);
  };
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const canBack = !min || +first > dayOf(min);
  const canNext = !max || dayOf(last) < dayOf(max);
  const lead = (first.getDay() + 6) % 7;
  const cells = [...Array(lead).fill(0), ...Array.from({ length: last.getDate() }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(0);
  // Rows of seven equal columns: sevenths of the width in per cent round up
  // past the edge, and the seventh day then wraps under the wrong weekday.
  const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  const chosen = value ? dayOf(value) : null;
  const arrow = (n: -1 | 1, can: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={n < 0 ? 'Tháng trước' : 'Tháng sau'}
      accessibilityState={{ disabled: !can }}
      disabled={!can}
      onPress={() => move(n)}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.tile,
        opacity: !can ? 0.35 : pressed ? 0.6 : 1,
      })}
    >
      <Ic name={n < 0 ? 'back' : 'chevron'} size={19} color={c.text} />
    </Pressable>
  );
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        {arrow(-1, canBack)}
        <View style={{ flex: 1 }}>
          {!hideTitle && (
            <Heading size={18} center color={c.text}>
              {monthName(first)}
            </Heading>
          )}
        </View>
        {arrow(1, canNext)}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {DOW.map(d => (
          <Txt key={d} maxFontSizeMultiplier={1.3} style={{ flex: 1, fontSize: 13, lineHeight: 24, fontWeight: '600', textAlign: 'center', color: c.muted }}>
            {d}
          </Txt>
        ))}
      </View>
      {/* Six rows of room whatever the month, so the button under it stays
          where her thumb is. */}
      <View style={{ minHeight: 6 * 46 }}>
        {weeks.map((week, w) => (
          <View key={w} style={{ flexDirection: 'row' }}>
            {week.map((n, i) => {
              if (!n) return <View key={i} style={{ flex: 1, height: 46 }} />;
              const d = new Date(first.getFullYear(), first.getMonth(), n);
              const off = (min && +d < dayOf(min)) || (max && +d > dayOf(max));
              const on = +d === chosen;
              return (
                <View key={i} style={{ flex: 1, height: 46, alignItems: 'center' }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Ngày ${n} tháng ${first.getMonth() + 1}`}
                    accessibilityState={{ selected: on, disabled: !!off }}
                    disabled={!!off}
                    onPress={() => onPick(d)}
                    style={({ pressed }) => ({
                      width: 44,
                      height: 44,
                      borderRadius: 22,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: on ? c.accent : undefined,
                      opacity: off ? 0.35 : pressed ? 0.6 : 1,
                    })}
                  >
                    <Txt maxFontSizeMultiplier={1.4} style={{ fontSize: 15, fontWeight: '600', color: on ? c.ink : c.text }}>
                      {n}
                    </Txt>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

export const monthName = (d: Date) => `Tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`;
