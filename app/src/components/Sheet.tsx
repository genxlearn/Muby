import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Txt } from '../theme/Txt';
import { useWonder } from '../theme/useWonder';
import { Ic } from './Icon';
import { SheetBar } from './MiniPlayer';

/** Puts the sheet away, then runs what comes next. Opening a page while the
 *  sheet is still up would leave it hanging over that page. */
export type CloseSheet = (then?: () => void) => void;

const BACKDROP = 'rgba(56,41,43,0.36)';

/** 3.4: everything short opens over the page she is on, as tall as what is
 *  in it. The cross, the dim area, a pull down and Android's back all close
 *  it, and the page underneath has not moved. */
export function Sheet({
  open,
  onClose,
  title,
  sub,
  onBack,
  plain = false,
  guard = false,
  ownClock,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  sub?: React.ReactNode;
  /** The look of 3.4, sections 24 to 33: a smaller title on the same line as
   *  the cross. */
  plain?: boolean;
  /** A step inside the sheet, such as picking a time. The cross goes back
   *  to the step before. */
  onBack?: () => void;
  /** She has filled something in: closing asks before it is lost. What is in
   *  the sheet can still close it without the question, after saving. */
  guard?: boolean;
  /** It shows the clock that is running itself. */
  ownClock?: boolean;
  children: React.ReactNode | ((close: CloseSheet) => React.ReactNode);
}) {
  const c = useWonder();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [y] = useState(() => new Animated.Value(height));
  const [keyboard, setKeyboard] = useState(0);
  const leaving = useRef(false);

  useEffect(() => {
    if (!open) return;
    leaving.current = false;
    y.setValue(height);
    Animated.timing(y, {
      toValue: 0,
      duration: 300,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start();
    const ios = Platform.OS === 'ios';
    const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', e =>
      setKeyboard(e.endCoordinates?.height ?? 0),
    );
    const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboard(0));
    return () => {
      show.remove();
      hide.remove();
      setKeyboard(0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close: CloseSheet = then => {
    if (leaving.current) return;
    leaving.current = true;
    Keyboard.dismiss();
    Animated.timing(y, {
      toValue: height,
      duration: 200,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      onClose();
      then?.();
    });
  };
  const [asking, setAsking] = useState(false);
  const spring = () => Animated.spring(y, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
  /** The cross, the dim area, a pull down and Android's back. */
  const dismiss = () => {
    if (!guard) return close();
    spring();
    setAsking(true);
  };
  const live = useRef({ dismiss, y });
  live.current = { dismiss, y };
  const [pan] = useState(() =>
    PanResponder.create({
      /* Nothing under the title takes a tap, so the finger is ours from the
         start. Waiting for it to move first never got the gesture. */
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => live.current.y.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > 90 || g.vy > 0.8) live.current.dismiss();
        else Animated.spring(live.current.y, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
      },
      onPanResponderTerminate: () =>
        Animated.spring(live.current.y, { toValue: 0, bounciness: 0, useNativeDriver: true }).start(),
    }),
  );

  if (!open) return null;
  const leave = () => (asking ? setAsking(false) : onBack ? onBack() : dismiss());
  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={leave}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: c.dark ? 'rgba(10,6,12,0.6)' : plain ? 'rgba(31,15,26,0.38)' : BACKDROP,
              opacity: y.interpolate({ inputRange: [0, height * 0.6], outputRange: [1, 0], extrapolate: 'clamp' }),
            },
          ]}
        >
          <Pressable accessibilityRole="button" accessibilityLabel="Đóng" style={{ flex: 1 }} onPress={dismiss} />
        </Animated.View>
        {/* While it asks, only the question is there for VoiceOver. */}
        <Animated.View
          accessibilityViewIsModal={!asking}
          accessibilityElementsHidden={asking}
          importantForAccessibility={asking ? 'no-hide-descendants' : 'auto'}
          style={{
            maxHeight: height - insets.top - 24 - keyboard,
            marginBottom: keyboard,
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            backgroundColor: c.paper,
            transform: [{ translateY: y }],
          }}
        >
          <View {...pan.panHandlers} style={{ paddingTop: 10, paddingHorizontal: 20 }}>
            <View
              style={{ alignSelf: 'center', width: 42, height: 5, borderRadius: 3, backgroundColor: c.dark ? '#6B5560' : '#DCC8C4' }}
            />
            {title ? (
              <View style={{ paddingTop: plain ? 12 : 30, paddingRight: 48, paddingBottom: plain ? 14 : 18, gap: 5 }}>
                <Txt
                  serif
                  accessibilityRole="header"
                  style={{
                    fontSize: plain ? 23 : 26,
                    lineHeight: plain ? 30 : 33,
                    marginVertical: plain ? 5 : 0,
                    fontWeight: '600',
                    color: plain ? c.text : c.brown,
                  }}
                >
                  {title}
                </Txt>
                {sub && (
                  <Txt style={{ fontSize: 16.5, lineHeight: 22, fontWeight: '500', color: c.muted }}>{sub}</Txt>
                )}
              </View>
            ) : (
              <View style={{ height: 36 }} />
            )}
          </View>
          <SheetBar ownClock={ownClock} />
          <ScrollView
            style={{ flexGrow: 0, flexShrink: 1 }}
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: keyboard ? 16 : insets.bottom + 16,
              gap: plain ? 12 : 16,
            }}
          >
            {typeof children === 'function' ? children(close) : children}
          </ScrollView>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={onBack ? 'Quay lại' : 'Đóng'}
            onPress={leave}
            style={{
              position: 'absolute',
              top: plain ? 20 : 3,
              right: plain ? 16 : 12,
              width: 44,
              height: 44,
              borderRadius: 22,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: plain ? c.tile : c.dark ? c.lilac : '#F3EFFA',
            }}
          >
            <Ic name={onBack ? 'back' : 'close'} size={20} color={c.text} />
          </Pressable>
        </Animated.View>
        <Dialog
          inside
          open={asking}
          title="Bỏ thay đổi?"
          text="Những gì mẹ vừa nhập chưa được lưu."
          keep="Nhập tiếp"
          act="Bỏ"
          onKeep={() => setAsking(false)}
          onAct={() => {
            setAsking(false);
            close();
          }}
        />
      </View>
    </Modal>
  );
}

/** A short question with two answers. The left one keeps things as they
 *  are, and is what a tap outside or Android's back means. `inside`: over a
 *  sheet that is up. iOS drops taps, and can hang, on a Modal in a Modal. */
export function Dialog({
  inside = false,
  open,
  title,
  text,
  keep,
  act,
  onKeep,
  onAct,
}: {
  inside?: boolean;
  open: boolean;
  title: string;
  text: string;
  keep: string;
  act: string;
  onKeep: () => void;
  onAct: () => void;
}) {
  const c = useWonder();
  if (!open) return null;
  const line = c.dark ? '#5A4852' : '#EADFDB';
  const body = (
      <View accessibilityViewIsModal={inside} style={[inside ? StyleSheet.absoluteFill : { flex: 1 }, { alignItems: 'center', justifyContent: 'center', padding: 24 }]}>
        <Pressable
          accessible={false}
          onPress={onKeep}
          style={[StyleSheet.absoluteFill, { backgroundColor: c.dark ? 'rgba(10,6,12,0.6)' : BACKDROP }]}
        />
        <View
          accessibilityViewIsModal={!inside}
          style={{ width: '100%', maxWidth: 322, borderRadius: 28, overflow: 'hidden', backgroundColor: c.dark ? c.card : c.paper }}
        >
          <View style={{ paddingTop: 25, paddingBottom: 24, paddingHorizontal: 22, gap: 10 }}>
            <Txt
              accessibilityRole="header"
              style={{ fontSize: 19.5, lineHeight: 26, fontWeight: '700', textAlign: 'center', color: c.brown }}
            >
              {title}
            </Txt>
            <Txt style={{ fontSize: 16, lineHeight: 23, textAlign: 'center', color: c.dark ? c.muted : '#6B5453' }}>{text}</Txt>
          </View>
          <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: line }}>
            {([[keep, c.teal, onKeep], [act, c.accent, onAct]] as const).map(([label, color, press], i) => (
              <Pressable
                key={label}
                accessibilityRole="button"
                onPress={press}
                style={({ pressed }) => ({
                  flex: 1,
                  minHeight: 58,
                  paddingHorizontal: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderLeftWidth: i,
                  borderLeftColor: line,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Txt style={{ fontSize: 16.5, fontWeight: '600', textAlign: 'center', color }}>{label}</Txt>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
  );
  if (inside) return body;
  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={onKeep}>
      {body}
    </Modal>
  );
}
