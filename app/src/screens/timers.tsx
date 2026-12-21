/* ============================================================
   B9 · ĐẾM GIỜ BÚ MẸ   and   B10 · ĐẾM GIỜ NGỦ

   Figma nodes 42:2603 and 42:2671. These are the two screens the IA
   page marks "mới": until now the app could record that a feed or a
   sleep happened, but not that one is happening.

   The elapsed time on screen is always derived from the stored start
   instant (see TimerContext), so backgrounding the app, locking the
   phone or killing it entirely does not lose or drift the count. The
   per-second re-render here only drives the display.
   ============================================================ */
import React, { useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';
import { AppBar, ChipV2, Ic, PillButton, TimeStepper } from '../components';
import { BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useLogs } from '../state/LogContext';
import { clockOf, elapsedMs, Side, sideMs, useTick, useTimers } from '../state/TimerContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { useBreath } from '../theme/motion';

const MIN = 60 * 1000;
const hhmm = (at: number) => {
  const d = new Date(at);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/* ---------- The big clock, with the breathing dot when it runs ---------- */
function Clock({ ms, running }: { ms: number; running: boolean }) {
  const { colors } = useTheme();
  const breath = useBreath(running);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      {running ? (
        <View style={{ width: 10, height: 10, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accentPrimary }} />
          {/* Animated.View, not View: the breath style carries interpolations,
              and a plain View rejects them with "scale must be a number". */}
          <Animated.View
            style={[
              { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accentPrimary },
              breath,
            ]}
          />
        </View>
      ) : null}
      <Txt style={{ fontSize: 64, fontWeight: '600', color: colors.textPrimary }}>{clockOf(ms)}</Txt>
    </View>
  );
}

/* ============================================================
   B9 · Đếm giờ bú mẹ
   ============================================================ */
const FEED_KINDS = ['Bú mẹ', 'Bú bình', 'Ăn dặm'] as const;

function SideButton({
  side,
  label,
  running,
  ms,
  everUsed,
  onPress,
}: {
  side: Side;
  label: string;
  running: boolean;
  ms: number;
  everUsed: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}${running ? ', đang chạy' : ''}`}
      style={{
        flex: 1,
        aspectRatio: 1,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: running ? colors.accentSoftBg : colors.bgSurface,
        /* B9 rings the side she fed on last, so the pill's advice -
           start on the other one - has something to point at. */
        borderWidth: !running && everUsed && ms === 0 ? 1.5 : 0,
        borderColor: colors.accentPrimary,
      }}
    >
      <Ic name={running ? 'pause' : 'play'} size={28} color={running || (everUsed && ms === 0) ? colors.iconBrand : colors.iconPrimary} />
      <Txt style={{ fontSize: 15, fontWeight: '600', color: everUsed && ms === 0 ? colors.textBrand : colors.textPrimary }}>{label}</Txt>
      <Txt style={{ fontSize: 11, fontWeight: '500', color: everUsed && ms === 0 ? colors.textBrand : colors.textSecondary }}>
        {ms > 0 ? clockOf(ms) : everUsed ? 'Lần trước' : '00:00'}
      </Txt>
    </Pressable>
  );
}

export function FeedTimerScreen() {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const { addLog, logs } = useLogs();
  const { timer, startFeed, switchSide, setStartedAt, cancel } = useTimers();
  const [kind, setKind] = useState<string>(FEED_KINDS[0]);
  const [picking, setPicking] = useState(false);
  /* Neither save button disabled itself, so a double tap wrote the cữ twice. */
  const [saving, setSaving] = useState(false);

  const feed = timer?.kind === 'feed' ? timer : null;
  const running = !!feed?.side;
  useTick(running);

  const now = Date.now();
  const left = feed ? sideMs(feed, 'left', now) : 0;
  const right = feed ? sideMs(feed, 'right', now) : 0;
  const total = left + right;

  const lastFeed = logs.find(l => l.type === 'feed');
  const lastSide = lastFeed?.detail?.includes('bên trái') ? 'trái' : lastFeed?.detail?.includes('bên phải') ? 'phải' : null;

  const tapSide = (side: Side) => {
    if (!feed) {
      /* A sleep timer may be running. Say so rather than killing it. */
      void startFeed(side).then(ok => {
        if (!ok) ctx.toast('Đồng hồ ngủ đang chạy. Lưu hoặc hủy giấc ngủ trước khi đếm giờ bú.');
      });
      return;
    }
    if (feed.side === side) return void switchSide(side === 'left' ? 'right' : 'left');
    return void switchSide(side);
  };

  const save = () => {
    if (total <= 0) return;
    const mins = Math.max(1, Math.round(total / MIN));
    const parts: string[] = [];
    if (left > 0) parts.push(`bên trái ${Math.round(left / MIN)}p`);
    if (right > 0) parts.push(`bên phải ${Math.round(right / MIN)}p`);
    const detail = `${kind} · ${mins} phút${parts.length ? ` (${parts.join(' · ')})` : ''}`;
    const at = feed?.startedAt ?? Date.now();
    if (saving) return;
    setSaving(true);
    /* Log first, clear the timer second. The old order cancelled the timer
       and then wrote: a failed write told her to try again when the forty
       minutes she had just tracked were already gone. */
    addLog({ type: 'feed', label: 'Cữ ăn', detail, icon: '🍼', at })
      .then(async () => {
        await cancel();
        ctx.back();
        ctx.toast(`Đã ghi cữ ăn · ${mins} phút`);
      })
      .catch(() => {
        setSaving(false);
        ctx.toast('Chưa lưu được. Đồng hồ vẫn chạy. Hãy bấm Lưu lại.');
      });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <AppBar title="Cữ ăn" onBack={ctx.back} />
      <ScrollView contentContainerStyle={{ paddingTop: 12, paddingHorizontal: 20, paddingBottom: 40, gap: 18 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {FEED_KINDS.map(k => (
            <ChipV2 key={k} label={k} selected={kind === k} onPress={() => setKind(k)} />
          ))}
        </View>

        <View style={{ alignItems: 'center' }}>
          <BongFace emotion="eating" size={120} />
        </View>

        <Clock ms={total} running={running} />

        {lastSide ? (
          <View
            style={{
              alignSelf: 'center',
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: radii.full,
              backgroundColor: colors.accentSoftBg,
            }}
          >
            <Txt style={{ fontSize: 11, fontWeight: '600', color: colors.textPrimary }}>
              Cữ trước · bên {lastSide} lúc {hhmm(lastFeed!.at)}
            </Txt>
          </View>
        ) : null}

        <View style={{ flexDirection: 'row', gap: 24, paddingHorizontal: 12 }}>
          <SideButton side="left" label="Bên trái" running={feed?.side === 'left'} ms={left} everUsed={lastSide === 'trái'} onPress={() => tapSide('left')} />
          <SideButton side="right" label="Bên phải" running={feed?.side === 'right'} ms={right} everUsed={lastSide === 'phải'} onPress={() => tapSide('right')} />
        </View>

        <Txt style={{ fontSize: 13, textAlign: 'center', color: colors.textSecondary }}>
          Chạm một bên để bắt đầu. Chạm bên kia để đổi bên.
        </Txt>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Txt style={{ fontSize: 13, fontWeight: '500', color: colors.textPrimary }}>Bắt đầu:</Txt>
          <ChipV2 label="Bây giờ" selected={!picking} onPress={() => setPicking(false)} />
          <ChipV2 label="Chọn giờ…" selected={picking} onPress={() => setPicking(true)} />
        </View>

        {picking && feed ? (
          <TimeStepper value={feed.startedAt} onChange={at => void setStartedAt(at)} />
        ) : null}

        <View style={{ gap: 8, marginTop: 8 }}>
          <PillButton
            label={saving ? 'Đang lưu...' : 'Lưu cữ bú'}
            variant={total > 0 && !saving ? 'primary' : 'muted'}
            disabled={total <= 0 || saving}
            onPress={save}
          />
          <PillButton label="Nhập số phút bú" variant="ghost" onPress={() => ctx.openSheet('quicklog')} />
        </View>
      </ScrollView>
    </View>
  );
}

/* ============================================================
   B10 · Đếm giờ ngủ
   ============================================================ */
export function SleepTimerScreen() {
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { addLog } = useLogs();
  const { timer, startSleep, setStartedAt, cancel } = useTimers();
  const { displayName } = useBaby();
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);

  const [start, setStart] = useState<number | null>(null);
  const sleep = timer?.kind === 'sleep' ? timer : null;
  useTick(!!sleep);
  const ms = sleep ? elapsedMs(sleep) : 0;

  const wake = () => {
    if (!sleep) return;
    const mins = Math.max(1, Math.round(ms / MIN));
    const label = mins >= 60 ? `${Math.floor(mins / 60)} giờ ${mins % 60} phút` : `${mins} phút`;
    const at = sleep.startedAt;
    if (saving) return;
    setSaving(true);
    addLog({ type: 'sleep', label: 'Giấc ngủ', detail: label, icon: '🌙', at })
      .then(async () => {
        await cancel();
        ctx.back();
        ctx.toast(`Đã ghi giấc ngủ · ${label}`);
      })
      .catch(() => {
        setSaving(false);
        ctx.toast('Chưa lưu được. Đồng hồ vẫn chạy. Hãy bấm Lưu lại.');
      });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <AppBar title="Giấc ngủ" onBack={ctx.back} />
      <ScrollView contentContainerStyle={{ paddingTop: 12, paddingHorizontal: 20, paddingBottom: 40, gap: 18 }}>
        <View
          style={{
            alignSelf: 'center',
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: colors.activity.sleep.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* The spec is explicit: Bống is still while the baby sleeps. */}
          <BongFace emotion="sleeping" size={130} stillOnly={!!sleep} />
        </View>

        {/* The frame writes this in the sleep blue, and it names the
            baby - who is only called Bống in the mock. */}
        <Txt
          style={{
            fontSize: 15,
            fontWeight: '600',
            textAlign: 'center',
            color: sleep ? colors.activity.sleep.fg : colors.textPrimary,
          }}
        >
          {sleep ? `${displayName} đang ngủ` : 'Bé bắt đầu ngủ lúc nào?'}
        </Txt>

        {sleep ? (
          <Clock ms={ms} running />
        ) : (
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
            <ChipV2
              label="Vừa xong"
              selected={start == null}
              onPress={() => {
                setStart(null);
                setPicking(false);
              }}
            />
            <ChipV2
              label={start == null ? 'Chọn giờ' : hhmm(start)}
              selected={start != null}
              onPress={() => {
                setStart(start ?? Date.now());
                setPicking(true);
              }}
            />
          </View>
        )}
        {sleep && (
          <>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Pressable
                onPress={() => sleep && setPicking(p => !p)}
                accessibilityRole="button"
                style={[
                  {
                    flex: 1,
                    borderRadius: radii.md,
                    backgroundColor: colors.bgElevated,
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    gap: 2,
                  },
                  shadows.card,
                ]}
              >
                <Txt style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>Bắt đầu</Txt>
                <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>
                  {sleep ? `${hhmm(sleep.startedAt)} · sửa` : 'Chưa chạy'}
                </Txt>
              </Pressable>
              <View
                style={[
                  {
                    flex: 1,
                    borderRadius: radii.md,
                    backgroundColor: colors.bgElevated,
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    gap: 2,
                  },
                  shadows.card,
                ]}
              >
                <Txt style={{ fontSize: 11, fontWeight: '500', color: colors.textSecondary }}>Thức dậy</Txt>
                <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>-</Txt>
              </View>
            </View>
          </>
        )}
        {picking && (
          <TimeStepper
            value={sleep?.startedAt ?? start ?? Date.now()}
            onChange={at => (sleep ? void setStartedAt(at) : setStart(at))}
          />
        )}

        <Txt style={{ fontSize: 13, color: colors.textSecondary }}>
          {sleep ? 'Bấm “Bé đã dậy” để lưu giấc ngủ vào nhật ký.' : 'Bấm Bắt đầu đếm giờ ngủ khi bé ngủ.'}
        </Txt>

        <View style={{ gap: 8, marginTop: 8 }}>
          {sleep ? (
            <>
              <PillButton label={saving ? 'Đang lưu...' : 'Bé đã dậy'} disabled={saving} onPress={wake} />
              <PillButton
                label="Huỷ giấc này"
                variant="ghost"
                onPress={() => {
                  cancel();
                  ctx.back();
                }}
              />
            </>
          ) : (
            <>
              <PillButton
                label="Bắt đầu đếm giờ ngủ"
                onPress={() =>
                  void startSleep(start ?? undefined).then(ok => {
                    if (ok) setPicking(false);
                    if (!ok) ctx.toast('Đồng hồ bú đang chạy. Lưu cữ bú trước khi đếm giờ ngủ.');
                  })
                }
              />
              <PillButton variant="ghost" label="Ghi giấc ngủ đã qua" onPress={() => ctx.openSheet('logsleep')} />
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
