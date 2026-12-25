/* Âm thanh dỗ bé: the list and the player, two pages of their own.
   The sound itself lives in <SoundProvider> above them, so it keeps playing
   when she leaves the page or locks the phone. */
import { requireOptionalNativeModule } from 'expo';
import { StatusBar } from 'expo-status-bar';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ic, Toggle } from '../components';
import { CircleButton, Copy, Heading, Link, Picture, PillRow, Row, useWonder, WonderPage } from '../components/Wonder';
import { durations, isLocked, SoothingPlayer, sounds, Sound, SoundState } from '../data/soothing';
import { useApp } from '../navigation/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';

// Older development clients don't have this module. Keep the rest of Muby usable.
function loadAudio(): typeof import('expo-audio') | null {
  return requireOptionalNativeModule('ExpoAudio') ? require('expo-audio') : null;
}

interface SoundApi extends SoundState {
  minutes: (typeof durations)[number];
  setMinutes: (n: (typeof durations)[number]) => void;
  volume: number;
  setVolume: (n: number) => void;
  background: boolean;
  setBackground: (on: boolean) => void;
  toggle: (sound: Sound) => void;
}
const Ctx = createContext<SoundApi | null>(null);
const useSound = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSound must be used within <SoundProvider>');
  return c;
};

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SoundState>({ playback: null });
  const [player] = useState(() => new SoothingPlayer(loadAudio(), setState));
  const [minutes, setMinutes] = useState<(typeof durations)[number]>(15);
  const [volume, setVolume] = useState(30);
  const [background, setBackground] = useState(true);
  useEffect(() => {
    const sub = AppState.addEventListener('change', s => player.onAppState(s === 'background'));
    return () => {
      sub.remove();
      player.stop();
    };
  }, [player]);
  const api = useMemo<SoundApi>(
    () => ({
      ...state,
      minutes,
      setMinutes: n => {
        player.setMinutes(n);
        setMinutes(n);
      },
      volume,
      setVolume: n => {
        player.setVolume(n);
        setVolume(n);
      },
      background,
      setBackground: on => {
        player.setBackground(on);
        setBackground(on);
      },
      toggle: sound => void player.toggle(sound),
    }),
    [state, player, minutes, volume, background],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

const leftOf = (seconds: number) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

export function SoundListScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { playback, error } = useSound();
  return (
    <WonderPage
      title="Âm thanh dỗ bé"
      sky={['#E1E2F9', '#FCF7EF']}
      hero={
        <View style={{ alignItems: 'center', paddingBottom: 4 }}>
          <Picture index={0} size={214} />
        </View>
      }
      inset={30}
      gap={9}
      footer={<Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>}
    >
      <View style={{ marginBottom: 14 }}>
        <Heading center>Chọn âm thanh</Heading>
      </View>
      {error && (
        <Txt accessibilityRole="alert" style={{ color: c.accent, textAlign: 'center' }}>
          {error}
        </Txt>
      )}
      {sounds.map((sound, i) => {
        const locked = isLocked(sound, ctx.premium);
        const open = () => ctx.go('sound', undefined, i);
        return (
          <Row
            key={sound.id}
            title={sound.name}
            icon="music"
            chevron={c.accent}
            sub={
              playback?.sound === sound
                ? 'Đang phát · còn ' + leftOf(playback.seconds)
                : locked
                  ? 'Premium'
                  : sound.premium
                    ? 'Đã mở khóa'
                    : 'Miễn phí'
            }
            onPress={() =>
              /* A sound that was already playing when the trial ran out can
                 still be opened, or she would have no way to stop it. */
              locked && playback?.sound !== sound
                ? ctx.openPaywall('Nghe ' + sound.name.toLowerCase(), open, 'Mở âm thanh đã chọn')
                : open()
            }
          />
        );
      })}
    </WonderPage>
  );
}

const MINUTES = durations.map(n => n + ' phút');

export function SoundPlayerScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { colors, radii } = useTheme();
  const insets = useSafeAreaInsets();
  const s = useSound();
  const sound = sounds[ctx.route.item ?? 0] ?? sounds[0];
  const active = s.playback?.sound === sound ? s.playback : null;
  const play = () => {
    if (!active && isLocked(sound, ctx.premium))
      ctx.openPaywall('Nghe ' + sound.name.toLowerCase(), undefined, 'Mở âm thanh đã chọn');
    else s.toggle(sound);
  };
  return (
    <View style={{ flex: 1, marginTop: -insets.top, backgroundColor: c.paper }}>
      <StatusBar style="light" />
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 6 }}
      >
        <View style={{ height: insets.top + 372, overflow: 'hidden', backgroundColor: '#2B2769' }}>
          <Image
            accessible={false}
            source={require('../../assets/wonder/night.png')}
            resizeMode="cover"
            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
          />
          <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 18 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
              <CircleButton icon="back" label="Quay lại" bg="rgba(255,255,255,0.2)" color="#FFFFFF" onPress={ctx.back} />
              <Txt
                accessibilityRole="header"
                style={{ flex: 1, paddingRight: 44, textAlign: 'center', fontSize: 18, fontWeight: '700', color: '#FFFFFF' }}
              >
                Dỗ bé
              </Txt>
            </View>
          </View>
          <Image
            accessible={false}
            source={require('../../assets/wonder/sleeping.png')}
            resizeMode="contain"
            style={{ alignSelf: 'center', width: 182, height: 218, marginTop: 32 }}
          />
        </View>
        <View
          style={{
            flex: 1,
            marginTop: -30,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            backgroundColor: c.paper,
            paddingHorizontal: 22,
            gap: 12,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={(active ? 'Dừng ' : 'Phát ') + sound.name}
            onPress={play}
            style={({ pressed }) => ({
              alignSelf: 'center',
              marginTop: -42,
              width: 82,
              height: 82,
              borderRadius: 41,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#634999',
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <Ic name={active ? 'pause' : 'play'} color="#FFFFFF" size={27} />
          </Pressable>
          <Heading center>{sound.name}</Heading>
          <Copy center small color={c.muted}>
            Đặt máy xa bé và mở âm lượng nhỏ.
          </Copy>
          {s.error && (
            <Txt accessibilityRole="alert" style={{ color: c.accent, textAlign: 'center' }}>
              {s.error}
            </Txt>
          )}
          {s.playback && !active && (
            <Link onPress={() => ctx.replace('sound', undefined, sounds.indexOf(s.playback!.sound))}>
              {'Đang phát · ' + s.playback.sound.name}
            </Link>
          )}
          <Txt style={{ marginTop: 6, fontSize: 16, fontWeight: '600', textAlign: 'center', color: c.violet }}>
            {active?.loading ? 'Đang mở…' : 'Tự tắt sau ' + (active ? leftOf(active.seconds) : s.minutes + ' phút')}
          </Txt>
          <PillRow
            tone="violet"
            options={MINUTES}
            value={s.minutes + ' phút'}
            onPick={v => s.setMinutes(durations[MINUTES.indexOf(v)])}
          />
          {/* The two rows below are not in the frame. Kept until Đức decides
              (BUG-34): the page itself asks her to keep the volume low. */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 }}>
            <Txt style={{ fontSize: 15, fontWeight: '600', flex: 1, color: c.text }}>Âm lượng</Txt>
            {[-10, 10].map(delta => {
              const next = s.volume + delta;
              const disabled = next < 0 || next > 100;
              return (
                <React.Fragment key={delta}>
                  {delta > 0 && (
                    <Txt accessibilityLiveRegion="polite" style={{ width: 52, textAlign: 'center', fontWeight: '600' }}>
                      {s.volume}%
                    </Txt>
                  )}
                  <Pressable
                    disabled={disabled}
                    accessibilityRole="button"
                    accessibilityLabel={(delta < 0 ? 'Giảm' : 'Tăng') + ' âm lượng'}
                    onPress={() => s.setVolume(next)}
                    style={{
                      width: 46,
                      height: 44,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: radii.sm,
                      opacity: disabled ? 0.4 : 1,
                      backgroundColor: c.tile,
                    }}
                  >
                    <Txt style={{ fontSize: 20 }}>{delta < 0 ? '−' : '+'}</Txt>
                  </Pressable>
                </React.Fragment>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt style={{ fontSize: 15, fontWeight: '600', color: c.text }}>Phát khi khóa máy</Txt>
              <Txt style={{ fontSize: 13, color: colors.textSecondary }}>
                {s.background ? 'Âm thanh tiếp tục khi rời Muby' : 'Dừng khi rời ứng dụng'}
              </Txt>
            </View>
            <Toggle on={s.background} onPress={() => s.setBackground(!s.background)} />
          </View>
          <View style={{ flex: 1 }} />
          <Link onPress={() => (ctx.route.previous?.stack === 'sounds' ? ctx.back() : ctx.replace('sounds'))}>
            Đổi âm thanh
          </Link>
          <Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>
        </View>
      </ScrollView>
    </View>
  );
}
