/* Tiện ích chăm bé: log something in a tap or two, see today, soothe, and
   follow how the baby grows. A clock that is running is in the bar at the
   bottom, as on every other page. */
import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ic } from '../components';
import { soundWords, useQuickSound } from '../components/MiniPlayer';
import { ArtRow, PlainPage, usePlain } from '../components/Plain';
import { Art, Heading, Picture } from '../components/Wonder';
import { EASY } from '../data/easy';
import { dayTotals, isMeal, minutesFrom } from '../data/logText';
import { measureUnits } from '../data/measureUnits';
import { easyStage } from '../data/today';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { agoOf, LogType, useLogs } from '../state/LogContext';
import { useSound } from '../state/SoundContext';
import { useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';

const two = (n: number) => String(n).padStart(2, '0');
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

  const ago = (type: LogType) => {
    if (timer?.kind === type) return timer.kind === 'sleep' && timer.endedAt != null ? 'Chưa lưu' : 'Đang đếm';
    const e = logs.find(l => l.type === type && !isMeal(l));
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

  const { playback } = sound;
  const quick = useQuickSound();
  const { sound: now, playing } = quick;

  const weight = latestEntryOf('weight');
  const units = measureUnits(ctx.imperial);
  const measured = (weight ? (['weight', weight] as const) : null) ??
    (latestEntryOf('height') ? (['height', latestEntryOf('height')!] as const) : null) ??
    (latestEntryOf('head') ? (['head', latestEntryOf('head')!] as const) : null);
  const on = (at: number) => two(new Date(at).getDate()) + '/' + two(new Date(at).getMonth() + 1);
  const stage = EASY.find(e => e.stage === easyStage(state)) ?? EASY[0];

  return (
    <PlainPage tab title="Tiện ích chăm bé" gap={8}>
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
              minHeight: 82,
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
          minHeight: 116,
          borderRadius: 24,
          paddingTop: 9,
          paddingBottom: 18,
          marginTop: 8,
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
          minHeight: 78,
          borderRadius: 23,
          paddingLeft: 9,
          paddingRight: 15,
          marginTop: 8,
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
            <Txt style={{ fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'], color: c.violet }}>
              {now.name}
              {playback ? ' · ' + soundWords(playback).split(' · ').pop()!.toLowerCase() : ''}
            </Txt>
          </View>
          <Ic name="chevron" size={18} color={c.violet} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={quick.name}
          onPress={quick.press}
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

      <View style={{ marginTop: 6 }}>
        <Heading size={20}>Theo dõi</Heading>
      </View>
      <ArtRow
        height={66}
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
        height={66}
        art={<Art name="routine" size={50} />}
        title="EASY"
        sub={stage.name + ' · ' + stage.title}
        onPress={() => ctx.go('easy')}
      />
    </PlainPage>
  );
}
