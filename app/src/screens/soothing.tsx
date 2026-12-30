/* Dỗ bé: the sounds, when they stop and how loud they are, on one page.
   The sound itself lives in <SoundProvider> above it, so it keeps playing
   when she leaves the page or locks the phone. */
import React from 'react';
import { Pressable, View } from 'react-native';
import { Ic, IconName } from '../components';
import { soundWords } from '../components/MiniPlayer';
import { Pill, PlainPage, Stepper, Toggle, usePlain } from '../components/Plain';
import { Art, Heading } from '../components/Wonder';
import { durations, isLocked, Sound, sounds } from '../data/soothing';
import { useApp } from '../navigation/AppContext';
import { useSound } from '../state/SoundContext';
import { Txt } from '../theme/Txt';

export function SoundScreen() {
  const ctx = useApp();
  const c = usePlain();
  const s = useSound();
  const { playback } = s;
  const play = (sound: Sound) =>
    playback?.sound !== sound && isLocked(sound, ctx.premium)
      ? ctx.openPaywall('Nghe ' + sound.name.toLowerCase(), () => s.toggle(sound))
      : s.toggle(sound);
  const status = !playback
    ? 'Lần nghe gần nhất'
    : soundWords(playback);
  return (
    <PlainPage title="Dỗ bé" gap={6}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          minHeight: 125,
          borderRadius: 26,
          paddingLeft: 6,
          paddingRight: 14,
          marginBottom: 6,
          backgroundColor: c.lilac,
        }}
      >
        <Art name="moon" size={116} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt style={{ fontSize: 14, lineHeight: 21, fontWeight: '600', fontVariant: ['tabular-nums'], color: c.violet }}>{status}</Txt>
          <Heading size={20}>{(playback?.sound ?? s.last).name}</Heading>
        </View>
      </View>
      {sounds.map(sound => {
        const mine = playback?.sound === sound;
        const playing = mine && !playback.paused;
        const locked = isLocked(sound, ctx.premium);
        return (
          <Pressable
            key={sound.id}
            accessibilityRole="button"
            accessibilityState={{ selected: mine }}
            accessibilityLabel={(playing ? 'Tạm dừng ' : 'Phát ') + sound.name + (locked ? ', Premium' : '')}
            onPress={() => play(sound)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 17,
              minHeight: 54,
              borderRadius: 19,
              paddingHorizontal: 16,
              paddingVertical: 8,
              backgroundColor: mine ? c.lilac : c.tile,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Ic name={sound.icon as IconName} size={22} color={c.violet} />
            <View style={{ flex: 1, gap: 1 }}>
              <Txt style={{ fontSize: 16, fontWeight: '600', color: mine ? c.violet : c.text }}>{sound.name}</Txt>
              <Txt style={{ fontSize: 13, lineHeight: 18, color: mine ? c.violet : c.muted }}>{sound.about}</Txt>
            </View>
            <Ic name={playing ? 'pause' : locked ? 'lock' : 'play'} size={22} color={mine ? c.violet : c.text} />
          </Pressable>
        );
      })}
      <View style={{ paddingTop: 12, paddingBottom: 4 }}>
        <Heading size={19}>Hẹn giờ tắt</Heading>
      </View>
      <View style={{ flexDirection: 'row', gap: 7 }}>
        {durations.map(n => (
          <Pill key={n} flex tone="violet" label={n + ' phút'} on={n === s.minutes} onPress={() => s.setMinutes(n)} />
        ))}
      </View>
      <View style={{ paddingTop: 12, paddingBottom: 4 }}>
        <Heading size={19}>Âm lượng</Heading>
      </View>
      <Stepper
        value={s.volume + '%'}
        less="Giảm âm lượng"
        more="Tăng âm lượng"
        onLess={s.volume > 0 ? () => s.setVolume(s.volume - 10) : undefined}
        onMore={s.volume < 100 ? () => s.setVolume(s.volume + 10) : undefined}
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          minHeight: 56,
          borderRadius: 28,
          paddingLeft: 18,
          paddingRight: 14,
          paddingVertical: 8,
          marginTop: 10,
          backgroundColor: c.tile,
        }}
      >
        <Txt style={{ flex: 1, fontSize: 15, fontWeight: '600', color: c.text }}>Phát khi khóa máy</Txt>
        <Toggle on={s.background} label="Phát khi khóa máy" onPress={() => s.setBackground(!s.background)} />
      </View>
      <Txt style={{ fontSize: 14, lineHeight: 20, paddingTop: 4, textAlign: 'center', color: c.muted }}>
        Mẹ đặt máy xa bé và mở âm lượng nhỏ.
      </Txt>
    </PlainPage>
  );
}
