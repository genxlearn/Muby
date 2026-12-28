import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWonder } from '../theme/useWonder';
import { Txt } from '../theme/Txt';
import { Ic, IconName } from './Icon';
import { useNavClearance } from './nav';
import { useMiniPlayerSpace } from './MiniPlayer';
import { useOptionalApp } from '../navigation/AppContext';
import { useKeep } from '../navigation/kept';
import { useSwipeBack } from '../navigation/SwipeBack';
import { Flower, FlowerKind } from './Flower';
import { ART, ArtName } from '../data/art';
import type { SkillArt as SkillArtName } from '../data/leapArt';
import { BrandTitle } from './Brand';

/** The dark frames use this plum header, whatever the light sky is. */
const DARK_SKY = ['#442436', '#513337'] as const;
/** The Leap tab is told apart by a blue and green one. */
const DARK_LEAP_SKY = ['#302746', '#163C40'] as const;

export { useWonder };

// The repeating background uses only stills so it does not start extra players.
export const FlowerPattern = React.memo(function FlowerPattern() {
  const { dark } = useWonder();
  const flowers = [
    require('../../assets/bong/flower-gold.png'),
    require('../../assets/bong/flower-mint.png'),
    require('../../assets/bong/flower-rose.png'),
    require('../../assets/bong/flower-lilac.png'),
  ];
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {Array.from({ length: 8 }, (_, row) => (
        <View
          key={row}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            marginLeft: row % 2 ? -26 : 12,
            marginRight: row % 2 ? 28 : -10,
            marginTop: 12,
            marginBottom: 34,
          }}
        >
          {Array.from({ length: 6 }, (_, i) => (
            <View key={i}>
              <Image source={flowers[(row + i) % flowers.length]} style={{ width: 22, height: 22, opacity: 0.16 }} />
              <View
                style={{
                  position: 'absolute',
                  left: -22,
                  top: 26,
                  width: 4,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.75)',
                }}
              />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
});

// Figma image transforms for the six scenes and nine objects. Keep one shared
// source per sheet and clip at the display size instead of mounting a renderer.
export function Picture({
  index,
  size,
  toy = false,
  plain = false,
}: {
  index: number;
  size: number;
  toy?: boolean;
  /** Already on a light disc, so dark mode needs no disc of its own. */
  plain?: boolean;
}) {
  const { dark } = useWonder();
  const x = toy ? index % 3 : [0, 1, 2, 0, 0.936, 1.959][index];
  const art = (
    <View
      pointerEvents="none"
      style={{ width: size, height: size, overflow: 'hidden', alignSelf: 'center', mixBlendMode: 'multiply' }}
    >
      <Image
        accessible={false}
        source={toy ? require('../../assets/wonder/toys.png') : require('../../assets/wonder/scenes.png')}
        resizeMode="stretch"
        fadeDuration={0}
        style={{
          position: 'absolute',
          width: size * 3,
          height: size * (toy ? 3 : 2),
          left: -x * size,
          top: -Math.floor(index / 3) * size,
        }}
      />
    </View>
  );
  if (!dark || plain) return art;
  /* The floor shadow is painted into the pictures on near-white. Only a
     multiply turns that into a shadow on the cream disc; laid on normally it
     shows as a pale grey patch under the feet. The disc is a parent of its
     own so the picture multiplies with the cream, never with the dark page. */
  return (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        overflow: 'hidden',
        alignSelf: 'center',
        borderRadius: size * 0.48,
        backgroundColor: '#FFF1DE',
        isolation: 'isolate',
      }}
    >
      {art}
    </View>
  );
}

/** The six babies drawn for 3.4: two moods in a Leap, one after the last
 *  Leap, three for the reminders. */
export type Feeling = 'crying' | 'angry' | 'basket' | 'bell' | 'calendar' | 'done';
/* Each one's window on the sheet, as shares of it: width, left, height, top. */
const FEELINGS: Record<Feeling, readonly [number, number, number, number]> = {
  crying: [0.315, 0.00917, 0.4725, 0.01375],
  angry: [0.31333, 0.34333, 0.47, 0.015],
  basket: [0.32833, 0.66917, 0.4925, 0.00375],
  bell: [0.32, 0.00667, 0.48, 0.51],
  calendar: [0.33067, 0.33467, 0.496, 0.502],
  done: [0.328, 0.66933, 0.492, 0.504],
};
export function Baby({ feeling, size }: { feeling: Feeling; size: number }) {
  const { dark } = useWonder();
  const [w, x, h, y] = FEELINGS[feeling];
  /* Smaller inside the dark mode disc, so its edge does not cut the hair. */
  const art = (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        alignSelf: 'center',
        overflow: 'hidden',
        transform: dark ? [{ scale: 0.88 }] : undefined,
      }}
    >
      <Image
        accessible={false}
        source={require('../../assets/wonder/feelings.png')}
        resizeMode="stretch"
        fadeDuration={0}
        style={{ position: 'absolute', width: size / w, height: size / h, left: (-x * size) / w, top: (-y * size) / h }}
      />
    </View>
  );
  if (!dark) return art;
  return (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        alignSelf: 'center',
        overflow: 'hidden',
        borderRadius: size * 0.48,
        backgroundColor: '#FFF1DE',
      }}
    >
      {art}
    </View>
  );
}

/** One of the six babies between two flowers, at the top of a page. */
export function HeroBaby({ feeling }: { feeling: Feeling }) {
  return (
    <View style={{ alignItems: 'center', height: 188, paddingTop: 4 }}>
      <Decor items={[['gold', '13%', 42, 34], ['mint', '77%', 122, 34]]} />
      <Baby feeling={feeling} size={172} />
    </View>
  );
}

/** One drawing of mother and baby. In the dark frames the large ones sit on a
 *  cream disc, a little smaller so its edge does not cut into them. */
export function Art({ name, size, disc }: { name: ArtName; size: number; disc?: boolean }) {
  const { dark } = useWonder();
  const on = disc && dark;
  const art = on ? size * 0.84 : size;
  return (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: on ? 'hidden' : undefined,
        borderRadius: on ? size / 2 : undefined,
        backgroundColor: on ? '#FFF1DE' : undefined,
      }}
    >
      <Image accessible={false} source={ART[name]} resizeMode="contain" fadeDuration={0} style={{ width: art, height: art }} />
    </View>
  );
}

/** The drawing beside one skill of a Leap. */
export function SkillArt({ name, size }: { name: SkillArtName; size: number }) {
  return name === 'box' ? <Picture toy index={4} size={size} /> : <Art name={name} size={size} />;
}
export function Heading({
  children,
  size = 24,
  center = false,
  color,
}: {
  children: React.ReactNode;
  size?: number;
  center?: boolean;
  color?: string;
}) {
  const c = useWonder();
  return (
    <Txt
      serif
      accessibilityRole="header"
      style={{
        fontSize: size,
        lineHeight: Math.ceil(size * 1.24),
        fontWeight: '600',
        textAlign: center ? 'center' : 'left',
        color: color ?? c.text,
      }}
    >
      {children}
    </Txt>
  );
}
export function Copy({
  children,
  center = false,
  color,
  small = false,
}: {
  children: React.ReactNode;
  center?: boolean;
  color?: string;
  small?: boolean;
}) {
  const c = useWonder();
  return (
    <Txt
      style={{
        fontSize: small ? 14 : 16,
        lineHeight: small ? 20 : 23,
        textAlign: center ? 'center' : 'left',
        color: color ?? c.brown,
      }}
    >
      {children}
    </Txt>
  );
}

/** The small capital line over a title. The tall line box is deliberate:
 *  with a tight one iOS cuts the top accent off capitals like Ầ and Ễ. */
export function Eyebrow({ children, color, center }: { children: React.ReactNode; color?: string; center?: boolean }) {
  const c = useWonder();
  return (
    <Txt
      style={{
        fontSize: 12.5,
        lineHeight: 21,
        paddingTop: 1,
        fontWeight: '700',
        textAlign: center ? 'center' : 'left',
        color: color ?? c.accent,
      }}
    >
      {children}
    </Txt>
  );
}

export type Tone = 'red' | 'violet' | 'teal';
const SOLID: Record<Tone, string> = { red: '#B63746', violet: '#634999', teal: '#23665C' };

/** The main button of a screen. `tone` follows the frame: red by default,
 *  violet for sleep and sounds, teal for measures and the diary. */
export function Action({
  children,
  onPress,
  disabled,
  tone = 'red',
  icon,
}: {
  children: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  tone?: Tone;
  icon?: IconName;
}) {
  const c = useWonder();
  const color = disabled ? (c.dark ? '#A8949B' : '#806260') : '#FFFFFF';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 54,
        borderRadius: 27,
        paddingHorizontal: 20,
        paddingVertical: 10,
        flexDirection: 'row',
        gap: 9,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: disabled ? (c.dark ? '#41333A' : '#EDE0DC') : SOLID[tone],
        opacity: pressed ? 0.9 : 1,
      })}
    >
      {icon && <Ic name={icon} size={19} color={color} />}
      <Txt style={{ fontSize: 16, fontWeight: '600', color, textAlign: 'center', flexShrink: 1 }}>{children}</Txt>
    </Pressable>
  );
}

/** The quieter pill under the main button ("Sửa", "Ghi giấc ngủ đã qua"). */
export function SoftButton({
  children,
  onPress,
  tone = 'red',
  icon,
  selected,
  wide,
}: {
  children: string;
  onPress: () => void;
  tone?: Tone;
  icon?: IconName;
  /** Filled, when it is the chosen one of a set. */
  selected?: boolean;
  wide?: boolean;
}) {
  const c = useWonder();
  const color = selected ? '#FFFFFF' : { red: c.accent, violet: c.violet, teal: c.teal }[tone];
  const bg = selected
    ? SOLID[tone]
    : { red: c.dark ? c.pink : '#FFF0EA', violet: c.lilac, teal: c.mint }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected == null ? undefined : { selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 48,
        minWidth: wide ? undefined : 120,
        borderRadius: 24,
        paddingHorizontal: 22,
        paddingVertical: 8,
        flexDirection: 'row',
        gap: 8,
        alignSelf: wide ? 'stretch' : 'center',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {icon && <Ic name={icon} size={18} color={color} />}
      <Txt style={{ fontSize: 15, fontWeight: '600', color, textAlign: 'center' }}>{children}</Txt>
    </Pressable>
  );
}

/** Three or four equal pills on one line, one of them chosen. */
export function PillRow<T extends string>({
  options,
  value,
  onPick,
  tone = 'red',
}: {
  options: readonly T[];
  value: T | '' | null;
  onPick: (value: T) => void;
  tone?: Tone;
}) {
  const c = useWonder();
  const soft = tone === 'violet';
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {options.map(o => {
        const on = o === value;
        return (
          <Pressable
            key={o}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onPick(o)}
            style={{
              flex: 1,
              minHeight: 46,
              borderRadius: 23,
              paddingHorizontal: 4,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: soft ? (on ? SOLID.violet : c.lilac) : on ? (c.dark ? '#7A3440' : '#FFD8CC') : c.tile,
            }}
          >
            <Txt
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                fontSize: 14,
                fontWeight: '600',
                color: soft ? (on ? '#FFFFFF' : c.violet) : on ? c.accent : c.text,
              }}
            >
              {o}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Link({
  children,
  onPress,
  icon,
  color,
}: {
  children: string;
  onPress: () => void;
  icon?: IconName;
  color?: string;
}) {
  const c = useWonder();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 44, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center' }}
    >
      {icon && <Ic name={icon} size={17} color={color ?? c.accent} />}
      <Txt style={{ color: color ?? c.accent, fontSize: 15, fontWeight: '600', textAlign: 'center' }}>{children}</Txt>
    </Pressable>
  );
}
export function CircleButton({
  icon,
  label,
  onPress,
  bg,
  color,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  bg?: string;
  color?: string;
}) {
  const c = useWonder();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: bg ?? (icon === 'back' || icon === 'close' ? c.tile : c.card),
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ic name={icon} size={21} color={color ?? (icon === 'settings' ? c.violet : c.text)} />
    </Pressable>
  );
}

export function Row({
  title,
  titleColor,
  sub,
  icon,
  art,
  onPress,
  tint,
  tone = 'violet',
  subColor,
  iconBg,
  chevron,
  right,
}: {
  title: string;
  titleColor?: string;
  sub?: string;
  icon?: IconName;
  art?: React.ReactNode;
  /** Without it the row is a plain card, with no arrow. */
  onPress?: () => void;
  tint?: string;
  /** Colour of the icon and the disc behind it. */
  tone?: Tone;
  subColor?: string;
  iconBg?: string;
  /** Arrow colour. */
  chevron?: string;
  right?: React.ReactNode;
}) {
  const c = useWonder();
  const ink = { violet: c.violet, teal: c.teal, red: c.accent }[tone];
  const disc = iconBg ?? { violet: c.lilac, teal: c.mint, red: c.dark ? '#66404A' : c.pink }[tone];
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        minHeight: 70,
        borderRadius: 21,
        backgroundColor: tint ?? c.tile,
        opacity: pressed ? 0.72 : 1,
      })}
    >
      {art ??
        (icon && (
          <View
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: disc,
            }}
          >
            <Ic name={icon} color={ink} size={22} />
          </View>
        ))}
      <View style={{ flex: 1, gap: 3 }}>
        <Txt style={{ fontSize: 16, fontWeight: '600', color: titleColor ?? c.text }}>{title}</Txt>
        {!!sub && <Txt style={{ fontSize: 14, lineHeight: 19, color: subColor ?? c.muted }}>{sub}</Txt>}
      </View>
      {right}
      {onPress && <Ic name="chevron" size={18} color={chevron ?? c.muted} />}
    </Pressable>
  );
}

/** Figma's header artwork: an object or a drawing on a white disc, with
 *  three 3D flowers around it. */
export function HeroArt({ toy, art, children }: { toy?: number; art?: ArtName; children?: React.ReactNode }) {
  const c = useWonder();
  return (
    <View style={{ height: 192, alignItems: 'center', paddingTop: 14 }}>
      <Decor items={[['gold', '13%', 50, 34], ['rose', '79%', 94, 29], ['mint', '20%', 150, 20]]} />
      <View
        style={{
          width: 156,
          height: 156,
          borderRadius: 78,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: c.dark ? '#FFF1DE' : '#F5F5F5',
          shadowColor: '#7A4A3A',
          shadowOpacity: 0.1,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 5 },
        }}
      >
        {/* The square picture is wider than the disc across its corners. */}
        <View
          style={{
            width: 156,
            height: 156,
            borderRadius: 78,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.dark ? '#FFF1DE' : '#F5F5F5',
          }}
        >
          {children ?? (art ? <Art name={art} size={130} /> : toy != null && <Picture toy index={toy} size={118} plain />)}
        </View>
      </View>
    </View>
  );
}

/** One answer in a short list: artwork, a name, and a tick on the chosen one. */
export function OptionRow({
  title,
  art,
  selected,
  onPress,
}: {
  title: string;
  art: React.ReactNode;
  selected: boolean;
  onPress: () => void;
}) {
  const c = useWonder();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, checked: selected }}
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        minHeight: 70,
        borderRadius: 22,
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: selected ? c.mint : c.tile,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {art}
      <Txt style={{ flex: 1, fontSize: 16, fontWeight: '600', color: c.text }}>{title}</Txt>
      {selected && <Ic name="check" size={21} color={c.teal} />}
    </Pressable>
  );
}

/** The large figure in the middle of a page: a time, a clock, an amount. */
export function BigText({ children, color, size = 42 }: { children: React.ReactNode; color?: string; size?: number }) {
  const c = useWonder();
  return (
    <Txt
      style={{
        fontSize: size,
        lineHeight: Math.round(size * 1.2),
        fontWeight: '700',
        textAlign: 'center',
        fontVariant: ['tabular-nums'],
        color: color ?? c.accent,
      }}
    >
      {children}
    </Txt>
  );
}

/** The mint tick over "Đã ghi…". */
export function CheckBadge() {
  const c = useWonder();
  return (
    <View
      style={{
        alignSelf: 'center',
        width: 70,
        height: 70,
        borderRadius: 35,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.mint,
      }}
    >
      <Ic name="check" size={30} color={c.teal} />
    </View>
  );
}

/** One drawing between a gold and a mint flower, as in most frames. The two
 *  smaller sizes belong to the pages of a Leap. */
export function HeroScene({ name, size = 183 }: { name: ArtName; size?: 183 | 156 | 108 }) {
  return (
    <View style={{ alignItems: 'center', height: size - 4 }}>
      <Decor
        items={
          size === 183
            ? [['gold', '12%', 37, 37], ['mint', '76%', 117, 35]]
            : size === 156
              ? [['gold', '18%', 36, 33], ['mint', '73%', 101, 24]]
              : [['gold', '17%', 26, 33], ['mint', '72%', 62, 24]]
        }
      />
      <Art name={name} size={size} disc />
    </View>
  );
}

/** The 3D flowers. `left` is a share of the width so they keep clear of the
 *  artwork on every phone. */
export function Decor({ items }: { items: [FlowerKind, `${number}%`, number, number][] }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {items.map(([kind, left, top, size]) => (
        <Flower key={kind + top} kind={kind} size={size} style={{ position: 'absolute', left, top }} />
      ))}
    </View>
  );
}

export function WonderPage({
  children,
  title,
  scene,
  tab,
  sky = ['#FFDCCF', '#FFEEDB'],
  header,
  hero,
  gap = 14,
  inset = 22,
  brand = false,
  footer,
  onBack,
  noBack = false,
  flat = false,
}: {
  children?: React.ReactNode;
  title?: string;
  /** 05D: show the app tile before the title ("Muby Premium"). */
  brand?: boolean;
  scene?: number;
  tab?: boolean;
  sky?: readonly [string, string];
  header?: React.ReactNode;
  hero?: React.ReactNode;
  gap?: number;
  inset?: number;
  /** Buttons that sit at the bottom of the screen; they scroll with the
   *  page only when the content is taller than the phone. */
  footer?: React.ReactNode;
  onBack?: () => void;
  /** The lock screen has nowhere to go back to. */
  noBack?: boolean;
  /** The Leap tab and the calendars: the header ends in a straight edge
   *  instead of a rounded sheet laid over it. */
  flat?: boolean;
}) {
  const c = useWonder();
  const ctx = useOptionalApp();
  const insets = useSafeAreaInsets();
  const nav = useNavClearance();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.61, 222, height * 0.27);
  const back = onBack ?? ctx?.back;
  const bar = useMiniPlayerSpace();
  const kept = useKeep();
  const place = 'y:' + (title ?? '');
  const [start] = useState(() => ({ x: 0, y: (kept[place] as number) ?? 0 }));
  useSwipeBack(noBack ? undefined : onBack);
  return (
    <ScrollView
      style={{ flex: 1, marginTop: -insets.top, backgroundColor: c.paper }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentOffset={start}
      scrollEventThrottle={32}
      onScroll={e => {
        kept[place] = e.nativeEvent.contentOffset.y;
      }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: tab ? nav : insets.bottom + 14 + bar }}
    >
      <LinearGradient
        colors={c.dark ? (flat ? DARK_LEAP_SKY : DARK_SKY) : sky}
        style={{ paddingTop: insets.top + 4, paddingHorizontal: 18, paddingBottom: flat ? 10 : 38 }}
      >
        <FlowerPattern />
        {header ?? (
          <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
            {!tab && !noBack && <CircleButton icon="back" label="Quay lại" onPress={() => back?.()} />}
            <View style={{ flex: 1, paddingHorizontal: 6, paddingRight: tab || noBack ? 6 : 50, alignItems: brand && !tab ? 'center' : undefined }}>
              {brand && title ? (
                <BrandTitle label={title} tile={32} size={tab ? 27 : 20} />
              ) : tab ? (
                <Heading size={27}>{title}</Heading>
              ) : (
                <Txt
                  accessibilityRole="header"
                  style={{ fontSize: 18, lineHeight: 24, fontWeight: '700', textAlign: 'center', color: c.text }}
                >
                  {title}
                </Txt>
              )}
            </View>
          </View>
        )}
        {hero ??
          (scene != null && (
            <View style={{ alignItems: 'center' }}>
              <Decor items={[['mint', '13%', 56, 30], ['gold', '77%', 116, 30]]} />
              <Picture index={scene} size={size} />
            </View>
          ))}
      </LinearGradient>
      <View
        style={{
          flex: 1,
          marginTop: flat ? 0 : -30,
          borderTopLeftRadius: flat ? 0 : 32,
          borderTopRightRadius: flat ? 0 : 32,
          paddingHorizontal: 18,
          paddingTop: inset,
          backgroundColor: c.paper,
          gap,
        }}
      >
        {children}
        {footer && (
          <>
            <View style={{ flex: 1, minHeight: 8 }} />
            <View style={{ gap: 8 }}>{footer}</View>
          </>
        )}
      </View>
    </ScrollView>
  );
}
