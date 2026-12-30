/* Tin của bé, and the page that sets the reminder before a Leap. */
import React from 'react';
import { View } from 'react-native';
import { GameArt } from '../components/GameArt';
import { Action, Copy, Heading, HeroBaby, Link, Row, useWonder, WonderPage } from '../components/Wonder';
import { dateAt, fullDateAt } from '../data/leapCalendar';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTodayGame } from '../state/tried';
import { useReminders } from '../state/useReminders';
import { Txt } from '../theme/Txt';

/* ---------- Tin của bé ---------- */
export function NotificationsScreen() {
  const ctx = useApp();
  const { inlineName, state: s } = useBaby();
  const reminders = useReminders();
  const next = s.sunny.nextLeap;
  const { leap: l, index } = useTodayGame();
  const game = l.sunnyPlay[index];
  const now = s.status === 'in-leap';
  const done = s.status === 'after-all';
  return (
    <WonderPage
      title="Tin của bé"
      sky={['#E6DAFF', '#F5EAFF']}
      hero={<HeroBaby feeling="bell" />}
      gap={12}
      inset={26}
      footer={<Link onPress={() => ctx.setTab('today')}>Về tuần này</Link>}
    >
      <Row
        tone="red"
        icon="leap"
        title={done ? 'Bé đã qua 10 Leap' : `Leap ${s.leap.n} ${now ? '' : 'sắp tới '}của ${inlineName}`}
        sub={done ? 'Xem lại 10 Leap' : now && s.leap.n === 8 ? 'Bé đang thử nhiều cách lấy đồ' : s.leap.fullName}
        onPress={() => (done ? ctx.setTab('leap', 'guide') : ctx.go('leapdetail', s.leap.n))}
      />
      <Row
        art={<GameArt leap={l.n} index={index} width={54} height={36} />}
        title={'Trò ' + game.title.charAt(0).toLowerCase() + game.title.slice(1)}
        sub={game.steps.length + ' bước chơi cùng con'}
        onPress={() => ctx.go('game', l.n, index)}
      />
      <Row icon="cal" title="Lịch tuần này" sub="Xem lịch theo ngày và tuần" onPress={() => ctx.setTab('leap', 'days')} />
      {next && (s.sunny.daysToNext ?? 0) > 3 && reminders.on && (
        <Row
          tone="red"
          icon="bell"
          title={
            reminders.on.leaps
              ? `Đã hẹn nhắc Leap ${next.n} · ${dateAt(s.sunny.daysToNext! - 3)}`
              : 'Hẹn nhắc trước Leap ' + next.n
          }
          sub="Trước mốc dự kiến 3 ngày"
          onPress={() => ctx.go('reminder')}
        />
      )}
      {!done && (
        <Row
          tone="red"
          icon="settings"
          title="Cài đặt lời nhắc"
          sub={reminders.on?.leaps ? 'Đã bật nhắc lịch Leap' : 'Thay đổi thông báo'}
          onPress={() => ctx.go('settings')}
        />
      )}
    </WonderPage>
  );
}

/* ---------- Lời nhắc Leap ---------- */
export function ReminderScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { state: s } = useBaby();
  const reminders = useReminders();
  const next = s.sunny.nextLeap;
  const days = s.sunny.daysToNext;
  const on = reminders.on?.leaps;
  const turnOn = async () => {
    if (!(await reminders.change({ leaps: true, weekly: true }))) ctx.toast('Chưa hẹn được. Mẹ kiểm tra quyền thông báo và thử lại nhé.');
  };
  const ahead = next && days != null && days > 3;
  const card = next && (
    <Row
      tint={c.lilac}
      iconBg={c.card}
      subColor={c.violet}
      chevron={c.violet}
      icon="leap"
      title={on ? 'Leap ' + next.n : next.fullName}
      sub={on ? 'Xem điều bé có thể đang tập' : 'Xem ví dụ ở Leap ' + next.n}
      onPress={() => ctx.go('leapdetail', next.n)}
    />
  );
  return (
    <WonderPage
      title="Lời nhắc Leap"
      sky={['#E6DDFC', '#F7E8FC']}
      hero={<HeroBaby feeling={on ? 'done' : 'calendar'} />}
      inset={36}
      gap={20}
      footer={
        on == null ? undefined : on || !next ? (
          <Action icon="home" onPress={() => ctx.setTab('today')}>
            Về tuần này
          </Action>
        ) : (
          <>
            <Action icon="bell" disabled={reminders.busy} onPress={() => void turnOn()}>
              Nhắc mẹ trước 3 ngày
            </Action>
            <Link onPress={ctx.back}>Để sau</Link>
          </>
        )
      }
    >
      {on == null ? null : !next ? (
        <>
          <Heading center>Bé đã đến Leap 10</Heading>
          <Copy center>Sau Leap 10 không còn mốc nào để nhắc trước.</Copy>
        </>
      ) : on ? (
        <>
          <Heading center color={c.violet}>
            {ahead ? 'Đã hẹn ngày ' + dateAt(days - 3) : 'Đã bật nhắc lịch Leap'}
          </Heading>
          <Copy center>
            {ahead
              ? `Mẹ sẽ nhận lời nhắc 3 ngày trước khi Leap ${next.n} dự kiến bắt đầu.`
              : `Leap ${next.n} dự kiến bắt đầu trong vài ngày tới. Muby sẽ nhắc mẹ khi Leap này qua và trước các Leap sau.`}
          </Copy>
          <View style={{ height: 14 }} />
          {card}
        </>
      ) : (
        <>
          <Heading center>Leap {next.n} bắt đầu khi nào?</Heading>
          {days != null && (
            <Txt style={{ fontSize: 17, lineHeight: 23, fontWeight: '600', textAlign: 'center', color: c.violet }}>
              Dự kiến {fullDateAt(days)}
            </Txt>
          )}
          <Copy center>
            Muby nhắc mẹ 3 ngày trước mỗi Leap, một lần khi Leap qua, và mỗi tuần gợi ý một trò chơi. Mẹ tắt từng loại trong Cài đặt.
          </Copy>
          {card}
        </>
      )}
    </WonderPage>
  );
}
