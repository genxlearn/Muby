/* Cài đặt: switches work where they are, choices open a sheet, and only the
   long texts are pages of their own. */
import React, { useState } from 'react';
import { Linking, Platform, Pressable, TextInput, View } from 'react-native';
import { Choice, Line, ListCard, MainButton, PlainPage, Toggle, usePlain } from '../components/Plain';
import { Sheet } from '../components/Sheet';
import { Art, Heading, Link } from '../components/Wonder';
import type { ArtName } from '../data/art';
import { NO_REMINDERS, ReminderChoice, setReminders } from '../data/notifications';
import { formatVnd, PREMIUM_PRICE, SELLING } from '../data/pricing';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useLock } from '../state/LockContext';
import { useLogs } from '../state/LogContext';
import { purgeAllBabyData } from '../state/migrateToLocal';
import { useTimers } from '../state/TimerContext';
import { clearSwitchAfter } from '../state/feedClock';
import { clearTried } from '../state/tried';
import { useReminders } from '../state/useReminders';
import { fontFamily } from '../theme/tokens';
import { Txt } from '../theme/Txt';

/** The App Store's own review form. Muby is sold in Vietnam only, so a link
 *  without the country gives a 404. */
const REVIEW_URL = 'https://apps.apple.com/vn/app/id6844614621?action=write-review';
/** The public pages in docs/, also given to the App Store. */
const PRIVACY_URL = 'https://genxlearn.github.io/Muby/privacy/';
const SUPPORT_EMAIL = 'genx.learn@gmail.com';

/** The same app on Android talks about "máy" and leaves Apple's names out. */
const ANDROID = Platform.OS === 'android';
const FACE = ANDROID ? 'vân tay hoặc khuôn mặt' : 'Face ID';

const THEMES = [
  ['auto', ANDROID ? 'Theo máy' : 'Theo iPhone'],
  ['light', 'Sáng'],
  ['dark', 'Tối'],
] as const;
const UNITS = ['kg, cm', 'lb, in'];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8, paddingBottom: 8 }}>
      <View style={{ paddingHorizontal: 4 }}>
        <Heading size={18}>{title}</Heading>
      </View>
      <ListCard inset={48}>{children}</ListCard>
    </View>
  );
}

export function SettingsScreen() {
  const ctx = useApp();
  const c = usePlain();
  const lock = useLock();
  const reminders = useReminders();
  const { state } = useBaby();
  const [sheet, setSheet] = useState<'theme' | 'units' | 'erase' | 'note' | null>(null);
  const close = () => setSheet(null);
  /* After Leap 10 there is nothing left to remind her of. */
  const canRemind = state.status !== 'after-all';
  const remind = async (key: keyof ReminderChoice, said: string) => {
    if (!reminders.on) return;
    const on = !reminders.on[key];
    if (await reminders.change({ ...reminders.on, [key]: on })) ctx.toast((on ? 'Đã bật ' : 'Đã tắt ') + said);
    else ctx.toast(on ? 'Chưa bật được lời nhắc. Mẹ kiểm tra quyền thông báo nhé.' : 'Chưa tắt được lời nhắc. Mẹ thử lại nhé.');
  };
  const faceId = async () => {
    const on = !lock.faceIdEnabled;
    if (!lock.faceIdSupported) return ctx.toast(ANDROID ? 'Mẹ cài vân tay hoặc khuôn mặt trong Cài đặt của máy trước nhé.' : 'Mẹ bật Face ID hoặc vân tay trong Cài đặt của máy trước nhé.');
    if (await lock.setFaceIdEnabled(on)) ctx.toast(on ? `Đã bật khóa bằng ${FACE}.` : 'Đã tắt khóa ứng dụng.');
    else ctx.toast(on ? (ANDROID ? 'Chưa bật được khóa. Mẹ thử lại nhé.' : 'Chưa bật được Face ID. Mẹ thử lại nhé.') : 'Chưa tắt được khóa. Mẹ thử lại nhé.');
  };
  return (
    <PlainPage title="Cài đặt">
      {SELLING && (
        <Group title="Muby Premium">
          <Line
            icon="crown"
            label={ctx.premium ? 'Đã mở khóa' : 'Xem quyền lợi và giá'}
            onPress={() => (ctx.premium ? ctx.go('benefits') : ctx.openPaywall('Thêm trò cho từng Leap', () => ctx.go('catalog')))}
          />
        </Group>
      )}
      {canRemind && (
        <Group title="Nhắc nhở">
          <Line
            icon="bell"
            height={reminders.blocked ? 76 : 50}
            label="Trước và cuối mỗi Leap"
            sub={reminders.blocked ? ANDROID ? 'Đang tắt trong Cài đặt của máy' : 'Đang tắt trong Cài đặt iPhone' : undefined}
            right={
              reminders.blocked ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void Linking.openSettings()}
                  style={({ pressed }) => ({ minHeight: 44, borderRadius: 22, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: c.lilac, opacity: pressed ? 0.7 : 1 })}
                >
                  <Txt style={{ fontSize: 14, fontWeight: '600', color: c.violet }}>Mở Cài đặt</Txt>
                </Pressable>
              ) : (
                <Toggle label="Nhắc trước và cuối mỗi Leap" on={!!reminders.on?.leaps} disabled={reminders.on == null || reminders.busy} onPress={() => void remind('leaps', 'nhắc trước và cuối mỗi Leap.')} />
              )
            }
          />
          {!reminders.blocked && (
            <Line
              icon="play"
              label="Mỗi tuần một trò chơi"
              right={
                <Toggle label="Mỗi tuần một trò chơi" on={!!reminders.on?.weekly} disabled={reminders.on == null || reminders.busy} onPress={() => void remind('weekly', 'gợi ý trò chơi mỗi tuần.')} />
              }
            />
          )}
        </Group>
      )}
      <Group title="Hiển thị">
        <Line icon="sun" label="Giao diện" value={THEMES.find(t => t[0] === ctx.themePref)?.[1]} onPress={() => setSheet('theme')} />
        <Line icon="ruler" label="Đơn vị đo" value={UNITS[+ctx.imperial]} onPress={() => setSheet('units')} />
      </Group>
      <Group title="Riêng tư">
        <Line
          icon="faceid"
          label={`Khóa bằng ${FACE}`}
          right={<Toggle label={`Khóa bằng ${FACE}`} on={lock.faceIdEnabled} onPress={() => void faceId()} />}
        />
        <Line icon="shield" label="Chính sách quyền riêng tư" onPress={() => ctx.go('privacy')} />
        <Line icon="book" label="Điều khoản và dữ liệu" onPress={() => ctx.go('terms')} />
        <Line icon="lock" label="Xóa dữ liệu của bé" color={c.accent} onPress={() => setSheet('erase')} />
      </Group>
      <Group title="Muby">
        {/* Muby has no page on Google Play yet, so there is nothing to rate. */}
        {!ANDROID && (
          <Line
            icon="heart"
            label="Đánh giá trên App Store"
            onPress={() => void Linking.openURL(REVIEW_URL).catch(() => ctx.toast('Chưa mở được App Store. Mẹ thử lại nhé.'))}
          />
        )}
        <Line icon="sparkle" label="Góp ý cho Muby" onPress={() => setSheet('note')} />
        <Line icon="me" label="Về Muby" onPress={() => ctx.go('about')} />
      </Group>
      {/* Never in a release build: this opens the internal component page. */}
      {__DEV__ && <Link onPress={() => ctx.go('designsystem')}>Design system (dev)</Link>}

      <Sheet plain open={sheet === 'theme'} onClose={close} title="Giao diện">
        {THEMES.map(([key, label]) => (
          <Choice key={key} label={label} on={ctx.themePref === key} onPress={() => ctx.setThemePref(key)} />
        ))}
      </Sheet>
      <Sheet plain open={sheet === 'units'} onClose={close} title="Đơn vị đo">
        {UNITS.map((label, i) => (
          <Choice key={label} label={label} on={ctx.imperial === !!i} onPress={() => ctx.setImperial(!!i)} />
        ))}
      </Sheet>
      <EraseSheet open={sheet === 'erase'} onClose={close} />
      <Sheet plain open={sheet === 'note'} onClose={close} title="Góp ý cho Muby">
        {done => <NoteBody done={() => done()} />}
      </Sheet>
    </PlainPage>
  );
}

function NoteBody({ done }: { done: () => void }) {
  const ctx = useApp();
  const c = usePlain();
  const [text, setText] = useState('');
  const send = () =>
    void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Góp ý cho Muby')}&body=${encodeURIComponent(text.trim())}`)
      .then(done)
      .catch(() => ctx.toast('Máy chưa mở được Mail. Mẹ gửi góp ý về ' + SUPPORT_EMAIL + ' nhé.'));
  return (
    <>
      <TextInput
        accessibilityLabel="Góp ý cho Muby"
        multiline
        value={text}
        onChangeText={setText}
        placeholder="Chạm để nhập góp ý"
        placeholderTextColor={c.muted}
        style={{ minHeight: 102, maxHeight: 190, borderRadius: 28, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, fontSize: 16, lineHeight: 23, fontFamily: fontFamily(400), color: c.text, backgroundColor: c.tile, textAlignVertical: 'top' }}
      />
      <Txt style={{ fontSize: 14, lineHeight: 20, textAlign: 'center', color: c.muted }}>Mẹ đừng ghi thông tin riêng của bé nhé.</Txt>
      <MainButton disabled={!text.trim()} onPress={send}>
        Gửi góp ý
      </MainButton>
    </>
  );
}

function EraseSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ctx = useApp();
  const c = usePlain();
  const { baby, deleteAll } = useBaby();
  const logs = useLogs();
  const timers = useTimers();
  const [busy, setBusy] = useState(false);
  /* Everything is on this phone, so this is the only way out. Premium is
     left alone: that purchase belongs to her Apple ID, not to the data. */
  const erase = async (close: (then?: () => void) => void) => {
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
      await setReminders(NO_REMINDERS, baby);
      clearTried();
      clearSwitchAfter();
    } catch {
      /* Nothing left to tell her: the data is gone either way. */
    }
    close(() => ctx.goFlow('onboard', { obStep: 'ob1' }));
  };
  return (
    <Sheet plain open={open} onClose={onClose} title="Xóa dữ liệu của bé?">
      {close => (
        <>
          <Art name="delete" size={100} />
          <Txt style={{ fontSize: 15, lineHeight: 22, color: c.text }}>
            Mẹ sẽ mất hồ sơ, số đo và nhật ký của bé trên máy này. Dữ liệu đã xóa không thể khôi phục.
            {SELLING ? ' Muby Premium vẫn còn.' : ''}
          </Txt>
          <View style={{ height: 8 }} />
          <MainButton tone="teal" onPress={() => close()}>
            Giữ lại dữ liệu
          </MainButton>
          <Link onPress={() => void erase(close)}>{busy ? 'Đang xóa…' : 'Xóa dữ liệu của bé'}</Link>
        </>
      )}
    </Sheet>
  );
}

/* ---------- The long texts ---------- */
function TextPage({
  title,
  art,
  parts,
  button,
  link,
  onDone,
}: {
  title: string;
  art: ArtName;
  parts: [string, string][];
  button: string;
  link?: React.ReactNode;
  onDone?: () => void;
}) {
  const ctx = useApp();
  const c = usePlain();
  return (
    <PlainPage title={title} gap={20} onBack={onDone} footer={<MainButton onPress={onDone ?? ctx.back}>{button}</MainButton>}>
      <Art name={art} size={181} />
      {parts.map(([heading, body]) => (
        <View key={heading} style={{ gap: 6, paddingHorizontal: 4 }}>
          <Heading size={20}>{heading}</Heading>
          <Txt style={{ fontSize: 16, lineHeight: 23, color: c.text }}>{body}</Txt>
        </View>
      ))}
      {link}
    </PlainPage>
  );
}

export function PrivacyScreen() {
  const ctx = useApp();
  const c = usePlain();
  return (
    <TextPage
      title="Quyền riêng tư"
      art="shield"
      button="Về Cài đặt"
      parts={[
        ['Thông tin của bé', 'Hồ sơ và các lần ghi của bé được lưu trên điện thoại của mẹ.'],
        ['Quyền truy cập', `Mẹ có thể bật khóa bằng ${FACE} trong Cài đặt và đổi quyền thông báo trên ${ANDROID ? 'máy' : 'iPhone'}.`],
        ['Xóa dữ liệu', 'Mẹ chọn Cài đặt, rồi chọn Xóa dữ liệu của bé. Sau khi xóa, mẹ không thể khôi phục dữ liệu.'],
      ]}
      link={
        <View style={{ alignItems: 'flex-start', marginTop: -12, marginLeft: 4 }}>
          <Link color={c.violet} onPress={() => void Linking.openURL(PRIVACY_URL).catch(() => ctx.toast('Chưa mở được trang này. Mẹ thử lại nhé.'))}>
            Đọc chính sách đầy đủ
          </Link>
        </View>
      }
    />
  );
}

/** Also opened from the first screen, before there is a profile. */
export function TermsScreen({ onDone }: { onDone?: () => void }) {
  const ctx = useApp();
  /* Longer than the frame, kept on Đức's word (BUG-53): the lines about
     not selling data and asking a doctor are promises, not decoration. */
  const parts: [string, string][] = [
    [
      'Hồ sơ của bé',
      `Thông tin bé và các lần ghi được lưu trên điện thoại này. Nếu mẹ sao lưu ${ANDROID ? 'máy' : 'iPhone'}, dữ liệu sẽ theo mẹ sang máy mới. Mẹ có thể xóa trong Cài đặt. Muby không bán hoặc chia sẻ nhật ký của bé với bên thứ ba.`,
    ],
    [
      'Lịch Leap chỉ để tham khảo',
      'Lịch ước tính theo The Wonder Weeks. Bé có thể học kỹ năng sớm hoặc muộn hơn mốc dự kiến. Nếu lo về sức khỏe của bé, mẹ hãy hỏi bác sĩ.',
    ],
    ['Xóa dữ liệu', 'Mẹ có thể xóa hồ sơ, số đo và nhật ký trong Cài đặt. Sau khi xóa, mẹ không thể khôi phục dữ liệu.'],
  ];
  parts.push(['Về The Wonder Weeks', 'Muby không liên kết với tác giả hay nhà xuất bản của The Wonder Weeks.']);
  if (SELLING) parts.push(['Muby Premium', `Giá mua một lần là ${ctx.storePrice ?? formatVnd(PREMIUM_PRICE)}. Không tự gia hạn.`]);
  return <TextPage title="Điều khoản và dữ liệu" art="terms" parts={parts} button={onDone ? 'Đã hiểu' : 'Về Cài đặt'} onDone={onDone} />;
}

export function AboutScreen() {
  return (
    <TextPage
      title="Về Muby"
      art="cuddle"
      button="Về Cài đặt"
      parts={[['Muby', 'Mẹ có thể xem lịch 10 Leap của bé, tìm trò chơi theo tuần tuổi và ghi lại cữ bú, giấc ngủ.']]}
    />
  );
}
