import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { Ic, IconName } from './Icon';
import { DUR, EASE, usePressScale, useReduceMotion } from '../theme/motion';
import type { Tab } from '../navigation/AppContext';

/* ---------- Bottom Nav v2 (Figma: Components › 03 · MVP v2.1 › Bottom Nav v2) ----------
   A white pill holding the tabs, with the Ghi nhanh FAB standing apart on the
   right. The selected tab shows icon + label on a sunken pill; the others
   show the icon only. Mama is not a tab: it opens from the avatar in each
   tab's header. */
const NAV_TABS: { id: Tab; icon: IconName; label: string }[] = [
  { id: 'today', icon: 'home', label: 'Hôm nay' },
  { id: 'leap', icon: 'leap', label: 'Leap' },
  { id: 'growth', icon: 'growth', label: 'Lớn khôn' },
  /* Cộng đồng is drawn in Figma and built in screens/community.tsx, but
     nothing inside it works yet: both buttons only raise a toast and the
     Zalo group does not exist. A fourth tab that does nothing is what
     Apple rejects under 2.1, so it stays out until it is real. */
];

/* The selected tab's width snaps rather than animating. That looks like a
   contradiction with "tab đang chọn giãn ra, 220ms" in the motion spec until
   you read its Không-làm list, which settles it twice over: "không animate độ
   rộng" and "tab chỉ hiện dần chữ". So the pill resizes at once and only the
   label fades in. */
function TabLabel({ children }: { children: string }) {
  const { colors } = useTheme();
  const reduce = useReduceMotion();
  const v = React.useRef(new Animated.Value(reduce ? 1 : 0)).current;
  React.useEffect(() => {
    if (reduce) { v.setValue(1); return; }
    const a = Animated.timing(v, { toValue: 1, duration: DUR.tab, easing: EASE, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [reduce, v]);
  return (
    <Animated.View style={{ opacity: v }}>
      <Txt numberOfLines={1} style={{ fontSize: 11, lineHeight: 13, fontWeight: '500', color: colors.accentPrimary }}>
        {children}
      </Txt>
    </Animated.View>
  );
}

const BAR_H = 64; // 52px items + 6px vertical padding
const FAB_SIZE = 56;
const FADE_H = 16;
const bottomPad = (inset: number) => Math.max(inset, 12) + 8;

/** Height the floating nav needs at the bottom of scrollable tab content. */
export const NAV_CLEARANCE = FADE_H + BAR_H + bottomPad(34) + 8; // 34 = iPhone home-indicator inset

export function BottomNav({
  active,
  onNav,
  onFab,
}: {
  active: Tab;
  onNav: (t: Tab) => void;
  onFab: () => void;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  /* Hex canvas + alpha, so content scrolling under the nav fades out.
     The bottom stop used to be E6, which is 90%: a line of text sliding
     under the pill stayed legible at a tenth strength and in light mode
     it read almost normally. It has to land on the canvas exactly. */
  const fadeTop = colors.bgCanvas + '00';
  const fadeBottom = colors.bgCanvas + 'FF';

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <LinearGradient
        pointerEvents="none"
        colors={[fadeTop, fadeBottom, fadeBottom]}
        locations={[0, 0.45, 1]}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
      />
      <View
        pointerEvents="box-none"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingTop: FADE_H,
          paddingHorizontal: 16,
          paddingBottom: bottomPad(insets.bottom),
        }}
      >
        {/* Tabs, shadow/float: 0 8 28 rgba(35,35,35,.08) */}
        <View
          accessibilityRole="tablist"
          style={{
            flex: 1,
            height: BAR_H,
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 6,
            paddingHorizontal: 4,
            borderRadius: 999,
            backgroundColor: colors.bgElevated,
            shadowColor: '#232323',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.08,
            shadowRadius: 14,
            elevation: 6,
          }}
        >
          {NAV_TABS.map((it) => {
            const on = active === it.id;
            return (
              <Pressable
                // Keyed on the selected state so the item remounts when it
                // flips: updating flexBasis/width in place left stale sizes
                // in the row on iOS (Fabric), squashing the other tabs.
                key={`${it.id}-${on ? 'on' : 'off'}`}
                onPress={() => onNav(it.id)}
                accessibilityRole="tab"
                accessibilityLabel={it.label}
                accessibilityState={{ selected: on }}
                style={{
                  flexGrow: on ? 0 : 1,
                  flexShrink: on ? 0 : 1,
                  flexBasis: on ? 104 : 0,
                  minWidth: 0,
                  paddingHorizontal: on ? 10 : 0,
                  backgroundColor: on ? colors.bgSunken : 'transparent',
                  height: 52,
                  borderRadius: 999,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
                <Ic name={it.icon} size={24} color={on ? colors.accentPrimary : colors.textPrimary} />
                {on ? <TabLabel>{it.label}</TabLabel> : null}
              </Pressable>
            );
          })}
        </View>

        {/* FAB · Ghi nhanh, shadow/fab: 0 8 20 brand @ 35% */}
        <Pressable
          onPress={onFab}
          accessibilityRole="button"
          accessibilityLabel="Ghi nhanh"
          style={({ pressed }) => ({
            width: FAB_SIZE,
            height: FAB_SIZE,
            borderRadius: FAB_SIZE / 2,
            flexShrink: 0,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? colors.accentHover : colors.accentPrimary,
            shadowColor: colors.accentPrimary,
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.35,
            shadowRadius: 10,
            elevation: 8,
          })}
        >
          <Ic name="plus" size={26} color={colors.textOnAccent} />
        </Pressable>
      </View>
    </View>
  );
}

/* ---------- App bar (stack screens) ---------- */
export function AppBar({ title, onBack, right }: { title?: string; onBack?: () => void; right?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 6, paddingBottom: 12, paddingHorizontal: 14 }}>
      {onBack ? (
        <Pressable onPress={onBack} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgSunken }}>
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
    <View style={[{ flexDirection: 'row', gap: 4, backgroundColor: colors.bgSunken, borderRadius: 999, padding: 4 }, style]}>
      {tabs.map((t) => {
        const on = value === t.id;
        return (
          <Pressable
            key={t.id}
            onPress={() => onChange(t.id)}
            style={[
              { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: 999, backgroundColor: on ? colors.bgElevated : 'transparent' },
              on && shadows[1],
            ]}
          >
            <Txt style={{ fontSize: 13.5, fontWeight: '600', color: on ? colors.textPrimary : colors.textMuted }}>{t.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
