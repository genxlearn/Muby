/* ============================================================
   ĐẾM GIỜ BÚ MẸ and ĐẾM GIỜ NGỦ

   The elapsed time on screen is always derived from the stored start
   instant (see TimerContext), so backgrounding the app, locking the
   phone or killing it entirely does not lose or drift the count. The
   per-second re-render here only drives the display.

   Stopping either clock leads to a page where she checks the figures.
   The timer itself is kept until the entry is on disk, so a failed save
   never costs her the time she has just counted.
   ============================================================ */
import React, { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { Ic } from '../components';
import {
  Action,
  BigText,
  Copy,
  Heading,
  HeroArt,
  Link,
  SoftButton,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { useApp } from '../navigation/AppContext';
import { timeOf, useLogs } from '../state/LogContext';
import { clockOf, elapsedMs, Side, sideMs, useTick, useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';
import { FeedReview, NURSE_SKY, SLEEP_SKY, SleepReview } from './logging';
import { Dialog } from '../components/Sheet';
import { TimeSheet } from '../components/TimeWheel';
import { durationText, lastSide, shortDay, timeAndDay } from '../data/logText';

const MIN = 60 * 1000;

/* ---------- Đếm giờ bú mẹ ---------- */
function SideCard({ side, last, onStart }: { side: Side; last: boolean; onStart: () => void }) {
  const c = useWonder();
  const { fontScale } = useWindowDimensions();
  const left = side === 'left';
  const name = left ? 'Trái' : 'Phải';
  const ink = left ? c.accent : c.violet;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={'Bắt đầu bên ' + name.toLowerCase() + (last ? ', bên bú lần trước' : '')}
      onPress={onStart}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 176,
        /* Clears the "Lần trước" label, which grows with her text size. */
        paddingVertical: 18 * fontScale + 4,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        backgroundColor: left ? c.pink : c.lilac,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Txt style={{ fontSize: 17, fontWeight: '600', color: c.text }}>{name}</Txt>
      <BigText size={31} color={c.text}>
        00:00
      </BigText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          minHeight: 44,
          borderRadius: 22,
          paddingHorizontal: 24,
          backgroundColor: c.dark ? c.card : c.tile,
        }}
      >
        <Ic name="play" size={15} color={ink} />
        <Txt style={{ fontSize: 15, fontWeight: '600', color: ink }}>Bắt đầu</Txt>
      </View>
      {last && (
        <View style={{ position: 'absolute', top: -14, left: 0, right: 0, alignItems: 'center' }}>
          <View style={{ borderRadius: 14, paddingHorizontal: 17, paddingVertical: 5, backgroundColor: c.dark ? '#FFB98F' : '#973F25' }}>
            <Txt style={{ fontSize: 13, lineHeight: 18, fontWeight: '600', color: c.dark ? '#38292B' : '#FFFFFF' }}>Lần trước</Txt>
          </View>
        </View>
      )}
    </Pressable>
  );
}

export function FeedTimerScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { timer, startFeed, switchSide, holdFeed, pauseFeed, cancel } = useTimers();
  const feed = timer?.kind === 'feed' ? timer : null;
  const { logs } = useLogs();
  useTick(!!feed?.side);
  const side = feed?.side ?? feed?.held;

  if (!feed) {
    const before = lastSide(logs);
    return (
      <WonderPage
        title="Bú mẹ"
        sky={NURSE_SKY}
        hero={<HeroArt art="nursing" />}
        inset={44}
        gap={36}
        footer={
          <View style={{ minHeight: 96 }}>
            <Link onPress={() => ctx.go('feedreview')}>Nhập số phút bú</Link>
          </View>
        }
      >
        <Heading center>Bé bú bên nào?</Heading>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {(['left', 'right'] as const).map(side => (
            <SideCard
              key={side}
              side={side}
              last={side === before}
              onStart={() =>
                /* A sleep timer may be running. Say so rather than killing it. */
                void startFeed(side).then(ok => {
                  if (!ok) ctx.toast('Đồng hồ ngủ đang chạy. Lưu hoặc hủy giấc ngủ trước khi đếm giờ bú.');
                })
              }
            />
          ))}
        </View>
      </WonderPage>
    );
  }

  const now = Date.now();
  const left = sideMs(feed, 'left', now);
  const right = sideMs(feed, 'right', now);

  if (!side) {
    const both = left >= MIN / 2 && right >= MIN / 2;
    const { last } = feed;
    return (
      <FeedReview
        minutes={Math.max(1, Math.round((left + right) / MIN))}
        at={feed.startedAt}
        /* A few seconds on the wrong side do not make it both. */
        side={both ? 'both' : left >= right ? 'left' : 'right'}
        lastSide={last}
        split={both ? `bên trái ${Math.round(left / MIN)}p · bên phải ${Math.round(right / MIN)}p` : undefined}
        /* Back means "not finished yet", so the clock picks up again. */
        onBack={() => (last ? void switchSide(last) : ctx.back())}
        afterSave={cancel}
      />
    );
  }

  const isLeft = side === 'left';
  const held = !feed.side;
  return (
    <WonderPage
      title="Đếm giờ bú mẹ"
      sky={NURSE_SKY}
      hero={<HeroArt art="nursing" />}
      inset={32}
      gap={18}
      footer={
        <Action icon="pause" onPress={() => void pauseFeed()}>
          Dừng và xem lại
        </Action>
      }
    >
      <Heading center size={26}>
        {isLeft ? 'Bé bú bên trái' : 'Bé bú bên phải'}
      </Heading>
      <View>
        <BigText size={48}>{clockOf(isLeft ? left : right)}</BigText>
        {held && <Copy center>Đã tạm dừng</Copy>}
      </View>
      <View style={{ paddingHorizontal: 30, marginTop: 22, gap: 6 }}>
        <SoftButton wide onPress={() => void switchSide(isLeft ? 'right' : 'left')}>
          {isLeft ? 'Đổi sang bên phải' : 'Đổi sang bên trái'}
        </SoftButton>
        <Link color={c.violet} onPress={() => void (held ? switchSide(side) : holdFeed())}>
          {held ? 'Tiếp tục' : 'Tạm dừng'}
        </Link>
      </View>
    </WonderPage>
  );
}

/* ---------- Đếm giờ ngủ ---------- */
const longClock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
};

export function SleepTimerScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { timer, startSleep, setStartedAt, cancel } = useTimers();
  const sleep = timer?.kind === 'sleep' ? timer : null;
  const [picking, setPicking] = useState(false);
  const [dropping, setDropping] = useState(false);
  /** null is "just now". */
  const [start, setStart] = useState<number | null>(null);
  /** The moment she said the baby woke up. */
  const [woke, setWoke] = useState<number | null>(null);
  useTick(!!sleep && woke == null);
  const hero = <HeroArt toy={1} />;

  const pickTime = (
    <TimeSheet
      open={picking}
      value={sleep?.startedAt ?? start ?? Date.now()}
      onClose={() => setPicking(false)}
      onUse={at => (sleep ? void setStartedAt(at) : setStart(at))}
    />
  );

  if (sleep && woke != null)
    return <SleepReview start={sleep.startedAt} end={woke} onBack={() => setWoke(null)} afterSave={cancel} />;

  if (sleep)
    return (
      <WonderPage
        title="Giấc ngủ"
        sky={SLEEP_SKY}
        hero={hero}
        inset={42}
        gap={24}
        footer={
          <>
            <Link onPress={() => setDropping(true)}>Hủy giấc này</Link>
            <Action
              icon="sun"
              tone="violet"
              onPress={() => setWoke(Math.max(Date.now(), sleep.startedAt + MIN))}
            >
              Bé đã dậy
            </Action>
          </>
        }
      >
        <Heading center>Bé đang ngủ</Heading>
        <BigText color={c.violet} size={50}>
          {longClock(elapsedMs(sleep))}
        </BigText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Bắt đầu lúc ' + timeAndDay(sleep.startedAt) + ', sửa giờ'}
          onPress={() => setPicking(true)}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Copy center>
            Bắt đầu lúc <Txt style={{ fontSize: 17, fontWeight: '700', color: c.violet }}>{timeAndDay(sleep.startedAt)}</Txt>
          </Copy>
        </Pressable>
        {pickTime}
        <Dialog
          open={dropping}
          title="Hủy giấc ngủ này?"
          text={
            (elapsedMs(sleep) < MIN
              ? 'Mẹ mới đếm được chưa đầy 1 phút.'
              : 'Mẹ đã đếm được ' + durationText(Math.floor(elapsedMs(sleep) / MIN)) + '.') +
            ' Nếu hủy, thời gian này sẽ không được lưu.'
          }
          keep="Đếm tiếp"
          act="Hủy giấc"
          onKeep={() => setDropping(false)}
          onAct={() => {
            ctx.leaveForm();
            void cancel();
          }}
        />
      </WonderPage>
    );

  return (
    <WonderPage
      title="Giấc ngủ"
      sky={SLEEP_SKY}
      hero={hero}
      inset={38}
      gap={34}
      footer={
        <>
          <Action
            icon="play"
            tone="violet"
            onPress={() =>
              void startSleep(start ?? undefined).then(ok => {
                if (!ok) ctx.toast('Đồng hồ bú đang chạy. Lưu cữ bú trước khi đếm giờ ngủ.');
              })
            }
          >
            Bắt đầu đếm giờ
          </Action>
          <View style={{ paddingTop: 8 }}>
            <SoftButton wide tone="violet" onPress={() => ctx.go('logsleep')}>
              Ghi giấc ngủ đã qua
            </SoftButton>
          </View>
        </>
      }
    >
      <Heading center>Bé bắt đầu ngủ lúc nào?</Heading>
      <BigText color={c.violet} size={54}>
        {timeOf(start ?? Date.now())}
      </BigText>
      {start != null && shortDay(start) !== 'Hôm nay' && (
        <View style={{ marginTop: -26 }}>
          <Copy center>{shortDay(start)}</Copy>
        </View>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 14 }}>
        <SoftButton tone="violet" selected={start == null} onPress={() => setStart(null)}>
          Vừa xong
        </SoftButton>
        <SoftButton tone="violet" icon="cal" selected={start != null} onPress={() => setPicking(true)}>
          Chọn giờ
        </SoftButton>
      </View>
      {pickTime}
    </WonderPage>
  );
}
