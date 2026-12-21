import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, AppState, Easing, Image, View } from 'react-native';
import { useReduceMotion } from '../theme/motion';
import { GRID, poses } from './poses';

type Clip = typeof poses[keyof typeof poses];
type Props = { width: number; height: number; children: React.ReactNode; stillOnly?: boolean };
const frames = Array.from({ length: GRID * GRID }, (_, i) => i);

function Film({ clip, width, height, onStart, onEnd }: Omit<Props, 'children'> & {
  clip: Clip; onStart: () => void; onEnd: () => void;
}) {
  // iOS interpolates even a stepped easing curve between display ticks.
  // Snap the actual native value before deriving BOTH axes, including row
  // changes. Starting at 0.5 rounds to the nearest frame without a JS timer.
  const clock = useRef(new Animated.Value(0.5)).current;
  const transform = useMemo(() => {
    const frame = Animated.subtract(clock, Animated.modulo(clock, 1));
    return [
      { translateX: frame.interpolate({ inputRange: frames, outputRange: frames.map(i => -(i % GRID) * width) }) },
      { translateY: frame.interpolate({ inputRange: frames, outputRange: frames.map(i => -Math.floor(i / GRID) * height) }) },
    ];
  }, [clock, width, height]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!loaded) return;
    const animation = Animated.timing(clock, {
      toValue: frames.length - 0.5,
      duration: 1440,
      easing: Easing.linear,
      useNativeDriver: true,
      isInteraction: false,
    });
    animation.start(({ finished }) => { if (finished) onEnd(); });
    return () => animation.stop();
  }, [clock, loaded, onEnd]);
  return (
    <Animated.Image
      source={clip.motion()} resizeMode="stretch" fadeDuration={0} accessible={false}
      onLoad={() => { setLoaded(true); onStart(); }} onError={onEnd}
      style={{ position: 'absolute', left: 0, top: 0, width: width * GRID, height: height * GRID,
        opacity: loaded ? 1 : 0, transform }}
    />
  );
}

function Player({ clip, width, height, children, stillOnly }: Props & { clip: Clip }) {
  const [phase, setPhase] = useState<'poster' | 'idle' | 'loading' | 'playing' | 'done' | 'failed'>('poster');
  const reduce = useReduceMotion(true) || stillOnly;
  const finish = React.useCallback(() => setPhase('done'), []);
  const settled = phase === 'failed' || phase === 'done';
  useEffect(() => {
    if (settled) return;
    const sub = AppState.addEventListener('change', state => { if (state !== 'active') finish(); });
    return () => sub.remove();
  }, [settled, finish]);
  useEffect(() => {
    if (reduce || phase !== 'idle') return;
    let idle: number | undefined;
    const timer = setTimeout(() => {
      const begin = () => {
        if (AppState.currentState === 'active') setPhase(p => p === 'idle' ? 'loading' : p);
      };
      if (typeof requestIdleCallback === 'function') idle = requestIdleCallback(begin);
      else begin();
    }, 550);
    return () => {
      clearTimeout(timer);
      if (idle != null) cancelIdleCallback(idle);
    };
  }, [reduce, phase]);
  useEffect(() => {
    if (reduce && (phase === 'loading' || phase === 'playing')) finish();
  }, [reduce, phase, finish]);

  if (phase === 'failed') return <>{children}</>;
  const playing = !reduce && phase === 'playing';
  return (
    <View pointerEvents="none" style={{ width, height, overflow: 'hidden' }}>
      <Image source={clip.still()} resizeMode="stretch" accessible={false} fadeDuration={0}
        style={{ width, height, opacity: playing ? 0 : 1 }}
        onLoad={() => setPhase(p => p === 'poster' ? 'idle' : p)} onError={() => setPhase('failed')} />
      {!reduce && (phase === 'loading' || playing) &&
        <Film clip={clip} width={width} height={height} onStart={() => setPhase('playing')} onEnd={finish} />}
    </View>
  );
}

export function Illustration({ name, ...props }: Props & { name: string }) {
  const clip = poses[name as keyof typeof poses];
  return clip ? <Player key={name} clip={clip} {...props} /> : <>{props.children}</>;
}
