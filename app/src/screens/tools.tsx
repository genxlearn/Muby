/* Tiện ích chăm bé: log something in a tap or two, see today, soothe, and
   follow how the baby grows. A clock that is running sits on top. */
import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ic } from '../components';
import { ArtRow, PlainPage, usePlain } from '../components/Plain';
import { Art, Heading, Picture } from '../components/Wonder';
import { EASY } from '../data/easy';
import { dayTotals, minutesFrom, sideName } from '../data/logText';
import { measureUnits } from '../data/measureUnits';
import { isLocked } from '../data/soothing';
import { easyStage } from '../data/today';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { agoOf, LogType, useLogs } from '../state/LogContext';
import { useSound } from '../state/SoundContext';
import { clockOf, elapsedMs, RunningTimer, sideMs, useTick, useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';

const two = (n: number) => String(n).padStart(2, '0');
const long = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(two).join(':');
};

function CardButton({ label, bg, ink, width, onPress }: { label: string; bg: string; ink: string; width: number; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minWidth: width,
        minHeight: 46,
        borderRadius: 24,
        paddingHorizontal: 12,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Txt maxFontSizeMultiplier={1.3} style={{ fontSize: 14, fontWeight: '600', color: ink }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** The clock that is running, with the one or two things she does next. */
function Running({ timer }: { timer: NonNullable<RunningTimer> }) {
  const c = usePlain();
  const ctx = useApp();
  const { switchSide } = useTimers();
  useTick(true);
  const sleep = timer.kind === 'sleep';
  /* A null side is a clock an older build had paused. */
  const side = timer.kind === 'feed' ? (timer.side ?? timer.held ?? timer.last ?? 'left') : 'left';
  const paused = timer.kind === 'feed' && !timer.side;
  const left = side === 'left';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        minHeight: 88,
        borderRadius: 24,
        paddingLeft: 8,
        paddingRight: 11,
        paddingVertical: 10,
        marginBottom: 2,
        backgroundColor: sleep ? c.lilac : c.peach,
      }}
    >
      <Art name={sleep ? 'moon' : 'nursing'} size={56} />
      <View style={{ flex: 1 }}>
        <Txt style={{ fontSize: 14, lineHeight: 21, fontWeight: '600', color: sleep ? c.violet : c.rust }}>
          {sleep ? 'Bé đang ngủ' : (paused ? 'Tạm dừng bên ' : 'Bú bên ') + sideName(side).toLowerCase()}
        </Txt>
        <Txt
          numberOfLines={1}
          adjustsFontSizeToFit
          accessibilityLabel={sleep ? undefined : 'Tổng thời gian ' + clockOf(elapsedMs(timer))}
          style={{ fontSize: 25, lineHeight: 34, fontWeight: '700', fontVariant: ['tabular-nums'], color: c.text }}
        >
          {timer.kind === 'sleep' ? long(elapsedMs(timer)) : clockOf(sideMs(timer, side))}
        </Txt>
      </View>
      {sleep ? (
        <CardButton label="Bé đã dậy" width={134} bg={c.violet} ink={c.ink} onPress={() => ctx.openLog('woke')} />
      ) : (
        <>
          <CardButton
            label={paused ? 'Đếm tiếp' : 'Đổi bên'}
            width={86}
            bg={c.paper}
            ink={c.accent}
            onPress={() => void switchSide(paused ? side : left ? 'right' : 'left')}
          />
          <CardButton label="Dừng" width={72} bg={c.accent} ink={c.ink} onPress={() => ctx.openLog('fed')} />
        </>
      )}
    </View>
  );
}

export function ToolsScreen() {
  const ctx = useApp();
  const c = usePlain();
  const { state } = useBaby();
  const { logs, latestMeasurement, latestEntryOf, error, reload } = useLogs();
  const { timer } = useTimers();
  const sound = useSound();
  /* "2 giờ trước" moves on while the page is open. */
  const [, tick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => tick(n => n + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const running = !!timer;
  const ago = (type: LogType) => {
    const e = logs.find(l => l.type === type);
    if (!e) return 'Chưa ghi';
    /* A sleep is as long ago as the moment the baby woke up. */
    return agoOf(e.at + (type === 'sleep' ? (e.minutes ?? minutesFrom(e.detail) ?? 0) * 60000 : 0));
  };
  const tiles = [
    ['feed', 'Bú', <Picture key="a" toy index={0} size={48} />, c.peach],
    ['sleep', 'Ngủ', <Picture key="a" toy index={1} size={48} />, c.lilac],
    ['diaper', 'Tã', <Picture key="a" toy index={2} size={48} />, c.mint],
    ['mood', 'Tâm trạng', <Art key="a" name="smile" size={48} />, c.yellow],
  ] as const;

  const today = new Date().toDateString();
  const totals = dayTotals(logs.filter(e => new Date(e.at).toDateString() === today));
  const figures = [
    [totals.feeds, 'Bú'],
    [totals.sleep, 'Ngủ'],
    [totals.diapers, 'Thay tã'],
  ];

  const { last, playback } = sound;
  const now = playback?.sound ?? last;
  const playing = !!playback && !playback.paused;
  const play = () => {
    if (!playback && isLocked(now, ctx.premium)) return ctx.openPaywall('Nghe ' + now.name.toLowerCase());
    sound.toggle(now);
  };

  const weight = latestEntryOf('weight');
  const units = measureUnits(ctx.imperial);
  const measured = (weight ? (['weight', weight] as const) : null) ??
    (latestEntryOf('height') ? (['height', latestEntryOf('height')!] as const) : null) ??
    (latestEntryOf('head') ? (['head', latestEntryOf('head')!] as const) : null);
  const on = (at: number) => two(new Date(at).getDate()) + '/' + two(new Date(at).getMonth() + 1);
  const stage = EASY.find(e => e.stage === easyStage(state)) ?? EASY[0];

  return (
    <PlainPage tab title="Tiện ích chăm bé" gap={8}>
      {timer && <Running timer={timer} />}
      <Heading size={20}>Ghi nhanh</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {tiles.map(([kind, label, art, tint]) => (
          <Pressable
            key={kind}
            accessibilityRole="button"
            accessibilityLabel={`Ghi ${label.toLowerCase()}, ${ago(kind).toLowerCase()}`}
            onPress={() => ctx.openLog(kind)}
            style={({ pressed }) => ({
              flexBasis: '46%',
              flexGrow: 1,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 6,
              minHeight: running ? 67 : 82,
              borderRadius: 22,
              paddingHorizontal: 8,
              paddingVertical: 8,
              backgroundColor: tint,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            {art}
            <View style={{ flex: 1, gap: 1 }}>
              <Txt numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 16, lineHeight: 23, fontWeight: '600', color: c.text }}>
                {label}
              </Txt>
              <Txt style={{ fontSize: 13, lineHeight: 18, color: c.muted }}>{ago(kind)}</Txt>
            </View>
          </Pressable>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={error ? 'Chưa đọc được nhật ký, thử tải lại' : `Hôm nay: bú ${totals.feeds}, ngủ ${totals.sleep}, thay tã ${totals.diapers}. Mở nhật ký`}
        onPress={() => (error ? reload() : ctx.go('history'))}
        style={({ pressed }) => ({
          minHeight: running ? 102 : 116,
          borderRadius: 24,
          paddingTop: 9,
          paddingBottom: running ? 10 : 18,
          marginTop: running ? 3 : 8,
          backgroundColor: c.tile,
          opacity: pressed ? 0.75 : 1,
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 18 }}>
          <View style={{ flex: 1 }}>
            <Heading size={19}>Hôm nay</Heading>
          </View>
          <Txt style={{ fontSize: 14, fontWeight: '600', color: c.accent }}>{error ? 'Thử tải lại' : 'Nhật ký'}</Txt>
          {!error && <Ic name="chevron" size={17} color={c.accent} />}
        </View>
        {error ? (
          <Txt style={{ fontSize: 14, lineHeight: 20, paddingHorizontal: 16, paddingTop: 6, color: c.muted }}>
            Chưa đọc được nhật ký trên máy. Những gì mẹ đã ghi vẫn còn.
          </Txt>
        ) : (
          <View style={{ flexDirection: 'row', paddingHorizontal: 8, paddingTop: 6 }}>
            {figures.map(([value, label], i) => (
              <View key={label} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 4, borderLeftWidth: i ? 1 : 0, borderLeftColor: c.line }}>
                <Txt numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 20, lineHeight: 28, fontWeight: '700', color: c.text }}>
                  {value}
                </Txt>
                <Txt style={{ fontSize: 13, lineHeight: 19, color: c.muted }}>{label}</Txt>
              </View>
            ))}
          </View>
        )}
      </Pressable>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: running ? 69 : 78,
          borderRadius: 23,
          paddingLeft: 9,
          paddingRight: 15,
          marginTop: running ? 3 : 8,
          backgroundColor: c.lilac,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Dỗ bé, ' + now.name + '. Chọn âm thanh'}
          onPress={() => ctx.go('sounds')}
          style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, opacity: pressed ? 0.7 : 1 })}
        >
          <Art name="moon" size={60} />
          <View style={{ flex: 1, gap: 1 }}>
            <Txt style={{ fontSize: 17, lineHeight: 24, fontWeight: '600', color: c.text }}>Dỗ bé</Txt>
            <Txt style={{ fontSize: 14, lineHeight: 20, color: c.violet }}>{now.name}</Txt>
          </View>
          <Ic name="chevron" size={18} color={c.violet} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={(playing ? 'Tạm dừng ' : 'Phát ') + now.name}
          onPress={play}
          style={({ pressed }) => ({
            width: 48,
            height: 48,
            borderRadius: 24,
            marginLeft: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: c.violet,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Ic name={playing ? 'pause' : 'play'} size={20} color={c.ink} />
        </Pressable>
      </View>

      <View style={{ marginTop: running ? 0 : 6 }}>
        <Heading size={20}>Theo dõi</Heading>
      </View>
      <ArtRow
        height={running ? 58 : 66}
        art={<Art name="measuring" size={50} />}
        title="Số đo"
        sub={
          measured && latestMeasurement
            ? units.format(measured[0], measured[1].value) + ' · ' + on(measured[1].at)
            : 'Chưa có số đo'
        }
        onPress={() => ctx.go('growth')}
      />
      <ArtRow
        height={running ? 58 : 66}
        art={<Art name="routine" size={50} />}
        title="EASY"
        sub={stage.name + ' · ' + stage.title}
        onPress={() => ctx.go('easy')}
      />
    </PlainPage>
  );
}
