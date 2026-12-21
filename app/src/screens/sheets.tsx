import React, { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { Action, Heading } from '../components/Wonder';
import { ChipV2, PillButton, Sheet, TimeStepper } from '../components';
export { SoothingSheet } from './soothing';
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
  { id: 'mood', emo: 'blissful', onesie: 'cream', label: 'Tâm trạng', sub: '', icon: '💛' },
  { id: 'measure', emo: 'snug', onesie: 'lavender', label: 'Số đo', sub: '', icon: 'growth' },
  { id: 'history', emo: 'curious', onesie: 'orange', label: 'Xem nhật ký', sub: '', icon: 'edit' },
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
    hint: 'Bé vừa bú bao nhiêu?',
    opts: ['60 ml', '80 ml', '100 ml', '120 ml'],
    more: ['20 ml', '40 ml', '140 ml', '160 ml', '180 ml', '200 ml'],
    timer: { label: 'Bú mẹ · đếm giờ ›', stack: 'feedtimer' },
  },
  sleep: {
    title: 'Giấc ngủ',
    hint: 'Chọn giờ bắt đầu và thời lượng ngủ.',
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
  ['uncertain', 'Hơi quấy'],
  ['fussy', 'Cáu kỉnh'],
  ['crying', 'Khóc nhiều'],
];

/** One of the 60pt option buttons, two to a row. */
function OptionButton({ label, onPress, selected }: { selected?: boolean; label: string; onPress: () => void }) {
  const { colors, radii } = useTheme();
  const press = usePressScale();
  return (
    <Pressable
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{ flexBasis: '47%', flexGrow: 1 }}
    >
      <Animated.View
        style={[
          {
            height: 60,
            borderRadius: radii.md,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: selected ? colors.bgAccentSoft : colors.bgSurface,
            borderWidth: selected ? 1 : 0,
            borderColor: colors.accentPrimary,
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
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const [preset, setPreset] = useState<number | 'custom'>(0);
  const [customAt, setCustomAt] = useState<number>(Date.now());
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    if (open && ctx.sheet === 'logsleep') {
      setDetail('sleep');
      setValue('');
      setCustomAt(Date.now());
    } else if (!open) {
      setDetail(null);
      setPreset(0);
      setShowMore(false);
    }
  }, [open, ctx.sheet]);

  const resolveAt = () => (preset === 'custom' ? customAt : Date.now() - preset * MIN);

  const tap = (t: (typeof TILES)[number]) => {
    if (t.id === 'measure' || t.id === 'history') return ctx.go(t.id);
    setValue(t.id === 'feed' ? '120 ml' : '');
    setPreset(0);
    setShowMore(false);
    setCustomAt(Date.now());
    setDetail(t.id);
  };

  const save = (typeId: LogType, val: string) => {
    const tile = TILES.find(t => t.id === typeId);
    const label = tile?.label ?? typeId;
    const at = resolveAt();
    if (!val || saving) return;
    setSaving(true);
    logs
      .addLog({ type: typeId, label, detail: val, icon: tile?.icon ?? '💛', at })
      .then(() => {
        ctx.closeSheet();
        ctx.toast(`Đã ghi ${label.toLowerCase()} · ${val}`);
      })
      .catch(() => ctx.toast('Chưa lưu được. Hãy thử lại.'))
      .finally(() => setSaving(false));
  };

  const OD = detail ? LOG_OPTS[detail] : undefined;

  return (
    <Sheet
      open={open}
      onClose={ctx.closeSheet}
      height={detail ? '86%' : '61%'}
      title={detail ? (OD ? OD.title : 'Tâm trạng') : 'Ghi nhanh'}
      sub={detail ? (OD?.hint ?? 'Chọn biểu cảm của bé.') : 'Mẹ muốn ghi gì?'}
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
              <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textPrimary, marginTop: 4 }}>
                {t.label}
              </Txt>
              {t.sub ? (
                <Txt style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>{t.sub}</Txt>
              ) : null}
            </Pressable>
          ))}
        </View>
      ) : null}

      {detail && OD ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingBottom: 8 }}>
          {detail === 'feed' && (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' }}>
              {[-10, 10].map(delta => (
                <React.Fragment key={delta}>
                  {delta > 0 && <Heading size={28}>{value}</Heading>}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={delta < 0 ? 'Giảm 10 ml' : 'Tăng 10 ml'}
                    onPress={() => setValue(Math.max(10, parseInt(value, 10) + delta) + ' ml')}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: colors.bgSunken,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Heading>{delta < 0 ? '−' : '+'}</Heading>
                  </Pressable>
                </React.Fragment>
              ))}
            </View>
          )}
          <View style={{ gap: 8 }}>
            <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textPrimary }}>Lúc nào?</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <ChipV2 label="Vừa xong" selected={preset === 0} onPress={() => setPreset(0)} />
              <ChipV2 label="15 phút trước" selected={preset === 15} onPress={() => setPreset(15)} />
              <ChipV2 label="30 phút trước" selected={preset === 30} onPress={() => setPreset(30)} />
              <ChipV2
                label="Chọn giờ…"
                selected={preset === 'custom'}
                onPress={() => {
                  setCustomAt(resolveAt());
                  setPreset('custom');
                }}
              />
            </View>
          </View>

          {preset === 'custom' ? <TimeStepper value={customAt} onChange={setCustomAt} /> : null}

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {OD.opts.map(o => (
              <OptionButton key={o} label={o} selected={value === o} onPress={() => setValue(o)} />
            ))}
            {showMore && OD.more
              ? OD.more.map(o => (
                  <OptionButton key={o} label={o} selected={value === o} onPress={() => setValue(o)} />
                ))
              : null}
            {OD.timer && ctx.sheet !== 'logsleep' ? (
              <OptionButton
                label={OD.timer.label}
                onPress={() => {
                  ctx.closeSheet();
                  ctx.go(OD.timer!.stack);
                }}
              />
            ) : null}
            {OD.more && !showMore ? <OptionButton label="Khác…" onPress={() => setShowMore(true)} /> : null}
          </View>

          <Action disabled={!value || saving} onPress={() => save(detail as LogType, value)}>
            {detail === 'feed' ? 'Lưu cữ bú' : 'Lưu vào nhật ký'}
          </Action>
          <PillButton
            label="← Quay lại"
            variant="ghost"
            onPress={() => (ctx.sheet === 'logsleep' ? ctx.closeSheet() : setDetail(null))}
          />
        </ScrollView>
      ) : null}

      {detail === 'mood' ? (
        <View style={{ marginTop: 8 }}>
          <Txt style={{ fontSize: 15, fontWeight: '600', marginBottom: 12 }}>Hôm nay bé thế nào?</Txt>
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'space-between' }}>
            {MOODS.map(([emo, label]) => (
              <Pressable
                key={emo}
                onPress={() => setValue(label)}
                accessibilityState={{ selected: label === value }}
                accessibilityRole="button"
                style={({ pressed }) => ({
                  flex: 1,
                  alignItems: 'center',
                  gap: 6,
                  paddingVertical: 12,
                  paddingHorizontal: 2,
                  minHeight: 88,
                  borderRadius: radii.md,
                  backgroundColor: value === label ? colors.bgAccentSoft : colors.bgSurface,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                })}
              >
                <BongFace emotion={emo} size={42} />
                <Txt numberOfLines={1} style={{ fontSize: 11, fontWeight: '600', color: colors.textPrimary }}>
                  {label}
                </Txt>
              </Pressable>
            ))}
          </View>
          <Action disabled={!value || saving} onPress={() => save('mood', value)}>
            Lưu vào nhật ký
          </Action>
          <PillButton
            label="← Quay lại"
            variant="ghost"
            onPress={() => (ctx.sheet === 'logsleep' ? ctx.closeSheet() : setDetail(null))}
          />
        </View>
      ) : null}
    </Sheet>
  );
}
