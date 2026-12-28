/* Âm thanh dỗ bé: the list and the player, two pages of their own.
   The sound itself lives in <SoundProvider> above them, so it keeps playing
   when she leaves the page or locks the phone. */
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Image, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ic } from '../components';
import { Art, CircleButton, Copy, Heading, Link, Picture, PillRow, Row, useWonder, WonderPage } from '../components/Wonder';
import { SELLING } from '../data/pricing';
import { durations, isLocked, sounds } from '../data/soothing';
import { useApp } from '../navigation/AppContext';
import { useSound } from '../state/SoundContext';
import { Txt } from '../theme/Txt';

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
                ? (playback.paused ? 'Đã tạm dừng' : 'Đang phát') + ' · còn ' + leftOf(playback.seconds)
                : !SELLING
                  ? 'Chọn và hẹn tắt'
                  : locked
                    ? 'Premium'
                    : sound.premium
                      ? 'Đã mở khóa'
                      : 'Miễn phí'
            }
            onPress={() =>
              locked ? ctx.openPaywall('Nghe ' + sound.name.toLowerCase(), open) : open()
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
  const insets = useSafeAreaInsets();
  const s = useSound();
  const sound = sounds[ctx.route.item ?? 0] ?? sounds[0];
  const active = s.playback?.sound === sound ? s.playback : null;
  const playing = !!active && !active.paused;
  const elsewhere = s.playback && !active ? s.playback : null;
  /* The night gives way so that both links under the controls stay on the
     screen, also with the line about the other sound or on a short phone. */
  const { width, height } = useWindowDimensions();
  const rest = 446 + (elsewhere ? 56 : 0) + (s.error ? 34 : 0);
  const night = Math.max(150, Math.min(260, height - insets.top - insets.bottom - 6 - rest));
  /* Its moon is painted near the top edge. Lower, it clears the battery. */
  const drop = Math.max(0, insets.top - 35);
  const play = () => {
    if (!active && isLocked(sound, ctx.premium))
      ctx.openPaywall('Nghe ' + sound.name.toLowerCase());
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
        <View style={{ height: insets.top + night + 30, overflow: 'hidden', backgroundColor: '#211A54' }}>
          <Image
            accessible={false}
            source={require('../../assets/wonder/night.png')}
            resizeMode="cover"
            style={{ position: 'absolute', top: drop, left: 0, width, height: width * 1.3 }}
          />
          <LinearGradient
            pointerEvents="none"
            colors={['#211A54', '#211A54', 'rgba(33,26,84,0)']}
            locations={[0, drop / (drop + 60), 1]}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: drop + 60 }}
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
          <Art name="moon" size={Math.min(170, night - 86)} />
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
            accessibilityLabel={(playing ? 'Tạm dừng ' : 'Phát ') + sound.name}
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
            <Ic name={playing ? 'pause' : 'play'} color="#FFFFFF" size={27} />
          </Pressable>
          <Heading center>{sound.name}</Heading>
          <Copy center small color={c.muted}>
            Đặt xa cũi, mở nhỏ nhất có thể, hẹn tắt.
          </Copy>
          {s.error && (
            <Txt accessibilityRole="alert" style={{ color: c.accent, textAlign: 'center' }}>
              {s.error}
            </Txt>
          )}
          {elsewhere && (
            <Link onPress={() => ctx.replace('sound', undefined, sounds.indexOf(elsewhere.sound))}>
              {(elsewhere.paused ? 'Đã tạm dừng · ' : 'Đang phát · ') + elsewhere.sound.name}
            </Link>
          )}
          <Txt style={{ marginTop: 6, fontSize: 16, fontWeight: '600', textAlign: 'center', color: c.violet }}>
            {active?.loading
              ? 'Đang mở…'
              : active?.paused
                ? 'Đã tạm dừng · còn ' + leftOf(active.seconds)
                : 'Tự tắt sau ' + (active ? leftOf(active.seconds) : s.minutes + ' phút')}
          </Txt>
          <PillRow
            tone="violet"
            options={MINUTES}
            value={s.minutes + ' phút'}
            onPick={v => s.setMinutes(durations[MINUTES.indexOf(v)])}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Txt style={{ fontSize: 16.5, fontWeight: '600', flex: 1, color: c.text }}>Âm lượng</Txt>
            {[-10, 10].map(delta => {
              const next = s.volume + delta;
              const disabled = next < 0 || next > 100;
              return (
                <React.Fragment key={delta}>
                  {delta > 0 && (
                    <Txt
                      accessibilityLiveRegion="polite"
                      style={{ width: 70, textAlign: 'center', fontSize: 17, fontWeight: '700', color: c.text }}
                    >
                      {s.volume}%
                    </Txt>
                  )}
                  <Pressable
                    disabled={disabled}
                    accessibilityRole="button"
                    accessibilityLabel={(delta < 0 ? 'Giảm' : 'Tăng') + ' âm lượng'}
                    onPress={() => s.setVolume(next)}
                    style={({ pressed }) => ({
                      width: 54,
                      height: 46,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 19,
                      opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
                      backgroundColor: c.lilac,
                    })}
                  >
                    <Txt style={{ fontSize: 18, fontWeight: '600', color: c.violet }}>{delta < 0 ? '−' : '+'}</Txt>
                  </Pressable>
                </React.Fragment>
              );
            })}
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Phát khi khóa máy"
            accessibilityState={{ checked: s.background }}
            onPress={() => s.setBackground(!s.background)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50 }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Txt style={{ fontSize: 16.5, fontWeight: '600', color: c.text }}>Phát khi khóa máy</Txt>
              <Txt style={{ fontSize: 14, color: c.brown }}>
                {s.background ? 'Tiếp tục phát khi rời Muby' : 'Dừng khi rời Muby'}
              </Txt>
            </View>
            <View
              style={{
                width: 74,
                height: 46,
                borderRadius: 19,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: s.background ? c.mint : c.tile,
              }}
            >
              <Txt style={{ fontSize: 16.5, fontWeight: '600', color: s.background ? c.teal : c.muted }}>
                {s.background ? 'Bật' : 'Tắt'}
              </Txt>
            </View>
          </Pressable>
          <View style={{ marginTop: 'auto', gap: 4 }}>
            <Link onPress={() => (ctx.route.previous?.stack === 'sounds' ? ctx.back() : ctx.replace('sounds'))}>
              Đổi âm thanh
            </Link>
            <Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
