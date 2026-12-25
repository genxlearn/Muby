import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  DimensionValue,
  Easing,
  Keyboard,
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { Ic } from './Icon';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Bottom sheet: dim backdrop + slide-up panel with grab handle. */
export function Sheet({
  open,
  onClose,
  height = '65%',
  children,
  title,
  sub,
  titleIcon,
}: {
  open: boolean;
  onClose?: () => void;
  height?: DimensionValue;
  children?: React.ReactNode;
  title?: string;
  sub?: string;
  /** Drawn before the title, e.g. the 05D app tile on the Premium sheet. */
  titleIcon?: React.ReactNode;
}) {
  const { colors, radii, shadows } = useTheme();
  const ty = useRef(new Animated.Value(1200)).current;
  const backdrop = useRef(new Animated.Value(0)).current;
  const heightRef = useRef(0);
  // The panel is absolutely positioned at bottom: 0, so the keyboard would
  // simply cover it (and any input inside). Lift it by the keyboard height.
  const [kbHeight, setKbHeight] = useState(0);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = Keyboard.addListener(showEvt, (e) => setKbHeight(e.endCoordinates?.height ?? 0));
    const onHide = Keyboard.addListener(hideEvt, () => setKbHeight(0));
    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  /* Once the close animation ends, the backdrop is taken off the screen
     instead of being left there at opacity 0. The opacity is driven natively,
     and a re-render landing during the close (the "Đã ghi" toast did exactly
     that) could put the backdrop back at full strength over the whole app. */
  const [shown, setShown] = useState(open);
  useEffect(() => {
    if (open) setShown(true);
    Animated.parallel([
      Animated.timing(ty, {
        toValue: open ? 0 : heightRef.current || 1200,
        duration: 340,
        easing: Easing.bezier(0.2, 0.8, 0.2, 1),
        useNativeDriver: true,
      }),
      Animated.timing(backdrop, { toValue: open ? 1 : 0, duration: 300, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished && !open) setShown(false);
    });
  }, [open, ty, backdrop]);

  const onLayout = (e: LayoutChangeEvent) => {
    heightRef.current = e.nativeEvent.layout.height;
    if (!open) ty.setValue(heightRef.current);
  };

  if (!open && !shown) return null;
  return (
    <View pointerEvents={open ? 'auto' : 'none'} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}>
      <AnimatedPressable
        onPress={onClose}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,12,8,0.42)', opacity: backdrop }}
      />
      <Animated.View
        onLayout={onLayout}
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: kbHeight,
            height,
            maxHeight: '92%',
            backgroundColor: colors.bgElevated,
            borderTopLeftRadius: radii.xl,
            borderTopRightRadius: radii.xl,
            transform: [{ translateY: ty }],
          },
          shadows[4],
        ]}
      >
        <View style={{ paddingTop: 12, paddingBottom: 4, alignItems: 'center' }}>
          <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: colors.borderDefault }} />
        </View>
        {title ? (
          <View style={{ paddingHorizontal: 22, paddingTop: 6, paddingBottom: 10, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {titleIcon}
                <Txt serif style={{ fontSize: 21, fontWeight: '600', color: colors.textPrimary, flexShrink: 1 }}>{title}</Txt>
              </View>
              {sub ? <Txt style={{ fontSize: 13.5, color: colors.textSecondary, marginTop: 3 }}>{sub}</Txt> : null}
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.bgSunken, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ic name="close" size={18} sw={2} color={colors.textSecondary} />
            </Pressable>
          </View>
        ) : null}
        <ScrollView
          showsVerticalScrollIndicator={false}
          // without this the first tap on a button only dismisses the keyboard
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: 24 }}
        >
          {children}
        </ScrollView>
      </Animated.View>
    </View>
  );
}
