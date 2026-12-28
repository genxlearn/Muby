import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { Ic, IconName } from './Icon';
import { useMiniPlayerSpace } from './MiniPlayer';
import type { Tab } from '../navigation/AppContext';

const NAV_TABS: { id: Tab; icon: IconName; label: string }[] = [
  { id: 'today', icon: 'leap', label: 'Tuần này' },
  { id: 'leap', icon: 'cal', label: 'Leap' },
  { id: 'play', icon: 'play', label: 'Chơi cùng bé' },
  { id: 'tools', icon: 'heart', label: 'Tiện ích' },
];

export function useNavClearance() {
  return 78 + Math.max(useSafeAreaInsets().bottom, 10) + useMiniPlayerSpace();
}

export function BottomNav({ active, onNav }: { active: Tab; onNav: (tab: Tab) => void }) {
  const { mode, shadows } = useTheme();
  const dark = mode === 'dark';
  const inset = useSafeAreaInsets();
  return (
    <View
      style={[
        shadows.card,
        {
          position: 'absolute',
          bottom: 0,
          width: '100%',
          paddingHorizontal: 10,
          paddingTop: 9,
          paddingBottom: Math.max(10, inset.bottom),
          flexDirection: 'row',
          gap: 2,
          backgroundColor: dark ? '#211C27' : '#FFFEFD',
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
        },
      ]}
    >
      {NAV_TABS.map(({ id, icon, label }) => {
        const selected = active === id;
        const color = selected ? (dark ? '#FF9A9D' : '#AF3345') : dark ? '#E2CED2' : '#786262';
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onNav(id)}
            style={{
              flex: 1,
              minHeight: 56,
              paddingVertical: 6,
              borderRadius: 20,
              gap: 3,
              backgroundColor: selected ? (dark ? '#48313C' : '#FFE6DE') : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ic name={icon} size={22} color={color} />
            <Txt numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.25} style={{ fontSize: 12, fontWeight: selected ? '700' : '500', textAlign: 'center', color }}>
              {label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function AppBar({
  title,
  onBack,
  right,
}: {
  title?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingTop: 6,
        paddingBottom: 12,
        paddingHorizontal: 14,
      }}
    >
      {onBack ? (
        <Pressable
          onPress={onBack}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.bgSunken,
          }}
        >
          <Ic name="back" size={22} color={colors.textPrimary} />
        </Pressable>
      ) : null}
      <Txt serif style={{ flex: 1, fontSize: 20, fontWeight: '600', color: colors.textPrimary }}>
        {title}
      </Txt>
      {right}
    </View>
  );
}

/* ---------- Segmented sub-tabs ---------- */
export function SubTabs<T extends string>({
  tabs,
  value,
  onChange,
  style,
}: {
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  style?: object;
}) {
  const { colors, shadows } = useTheme();
  return (
    <View
      style={[
        { flexDirection: 'row', gap: 4, backgroundColor: colors.bgSunken, borderRadius: 999, padding: 4 },
        style,
      ]}
    >
      {tabs.map(t => {
        const on = value === t.id;
        return (
          <Pressable
            key={t.id}
            onPress={() => onChange(t.id)}
            style={[
              {
                flex: 1,
                paddingVertical: 9,
                alignItems: 'center',
                borderRadius: 999,
                backgroundColor: on ? colors.bgElevated : 'transparent',
              },
              on && shadows[1],
            ]}
          >
            <Txt style={{ fontSize: 13.5, fontWeight: '600', color: on ? colors.textPrimary : colors.textMuted }}>
              {t.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
