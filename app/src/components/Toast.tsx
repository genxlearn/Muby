import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import type { Toast as ToastData } from '../navigation/AppContext';

/** Top-anchored pill. Rendered as an overlay by the app root. After a save it
 *  carries "Sửa", so a wrong entry is one tap from being put right. */
export function Toast({ toast, topInset = 0, onDone }: { toast: ToastData | null; topInset?: number; onDone: () => void }) {
  const { colors, shadows, mode } = useTheme();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (toast) {
      v.setValue(0);
      Animated.timing(v, { toValue: 1, duration: 300, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
    }
  }, [toast, v]);
  if (!toast) return null;
  const { action } = toast;
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] });
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      pointerEvents={action ? 'box-none' : 'none'}
      style={[
        {
          position: 'absolute',
          top: topInset + 10,
          alignSelf: 'center',
          maxWidth: '92%',
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: action ? 0 : 11,
          paddingLeft: 18,
          paddingRight: action ? 4 : 18,
          backgroundColor: colors.textPrimary,
          borderRadius: 24,
          opacity: v,
          transform: [{ translateY }],
          zIndex: 100,
        },
        shadows[4],
      ]}
    >
      <Txt style={{ flexShrink: 1, fontSize: 14.5, fontWeight: '600', color: colors.bgCanvas }}>{toast.text}</Txt>
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onDone();
            action.onPress();
          }}
          style={{ minHeight: 46, minWidth: 54, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' }}
        >
          <Txt style={{ fontSize: 14.5, fontWeight: '700', color: mode === 'dark' ? '#A22E3D' : '#FFB9AE' }}>{action.label}</Txt>
        </Pressable>
      )}
    </Animated.View>
  );
}
