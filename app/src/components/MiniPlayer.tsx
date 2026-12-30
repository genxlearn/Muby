import React, { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { durationText, sideName, sleepLimit, sleepMinutes } from '../data/logText';
import { Route, useApp, useOptionalApp } from '../navigation/AppContext';
import { isLocked } from '../data/soothing';
import { bothDone, switchAt, useFinishFeed, useSwitchAfter } from '../state/feedClock';
import { useOptionalSound, useSound } from '../state/SoundContext';
import { clockOf, elapsedMs, FeedTimer, RunningTimer, sideMs, SleepTimer, useTick, useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';
import { Ic } from './Icon';

const BAR = 58;
const GAP = 6;
/** Tiện ích and Dỗ bé have their own button for the sound. */
const carriesSound = (r: Route) => r.stack === 'sounds' || (!r.stack && r.tab === 'tools');

function useBars() {
  const playing = useOptionalSound()?.playback;
  const route = useOptionalApp()?.route;
  const { timer } = useTimers();
  return {
    sound: !!playing && !(route && carriesSound(route)),
    clock: !!timer && route?.flow === 'app',
  };
}

/** What the bars take off the bottom of a page, with the gaps around them. */
export function useMiniPlayerSpace() {
  const { sound, clock } = useBars();
  const n = +sound + +clock;
  return n ? n * BAR + (n - 1) * GAP + 8 : 0;
}

function Bar({
  bg,
  title,
  sub,
  open,
  onOpen,
  children,
}: {
  bg: string;
  title: string;
  sub: string;
  /** What a tap on the words does, for VoiceOver. */
  open: string;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  return (
    <View
      style={{
        minHeight: BAR,
        borderRadius: 23,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingLeft: 17,
        paddingRight: 8,
        backgroundColor: bg,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${sub}. ${open}`}
        onPress={onOpen}
        style={{ flex: 1, minHeight: 46, justifyContent: 'center', gap: 1 }}
      >
        <Txt numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ fontSize: 16, fontWeight: '600', color: '#FFFFFF' }}>
          {title}
        </Txt>
        <Txt numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ fontSize: 13, fontVariant: ['tabular-nums'], color: '#F1E8FF' }}>
          {sub}
        </Txt>
      </Pressable>
      {children}
    </View>
  );
}

const LIT = { bg: '#FFE3DE', ink: '#8B2639' };
const QUIET = { bg: '#8A4456', ink: '#FFFFFF' };

function BarButton({ label, bg = LIT.bg, ink = LIT.ink, name, onPress }: { label: string; bg?: string; ink?: string; name?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={onPress}
      style={({ pressed }) => ({
        minWidth: 74,
        minHeight: 46,
        borderRadius: 20,
        paddingHorizontal: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 15, fontWeight: '600', color: ink }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** The clock that is running, on every page: she is holding the baby and is
 *  reading something else when the feed ends. */
function ClockBar({ timer }: { timer: NonNullable<RunningTimer> }) {
  useTick(timer.kind === 'feed' ? !!timer.side : timer.endedAt == null);
  return timer.kind === 'feed' ? <FeedBar feed={timer} /> : <SleepBar sleep={timer} />;
}

function FeedBar({ feed }: { feed: FeedTimer }) {
  const ctx = useApp();
  const { switchSide } = useTimers();
  const finish = useFinishFeed();
  const { minutes } = useSwitchAfter();
  const side = feed.side ?? feed.held ?? feed.last ?? 'left';
  const other = side === 'left' ? 'right' : 'left';
  const paused = !feed.side;
  const at = switchAt(feed, minutes);
  const due = at != null && at <= Date.now();
  const both = due && bothDone(feed, minutes);
  return (
    <Bar
      bg="#5A2A38"
      title={due ? `${sideName(side)} đã ${minutes} phút` : paused ? 'Bú tạm dừng' : 'Đang bú'}
      sub={both ? 'Cả hai bên đã đủ số phút' : due ? `Đổi sang ${sideName(other)}?` : `${sideName(side)} ${clockOf(sideMs(feed, side))}`}
      open="Mở đồng hồ bú"
      onOpen={() => ctx.openLog('feed')}
    >
      <BarButton
        label={paused ? 'Tiếp tục' : 'Đổi bên'}
        name={paused ? undefined : 'Đổi sang bên ' + sideName(other).toLowerCase()}
        {...(due && !both ? LIT : QUIET)}
        onPress={() => void switchSide(paused ? side : other)}
      />
      <BarButton
        label="Xong"
        name="Bé bú xong"
        {...(due && !both ? QUIET : LIT)}
        onPress={() => void finish(feed).then(r => r === 'long' && ctx.openLog('fed'))}
      />
    </Bar>
  );
}

function SleepBar({ sleep }: { sleep: SleepTimer }) {
  const ctx = useApp();
  const held = sleep.endedAt != null;
  const limit = sleepLimit(sleep.startedAt);
  const long = !held && elapsedMs(sleep) > limit * 60000;
  const save = () => ctx.openLog('woke');
  return (
    <Bar
      bg="#392957"
      title={held ? 'Giấc ngủ ' + durationText(sleepMinutes(sleep.startedAt, sleep.endedAt!)) : long ? `Đang ngủ hơn ${limit / 60} giờ` : 'Đang ngủ'}
      sub={held ? 'Chưa lưu' : long ? 'Bé dậy chưa?' : clockOf(elapsedMs(sleep))}
      open={held ? 'Xem và lưu' : 'Mở đồng hồ ngủ'}
      onOpen={held ? save : () => ctx.openLog('sleep')}
    >
      <BarButton label={held ? 'Xem và lưu' : 'Bé đã dậy'} onPress={save} />
    </Bar>
  );
}

const leftOf = (seconds: number) => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
/** "Đang phát · còn 12:40" */
export const soundWords = ({ loading, paused, seconds }: { loading: boolean; paused: boolean; seconds: number }) =>
  loading ? 'Đang mở…' : (paused ? 'Đã tạm dừng' : 'Đang phát') + ' · còn ' + leftOf(seconds);

/** The sound she played last, started or paused with one tap wherever she is. */
export function useQuickSound() {
  const ctx = useApp();
  const s = useSound();
  const { playback } = s;
  const sound = playback?.sound ?? s.last;
  const playing = !!playback && !playback.paused;
  return {
    sound,
    playing,
    name: (playing ? 'Tạm dừng ' : 'Phát ') + sound.name,
    press: () => (!playback && isLocked(sound, ctx.premium) ? ctx.openPaywall('Nghe ' + sound.name.toLowerCase()) : s.toggle(sound)),
  };
}

/** The clock and the sound that go on after she has left their page: tap the
 *  words to go back, or stop them right here. */
export function MiniPlayer({ nav }: { nav: boolean }) {
  const ctx = useApp();
  const insets = useSafeAreaInsets();
  const s = useOptionalSound();
  const { timer } = useTimers();
  const show = useBars();
  const error = s?.error;
  useEffect(() => {
    if (error) ctx.toast(error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
  if (!show.sound && !show.clock) return null;
  const playback = show.sound ? s?.playback : null;
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 12,
        right: 12,
        bottom: nav ? 69 + Math.max(10, insets.bottom) : Math.max(8, insets.bottom + 4),
        gap: GAP,
      }}
    >
      {show.clock && timer && <ClockBar timer={timer} />}
      {s && playback && (
        <Bar bg="#392957" title={playback.sound.name} sub={soundWords(playback)} open="Mở Dỗ bé" onOpen={() => ctx.go('sounds')}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={(playback.paused ? 'Phát tiếp ' : 'Tạm dừng ') + playback.sound.name}
            onPress={() => s.toggle(playback.sound)}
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
            <Ic name={playback.paused ? 'play' : 'pause'} size={21} color="#FFFFFF" />
          </Pressable>
          <BarButton label="Dừng" name={'Dừng ' + playback.sound.name} onPress={s.stop} />
        </Bar>
      )}
    </View>
  );
}
