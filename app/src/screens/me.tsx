/* Tiện ích, Thông báo, Cài đặt and every page behind them. */
import React, { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { FlowerKind } from '../components/Flower';
import { Dialog, Ic, Sheet } from '../components';
import { GameArt } from '../components/GameArt';
import type { IconName } from '../components/Icon';
import { AppTile } from '../components/Brand';
import {
  Action,
  Art,
  Copy,
  Decor,
  Heading,
  HeroBaby,
  HeroScene,
  Link,
  Row,
  SoftButton,
  Tone,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { dateAt, fullDateAt } from '../data/leapCalendar';
import { suggestedGame } from '../data/today';
import { formatDobDisplay, parseDobInput, parseDueDateInput } from '../data/leapEngine';
import { remindersEnabled, setRemindersEnabled } from '../data/notifications';
import { formatVnd, PREMIUM_PRICE, SELLING } from '../data/pricing';
import { Route, useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useLock } from '../state/LockContext';
import { useLogs } from '../state/LogContext';
import { purgeAllBabyData } from '../state/migrateToLocal';
import { clockOf, elapsedMs, FeedTimer, sideMs, useTick, useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';
import { DateSheet, dueProblem, DUE_WINDOW, FieldBox, GENDERS, NameSheet, PinkPills } from './babyFields';
import { ActiveTimer } from './WonderWeek';

type Stack = Exclude<Route['stack'], null>;

/** The App Store's own review form. Muby is sold in Vietnam only, so a link
 *  without the country gives a 404. */
const REVIEW_URL = 'https://apps.apple.com/vn/app/id6844614621?action=write-review';

/** "Về …" links: step back when that page is where she came from, so it is
 *  not left twice on the way out. */
function useReturn() {
  const ctx = useApp();
  return (stack: Stack) => (ctx.route.previous?.stack === stack ? ctx.back() : ctx.replace(stack));
}

/** Null while the stored choice is being read. */
function useReminders() {
  const { baby } = useBaby();
  const [on, setOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    void remindersEnabled().then(v => alive && setOn(v));
    return () => {
      alive = false;
    };
  }, []);
  const change = async (next: boolean) => {
    if (busy) return false;
    setBusy(true);
    const ok = await setRemindersEnabled(next, baby);
    setBusy(false);
    if (ok) setOn(next);
    return ok;
  };
  return { on, busy, change };
}

/* ---------- Thông báo ---------- */
export function NotificationsScreen() {
  const ctx = useApp();
  const { inlineName, state: s } = useBaby();
  const reminders = useReminders();
  const next = s.sunny.nextLeap;
  const { leap: l, index } = suggestedGame(s);
  const game = l.sunnyPlay[index];
  const now = s.status === 'in-leap';
  const done = s.status === 'after-all';
  return (
    <WonderPage
      title="Thông báo"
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
      {next && (s.sunny.daysToNext ?? 0) > 3 && reminders.on === false && (
        <Row
          tone="red"
          icon="bell"
          title={'Hẹn nhắc trước Leap ' + next.n}
          sub="Trước mốc dự kiến 3 ngày"
          onPress={() => ctx.go('reminder')}
        />
      )}
      {!done && (
        <Row
          tone="red"
          icon="settings"
          title="Cài đặt lời nhắc"
          sub={reminders.on ? 'Đã bật nhắc lịch Leap' : 'Thay đổi thông báo'}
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
  const [asking, setAsking] = useState(false);
  const next = s.sunny.nextLeap;
  const days = s.sunny.daysToNext;
  const on = reminders.on;
  const turnOn = async () => {
    setAsking(false);
    if (!(await reminders.change(true))) ctx.toast('Chưa hẹn được. Mẹ kiểm tra quyền thông báo và thử lại nhé.');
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
            <Action icon="bell" disabled={reminders.busy} onPress={() => setAsking(true)}>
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
              : `Leap ${next.n} dự kiến bắt đầu trong vài ngày tới. Muby sẽ nhắc mẹ vào cuối Leap và trước các Leap sau.`}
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
            Mẹ có thể nhận lời nhắc trước 3 ngày, kèm một ví dụ để dễ nhận ra điều bé đang tập.
          </Copy>
          {card}
        </>
      )}
      <Dialog
        open={asking}
        title="Cho phép thông báo?"
        text="Muby sẽ nhắc mẹ trước khi bé bước vào Leap mới."
        keep="Để sau"
        act="Cho phép"
        onKeep={() => setAsking(false)}
        onAct={() => void turnOn()}
      />
    </WonderPage>
  );
}

/* ---------- Tiện ích ---------- */
const TOOLS: [IconName, Tone, string, string, Stack | 'quick'][] = [
  ['music', 'teal', 'Âm thanh dỗ bé', 'Chọn âm và hẹn tắt', 'sounds'],
  ['bottle', 'violet', 'Đếm giờ bú mẹ', 'Bên trái và bên phải', 'feedtimer'],
  ['moon', 'violet', 'EASY · Ăn, chơi và ngủ', 'Từ sơ sinh đến sau Leap 10', 'easy'],
  ['growth', 'teal', 'Số đo của bé', 'Cân nặng, chiều cao và vòng đầu', 'growth'],
  ['plus', 'violet', 'Ghi nhanh', 'Cữ ăn, ngủ, tã và tâm trạng', 'quick'],
  ['book', 'teal', 'Nhật ký của bé', 'Xem lại các lần đã ghi', 'history'],
];
const TOOL_FLOWERS: [FlowerKind, `${number}%`, number, number][] = [
  ['gold', '16%', 24, 36],
  ['mint', '74%', 78, 34],
];

/** "Đếm giờ bú mẹ" while a breastfeed is open: the side, its clock, and
 *  whether that clock is running. */
function FeedRow({ feed }: { feed: FeedTimer }) {
  const ctx = useApp();
  const c = useWonder();
  useTick(!!feed.side);
  const side = feed.side ?? feed.held ?? feed.last;
  const state = feed.side ? 'Đang đếm' : 'Tạm dừng';
  return (
    <Row
      icon="bottle"
      title="Đếm giờ bú mẹ"
      sub={side ? (side === 'left' ? 'Bên trái' : 'Bên phải') + ' · ' + clockOf(sideMs(feed, side)) : clockOf(elapsedMs(feed))}
      right={
        <View style={{ minHeight: 30, borderRadius: 15, paddingHorizontal: 18, justifyContent: 'center', backgroundColor: c.mint }}>
          <Txt style={{ fontSize: 13, fontWeight: '700', color: c.teal }}>{state}</Txt>
        </View>
      }
      onPress={() => ctx.go('feedtimer')}
    />
  );
}

export function ToolsScreen() {
  const ctx = useApp();
  const { timer } = useTimers();
  const feed = timer?.kind === 'feed' ? timer : null;
  const asleep = timer?.kind === 'sleep';
  return (
    <WonderPage
      tab
      title="Tiện ích chăm bé"
      sky={['#D2EDE3', '#E7F1DC']}
      gap={10}
      inset={14}
      hero={
        <View style={{ alignItems: 'center' }}>
          <Decor items={TOOL_FLOWERS} />
          {/* A sleep clock adds a row; the smaller basket keeps the last one
              above the tab bar. */}
          <Art name="care-basket" size={asleep ? 64 : 140} />
        </View>
      }
    >
      {asleep && <ActiveTimer />}
      {TOOLS.map(([icon, tone, title, sub, stack]) =>
        stack === 'feedtimer' && feed ? (
          <FeedRow key={stack} feed={feed} />
        ) : (
          <Row key={stack} icon={icon} tone={tone} title={title} sub={sub} onPress={() => (stack === 'quick' ? ctx.openLog('quick') : ctx.go(stack))} />
        ),
      )}
    </WonderPage>
  );
}

/* ---------- Cài đặt ---------- */
export function MeScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { displayName, state: st } = useBaby();
  return (
    <WonderPage
      title="Cài đặt"
      gap={14}
      inset={24}
      sky={['#FFE1DB', '#FFF2E7']}
      hero={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12, marginBottom: 14 }}>
          <Art name="smile" size={80} />
          <View style={{ flex: 1, gap: 2 }}>
            <Heading size={22}>{displayName}</Heading>
            <Copy small color={c.text}>
              {st.ageWeeks ? st.ageWeeks + ' tuần tuổi' : st.ageLabel}
            </Copy>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => ctx.go('profile')}
            style={({ pressed }) => ({
              minHeight: 44,
              borderRadius: 22,
              paddingHorizontal: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: c.tile,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Txt style={{ fontSize: 15, fontWeight: '600', color: c.accent }}>Chỉnh sửa</Txt>
          </Pressable>
        </View>
      }
      footer={<Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>}
    >
      {SELLING && (
        <Row
          tint={c.lilac}
          iconBg={c.lilac}
          icon="crown"
          chevron={c.accent}
          title="Muby Premium"
          sub={ctx.premium ? 'Đã mở khóa' : 'Xem quyền lợi và giá'}
          onPress={() =>
            ctx.premium
              ? ctx.go('benefits')
              : ctx.openPaywall('Thêm trò cho từng Leap', () => ctx.go('catalog'))
          }
        />
      )}
      <Row
        icon="bell"
        chevron={c.accent}
        title="Tin của bé"
        sub="Nhắc lịch và gợi ý theo Leap"
        onPress={() => ctx.go('notifications')}
      />
      <Row
        icon="book"
        chevron={c.accent}
        title="Thư viện"
        sub="Bài đọc về ăn, ngủ và chơi"
        onPress={() => ctx.go('library')}
      />
      <Row
        icon="settings"
        chevron={c.accent}
        title="Tùy chọn ứng dụng"
        sub="Giao diện, bảo mật và thông báo"
        onPress={() => ctx.go('settings')}
      />
    </WonderPage>
  );
}

const THEMES = { auto: 'Theo thiết bị', dark: 'Tối', light: 'Sáng' } as const;

/* ---------- Tùy chọn ứng dụng ---------- */
export function OptionsScreen() {
  const ctx = useApp();
  const goBackTo = useReturn();
  const lock = useLock();
  const reminders = useReminders();
  const { state } = useBaby();
  /* After Leap 10 there is nothing left to remind her of. During it, one
     reminder may still be waiting, so she can turn it off. */
  const canRemind = !!state.sunny.nextLeap || (state.status === 'in-leap' && !!reminders.on);
  const [sheet, setSheet] = useState<'theme' | 'units' | null>(null);
  const [dropping, setDropping] = useState(false);
  const stopReminders = async () => {
    setDropping(false);
    ctx.toast((await reminders.change(false)) ? 'Đã tắt nhắc lịch Leap.' : 'Chưa tắt được lời nhắc. Mẹ thử lại nhé.');
  };
  return (
    <WonderPage
      title="Tùy chọn ứng dụng"
      sky={['#FFDFD7', '#FFF3E6']}
      hero={<View style={{ height: 14 }} />}
      inset={26}
      gap={12}
      footer={
        <>
          <Link onPress={() => goBackTo('me')}>Về Cài đặt</Link>
          {/* Never in a release build: this opens the internal component page. */}
          {__DEV__ && <Link onPress={() => ctx.go('designsystem')}>Design system (dev)</Link>}
        </>
      }
    >
      <Row
        icon="faceid"
        title="Khóa Muby bằng Face ID"
        sub={
          !lock.faceIdSupported
            ? 'Máy này chưa bật Face ID hoặc vân tay'
            : lock.faceIdEnabled
              ? 'Bật'
              : 'Tắt'
        }
        onPress={() =>
          lock.faceIdSupported
            ? ctx.go('faceid')
            : ctx.toast('Mẹ bật Face ID hoặc vân tay trong Cài đặt của máy trước nhé.')
        }
      />
      {canRemind && (
        <Row
          icon="bell"
          title="Nhắc lịch Leap"
          sub={reminders.on ? 'Bật' : 'Tắt'}
          onPress={() => (reminders.on ? setDropping(true) : ctx.go('reminder'))}
        />
      )}
      <Row icon="moon" title="Giao diện" sub={THEMES[ctx.themePref]} onPress={() => setSheet('theme')} />
      <Row
        icon="ruler"
        title="Đơn vị đo"
        sub={ctx.imperial ? 'lb · in' : 'kg · cm'}
        onPress={() => setSheet('units')}
      />
      <Row
        icon="shieldCheck"
        title="Điều khoản và dữ liệu"
        sub="Quyền riêng tư của mẹ và bé"
        onPress={() => ctx.go('terms')}
      />
      <Row
        icon="heart"
        title="Đánh giá Muby"
        sub="Chỉ có trên App Store"
        onPress={() => ctx.go('about')}
      />
      <Row
        icon="me"
        tone="red"
        title="Xóa dữ liệu trên máy"
        sub="Xem trước khi xóa"
        onPress={() => ctx.go('deletedata')}
      />
      <ThemeSheet open={sheet === 'theme'} onClose={() => setSheet(null)} />
      <UnitSheet open={sheet === 'units'} onClose={() => setSheet(null)} />
      <Dialog
        open={dropping}
        title="Đang nhắc trước 3 ngày"
        text="Mẹ có muốn tắt lời nhắc trước khi bé vào Leap mới không?"
        keep="Giữ lời nhắc"
        act="Tắt lời nhắc"
        onKeep={() => setDropping(false)}
        onAct={() => void stopReminders()}
      />
    </WonderPage>
  );
}

/* ---------- Bảo mật ---------- */
export function FaceIdScreen() {
  const ctx = useApp();
  const c = useWonder();
  const lock = useLock();
  const on = lock.faceIdEnabled;
  const [asking, setAsking] = useState(false);
  const change = async () => {
    setAsking(false);
    if (!(await lock.setFaceIdEnabled(!on))) {
      ctx.toast(on ? 'Chưa tắt được khóa. Mẹ thử lại nhé.' : 'Chưa bật được Face ID. Mẹ thử lại nhé.');
      return;
    }
    if (on) {
      ctx.toast('Đã tắt khóa ứng dụng.');
      ctx.back();
    } else lock.lockNow();
  };
  return (
    <WonderPage
      title="Bảo mật"
      sky={['#E2DBFA', '#FDEFE1']}
      hero={<HeroScene name="shield" />}
      inset={34}
      gap={34}
      footer={
        <>
          <Action icon="faceid" onPress={() => (on ? void change() : setAsking(true))}>
            {on ? 'Tắt khóa Face ID' : 'Bật Face ID'}
          </Action>
          <Link onPress={ctx.back}>{on ? 'Giữ khóa' : 'Để sau'}</Link>
        </>
      }
    >
      <Heading center>Khóa Muby bằng Face ID</Heading>
      <Copy center>
        {on
          ? 'Khóa đang bật. Khi mở lại Muby, mẹ dùng Face ID hoặc mật mã của iPhone.'
          : 'Khi mở lại Muby, mẹ có thể dùng Face ID hoặc mật mã của iPhone.'}
      </Copy>
      <View
        style={{
          alignSelf: 'center',
          width: 90,
          height: 90,
          borderRadius: 45,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: c.lilac,
        }}
      >
        <Ic name="faceid" size={38} color={c.violet} />
      </View>
      <Dialog
        open={asking}
        title="Bật khóa bằng Face ID?"
        text="Dùng khuôn mặt hoặc mật mã của máy khi mẹ mở lại Muby."
        keep="Để sau"
        act="Bật Face ID"
        onKeep={() => setAsking(false)}
        onAct={() => void change()}
      />
    </WonderPage>
  );
}

/* ---------- Giao diện và đơn vị ---------- */
function ThemeSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ctx = useApp();
  const c = useWonder();
  const themes: ['light' | 'dark' | 'auto', IconName, string, string][] = [
    ['light', 'sun', '#FFEBDA', '#56302F'],
    ['dark', 'moon', '#43324F', '#FFFFFF'],
    ['auto', 'settings', c.mint, c.brown],
  ];
  return (
    <Sheet open={open} onClose={onClose} title="Giao diện">
      <View style={{ gap: 11 }}>
        {themes.map(([key, icon, bg, ink]) => {
          const on = ctx.themePref === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, checked: on }}
              onPress={() => ctx.setThemePref(key)}
              style={({ pressed }) => ({
                minHeight: 54,
                borderRadius: 27,
                flexDirection: 'row',
                gap: 8,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: bg,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Ic name={icon} size={20} color={ink} />
              <Txt style={{ fontSize: 16.5, fontWeight: '600', color: ink }}>{THEMES[key]}</Txt>
              {on && (
                <Txt
                  style={{
                    marginLeft: 12,
                    fontSize: 12.5,
                    fontWeight: '700',
                    color: { light: '#23665C', dark: '#96E2CF', auto: c.teal }[key],
                  }}
                >
                  Đang dùng
                </Txt>
              )}
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

function UnitSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ctx = useApp();
  const c = useWonder();
  return (
    <Sheet open={open} onClose={onClose} title="Đơn vị đo">
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {['kg · cm', 'lb · in'].map((u, i) => (
          <View key={u} style={{ flex: 1 }}>
            <SoftButton wide selected={ctx.imperial === !!i} onPress={() => ctx.setImperial(!!i)}>
              {u}
            </SoftButton>
          </View>
        ))}
      </View>
      <Copy center small color={c.muted}>
        Áp dụng cho các số đo của bé.
      </Copy>
    </Sheet>
  );
}

/* ---------- Điều khoản và dữ liệu ---------- */
/** Also opened from the first screen, before there is a profile. */
export function TermsScreen({ onDone }: { onDone?: () => void }) {
  const ctx = useApp();
  const c = useWonder();
  const done = onDone ?? ctx.back;
  /* Longer than the frame, kept on Đức's word (BUG-53): the lines about
     not selling data and asking a doctor are promises, not decoration. */
  const parts: [string, string][] = [
    [
      'Hồ sơ của bé',
      'Thông tin bé và các lần ghi được lưu trên điện thoại này. Nếu mẹ sao lưu iPhone, dữ liệu sẽ theo mẹ sang máy mới. Mẹ có thể xóa trong Cài đặt. Muby không bán hoặc chia sẻ nhật ký của bé với bên thứ ba.',
    ],
    [
      'Lịch Leap chỉ để tham khảo',
      'Lịch ước tính theo The Wonder Weeks. Bé có thể học kỹ năng sớm hoặc muộn hơn mốc dự kiến. Nếu lo về sức khỏe của bé, mẹ hãy hỏi bác sĩ.',
    ],
  ];
  parts.push([
    'Xóa dữ liệu',
    'Mẹ có thể xóa hồ sơ, số đo và nhật ký trong Cài đặt. Sau khi xóa, mẹ không thể khôi phục dữ liệu.',
  ]);
  if (SELLING)
    parts.push([
      'Muby Premium',
      `Giá mua một lần là ${ctx.storePrice ?? formatVnd(PREMIUM_PRICE)}. Không tự gia hạn.`,
    ]);
  return (
    <WonderPage
      title="Điều khoản và dữ liệu"
      sky={['#E6F4EA', '#FDF4DC']}
      hero={<HeroScene name="terms" />}
      inset={28}
      gap={26}
      onBack={onDone}
      footer={
        <Action icon="check" onPress={done}>
          Đã hiểu
        </Action>
      }
    >
      {parts.map(([title, body]) => (
        <View key={title} style={{ gap: 7, paddingHorizontal: 6 }}>
          <Txt accessibilityRole="header" style={{ fontSize: 18, lineHeight: 24, fontWeight: '700', color: c.text }}>
            {title}
          </Txt>
          <Copy color={c.muted}>{body}</Copy>
        </View>
      ))}
    </WonderPage>
  );
}

/* ---------- Về Muby ---------- */
export function AboutScreen() {
  const ctx = useApp();
  const goBackTo = useReturn();
  return (
    <WonderPage
      title="Về Muby"
      sky={['#FFE9CC', '#FFDED7']}
      hero={<HeroScene name="cuddle" />}
      inset={32}
      gap={16}
      footer={
        <>
          <Action
            onPress={() => void Linking.openURL(REVIEW_URL).catch(() => ctx.toast('Chưa mở được App Store. Mẹ thử lại nhé.'))}
          >
            Đánh giá trên App Store
          </Action>
          <Link onPress={() => goBackTo('settings')}>Về cài đặt</Link>
        </>
      }
    >
      <View style={{ alignItems: 'center' }}>
        <AppTile size={72} />
      </View>
      <Heading center size={32}>
        Muby
      </Heading>
      <Copy center>Mẹ có thể đánh giá Muby trên App Store.</Copy>
    </WonderPage>
  );
}

/* ---------- Dữ liệu trên máy ---------- */
export function DeleteDataScreen() {
  const ctx = useApp();
  const { baby, deleteAll } = useBaby();
  const logs = useLogs();
  const timers = useTimers();
  const [busy, setBusy] = useState(false);
  /* Everything is on this phone, so this is the only way out. Premium is
     left alone: that purchase belongs to her Apple ID, not to the data. */
  const erase = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await timers.clearBabyData();
      await logs.clearAll();
      await deleteAll();
      /* The three above clear the keys the app reads today. A mother who
         came from a TestFlight build also has her baby's name and weights
         under the old '+84…' keys that the migration left behind. */
      await purgeAllBabyData();
    } catch {
      setBusy(false);
      ctx.toast('Chưa xóa được. Mẹ thử lại nhé.');
      return;
    }
    /* The reminders come last and on their own: a notification hiccup must
       not block the only way she has to erase her baby's diary. */
    try {
      await setRemindersEnabled(false, baby);
    } catch {
      /* Nothing left to tell her: the data is gone either way. */
    }
    ctx.goFlow('onboard', { obStep: 'ob1' });
  };
  return (
    <WonderPage
      title="Dữ liệu trên máy"
      sky={['#FFE1DB', '#FFF0DA']}
      hero={<HeroScene name="delete" />}
      inset={38}
      gap={34}
      footer={
        <>
          <Action tone="teal" onPress={ctx.back}>
            Giữ lại dữ liệu
          </Action>
          <Link onPress={() => void erase()}>{busy ? 'Đang xóa…' : 'Xóa toàn bộ dữ liệu'}</Link>
        </>
      }
    >
      <Heading center>Xóa dữ liệu của bé?</Heading>
      <Copy center>
        Hồ sơ, các lần đo và nhật ký trên máy sẽ bị xóa. Mẹ sẽ không thể khôi phục chúng.
        {SELLING ? ' Muby Premium vẫn còn.' : ''}
      </Copy>
    </WonderPage>
  );
}

/* ---------- Sửa hồ sơ ---------- */
export function ProfileScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { baby, saveBaby } = useBaby();
  const [name, setName] = useState(baby?.name?.trim() ?? '');
  const [dob, setDob] = useState(baby ? formatDobDisplay(baby.dob) : '');
  const [due, setDue] = useState(baby?.dueDate ? formatDobDisplay(baby.dueDate) : '');
  const [gender, setGender] = useState(baby?.gender ?? '');
  const [picking, setPicking] = useState<'name' | 'birth' | 'due' | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const close = () => setPicking(null);
  const dobIso = parseDobInput(dob);
  const dueIso = parseDueDateInput(due);
  const problem = dueProblem(dobIso, dueIso);
  const born = dobIso ? new Date(dobIso + 'T00:00:00') : undefined;

  const [before] = useState(JSON.stringify([name, dob, due, gender]));
  const changed = before !== JSON.stringify([name, dob, due, gender]);

  const save = async () => {
    if (!dobIso || busy) return;
    setBusy(true);
    try {
      await saveBaby({ name: name.trim(), dob: dobIso, gender, dueDate: dueIso ?? undefined });
    } catch {
      setBusy(false);
      ctx.toast('Chưa lưu được hồ sơ. Mẹ thử lại nhé.');
      return;
    }
    ctx.back();
    ctx.toast('Đã lưu hồ sơ và cập nhật lịch Leap.');
  };
  return (
    <WonderPage
      title="Sửa hồ sơ"
      onBack={changed ? () => setLeaving(true) : undefined}
      sky={['#FFE4DB', '#FFEEDB']}
      hero={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 }}>
          <View style={{ flex: 1 }}>
            <Heading>Bé sinh ngày nào?</Heading>
          </View>
          <Art name="smile" size={76} />
        </View>
      }
      inset={24}
      gap={18}
      footer={
        <>
          <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', paddingBottom: 14 }}>
            <Ic name="lock" size={16} color={c.teal} />
            <Txt style={{ fontSize: 14, fontWeight: '600', color: c.teal }}>Hồ sơ được lưu trên điện thoại này.</Txt>
          </View>
          <Action disabled={!dobIso || !!problem || busy} onPress={() => void save()}>
            Lưu thay đổi
          </Action>
        </>
      }
    >
      <FieldBox label="Tên bé · không bắt buộc" value={name} placeholder="Bé" icon="me" onPress={() => setPicking('name')} />
      <FieldBox label="Ngày sinh" value={dob} placeholder="Chọn ngày sinh" icon="cal" onPress={() => setPicking('birth')} />
      <View style={{ gap: 9 }}>
        <FieldBox
          label="Ngày dự sinh · không bắt buộc"
          value={due}
          placeholder="Chọn ngày dự sinh"
          icon="cal"
          error={problem}
          onPress={() => setPicking('due')}
        />
        <Copy small color={c.muted}>
          Muby tính lịch Leap từ ngày dự sinh. Để trống nếu mẹ muốn dùng ngày sinh.
        </Copy>
      </View>
      <View style={{ gap: 10 }}>
        <Txt style={{ fontSize: 14, fontWeight: '600', color: c.text }}>Giới tính · không bắt buộc</Txt>
        <PinkPills options={GENDERS} value={gender} onPick={setGender} />
      </View>
      <NameSheet open={picking === 'name'} value={name} onClose={close} onUse={setName} />
      <DateSheet
        open={picking === 'birth'}
        kind="birth"
        value={dob}
        min={new Date(Date.now() - 5 * 365 * 86400000)}
        max={new Date()}
        onClose={close}
        onPick={setDob}
      />
      <DateSheet
        open={picking === 'due'}
        kind="due"
        value={due}
        min={born && new Date(+born - DUE_WINDOW)}
        max={born && new Date(+born + DUE_WINDOW)}
        initial={born}
        onClose={close}
        onPick={setDue}
        onClear={() => setDue('')}
      />
      <Dialog
        open={leaving}
        title="Bỏ thay đổi?"
        text="Những thay đổi mẹ vừa nhập sẽ không được lưu."
        keep="Sửa tiếp"
        act="Bỏ thay đổi"
        onKeep={() => setLeaving(false)}
        onAct={ctx.back}
      />
    </WonderPage>
  );
}
