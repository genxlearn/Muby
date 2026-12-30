import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Toast as ToastData, useApp } from '../navigation/AppContext';
import { Txt } from '../theme/Txt';
import { useWonder } from '../theme/useWonder';
import { useMiniPlayerSpace } from './MiniPlayer';

/** A dark bar over the bottom of the page, clear of the tabs. After a save it
 *  carries "Hoàn tác", so a wrong entry is one tap from being put right. */
export function Toast({ toast, onDone }: { toast: ToastData | null; onDone: () => void }) {
  const c = useWonder();
  const { route } = useApp();
  const insets = useSafeAreaInsets();
  const bar = useMiniPlayerSpace();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (toast) {
      v.setValue(0);
      Animated.timing(v, { toValue: 1, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }
  }, [toast, v]);
  if (!toast) return null;
  const { action } = toast;
  const tabs = route.flow === 'app' && (!route.stack || route.stack === 'dates');
  const ink = c.dark ? '#211C27' : '#FFFCF9';
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      pointerEvents={action ? 'box-none' : 'none'}
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: (tabs ? 78 + Math.max(insets.bottom, 10) : insets.bottom + 14) + bar,
        minHeight: action ? 66 : 54,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingLeft: 16,
        paddingRight: action ? 6 : 16,
        backgroundColor: c.dark ? '#FFF7F1' : '#38292B',
        borderRadius: 22,
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        zIndex: 100,
      }}
    >
      <Txt style={{ flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600', color: ink }}>{toast.text}</Txt>
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onDone();
            action.onPress();
          }}
          style={({ pressed }) => ({ minHeight: 46, minWidth: 80, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
        >
          <Txt style={{ fontSize: 15, fontWeight: '600', color: ink }}>{action.label}</Txt>
        </Pressable>
      )}
    </Animated.View>
  );
}
