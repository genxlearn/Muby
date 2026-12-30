import React, { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Route, useApp, useOptionalApp } from '../navigation/AppContext';
import { useOptionalSound } from '../state/SoundContext';
import { Txt } from '../theme/Txt';
import { Ic } from './Icon';

const BAR = 58;
/** Tiện ích and Dỗ bé have their own button for the sound. */
const carries = ({ stack, tab }: Route) => stack === 'sounds' || (!stack && tab === 'tools');
/** What the bar takes off the bottom of a page, with the gaps around it. */
export function useMiniPlayerSpace() {
  const playing = useOptionalSound()?.playback;
  const route = useOptionalApp()?.route;
  return playing && !(route && carries(route)) ? BAR + 8 : 0;
}

/** The sound that goes on after she has left the player: tap its name to go
 *  back, hold it, or end it. On every page but the two that
 *  carry it themselves. */
export function MiniPlayer({ nav }: { nav: boolean }) {
  const ctx = useApp();
  const insets = useSafeAreaInsets();
  const s = useOptionalSound();
  const here = carries(ctx.route);
  const error = s?.error;
  useEffect(() => {
    if (error) ctx.toast(error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
  if (!s?.playback || here) return null;
  const { sound, paused, loading } = s.playback;
  return (
    <View
      style={{
        position: 'absolute',
        left: 12,
        right: 12,
        bottom: nav ? 69 + Math.max(10, insets.bottom) : Math.max(8, insets.bottom + 4),
        minHeight: BAR,
        borderRadius: 23,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingLeft: 17,
        paddingRight: 10,
        backgroundColor: '#392957',
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Mở Dỗ bé, ' + sound.name}
        onPress={() => ctx.go('sounds')}
        style={{ flex: 1, minHeight: 46, justifyContent: 'center', gap: 1 }}
      >
        <Txt numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ fontSize: 16, fontWeight: '600', color: '#FFFFFF' }}>
          {sound.name}
        </Txt>
        <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 13, color: '#E4DBFF' }}>
          {loading ? 'Đang mở…' : paused ? 'Đã tạm dừng' : 'Đang phát'}
        </Txt>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={paused ? 'Phát tiếp' : 'Tạm dừng'}
        onPress={() => s.toggle(sound)}
        style={({ pressed }) => ({
          width: 46,
          height: 46,
          borderRadius: 23,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#704EAA',
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Ic name={paused ? 'play' : 'pause'} size={21} color="#FFFFFF" />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Dừng ' + sound.name}
        onPress={s.stop}
        style={({ pressed }) => ({
          minWidth: 78,
          minHeight: 46,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FFE3DE',
          opacity: pressed ? 0.8 : 1,
        })}
      >
        <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 16, fontWeight: '600', color: '#8B2639' }}>
          Dừng
        </Txt>
      </Pressable>
    </View>
  );
}
