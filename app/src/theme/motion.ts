/* ============================================================
   MOTION: MVP v2.1

   Source: Figma page "IA · MVP v2.1" §4 Motion, recorded in
   app/REDESIGN-v2.1.md §11.4. The rule the page leads with is that a
   movement must earn its place: it answers a touch, reports a state,
   or walks the eye to something new. Nothing loops where the mother is
   reading, and everything stops under Reduce Motion.

   That last clause is why every hook here takes the reduce-motion flag
   into account rather than leaving it to call sites to remember.
   ============================================================ */
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

/** The one easing curve for everything that animates in. */
export const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

export const DUR = {
  pressIn: 90,
  pressOut: 160,
  enter: 280,
  stagger: 50,
  tab: 220,
  breath: 1600,
} as const;

/** Press target scale, a dent, not a bounce. */
export const PRESS_SCALE = 0.97;

/** "Hoàn thành": spring 0.6 → 1. Used by the Bé đang học tick. */
export const SPRING_DONE = { friction: 5, tension: 160, useNativeDriver: true } as const;

/** Tracks the OS "Reduce Motion" switch, live. */
export function useReduceMotion(initial = false): boolean {
  const [reduce, setReduce] = useState(initial);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then(v => {
      if (alive) setReduce(!!v);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', v => setReduce(!!v));
    return () => {
      alive = false;
      sub?.remove?.();
    };
  }, []);
  return reduce;
}

/**
 * Press feedback for cards, the status strip and the FAB.
 * Spread the handlers onto a Pressable and the style onto an Animated.View.
 */
export function usePressScale(enabled = true) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(1)).current;
  const on = enabled && !reduce;
  const to = (value: number, duration: number) =>
    Animated.timing(v, { toValue: value, duration, easing: EASE, useNativeDriver: true }).start();
  return {
    style: { transform: [{ scale: v }] },
    onPressIn: () => on && to(PRESS_SCALE, DUR.pressIn),
    onPressOut: () => on && to(1, DUR.pressOut),
  };
}

/**
 * Entry for a block on Hôm nay: fade up 10px, staggered by position.
 * Under Reduce Motion the block is simply already there.
 */
export function useEnter(index = 0, enabled = true) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled || reduce) {
      v.setValue(1);
      return;
    }
    const a = Animated.timing(v, {
      toValue: 1,
      duration: DUR.enter,
      delay: index * DUR.stagger,
      easing: EASE,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [enabled, reduce, index, v]);
  return {
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
  };
}

/**
 * The breathing pulse behind a running timer's dot: grows to 1.35 while
 * fading out, 1.6s. This is the one loop the spec allows, because it
 * reports a state rather than decorating one, and it is a dot, not text.
 */
export function useBreath(active: boolean) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active || reduce) {
      v.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(v, { toValue: 1, duration: DUR.breath, easing: EASE, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [active, reduce, v]);
  return {
    opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] }) }],
  };
}

/** The completion spring for a milestone tick. */
export function usePopIn(done: boolean) {
  const reduce = useReduceMotion();
  const v = useRef(new Animated.Value(done ? 1 : 0)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      v.setValue(done ? 1 : 0);
      return;
    }
    if (reduce) {
      v.setValue(done ? 1 : 0);
      return;
    }
    if (done) {
      v.setValue(0.6);
      Animated.spring(v, { toValue: 1, ...SPRING_DONE }).start();
    } else {
      Animated.timing(v, { toValue: 0, duration: DUR.pressOut, easing: EASE, useNativeDriver: true }).start();
    }
  }, [done, reduce, v]);
  return { opacity: v, transform: [{ scale: v }] };
}
