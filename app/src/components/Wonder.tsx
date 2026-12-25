import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { Ic, IconName } from './Icon';
import { ButtonPrimary } from './primitives';
import { useNavClearance } from './nav';
import { useApp } from '../navigation/AppContext';
import { FlowerField } from './Flower';
import { BrandTitle } from './Brand';

export function useWonder() {
  const { mode } = useTheme();
  const dark = mode === 'dark';
  return {
    dark,
    paper: dark ? '#211C27' : '#FFFDF9',
    card: dark ? '#342B39' : '#FFFFFF',
    tile: dark ? '#392F3A' : '#F5F5F5',
    text: dark ? '#FFF7F1' : '#38292B',
    brown: dark ? '#FFF7F1' : '#56302F',
    muted: dark ? '#E2CED2' : '#786262',
    accent: dark ? '#FF9A9D' : '#B63746',
    teal: dark ? '#96E2CF' : '#23665C',
    violet: dark ? '#D2C0FF' : '#634999',
    pink: dark ? '#48313C' : '#FFE6E2',
    mint: dark ? '#224540' : '#E4F5EF',
    lilac: dark ? '#403658' : '#EEE7FF',
    peach: dark ? '#493638' : '#FFF0DF',
  };
}

// The repeating background uses only stills so it does not start extra players.
export const FlowerPattern = React.memo(function FlowerPattern() {
  const flowers = [
    require('../../assets/bong/flower-gold.png'),
    require('../../assets/bong/flower-mint.png'),
    require('../../assets/bong/flower-rose.png'),
    require('../../assets/bong/flower-lilac.png'),
  ];
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden', opacity: 0.16 }]}>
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
            <Image key={i} source={flowers[(row + i) % flowers.length]} style={{ width: 22, height: 22 }} />
          ))}
        </View>
      ))}
    </View>
  );
});

// Figma image transforms for the six scenes and nine objects. Keep one shared
// source per sheet and clip at the display size instead of mounting a renderer.
export function Picture({ index, size, toy = false }: { index: number; size: number; toy?: boolean }) {
  const { dark } = useWonder();
  const x = toy ? index % 3 : [0, 1, 2, 0, 0.936, 1.959][index];
  return (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        overflow: 'hidden',
        alignSelf: 'center',
        borderRadius: dark ? size * 0.48 : 0,
        backgroundColor: dark ? '#FFF1DE' : 'transparent',
        mixBlendMode: dark ? 'normal' : 'multiply',
      }}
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
}

export const sceneFor = (n: number) => [0, 1, 1, 5, 3, 2, 2, 4, 5, 5][n - 1] ?? 1;
export function Heading({
  children,
  size = 24,
  center = false,
}: {
  children: React.ReactNode;
  size?: number;
  center?: boolean;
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
        color: c.brown,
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

export function Action({
  children,
  onPress,
  disabled,
}: {
  children: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <ButtonPrimary
      onPress={onPress}
      disabled={disabled}
      style={disabled ? undefined : { backgroundColor: '#B63746', shadowColor: '#973F25', shadowOpacity: 0.12 }}
    >
      {children}
    </ButtonPrimary>
  );
}
export function Link({ children, onPress }: { children: string; onPress: () => void }) {
  const c = useWonder();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
    >
      <Txt style={{ color: c.accent, fontSize: 15, fontWeight: '600', textAlign: 'center' }}>{children}</Txt>
    </Pressable>
  );
}
export function CircleButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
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
        backgroundColor: c.card,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ic name={icon} size={21} color={icon === 'settings' ? c.violet : c.text} />
    </Pressable>
  );
}

export function Row({
  title,
  sub,
  icon,
  art,
  onPress,
  tint,
}: {
  title: string;
  sub?: string;
  icon?: IconName;
  art?: React.ReactNode;
  onPress: () => void;
  tint?: string;
}) {
  const c = useWonder();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        minHeight: 70,
        borderRadius: 21,
        backgroundColor: tint ?? c.card,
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
              backgroundColor: c.lilac,
            }}
          >
            <Ic name={icon} color={c.violet} size={22} />
          </View>
        ))}
      <View style={{ flex: 1, gap: 3 }}>
        <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{title}</Txt>
        {!!sub && <Txt style={{ fontSize: 14, lineHeight: 19, color: c.muted }}>{sub}</Txt>}
      </View>
      <Ic name="chevron" size={18} color={c.muted} />
    </Pressable>
  );
}

export function WonderPage({
  children,
  title,
  scene,
  tab,
  sky = '#FFE0D6',
  header,
  hero,
  gap = 14,
  inset = 22,
  brand = false,
}: {
  children: React.ReactNode;
  title?: string;
  /** 05D: show the app tile before the title ("Muby Premium"). */
  brand?: boolean;
  scene?: number;
  tab?: boolean;
  sky?: string;
  header?: React.ReactNode;
  hero?: React.ReactNode;
  gap?: number;
  inset?: number;
}) {
  const c = useWonder();
  const ctx = useApp();
  const insets = useSafeAreaInsets();
  const nav = useNavClearance();
  const { width, height } = useWindowDimensions();
  const cool = sky.startsWith('#C') || sky.startsWith('#D') || sky.startsWith('#E');
  const size = Math.min(width * 0.61, 222, height * 0.27);
  return (
    <ScrollView
      style={{ flex: 1, marginTop: -insets.top, backgroundColor: c.paper }}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: tab ? nav : insets.bottom + 24 }}
    >
      <LinearGradient
        colors={c.dark ? (cool ? ['#302746', '#163C40'] : ['#442436', '#513337']) : [sky, '#FFF9EC']}
        style={{ paddingTop: insets.top + 4, paddingHorizontal: 18, paddingBottom: 38 }}
      >
        <FlowerPattern />
        {header ?? (
          <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
            {!tab && <CircleButton icon="back" label="Quay lại" onPress={ctx.back} />}
            <View style={{ flex: 1, paddingHorizontal: 6, paddingRight: tab ? 0 : 50, alignItems: brand && !tab ? 'center' : undefined }}>
              {brand && title ? (
                <BrandTitle label={title} tile={32} size={tab ? 27 : 20} />
              ) : (
                <Heading size={tab ? 27 : 20} center={!tab}>
                  {title}
                </Heading>
              )}
            </View>
          </View>
        )}
        {hero ??
          (scene != null && (
            <View style={{ alignItems: 'center' }}>
              <FlowerField
                items={[
                  { x: 24, y: 55, s: 34, c: '#5EC796' },
                  { x: width - 95, y: 124, s: 30, c: '#FFAC46' },
                ]}
              />
              <Picture index={scene} size={size} />
            </View>
          ))}
      </LinearGradient>
      <View
        style={{
          flex: 1,
          marginTop: -30,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          paddingHorizontal: 18,
          paddingTop: inset,
          backgroundColor: c.paper,
          gap,
        }}
      >
        {children}
      </View>
    </ScrollView>
  );
}
