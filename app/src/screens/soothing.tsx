import React, { useEffect, useState } from 'react';
import { AppState, Image, Pressable, View } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import { ChipV2, Ic, Sheet, Toggle } from '../components';
import { durations, isLocked, SoothingPlayer, sounds, Sound, SoundState } from '../data/soothing';
import { Copy, Heading, Link, Picture, Row, useWonder } from '../components/Wonder';
import { useApp } from '../navigation/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';

// Older development clients don't have this module. Keep the rest of Muby usable.
function loadAudio(): typeof import('expo-audio') | null {
  return requireOptionalNativeModule('ExpoAudio') ? require('expo-audio') : null;
}

export function SoothingSheet({ open }: { open: boolean }) {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const [{ playback, error }, setState] = useState<SoundState>({ playback: null });
  const [player] = useState(() => new SoothingPlayer(loadAudio(), setState));
  const [minutes, setMinutes] = useState<number>(15);
  const [volume, setVolume] = useState(30);
  const [background, setBackground] = useState(true);
  useEffect(() => {
    const sub = AppState.addEventListener('change', state => player.onAppState(state === 'background'));
    return () => {
      sub.remove();
      player.stop();
    };
  }, [player]);

  const c = useWonder();
  const [selected, setSelected] = useState<Sound | null>(null);
  useEffect(() => {
    if (!open) setSelected(playback?.sound ?? null);
  }, [open, playback?.sound]);

  const pick = (sound: Sound, play = false) => {
    if (sound !== playback?.sound && isLocked(sound, ctx.premium, ctx.intensity)) {
      ctx.openPaywall('Nghe ' + sound.name.toLowerCase(), () => setSelected(sound), 'Mở âm thanh đã chọn');
    } else if (play) {
      void player.toggle(sound);
    } else {
      setSelected(sound);
    }
  };
  const active = playback && playback.sound === selected ? playback : null;
  const remaining =
    playback && Math.floor(playback.seconds / 60) + ':' + String(playback.seconds % 60).padStart(2, '0');
  return (
    <Sheet open={open} onClose={ctx.closeSheet} height="94%" title={selected ? 'Dỗ bé' : 'Âm thanh dỗ bé'}>
      <View style={{ gap: 12 }}>
        {error && (
          <Txt accessibilityRole="alert" style={{ color: colors.textBrand }}>
            {error}
          </Txt>
        )}
        {!selected ? (
          <>
            <View style={{ borderRadius: 26, backgroundColor: c.pink, padding: 8 }}>
              <Picture size={180} index={0} />
            </View>
            <Heading>Chọn âm thanh</Heading>
            {sounds.map(sound => {
              const locked = isLocked(sound, ctx.premium, ctx.intensity);
              const sub =
                playback?.sound === sound
                  ? 'Đang phát · còn ' + remaining
                  : locked
                    ? 'Premium'
                    : sound.premium && ctx.premium
                      ? 'Đã mở khóa'
                      : 'Miễn phí';
              return (
                <Row key={sound.id} title={sound.name} icon={sound.icon} sub={sub} onPress={() => pick(sound)} />
              );
            })}
          </>
        ) : (
          <>
            <View style={{ borderRadius: 28, overflow: 'hidden', alignItems: 'center', paddingVertical: 14 }}>
              <Image
                source={require('../../assets/wonder/night.png')}
                style={{ position: 'absolute', top: 0, width: '100%', height: '125%' }}
              />
              <Txt serif style={{ fontWeight: '600', fontSize: 24, color: '#FFF8ED' }}>
                {selected.name}
              </Txt>
              <Image source={require('../../assets/wonder/sleeping.png')} style={{ width: 140, height: 168 }} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={(active ? 'Dừng ' : 'Phát ') + selected.name}
                onPress={() => pick(selected, true)}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#FFF4E8',
                }}
              >
                <Ic name={active ? 'pause' : 'play'} color="#583D6B" size={28} />
              </Pressable>
              <Txt style={{ color: '#FFF8ED', marginTop: 9, fontWeight: '600', fontSize: 16 }}>
                {active
                  ? active.loading
                    ? 'Đang mở…'
                    : 'Tự tắt sau ' + remaining
                  : 'Tự tắt sau ' + minutes + ' phút'}
              </Txt>
            </View>
            <Copy center small>
              Đặt máy xa bé và mở âm lượng nhỏ.
            </Copy>
            {playback && !active && (
              <Link onPress={() => setSelected(playback.sound)}>{'Đang phát · ' + playback.sound.name}</Link>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Txt style={{ fontSize: 15, fontWeight: '600', flex: 1 }}>Âm lượng</Txt>
              {[-10, 10].map(delta => {
                const next = volume + delta;
                const disabled = next < 0 || next > 100;
                return (
                  <React.Fragment key={delta}>
                    {delta > 0 && (
                      <Txt
                        accessibilityLiveRegion="polite"
                        style={{ width: 52, textAlign: 'center', fontWeight: '600' }}
                      >
                        {volume}%
                      </Txt>
                    )}
                    <Pressable
                      disabled={disabled}
                      accessibilityRole="button"
                      accessibilityLabel={(delta < 0 ? 'Giảm' : 'Tăng') + ' âm lượng'}
                      onPress={() => {
                        player.setVolume(next);
                        setVolume(next);
                      }}
                      style={{
                        width: 46,
                        height: 44,
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: radii.sm,
                        opacity: disabled ? 0.4 : 1,
                        backgroundColor: colors.bgSunken,
                      }}
                    >
                      <Txt style={{ fontSize: 20 }}>{delta < 0 ? '−' : '+'}</Txt>
                    </Pressable>
                  </React.Fragment>
                );
              })}
            </View>
            <Txt style={{ fontSize: 15, fontWeight: '600' }}>Hẹn giờ tắt</Txt>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {durations.map(n => (
                <ChipV2
                  key={n}
                  label={n + ' phút'}
                  selected={minutes === n}
                  onPress={() => {
                    setMinutes(n);
                    player.setMinutes(n);
                  }}
                />
              ))}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
              <Ic name="moon" size={20} color={colors.activity.sleep.fg} />
              <View style={{ flex: 1, gap: 3 }}>
                <Txt style={{ fontWeight: '600' }}>Phát khi khóa máy</Txt>
                <Txt style={{ fontSize: 13, color: colors.textSecondary }}>
                  {background ? 'Âm thanh tiếp tục khi rời Muby' : 'Dừng khi rời ứng dụng'}
                </Txt>
              </View>
              <Toggle
                on={background}
                onPress={() => {
                  player.setBackground(!background);
                  setBackground(!background);
                }}
              />
            </View>
            <Link onPress={() => setSelected(null)}>Đổi âm thanh</Link>
          </>
        )}
        <Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>
      </View>
    </Sheet>
  );
}
