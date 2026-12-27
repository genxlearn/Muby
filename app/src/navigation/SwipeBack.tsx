/* ============================================================
   SWIPE BACK, from the left edge, the way every iPhone app does it.

   Muby keeps its own route instead of using a navigation library, so
   iOS never gave it this gesture. A swipe does exactly what the back
   button of the page on screen does: a page inside a form goes back one
   step, any other page goes back to the screen before it, which shows
   underneath while the finger moves.
   ============================================================ */
import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing, Keyboard, PanResponder, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** How far from the left edge a swipe may start. */
const EDGE = 28;
/** Travel before it counts as a swipe and not a tap. */
const SLOP = 8;

type Back = () => void;
type Slot = { current: Back | null };

const SlotCtx = createContext<Slot | null>(null);

/** A page whose back button does something of its own passes that here. */
export function useSwipeBack(onBack?: Back) {
  const slot = useContext(SlotCtx);
  useLayoutEffect(() => {
    if (!slot || !onBack) return;
    slot.current = onBack;
    return () => {
      if (slot.current === onBack) slot.current = null;
    };
  });
}

export interface Layer {
  /** The same screen keeps the same key above and below, so the one that
   *  was showing underneath is not built twice. */
  key: string;
  view: React.ReactNode;
}

function LayerSlot({ active, claim, children }: { active: boolean; claim: (s: Slot) => void; children: React.ReactNode }) {
  const slot = useRef<Back | null>(null);
  useLayoutEffect(() => {
    if (active) claim(slot);
  });
  return <SlotCtx.Provider value={slot}>{children}</SlotCtx.Provider>;
}

export function SwipeStack({
  current,
  previous,
  onBack,
}: {
  current: Layer;
  /** What shows underneath. Null leaves the plain background there. */
  previous: Layer | null;
  /** Null where there is no screen to go back to. */
  onBack: Back | null;
}) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [x, setX] = useState(() => new Animated.Value(0));
  const [peek, setPeek] = useState(false);
  const [turned, setTurned] = useState(0);

  const slot = useRef<Slot | null>(null);
  const live = useRef({ x, width, previous, onBack });
  live.current = { x, width, previous, onBack };
  const drag = useRef({ from: Infinity, busy: false, inside: false, go: null as Back | null });

  const [pan] = useState(() => {
    const cancel = () => {
      Animated.timing(live.current.x, {
        toValue: 0,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start(() => {
        drag.current.busy = false;
        setPeek(false);
      });
    };
    return PanResponder.create({
      onStartShouldSetPanResponderCapture: e => {
        drag.current.from = e.nativeEvent.pageX;
        return false;
      },
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Platform.OS === 'ios' &&
        !drag.current.busy &&
        g.numberActiveTouches === 1 &&
        drag.current.from <= EDGE &&
        g.dx > SLOP &&
        g.dx > Math.abs(g.dy) * 1.5 &&
        !!(slot.current?.current ?? live.current.onBack),
      onPanResponderGrant: () => {
        const own = slot.current?.current ?? null;
        drag.current.busy = true;
        drag.current.inside = !!own;
        drag.current.go = own ?? live.current.onBack;
        Keyboard.dismiss();
        if (!own && live.current.previous) setPeek(true);
      },
      onPanResponderMove: (_, g) => live.current.x.setValue(Math.min(Math.max(g.dx - SLOP, 0), live.current.width)),
      onPanResponderTerminationRequest: () => false,
      onPanResponderTerminate: cancel,
      onPanResponderRelease: (_, g) => {
        const far = g.dx > live.current.width * 0.4 && g.vx > -0.2;
        if (!far && !(g.vx > 0.4 && g.dx > 24)) return cancel();
        Animated.timing(live.current.x, {
          toValue: live.current.width,
          duration: 200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }).start(() => {
          /* One commit each way, so the old page never flashes. A new
             screen gets a fresh value. A page inside the same screen keeps
             its view, which holds on to the last offset it was given, so
             that one is brought home once the new page is in. */
          if (drag.current.inside) setTurned(n => n + 1);
          else setX(new Animated.Value(0));
          setPeek(false);
          drag.current.busy = false;
          drag.current.go?.();
        });
      },
    });
  });

  useLayoutEffect(() => {
    if (turned) live.current.x.setValue(0);
  }, [turned]);

  const under = peek ? previous : null;
  const layers = under && under.key !== current.key ? [under, current] : [current];
  return (
    <View style={{ flex: 1 }}>
      {layers.map(l => {
        const active = l === current;
        return (
          <Animated.View
            key={l.key}
            {...(active ? pan.panHandlers : null)}
            pointerEvents={active ? 'auto' : 'none'}
            accessibilityElementsHidden={!active}
            importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
            style={[
              StyleSheet.absoluteFill,
              {
                transform: [
                  {
                    translateX: active
                      ? x
                      : x.interpolate({ inputRange: [0, width], outputRange: [-width * 0.3, 0], extrapolate: 'clamp' }),
                  },
                ],
              },
            ]}
          >
            <LayerSlot active={active} claim={s => (slot.current = s)}>
              {l.view}
            </LayerSlot>
            {!active && (
              <Animated.View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  top: -insets.top,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: '#1E1410',
                  opacity: x.interpolate({ inputRange: [0, width], outputRange: [0.18, 0], extrapolate: 'clamp' }),
                }}
              />
            )}
          </Animated.View>
        );
      })}
    </View>
  );
}
