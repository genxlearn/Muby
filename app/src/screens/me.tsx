import { Action, Copy, Heading, Link, Picture, Row, WonderPage, useWonder } from '../components/Wonder';
import { AppTile } from '../components/Brand';
import { useTimers } from '../state/TimerContext';
import { purgeAllBabyData } from '../state/migrateToLocal';
import { ActiveTimer } from './WonderWeek';
import { dateAt } from '../data/leapCalendar';
import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, View } from 'react-native';
import {
  ButtonPrimary,
  FlowerField,
  Card,
  ChipV2,
  DateField,
  Ic,
  IconTile,
  Input,
  Sheet,
  Toggle,
} from '../components';
import type { IconName } from '../components/Icon';
import { formatDobDisplay, parseDobInput, parseDueDateInput } from '../data/leapEngine';
import { formatVnd, PREMIUM_PRICE } from '../data/pricing';
import { remindersEnabled, setRemindersEnabled } from '../data/notifications';
import { Bong, BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useLock } from '../state/LockContext';
import { useLogs } from '../state/LogContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { DueDateField, DUE_WINDOW_DAYS } from './onboarding';

/* ============================================================
   9A: NOTIFICATIONS
   ============================================================ */
export function NotificationsScreen() {
  const ctx = useApp();
  const { baby, state: s } = useBaby();
  const next = s.sunny.nextLeap;
  const [confirmed, setConfirmed] = useState(false);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    void remindersEnabled().then(setEnabled);
  }, []);
  const enable = async () => {
    if (busy) return;
    setBusy(true);
    const ok = await setRemindersEnabled(true, baby);
    setBusy(false);
    if (ok) {
      setEnabled(true);
      setShow(false);
      setConfirmed(true);
    } else ctx.toast('Chưa hẹn được. Mẹ kiểm tra quyền thông báo và thử lại nhé.');
  };
  if (confirmed && next && s.sunny.daysToNext != null)
    return (
      <WonderPage title="Lời nhắc Leap" scene={1}>
        <Heading center>Đã hẹn ngày {dateAt(s.sunny.daysToNext - 3)}</Heading>
        <Copy center>Muby sẽ nhắc mẹ 3 ngày trước khi Leap {next.n} dự kiến bắt đầu.</Copy>
        <Row
          icon="leap"
          title={'Leap ' + next.n}
          sub={next.fullName}
          onPress={() => ctx.go('leapdetail', next.n)}
        />
        <Action onPress={() => ctx.setTab('today')}>Về Tuần này</Action>
      </WonderPage>
    );
  if (show && next)
    return (
      <WonderPage title="Lời nhắc Leap" scene={1}>
        <Heading center>Leap {next.n} bắt đầu khi nào?</Heading>
        <Copy center>Dự kiến từ {s.sunny.nextDate}</Copy>
        <Copy>Muby sẽ nhắc trước 3 ngày và vào cuối mỗi Leap. Mẹ có thể tắt trong Cài đặt.</Copy>
        <Row
          icon="leap"
          title={next.fullName}
          sub={'Xem ví dụ ở Leap ' + next.n}
          onPress={() => ctx.go('leapdetail', next.n)}
        />
        <Action disabled={busy} onPress={enable}>
          Nhắc mẹ trước 3 ngày
        </Action>
        <Link onPress={() => setShow(false)}>Để sau</Link>
      </WonderPage>
    );
  const l = s.sunny.refLeap;
  return (
    <WonderPage title="Tin của bé" scene={1}>
      <Row
        icon="leap"
        title={'Leap ' + s.leap.n}
        sub={s.leap.fullName}
        onPress={() => ctx.go('leapdetail', s.leap.n)}
      />
      <Row
        icon="play"
        title={l.sunnyPlay[0].title}
        sub="Chơi cùng bé"
        onPress={() => ctx.go('game', l.n, 0)}
      />
      <Row icon="cal" title="7 ngày tới" sub="Xem lịch dự kiến" onPress={() => ctx.go('week')} />
      {next && (s.sunny.daysToNext ?? 0) > 3 && !enabled && (
        <Row
          icon="bell"
          title={'Hẹn nhắc trước Leap ' + next.n}
          sub="Trước mốc dự kiến 3 ngày"
          onPress={() => setShow(true)}
        />
      )}
      <Row
        icon="bell"
        title="Cài đặt lời nhắc"
        sub={enabled ? 'Đã bật nhắc lịch Leap' : 'Thay đổi thông báo'}
        onPress={() => ctx.go('settings')}
      />
      <Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>
    </WonderPage>
  );
}

export function ToolsScreen() {
  const ctx = useApp();
  const c = useWonder();
  return (
    <WonderPage
      tab
      title="Tiện ích chăm bé"
      sky="#D1EFE2"
      gap={9}
      inset={14}
      hero={
        <View style={{ alignItems: 'center' }}>
          <FlowerField
            items={[
              { x: 55, y: 32, s: 37, c: '#EDAD4D' },
              { x: 259, y: 92, s: 35, c: '#68CDB6' },
            ]}
          />
          <Bong size={126} emotion="happy" onesie="orange" />
        </View>
      }
    >
      <ActiveTimer />
      <Row
        tint={c.tile}
        icon="music"
        title="Âm thanh dỗ bé"
        sub="Chọn âm và hẹn tắt"
        onPress={() => ctx.openSheet('soothing')}
      />
      <Row
        tint={c.tile}
        icon="bottle"
        title="Đếm giờ bú mẹ"
        sub="Bên trái và bên phải"
        onPress={() => ctx.go('feedtimer')}
      />
      <Row
        tint={c.tile}
        icon="sun"
        title="Ăn, chơi và ngủ"
        sub="Tìm hiểu EASY"
        onPress={() => ctx.go('easy')}
      />
      <Row
        tint={c.tile}
        icon="growth"
        title="Số đo của bé"
        sub="Cân nặng, chiều cao và vòng đầu"
        onPress={() => ctx.go('growth')}
      />
      <Row
        tint={c.tile}
        icon="plus"
        title="Ghi nhanh"
        sub="Cữ ăn, giấc ngủ, tã và tâm trạng"
        onPress={() => ctx.openSheet('quicklog')}
      />
      <Row
        tint={c.tile}
        icon="book"
        title="Nhật ký của bé"
        sub="Xem lại các lần đã ghi"
        onPress={() => ctx.go('history')}
      />
    </WonderPage>
  );
}

export function BenefitsScreen() {
  const ctx = useApp();
  return (
    <WonderPage title="Muby Premium" brand scene={2} sky="#E6D8FF">
      <Heading center>
        {ctx.purchased
          ? 'Premium đã mở khóa'
          : ctx.trial
            ? 'Còn ' + ctx.trial.daysLeft + ' ngày dùng thử'
            : 'Đã hết 7 ngày dùng thử'}
      </Heading>
      <Copy center>
        {ctx.purchased
          ? 'Đã mở trọn bộ nội dung. Mẹ không cần thanh toán thêm.'
          : ctx.trial
            ? 'Đến ' +
              new Date(ctx.trial.endsAt).toLocaleString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }) +
              ', Muby tự về gói miễn phí. Mẹ không mất phí.'
            : 'Mẹ vẫn xem được lịch Leap và chơi trò miễn phí. Hồ sơ và các lần ghi vẫn còn trên máy.'}
      </Copy>
      <Row
        icon="play"
        title="30 trò theo Leap"
        sub="Xem hướng dẫn từng bước"
        onPress={() => ctx.go('catalog')}
      />
      <Row
        icon="music"
        title="Âm thanh dỗ bé"
        sub="Chọn âm thanh và hẹn tắt"
        onPress={() => ctx.openSheet('soothing')}
      />
      <Row icon="sparkle" title="Thư viện" sub="Đọc các bài theo chủ đề" onPress={() => ctx.go('library')} />
      {!ctx.purchased && (
        <Action onPress={() => ctx.openPaywall('Mở khóa trọn bộ nội dung')}>
          {'Mua một lần · ' + (ctx.storePrice ?? formatVnd(PREMIUM_PRICE))}
        </Action>
      )}
      <Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>
    </WonderPage>
  );
}

/* ============================================================
   Settings row helpers
   ============================================================ */
function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 24 }}>
      <Txt
        style={{
          fontSize: 12.5,
          fontWeight: '700',
          color: colors.textMuted,
          marginTop: 4,
          marginBottom: 8,
          marginHorizontal: 2,
          letterSpacing: 0.3,
        }}
      >
        {title}
      </Txt>
      <Card pad={6}>{children}</Card>
    </View>
  );
}

/** A settings row. The icon is a drawn tile, not an emoji: emoji render
 *  differently on every OS version and cannot take the row's tint. */
function SettingRow({
  icon,
  tint,
  label,
  sub,
  right,
  first = false,
  onPress,
}: {
  icon: IconName;
  tint?: { bg: string; fg: string };
  label: string;
  sub?: string;
  right?: React.ReactNode;
  first?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const t = tint ?? { bg: colors.bgSunken, fg: colors.iconSecondary };
  const rowStyle = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    minHeight: 48,
    borderTopWidth: first ? 0 : 1,
    borderTopColor: colors.borderSubtle,
  };
  const content = (
    <>
      <IconTile name={icon} bg={t.bg} fg={t.fg} />
      <View style={{ flex: 1 }}>
        <Txt style={{ fontSize: 15, fontWeight: '500', color: colors.textPrimary }}>{label}</Txt>
        {sub ? <Txt style={{ fontSize: 12.5, color: colors.textMuted, marginTop: 1 }}>{sub}</Txt> : null}
      </View>
      {right}
    </>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [rowStyle, { opacity: pressed ? 0.7 : 1 }]}>
        {content}
      </Pressable>
    );
  }
  return <View style={rowStyle}>{content}</View>;
}

/* ============================================================
   9B: PROFILE / ME
   ============================================================ */
export function MeScreen({ settings = false }: { settings?: boolean }) {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const palette = useWonder();
  const lock = useLock();
  const { baby, displayName, state: st, saveBaby, deleteAll } = useBaby();
  const logs = useLogs();
  const timers = useTimers();
  const [reminders, setReminders] = useState(false);
  const [sheet, setSheet] = useState<null | 'baby' | 'units' | 'face' | 'terms'>(null);
  const units = ctx.imperial ? 'lb · in' : 'kg · cm';
  const [babyName, setBabyName] = useState(displayName);
  const [babyDob, setBabyDob] = useState(baby ? formatDobDisplay(baby.dob) : '');
  const [babyDue, setBabyDue] = useState(baby?.dueDate ? formatDobDisplay(baby.dueDate) : '');
  const [babyGender, setBabyGender] = useState(baby?.gender ?? '');
  const dark = ctx.theme === 'dark';
  const dobOk = parseDobInput(babyDob);
  const dueIso = parseDueDateInput(babyDue);
  const dueFar =
    !!dobOk &&
    !!dueIso &&
    Math.abs(new Date(dueIso).getTime() - new Date(dobOk).getTime()) > DUE_WINDOW_DAYS * 86400000;
  const dueErr =
    babyDue.length >= 8 && !dueIso
      ? 'Nhập ngày dự sinh theo dạng ngày/tháng/năm, ví dụ 05/08/2026.'
      : dueFar
        ? 'Ngày dự sinh cách ngày sinh hơn 120 ngày. Kiểm tra lại cả hai ngày.'
        : '';

  const openBabySheet = () => {
    setBabyName(baby?.name || '');
    setBabyDob(baby ? formatDobDisplay(baby.dob) : '');
    setBabyDue(baby?.dueDate ? formatDobDisplay(baby.dueDate) : '');
    setBabyGender(baby?.gender ?? '');
    setSheet('baby');
  };

  const saveBabySheet = async () => {
    const dobIso = parseDobInput(babyDob);
    if (!dobIso) return;
    try {
      await saveBaby({
        name: babyName.trim(),
        dob: dobIso,
        gender: babyGender,
        dueDate: dueIso ?? undefined,
      });
    } catch {
      ctx.toast('Chưa lưu được hồ sơ. Mẹ thử lại nhé.');
      return;
    }
    setSheet(null);
    ctx.toast('Đã lưu hồ sơ và cập nhật lịch Leap.');
  };

  /* The switch shows what is actually scheduled, so it has to be read
     back from storage rather than defaulted to on. It used to default to
     on while nothing was scheduled at all. */
  useEffect(() => {
    let alive = true;
    remindersEnabled().then(on => alive && setReminders(on));
    return () => {
      alive = false;
    };
  }, []);

  const toggleReminders = async () => {
    const next = !reminders;
    const ok = await setRemindersEnabled(next, baby);
    if (!ok) {
      ctx.toast(
        next
          ? 'Chưa hẹn được. Kiểm tra quyền thông báo và thử lại.'
          : 'Chưa tắt được lời nhắc. Mẹ thử lại nhé.',
      );
      return;
    }
    setReminders(next);
    if (!next) {
      ctx.toast('Đã tắt nhắc lịch Leap.');
    } else if (!baby) {
      ctx.toast('Thêm ngày sinh để nhận lịch nhắc.');
    } else {
      ctx.toast('Muby sẽ nhắc trước khoảng 3 ngày và vào cuối mỗi Leap.');
    }
  };

  const toggleFaceId = async () => {
    const next = !lock.faceIdEnabled;
    const ok = await lock.setFaceIdEnabled(next);
    if (!ok) {
      ctx.toast('Chưa bật được Face ID. Hãy thử lại.');
      return;
    }
    setSheet(null);
    ctx.toast(next ? 'Đã bật Face ID.' : 'Đã tắt khóa ứng dụng.');
  };

  /* Everything is on this phone, so this is the only way out. Premium is
     left alone: that purchase belongs to her Apple ID, not to the data. */
  const eraseEverything = () => {
    Alert.alert(
      'Xoá toàn bộ dữ liệu?',
      'Hồ sơ bé, nhật ký, số đo, đồng hồ, lời nhắc và cột mốc trên máy này sẽ mất hẳn, không lấy lại được. Muby Premium thì vẫn còn.',
      [
        { text: 'Thôi', style: 'cancel' },
        {
          text: 'Xoá hết',
          style: 'destructive',
          onPress: async () => {
            try {
              await timers.clearBabyData();
              await logs.clearAll();
              await deleteAll();
              /* The three above clear the keys the app reads today. A
                 mother who came from a TestFlight build also has her
                 baby's name and weights under the old '+84…' keys that
                 the migration copied from and left behind. */
              await purgeAllBabyData();
            } catch {
              ctx.toast('Chưa xoá được. Hãy thử lại.');
              return;
            }
            /* The reminders come last and on their own. Cancelling them used
               to run first and abort the whole thing when it failed, which
               made a notification hiccup block the only way she has to erase
               her baby's diary. Her data is already gone by this line; a
               leftover reminder is worth far less than the erase itself. */
            try {
              await setRemindersEnabled(false, baby);
            } catch {
              /* nothing left to tell her: the data is gone either way */
            }
            ctx.goFlow('onboard', { obStep: 'ob1' });
          },
        },
      ],
    );
  };

  return (
    <View style={{ flex: 1 }}>
      {!settings ? (
        <WonderPage
          title="Cài đặt"
          gap={16}
          hero={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 10 }}>
              <BongFace size={74} />
              <View style={{ flex: 1 }}>
                <Heading size={22}>{displayName}</Heading>
                <Copy small>{st.ageWeeks ? st.ageWeeks + ' tuần tuổi' : st.ageLabel}</Copy>
              </View>
              <Link onPress={openBabySheet}>Chỉnh sửa</Link>
            </View>
          }
        >
          <Row
            tint={palette.lilac}
            icon="crown"
            title="Muby Premium"
            sub={
              ctx.purchased
                ? 'Đã mở khóa'
                : ctx.trial
                  ? 'Còn ' + ctx.trial.daysLeft + ' ngày dùng thử'
                  : 'Xem quyền lợi và thời gian dùng thử'
            }
            onPress={() =>
              ctx.premium || ctx.trialUsed
                ? ctx.go('benefits')
                : ctx.openPaywall('Thêm trò cho từng Leap', () => ctx.go('catalog'), 'Chọn trò chơi')
            }
          />
          <Row
            tint={palette.tile}
            icon="bell"
            title="Tin của bé"
            sub="Nhắc lịch và gợi ý theo Leap"
            onPress={() => ctx.go('notifications')}
          />
          <Row
            tint={palette.tile}
            icon="book"
            title="Thư viện"
            sub="Bài đọc về ăn, ngủ và chơi"
            onPress={() => ctx.go('library')}
          />
          <Row
            tint={palette.tile}
            icon="settings"
            title="Tùy chọn ứng dụng"
            sub="Giao diện, bảo mật và thông báo"
            onPress={() => ctx.go('settings')}
          />
          <Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>
        </WonderPage>
      ) : (
        <WonderPage title="Tùy chọn ứng dụng" sky="#E3DFFF">
          {/* Security */}
          <SettingsGroup title="Bảo mật">
            {lock.faceIdSupported ? (
              <SettingRow
                first
                icon="shield"
                label="Khoá Muby bằng Face ID"
                sub="Mở khóa khi vào ứng dụng"
                right={
                  <Toggle
                    on={lock.faceIdEnabled}
                    onPress={() => (lock.faceIdEnabled ? void toggleFaceId() : setSheet('face'))}
                  />
                }
              />
            ) : (
              <SettingRow
                first
                icon="shield"
                label="Khoá Muby bằng Face ID"
                sub="Thiết bị này chưa hỗ trợ Face ID / vân tay"
              />
            )}
          </SettingsGroup>

          {/* Settings: the frame keeps reminders, units and the theme together */}
          <SettingsGroup title="Cài đặt">
            <SettingRow
              first
              icon="bell"
              label="Nhắc lịch Leap"
              sub="Trước và cuối mỗi Leap"
              right={<Toggle on={reminders} onPress={toggleReminders} />}
            />
            <SettingRow
              icon="growth"
              tint={colors.activity.growth}
              label="Đơn vị đo"
              onPress={() => setSheet('units')}
              right={
                <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{units}</Txt>
              }
            />
            <SettingRow
              icon="moon"
              label="Giao diện"
              onPress={() => setSheet('units')}
              sub={ctx.themePref === 'auto' ? 'Theo thiết bị' : dark ? 'Tối' : 'Sáng'}
              right={<Ic name="chevron" size={19} />}
            />
          </SettingsGroup>

          {/* About */}
          <SettingsGroup title="Về Muby">
            <SettingRow
              first
              icon="heart"
              tint={colors.activity.feed}
              label="Đánh giá Muby"
              sub="Chỉ có trên App Store"
              onPress={() =>
                void Linking.openURL('https://apps.apple.com/app/id6844614621?action=write-review').catch(
                  () => ctx.toast('Chưa mở được App Store.'),
                )
              }
              right={<Ic name="chevron" size={18} color={colors.textMuted} />}
            />
            <SettingRow
              icon="shield"
              label="Điều khoản & Quyền riêng tư"
              sub="Dữ liệu của bé là của bạn"
              onPress={() => setSheet('terms')}
              right={<Ic name="chevron" size={18} color={colors.textMuted} />}
            />
            {/* Signing out used to sit here. There is no account to sign out
            of now, and this is the row that takes its place: the only way
            to get the baby's data off the phone from inside the app. */}
            <SettingRow
              icon="edit"
              tint={{ bg: colors.bgAccentSoft, fg: colors.accentPrimary }}
              label="Xoá toàn bộ dữ liệu"
              sub="Trên máy này, không lấy lại được"
              onPress={eraseEverything}
              right={<Ic name="chevron" size={18} color={colors.textMuted} />}
            />
          </SettingsGroup>
          {/* In a release build this is just the version. Tapping it opened the
          internal design-system screen, which shipped to the App Store and
          to every mother who happened to press the label. */}
          {__DEV__ ? (
            <Pressable onPress={() => ctx.go('designsystem')} style={{ alignSelf: 'center', padding: 6 }}>
              <Txt style={{ textAlign: 'center', color: colors.textMuted, fontSize: 12 }}>Muby · 1.0.0</Txt>
            </Pressable>
          ) : (
            <Txt style={{ textAlign: 'center', color: colors.textMuted, fontSize: 12, paddingVertical: 6 }}>
              Muby · 1.0.0
            </Txt>
          )}
        </WonderPage>
      )}

      {/* --- Sheets --- */}
      {/* E3: the sheet names the baby in its title and goes straight to the
        fields. The avatar that used to sit on top is already on the screen
        behind it, and it pushed the save button off a small phone. */}
      <Sheet
        open={sheet === 'baby'}
        onClose={() => setSheet(null)}
        height="81%"
        title={`Thông tin của ${displayName}`}
      >
        <View style={{ gap: 14, paddingTop: 6 }}>
          <Input
            label="Tên bé · không bắt buộc"
            value={babyName}
            onChange={setBabyName}
            placeholder="VD: Bống"
          />
          <DateField
            label="Ngày sinh"
            value={babyDob}
            onChange={setBabyDob}
            error={
              babyDob.length >= 8 && !dobOk
                ? 'Nhập ngày sinh của bé từ hôm nay trở về trước, trong vòng 5 năm.'
                : ''
            }
            minDate={new Date(Date.now() - 5 * 365 * 86400000)}
            maxDate={new Date()}
          />
          {/* OB2 asks for this and then nothing could change it again -
            which also meant a mother who skipped it could never see a
            percentile, since that needs the baby's sex. */}
          <View>
            <Txt style={{ fontSize: 13.5, fontWeight: '600', color: colors.textSecondary, marginBottom: 7 }}>
              Giới tính (không bắt buộc)
            </Txt>
            <View style={{ flexDirection: 'row', gap: 9 }}>
              {['Bé gái', 'Bé trai', 'Chưa rõ'].map(g => (
                <View key={g} style={{ flex: 1 }}>
                  <ChipV2 label={g} selected={babyGender === g} onPress={() => setBabyGender(g)} />
                </View>
              ))}
            </View>
          </View>
          <DueDateField value={babyDue} onChange={setBabyDue} error={dueErr} anchorDob={dobOk} />
          <ButtonPrimary
            disabled={!dobOk || (babyDue.trim().length > 0 && !dueIso) || dueFar}
            onPress={saveBabySheet}
          >
            Lưu thay đổi
          </ButtonPrimary>
        </View>
      </Sheet>

      <Sheet open={sheet === 'units'} onClose={() => setSheet(null)} height="75%" title="Giao diện và đơn vị">
        <View style={{ gap: 8, marginVertical: 12 }}>
          <Heading size={20}>Màu giao diện</Heading>
          {(['light', 'dark', 'auto'] as const).map((k, i) => (
            <Row
              key={k}
              title={['Sáng', 'Tối', 'Theo thiết bị'][i]}
              icon={ctx.themePref === k ? 'check' : i === 0 ? 'sun' : i === 1 ? 'moon' : 'me'}
              tint={ctx.themePref === k ? colors.bgAccentSoft : colors.bgSunken}
              onPress={() => ctx.setThemePref(k)}
            />
          ))}
          <Heading size={20}>Đơn vị đo</Heading>
        </View>
        <View style={{ gap: 10, paddingTop: 6 }}>
          {['kg · cm', 'lb · in'].map(u => (
            <Pressable
              key={u}
              onPress={() => {
                ctx.setImperial(u === 'lb · in');
              }}
              style={({ pressed }) => [
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 15,
                  paddingHorizontal: 16,
                  minHeight: 52,
                  borderRadius: radii.md,
                  backgroundColor: units === u ? colors.bgAccentSoft : colors.bgSunken,
                  borderWidth: 1.5,
                  borderColor: units === u ? colors.accentPrimary : 'transparent',
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{u}</Txt>
              {units === u ? <Ic name="check" size={19} sw={2.4} color={colors.accentPrimary} /> : null}
            </Pressable>
          ))}
          <Action onPress={() => setSheet(null)}>Xong</Action>
        </View>
      </Sheet>

      <Sheet open={sheet === 'face'} onClose={() => setSheet(null)} height="68%" title="Bảo mật">
        <View style={{ gap: 14 }}>
          <Picture index={0} size={158} />
          <Heading center>Khóa Muby bằng Face ID</Heading>
          <Copy center>Khi mở lại Muby, mẹ có thể dùng Face ID hoặc mật mã của iPhone.</Copy>
          <Action onPress={toggleFaceId}>Bật Face ID</Action>
          <Link onPress={() => setSheet(null)}>Để sau</Link>
        </View>
      </Sheet>
      <Sheet
        open={sheet === 'terms'}
        onClose={() => setSheet(null)}
        height="62%"
        title="Điều khoản & Quyền riêng tư"
      >
        <View style={{ gap: 12, paddingTop: 4 }}>
          <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
            <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>Dữ liệu của bé là của bạn.</Txt>{' '}
            Nhật ký và số đo được lưu trên máy này. Mẹ vẫn xem và ghi thêm khi hết thời gian dùng thử.
          </Txt>
          <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
            <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>Không bán dữ liệu.</Txt> Muby không
            bán hoặc chia sẻ nhật ký của bé với bên thứ ba.
          </Txt>
          <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
            <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>Nội dung tham khảo.</Txt> Lịch Leap
            ước tính theo The Wonder Weeks. Thời điểm học kỹ năng ở mỗi bé có thể khác nhau. Nếu lo về sức
            khỏe của bé, hãy hỏi bác sĩ.
          </Txt>
          <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
            <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>Muby Premium.</Txt> Mẹ chọn khi nào
            bắt đầu dùng thử miễn phí 7 ngày. Hết 7 ngày, Muby tự chuyển về gói miễn phí. Nếu muốn giữ
            Premium, mẹ trả một lần {formatVnd(PREMIUM_PRICE)}. Không tự gia hạn.
          </Txt>
          <Action onPress={() => setSheet(null)}>Đã hiểu</Action>
        </View>
      </Sheet>
    </View>
  );
}

/* ============================================================
   MUBY PREMIUM PAYWALL (one-time purchase)
   ============================================================ */
export function Paywall() {
  const ctx = useApp();
  /* The paywall used to close itself whenever intensity >= 4, meant
     kindly: do not sell to a mother whose baby is screaming. But Restore
     lives only in this sheet, and intensity sits at 4 or 5 for about
     two weeks of every leap, so for those weeks a mother who had already
     paid could not get her unlock back, and the Me-screen buy button did
     nothing at all with no message. Apple requires Restore to be
     reachable, so the sheet always opens now. The gate belongs on the
     promotional triggers instead, where openPaywall is called by the leap
     and soothing screens rather than by her. */
  const open = !!ctx.paywall;

  const [busy, setBusy] = useState(false);

  /* Apple shows the price in the buyer's own currency, so the store's
     answer wins wherever it has arrived. */
  const shownPrice = ctx.storePrice ?? formatVnd(PREMIUM_PRICE);

  const buy = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await ctx.buyPremium();
      /* The paywall stays open unless she actually owns it now. Closing
         on a failure would look like something had happened. A null say
         means she backed out at Apple's sheet: the app does not talk
         over a decision she just made. */

      if (r.say) ctx.toast(r.say);
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await ctx.restorePremium();

      ctx.toast(r.say);
    } finally {
      setBusy(false);
    }
  };

  const c = useWonder();
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!open) setConfirm(false);
  }, [open]);
  const begin = async () => {
    if (busy || !ctx.canTry) return;
    setBusy(true);
    try {
      if (await ctx.startTrial()) setConfirm(true);
      else ctx.toast('Thời gian dùng thử đã hết.');
    } catch {
      ctx.toast('Chưa thể bắt đầu dùng thử. Mẹ thử lại nhé.');
    } finally {
      setBusy(false);
    }
  };
  const close = () => {
    if (!busy) ctx.closePaywall();
  };
  return (
    <Sheet open={open} onClose={close} height="94%" title="Muby Premium" titleIcon={<AppTile size={32} />}>
      {open && (
        <View style={{ gap: 17, paddingBottom: 16 }}>
          <Picture index={confirm ? 2 : 5} size={confirm ? 214 : 170} />
          {confirm && ctx.trial ? (
            <>
              <Heading center>Đã mở Premium</Heading>
              <Copy center color={c.teal}>
                Mẹ có 7 ngày để thử
              </Copy>
              <Copy center>
                Đến{' '}
                {new Date(ctx.trial.endsAt).toLocaleString('vi-VN', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                , Muby tự về gói miễn phí. Mẹ không mất phí.
              </Copy>
              <Action
                onPress={() => {
                  const resume = ctx.paywall?.resume;
                  close();
                  resume?.();
                }}
              >
                {ctx.paywall?.action ?? 'Tiếp tục'}
              </Action>
              <Link
                onPress={() => {
                  close();
                  ctx.setTab('today');
                }}
              >
                Về Tuần này
              </Link>
            </>
          ) : (
            <>
              <Heading center>{ctx.paywall?.title}</Heading>
              {!ctx.premiumReady && (
                <Copy center>Chưa đọc được trạng thái Premium. Đóng rồi mở lại để thử lại.</Copy>
              )}
              {ctx.canTry && (
                <Copy center color={c.violet}>
                  Dùng thử 7 ngày khi mẹ sẵn sàng
                </Copy>
              )}
              {(['play', 'music', 'sparkle'] as const).map((k, i) => (
                <View key={k} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Ic name={k} size={21} color={c.violet} />
                  <View style={{ flex: 1 }}>
                    <Copy>
                      {
                        [
                          '30 trò chơi có hướng dẫn từng bước',
                          'Thêm 3 âm thanh dỗ bé',
                          'Đọc trọn bộ bài trong Thư viện',
                        ][i]
                      }
                    </Copy>
                  </View>
                </View>
              ))}
              <Copy center small>
                {ctx.canTry
                  ? 'Hết 7 ngày, Muby về gói miễn phí. Không tự động thu tiền.'
                  : ctx.trialUsed
                    ? 'Đã hết 7 ngày dùng thử. Mua một lần để mở lại toàn bộ nội dung.'
                    : 'Trả một lần, không tự gia hạn.'}
              </Copy>
              {ctx.canTry && (
                <Action disabled={busy} onPress={begin}>
                  Bắt đầu 7 ngày miễn phí
                </Action>
              )}
              <ButtonPrimary
                disabled={busy || !ctx.premiumReady}
                onPress={buy}
                style={{ backgroundColor: ctx.canTry ? c.lilac : '#B63746', shadowOpacity: 0 }}
              >
                <Txt style={{ color: ctx.canTry ? c.violet : '#fff', fontSize: 16, fontWeight: '600' }}>
                  Mua một lần · {shownPrice}
                </Txt>
              </ButtonPrimary>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                <Link onPress={close}>Để sau</Link>
                <Link onPress={restore}>Khôi phục giao dịch</Link>
              </View>
            </>
          )}
        </View>
      )}
    </Sheet>
  );
}
