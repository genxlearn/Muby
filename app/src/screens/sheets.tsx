/* ============================================================
   B4 v2 · GHI NHANH (quick log)  +  2B · Hộp dỗ bé

   Quick log rebuilt from Figma node 42:2416. The step that changed is
   the second one: it now asks *when* as well as *what*, because the
   thing a mother is most often correcting is a feed she is logging
   twenty minutes after it happened.

   Two taps still finish it — the time defaults to "Vừa xong" and the
   amount saves on tap. "Chọn giờ…" is the third tap, for when the
   default is wrong.
   ============================================================ */
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { ChipV2, Chip, Ic, Icon3D, PillButton, Sheet, TimeStepper } from '../components';
import * as D from '../data/sampleData';
import { BongFace, Emotion, Onesie } from '../mascot/Bong';
import { Stack, useApp } from '../navigation/AppContext';
import { LogType, useLogs } from '../state/LogContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { usePressScale } from '../theme/motion';

const MIN = 60 * 1000;

const TILES: { id: string; emo: Emotion; onesie: Onesie; label: string; sub: string; icon: string }[] = [
  { id: 'feed', emo: 'eating', onesie: 'orange', label: 'Cữ ăn', sub: 'chọn lượng', icon: '🍼' },
  { id: 'sleep', emo: 'sleeping', onesie: 'lavender', label: 'Giấc ngủ', sub: 'chọn giờ', icon: '🌙' },
  { id: 'diaper', emo: 'happy', onesie: 'sage', label: 'Tã', sub: 'chọn loại', icon: '💧' },
  { id: 'mood', emo: 'blissful', onesie: 'cream', label: 'Cảm xúc', sub: '', icon: '💛' },
  { id: 'soothe', emo: 'snug', onesie: 'lavender', label: 'Dỗ bé', sub: '', icon: '🎵' },
  { id: 'play', emo: 'curious', onesie: 'orange', label: 'Sunny Play', sub: '', icon: '🌼' },
];

interface OptionSet {
  title: string;
  hint: string;
  opts: string[];
  more?: string[];
  timer?: { label: string; stack: Exclude<Stack, null> };
}

const LOG_OPTS: Record<string, OptionSet> = {
  feed: {
    title: 'Cữ ăn',
    hint: 'Chọn lượng và lúc nào. Hai chạm là xong.',
    opts: ['60 ml', '80 ml', '100 ml', '120 ml'],
    more: ['20 ml', '40 ml', '140 ml', '160 ml', '180 ml', '200 ml'],
    timer: { label: 'Bú mẹ · đếm giờ ›', stack: 'feedtimer' },
  },
  sleep: {
    title: 'Giấc ngủ',
    hint: 'Chọn độ dài và lúc bắt đầu.',
    opts: ['30 phút', '1 giờ', '1 giờ 30', '2 giờ'],
    more: ['15 phút', '45 phút', '2 giờ 30', '3 giờ'],
    timer: { label: 'Đếm giờ ngủ ›', stack: 'sleeptimer' },
  },
  diaper: {
    title: 'Tã',
    hint: 'Tã của bé thế nào?',
    opts: ['Ướt', 'Bẩn', 'Cả hai'],
  },
};

const MOODS: [Emotion, string][] = [
  ['blissful', 'Vui lắm'],
  ['happy', 'Thoải mái'],
  ['uncertain', 'Hơi khó'],
  ['fussy', 'Cáu kỉnh'],
  ['crying', 'Khóc nhiều'],
];

/** One of the 60pt option buttons, two to a row. */
function OptionButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors, radii } = useTheme();
  const press = usePressScale();
  return (
    <Pressable
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="button"
      style={{ flexBasis: '47%', flexGrow: 1 }}
    >
      <Animated.View
        style={[
          {
            height: 60,
            borderRadius: radii.md,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.bgSurface,
          },
          press.style,
        ]}
      >
        <Txt style={{ fontSize: 17, fontWeight: '600', color: colors.textPrimary }}>{label}</Txt>
      </Animated.View>
    </Pressable>
  );
}

export function QuickLogSheet({ open }: { open: boolean }) {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const logs = useLogs();
  const [detail, setDetail] = useState<string | null>(null);
  const [preset, setPreset] = useState<number | 'custom'>(0);
  const [customAt, setCustomAt] = useState<number>(Date.now());
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    if (!open) {
      setDetail(null);
      setPreset(0);
      setShowMore(false);
    }
  }, [open]);

  const resolveAt = () => (preset === 'custom' ? customAt : Date.now() - preset * MIN);

  const tap = (t: (typeof TILES)[number]) => {
    if (t.id === 'soothe') return ctx.openSheet('soothing');
    if (t.id === 'play') { ctx.closeSheet(); ctx.setTab('leap'); return; }
    setPreset(0);
    setShowMore(false);
    setCustomAt(Date.now());
    setDetail(t.id);
  };

  const save = (typeId: LogType, val: string) => {
    const tile = TILES.find(t => t.id === typeId);
    const label = tile?.label ?? typeId;
    const at = resolveAt();
    ctx.closeSheet();
    logs
      .addLog({ type: typeId, label, detail: val, icon: tile?.icon ?? '💛', at })
      .then(() => ctx.toast(`Đã ghi ${label.toLowerCase()} · ${val}. Bạn đang làm rất tốt ❤️`))
      .catch(() => ctx.toast('Chưa lưu được — mama thử lại giúp mình nhé 💛'));
  };

  const OD = detail ? LOG_OPTS[detail] : undefined;

  return (
    <Sheet
      open={open}
      onClose={ctx.closeSheet}
      height="72%"
      title={detail ? (OD ? OD.title : 'Cảm xúc') : 'Ghi nhanh'}
      sub={detail ? OD?.hint ?? 'Chọn một ô là xong.' : 'Chọn một mục, rồi chọn chi tiết. Hai chạm là xong.'}
    >
      {!detail ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11, marginTop: 8 }}>
          {TILES.map(t => (
            <Pressable
              key={t.id}
              onPress={() => tap(t)}
              accessibilityRole="button"
              style={({ pressed }) => ({
                flexBasis: '31%',
                flexGrow: 1,
                aspectRatio: 1,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                backgroundColor: colors.bgSurface,
                borderRadius: radii.md,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              })}
            >
              <BongFace emotion={t.emo} size={48} />
              <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textPrimary, marginTop: 4 }}>{t.label}</Txt>
              {t.sub ? <Txt style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>{t.sub}</Txt> : null}
            </Pressable>
          ))}
        </View>
      ) : null}

      {detail && OD ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingBottom: 8 }}>
          {/* Lúc nào? — the part B4 v2 adds */}
          <View style={{ gap: 8 }}>
            <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textPrimary }}>Lúc nào?</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <ChipV2 label="Vừa xong" selected={preset === 0} onPress={() => setPreset(0)} />
              <ChipV2 label="15 phút trước" selected={preset === 15} onPress={() => setPreset(15)} />
              <ChipV2 label="30 phút trước" selected={preset === 30} onPress={() => setPreset(30)} />
              <ChipV2
                label="Chọn giờ…"
                selected={preset === 'custom'}
                onPress={() => { setCustomAt(resolveAt()); setPreset('custom'); }}
              />
            </View>
          </View>

          {preset === 'custom' ? <TimeStepper value={customAt} onChange={setCustomAt} /> : null}

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {OD.opts.map(o => (
              <OptionButton key={o} label={o} onPress={() => save(detail as LogType, o)} />
            ))}
            {showMore && OD.more
              ? OD.more.map(o => <OptionButton key={o} label={o} onPress={() => save(detail as LogType, o)} />)
              : null}
            {OD.timer ? (
              <OptionButton
                label={OD.timer.label}
                onPress={() => { ctx.closeSheet(); ctx.go(OD.timer!.stack); }}
              />
            ) : null}
            {OD.more && !showMore ? <OptionButton label="Khác…" onPress={() => setShowMore(true)} /> : null}
          </View>

          <PillButton label="← Quay lại" variant="ghost" onPress={() => setDetail(null)} />
        </ScrollView>
      ) : null}

      {detail === 'mood' ? (
        <View style={{ marginTop: 8 }}>
          <Txt style={{ fontSize: 15, fontWeight: '600', marginBottom: 12 }}>Hôm nay bé thế nào?</Txt>
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'space-between' }}>
            {MOODS.map(([emo, label]) => (
              <Pressable
                key={emo}
                onPress={() => save('mood', label.toLowerCase())}
                accessibilityRole="button"
                style={({ pressed }) => ({
                  flex: 1,
                  alignItems: 'center',
                  gap: 6,
                  paddingVertical: 12,
                  paddingHorizontal: 2,
                  minHeight: 88,
                  borderRadius: radii.md,
                  backgroundColor: colors.bgSurface,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                })}
              >
                <BongFace emotion={emo} size={42} />
                <Txt numberOfLines={1} style={{ fontSize: 11, fontWeight: '600', color: colors.textPrimary }}>{label}</Txt>
              </Pressable>
            ))}
          </View>
          <PillButton label="← Quay lại" variant="ghost" onPress={() => setDetail(null)} />
        </View>
      ) : null}
    </Sheet>
  );
}

/** Static volume track (visual only — no slider dependency). */
function VolumeTrack({ disabled }: { disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, height: 20, justifyContent: 'center' }}>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: colors.borderDefault }}>
        <View style={{ width: '60%', height: 4, borderRadius: 2, backgroundColor: disabled ? colors.borderDefault : colors.accentPrimary }} />
      </View>
      <View style={{ position: 'absolute', left: '58%', width: 14, height: 14, borderRadius: 7, backgroundColor: disabled ? colors.borderDefault : colors.accentPrimary }} />
    </View>
  );
}

export function SoothingSheet({ open }: { open: boolean }) {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const [playing, setPlaying] = useState<string | null>(null);
  const [timer, setTimer] = useState(30);
  const [bg, setBg] = useState(true);
  const tintColor = (key: string) =>
    key === 'intensity4' ? colors.intensity[4] : key === 'intensity1' ? colors.intensity[1] : colors.accentSoftBg;
  return (
    <Sheet open={open} onClose={ctx.closeSheet} height="82%" title="Hộp công cụ dỗ bé" sub="Không cần mạng 💤">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 13, paddingBottom: 6, marginTop: 4 }}>
        {D.SOOTHING.map((s) => {
          const locked = s.premium && !ctx.premium && ctx.intensity < 4;
          const isOn = playing === s.id;
          return (
            <View key={s.id} style={{ width: 150, borderRadius: radii.lg, overflow: 'hidden', backgroundColor: colors.bgSunken, borderWidth: 1, borderColor: colors.borderSubtle }}>
              <View style={{ height: 86, backgroundColor: tintColor(s.tintKey), alignItems: 'center', justifyContent: 'center' }}>
                <Icon3D emo={s.emoji} size={50} />
                {locked ? (
                  <View style={{ position: 'absolute', top: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(42,26,20,0.55)', borderRadius: 999, paddingVertical: 3, paddingHorizontal: 9 }}>
                    <Ic name="lock" size={11} sw={2.4} color="#fff" />
                    <Txt style={{ color: '#fff', fontSize: 10.5, fontWeight: '700' }}>Premium</Txt>
                  </View>
                ) : null}
              </View>
              <View style={{ paddingTop: 12, paddingHorizontal: 13, paddingBottom: 14 }}>
                <Txt style={{ fontSize: 14.5, fontWeight: '700' }}>{s.name}</Txt>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
                  <Pressable
                    onPress={() => (locked ? ctx.openPaywall('Mở khóa âm thanh dỗ bé') : setPlaying(isOn ? null : s.id))}
                    style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: locked ? colors.borderDefault : colors.accentPrimary, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Ic name={locked ? 'lock' : isOn ? 'pause' : 'play'} size={20} color={locked ? colors.textMuted : colors.textOnAccent} />
                  </Pressable>
                  <VolumeTrack disabled={locked} />
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Txt style={{ marginTop: 22, fontSize: 13.5, fontWeight: '700', color: colors.textSecondary, marginBottom: 10 }}>Hẹn giờ tắt</Txt>
      <View style={{ flexDirection: 'row', gap: 9 }}>
        {[15, 30, 45, 60].map((t) => (
          <Chip key={t} active={timer === t} onPress={() => setTimer(t)} style={{ flex: 1 }}>{`${t}p`}</Chip>
        ))}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, paddingVertical: 14, paddingHorizontal: 16, backgroundColor: colors.bgSunken, borderRadius: radii.md }}>
        <Txt style={{ fontSize: 14.5, fontWeight: '600' }}>Chạy nền khi tắt màn hình</Txt>
        <Pressable onPress={() => setBg((b) => !b)} style={{ width: 50, height: 30, borderRadius: 999, backgroundColor: bg ? colors.accentPrimary : colors.borderDefault, justifyContent: 'center' }}>
          <View style={{ position: 'absolute', top: 3, left: bg ? 23 : 3, width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' }} />
        </Pressable>
      </View>
    </Sheet>
  );
}
