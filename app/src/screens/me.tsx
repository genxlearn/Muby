/* ============================================================
   SCREEN 9A Notifications · 9B Profile/Me · Muby Premium Paywall
   Ported from project/screens/me.jsx (Muby v3).
   Premium is a reverse trial: 7 days open automatically at signup
   (no card, no auto-charge), then Free; unlock is a one-time
   one-off purchase via ctx.buyPremium().
   ============================================================ */
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import {
  AppBar,
  Banner,
  ButtonPrimary,
  ButtonText,
  Card,
  ChipV2,
  DateField,
  EmptyState,
  Ic,
  IconTile,
  Input,
  Tag,
  NAV_CLEARANCE,
  Sheet,
  Toggle,
} from '../components';
import type { IconName } from '../components/Icon';
import { useAuth } from '../auth/AuthContext';
import * as D from '../data/sampleData';
import { formatDobDisplay, parseDobInput, parseDueDateInput } from '../data/leapEngine';
import {
  applyCoupon,
  Coupon,
  COUPON_ERROR_TEXT,
  formatVnd,
  normalizeCode,
  PREMIUM_PRICE,
  priceAfter,
} from '../data/coupons';
import { Bong, BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useLogs } from '../state/LogContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { DueDateField, DUE_WINDOW_DAYS } from './auth';

/* ============================================================
   9A — NOTIFICATIONS
   ============================================================ */
function NotifGroup({ title, items }: { title: string; items: D.Notif[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 24 }}>
      <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.textMuted, marginTop: 4, marginBottom: 8, marginHorizontal: 2 }}>
        {title}
      </Txt>
      <Card pad={6}>
        {items.map((nt, i) => (
          <View
            key={i}
            style={{
              flexDirection: 'row',
              gap: 12,
              alignItems: 'flex-start',
              paddingVertical: 13,
              paddingHorizontal: 8,
              borderTopWidth: i ? 1 : 0,
              borderTopColor: colors.borderSubtle,
            }}
          >
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.bgSunken, alignItems: 'center', justifyContent: 'center' }}>
              <Txt style={{ fontSize: 19 }}>{nt.icon}</Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt style={{ fontSize: 14, lineHeight: 20, color: colors.textPrimary }}>{nt.text}</Txt>
              <Txt style={{ fontSize: 12, color: colors.textMuted, marginTop: 4 }}>{nt.time}</Txt>
            </View>
            {nt.unread ? (
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accentPrimary, marginTop: 6 }} />
            ) : null}
          </View>
        ))}
      </Card>
    </View>
  );
}

export function NotificationsScreen() {
  const { colors } = useTheme();
  const ctx = useApp();
  const { NOTIFS } = D;
  const empty = NOTIFS.today.length === 0 && NOTIFS.earlier.length === 0;
  return (
    <View style={{ flex: 1 }}>
      <AppBar title="Thông báo" onBack={ctx.back} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, flexGrow: 1 }}>
        {empty ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <EmptyState emotion="happy" onesie="orange" heading="Hết rồi" helper="Dành chút thời gian cho mama nhé ☕" />
          </View>
        ) : (
          <>
            {NOTIFS.today.length > 0 ? <NotifGroup title="Hôm nay" items={NOTIFS.today} /> : null}
            {NOTIFS.earlier.length > 0 ? <NotifGroup title="Trước đó" items={NOTIFS.earlier} /> : null}
            <Txt style={{ textAlign: 'center', paddingVertical: 16, color: colors.textMuted, fontSize: 13 }}>
              Hết rồi. Dành chút thời gian cho mama nhé ☕
            </Txt>
          </>
        )}
      </ScrollView>
    </View>
  );
}

/* ============================================================
   Settings row helpers
   ============================================================ */
function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 24 }}>
      <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.textMuted, marginTop: 4, marginBottom: 8, marginHorizontal: 2, letterSpacing: 0.3 }}>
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
   9B — PROFILE / ME
   ============================================================ */
export function MeScreen() {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const auth = useAuth();
  const { baby, displayName, state: st, saveBaby } = useBaby();
  const logs = useLogs();
  const [reminders, setReminders] = useState(true);
  const [sheet, setSheet] = useState<null | 'baby' | 'units' | 'terms'>(null);
  const [units, setUnits] = useState('kg · cm');
  const [babyName, setBabyName] = useState(displayName);
  const [babyDob, setBabyDob] = useState(baby ? formatDobDisplay(baby.dob) : '');
  const [babyDue, setBabyDue] = useState(baby?.dueDate ? formatDobDisplay(baby.dueDate) : '');
  const [babyGender, setBabyGender] = useState(baby?.gender ?? '');
  const dark = ctx.theme === 'dark';
  const dobOk = parseDobInput(babyDob);
  const dueIso = parseDueDateInput(babyDue);
  const dueFar =
    !!dobOk && !!dueIso &&
    Math.abs(new Date(dueIso).getTime() - new Date(dobOk).getTime()) > DUE_WINDOW_DAYS * 86400000;
  const dueErr =
    babyDue.length >= 8 && !dueIso
      ? 'Ngày dự sinh chưa đúng — nhập dạng DD/MM/YYYY nhé'
      : dueFar
        ? 'Ngày dự sinh thường chỉ cách ngày sinh vài tuần — mama kiểm tra lại nhé'
        : '';

  const openBabySheet = () => {
    setBabyName(baby?.name || displayName);
    setBabyDob(baby ? formatDobDisplay(baby.dob) : '');
    setBabyDue(baby?.dueDate ? formatDobDisplay(baby.dueDate) : '');
    setBabyGender(baby?.gender ?? '');
    setSheet('baby');
  };

  const saveBabySheet = async () => {
    const dobIso = parseDobInput(babyDob);
    if (!dobIso) return;
    await saveBaby({
      name: babyName.trim(),
      dob: dobIso,
      gender: babyGender,
      dueDate: dueIso ?? undefined,
    });
    setSheet(null);
    ctx.toast('Đã lưu. Mọi dự báo đã tính lại theo bé 💚');
  };

  const toggleFaceId = async () => {
    const next = !auth.faceIdEnabled;
    const ok = await auth.setFaceIdEnabled(next);
    if (!ok) {
      ctx.toast('Chưa bật được Face ID — thử lại nhé.');
      return;
    }
    ctx.toast(next ? 'Đã bật Face ID 💚' : 'Đã tắt Face ID. Lần sau đăng nhập bằng mã SMS nhé.');
  };

  const logout = async () => {
    await auth.signOut();
    ctx.goFlow('auth', { authStep: 'A1' });
  };

  return (
    <View style={{ flex: 1 }}>
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 6, paddingHorizontal: 20, paddingBottom: NAV_CLEARANCE }}>
      {/* E1 opens centred on the pair the app is for, with the three
          numbers that say how far they have come. */}
      <View style={{ alignItems: 'center', gap: 8, marginBottom: 20 }}>
        <BongFace emotion="happy" size={88} ring />
        <Txt serif style={{ fontSize: 28, color: colors.textPrimary }}>Mama & {displayName}</Txt>
        <Txt style={{ fontSize: 13, color: colors.textSecondary, textAlign: 'center' }}>
          {displayName}
          {baby?.dob ? ` · sinh ${formatDobDisplay(baby.dob)}` : ''} · {st.ageLabel}
        </Txt>
        <Pressable
          onPress={openBabySheet}
          accessibilityRole="button"
          style={{
            marginTop: 4,
            paddingVertical: 8,
            paddingHorizontal: 16,
            minHeight: 40,
            justifyContent: 'center',
            borderRadius: radii.full,
            borderWidth: 1,
            borderColor: colors.accentPrimary,
          }}
        >
          <Txt style={{ fontSize: 13, fontWeight: '600', color: colors.textBrand }}>Sửa thông tin bé</Txt>
        </Pressable>
      </View>

      <Card pad={16} style={{ marginBottom: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {[
            { n: String(logs.logs.length), label: 'Lần ghi' },
            { n: String(Math.floor(st.ageWeeksFrac)), label: 'Tuần tuổi' },
            { n: String(st.leap.n), label: 'Leap' },
          ].map((c, i) => (
            <React.Fragment key={c.label}>
              {i > 0 ? <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.borderSubtle }} /> : null}
              <View style={{ flex: 1, alignItems: 'center', gap: 2 }}>
                <Txt style={{ fontSize: 22, fontWeight: '600', color: colors.textPrimary }}>{c.n}</Txt>
                <Txt style={{ fontSize: 12, color: colors.textSecondary }}>{c.label}</Txt>
              </View>
            </React.Fragment>
          ))}
        </View>
      </Card>

      {/* Premium / trial state */}
      {ctx.purchased ? (
        <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 11, paddingHorizontal: 16, minHeight: 44, borderRadius: 999, backgroundColor: colors.accentSoftBg, marginBottom: 24 }}>
          <Ic name="check" size={17} sw={2.6} color={colors.accentPrimary} />
          <Txt style={{ fontWeight: '700', fontSize: 14, color: colors.textPrimary }}>Muby Premium ✓</Txt>
        </View>
      ) : (
        <>
          {ctx.trial ? (
            <Banner icon="✨" tone="ai" style={{ marginBottom: 12 }}>
              <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 20 }}>
                7 ngày đầu: mọi thứ đang mở · còn <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>{ctx.trial.daysLeft} ngày</Txt> · sau đó về gói Miễn phí — không trừ tiền 💛
              </Txt>
            </Banner>
          ) : null}
          <View style={{ borderRadius: radii.xl, overflow: 'hidden', backgroundColor: colors.textPrimary, padding: 20, marginBottom: 24 }}>
            <View style={{ position: 'absolute', right: 12, bottom: 0 }}>
              <Bong emotion="excited" onesie="orange" size={92} />
            </View>
            <Txt serif style={{ fontSize: 22, fontWeight: '600', color: colors.bgCanvas }}>Muby Premium</Txt>
            <Txt style={{ fontSize: 13.5, color: colors.bgCanvas, opacity: 0.7, marginTop: 4, fontWeight: '600' }}>{formatVnd(PREMIUM_PRICE)} · Một lần · Trọn đời</Txt>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
              {['10 leaps đầy đủ', 'Sunny Play từng bước', '3 âm thanh dỗ bé', 'Đồng bộ gia đình (sắp có)'].map((p) => (
                <View key={p} style={{ backgroundColor: colors.bgCanvas + '33', borderWidth: 1, borderColor: colors.bgCanvas + '4D', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 999 }}>
                  <Txt style={{ fontSize: 11.5, fontWeight: '600', color: colors.bgCanvas }}>{p}</Txt>
                </View>
              ))}
            </View>
            <Pressable
              onPress={() => ctx.openPaywall('Mở khóa Muby Premium')}
              style={{ alignSelf: 'flex-start', marginTop: 16, paddingVertical: 13, paddingHorizontal: 22, minHeight: 48, justifyContent: 'center', borderRadius: 999, backgroundColor: colors.accentPrimary }}
            >
              <Txt style={{ fontWeight: '700', fontSize: 15, color: '#fff' }}>Mở khóa trọn đời — {formatVnd(PREMIUM_PRICE)}</Txt>
            </Pressable>
            <Txt style={{ fontSize: 11.5, color: colors.bgCanvas, opacity: 0.55, marginTop: 12, maxWidth: 235 }}>
              Trả một lần. Không gia hạn. Không trừ tiền tự động.
            </Txt>
          </View>
        </>
      )}

      {/* The baby row that used to sit here said the same thing as the
          header and its "Sửa thông tin bé" button, so the frame drops it. */}

      {/* Caregivers */}
      <SettingsGroup title="Gia đình">
        <SettingRow first icon="users" label="Mama (bạn)" sub="Chủ tài khoản" />
        <SettingRow
          icon="users"
          tint={colors.activity.feed}
          label="Mời bố vào cùng"
          sub="Đồng bộ gia đình — sắp có"
          onPress={() => ctx.toast('Sắp có rồi — mình sẽ báo mama ngay khi mở nhé 💛')}
          right={<Ic name="chevron" size={18} color={colors.textMuted} />}
        />
      </SettingsGroup>


      {/* Security */}
      <SettingsGroup title="Bảo mật">
        {auth.faceIdSupported ? (
          <SettingRow
            first
            icon="shield"
            label="Đăng nhập bằng Face ID"
            sub="Vào nhanh, không cần chờ SMS"
            right={<Toggle on={auth.faceIdEnabled} onPress={toggleFaceId} />}
          />
        ) : (
          <SettingRow
            first
            icon="shield"
            label="Đăng nhập bằng Face ID"
            sub="Thiết bị này chưa hỗ trợ Face ID / vân tay"
          />
        )}
      </SettingsGroup>

      {/* Settings — the frame keeps reminders, units and the theme together */}
      <SettingsGroup title="Cài đặt">
        <SettingRow first icon="bell" label="Nhắc nhẹ nhàng" sub="Từ chính ghi chép của bạn · báo trước leap" right={<Toggle on={reminders} onPress={() => setReminders((r) => !r)} />} />
        <SettingRow icon="growth" tint={colors.activity.growth} label="Đơn vị đo" onPress={() => setSheet('units')} right={<Txt style={{ fontSize: 15, fontWeight: '600', color: colors.textPrimary }}>{units}</Txt>} />
        {/* E1 labels this row "Tự động theo máy". Until she touches the
            switch it follows the phone; flipping it pins the theme, and
            the line underneath says which of the two she is in. */}
        <SettingRow
          icon="moon"
          tint={colors.activity.sleep}
          label="Giao diện tối"
          sub={ctx.themePref === 'auto' ? 'Tự động theo máy' : dark ? 'Luôn bật' : 'Luôn tắt'}
          right={<Toggle on={dark} onPress={() => ctx.setThemePref(dark ? 'light' : 'dark')} />}
        />
      </SettingsGroup>

      {/* About */}
      <SettingsGroup title="Về Muby">
        <SettingRow first icon="heart" tint={colors.activity.feed} label="Đánh giá ứng dụng" onPress={() => ctx.toast('Cảm ơn mama! Chờ chút để mở App Store nhé 💛')} right={<Ic name="chevron" size={18} color={colors.textMuted} />} />
        <SettingRow icon="shield" label="Điều khoản & Quyền riêng tư" sub="Dữ liệu của bé là của bạn" onPress={() => setSheet('terms')} right={<Ic name="chevron" size={18} color={colors.textMuted} />} />
        {/* The frame puts signing out in this card, under the number it
            would sign you out of, rather than as a loose red link. */}
        <SettingRow
          icon="edit"
          tint={{ bg: colors.bgAccentSoft, fg: colors.accentPrimary }}
          label="Đăng xuất"
          sub={auth.session?.phone}
          onPress={logout}
          right={<Ic name="chevron" size={18} color={colors.textMuted} />}
        />
      </SettingsGroup>
      <Pressable onPress={() => ctx.go('designsystem')} style={{ alignSelf: 'center', padding: 6 }}>
        <Txt style={{ textAlign: 'center', color: colors.textMuted, fontSize: 12 }}>Muby · 1.0.0</Txt>
      </Pressable>
    </ScrollView>

    {/* --- Sheets --- */}
    {/* E3: the sheet names the baby in its title and goes straight to the
        fields. The avatar that used to sit on top is already on the screen
        behind it, and it pushed the save button off a small phone. */}
    <Sheet open={sheet === 'baby'} onClose={() => setSheet(null)} height="66%" title={`Thông tin của ${displayName}`}>
      <View style={{ gap: 14, paddingTop: 6 }}>
        <Input label="Tên bé" value={babyName} onChange={setBabyName} placeholder="VD: Bống" />
        <DateField
          label="Ngày sinh"
          value={babyDob}
          onChange={setBabyDob}
          error={babyDob.length >= 8 && !dobOk ? 'Ngày sinh chưa hợp lệ — bé cần đã chào đời và dưới 5 tuổi nhé' : ''}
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
            {['Bé gái', 'Bé trai', 'Chưa rõ'].map((g) => (
              <View key={g} style={{ flex: 1 }}>
                <ChipV2 label={g} selected={babyGender === g} onPress={() => setBabyGender(g)} />
              </View>
            ))}
          </View>
        </View>
        <DueDateField value={babyDue} onChange={setBabyDue} error={dueErr} anchorDob={dobOk} />
        <ButtonPrimary disabled={!dobOk || (babyDue.trim().length > 0 && !dueIso) || dueFar} onPress={saveBabySheet}>Lưu thay đổi</ButtonPrimary>
      </View>
    </Sheet>

    <Sheet open={sheet === 'units'} onClose={() => setSheet(null)} height="38%" title="Đơn vị đo">
      <View style={{ gap: 10, paddingTop: 6 }}>
        {['kg · cm', 'lb · in'].map((u) => (
          <Pressable
            key={u}
            onPress={() => { setUnits(u); setSheet(null); ctx.toast('Đã đổi đơn vị đo'); }}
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
      </View>
    </Sheet>

    <Sheet open={sheet === 'terms'} onClose={() => setSheet(null)} height="62%" title="Điều khoản & Quyền riêng tư">
      <View style={{ gap: 12, paddingTop: 4 }}>
        <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
          <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>Dữ liệu của bé là của bạn.</Txt> Mọi ghi chép (cữ ăn, giấc ngủ, đo lường, khoảnh khắc, ảnh) thuộc về bạn mãi mãi — kể cả khi không dùng Premium.
        </Txt>
        <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
          <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>Không bán dữ liệu.</Txt> Chúng mình không chia sẻ thông tin của bạn và bé cho bên thứ ba.
        </Txt>
        <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
          <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>Nội dung tham khảo.</Txt> Dự báo leap và gợi ý EASY mang tính tham khảo, không thay thế tư vấn y khoa. Khi lo lắng về sức khoẻ của bé, hãy hỏi bác sĩ nhi.
        </Txt>
        <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
          <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>Muby Premium.</Txt> 7 ngày đầu sau đăng ký, mọi tính năng đều mở — không cần thẻ, không trừ tiền. Sau đó về gói Miễn phí. Premium là khoản mua một lần {formatVnd(PREMIUM_PRICE)}, trọn đời, không gia hạn.
        </Txt>
      </View>
    </Sheet>
    </View>
  );
}

/* ============================================================
   MUBY PREMIUM PAYWALL (one-time purchase)
   ============================================================ */
/* E2 names each benefit by what it gives, in one short line under the
   title, and marks it with a drawn tile rather than an emoji. */
const PAYWALL_BENEFITS: [IconName, string, string][] = [
  ['sparkle', '10 leaps đầy đủ', 'Dấu hiệu & cách đồng hành từng leap'],
  ['sun', 'Sunny Play từng bước', 'Trò chơi đúng kỹ năng bé đang học'],
  ['music', '3 âm thanh dỗ bé', 'Tiếng mưa, suối, nhịp tim mẹ'],
  ['users', 'Đồng bộ gia đình', 'Sắp có — cả nhà cùng chăm bé'],
];

export function Paywall() {
  const { colors, radii } = useTheme();
  const ctx = useApp();
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);

  // audit: never gate comfort when baby is crying (intensity >= 4).
  // Close in an effect (not during render) to avoid a setState-in-render warning.
  useEffect(() => {
    if (ctx.paywall && ctx.intensity >= 4) ctx.closePaywall();
  }, [ctx.paywall, ctx.intensity]);
  const open = !!ctx.paywall && ctx.intensity < 4;

  // Start each visit clean so a code from a previous session isn't implied.
  useEffect(() => {
    if (!open) {
      setCode('');
      setCoupon(null);
      setCodeError(null);
    }
  }, [open]);

  const price = priceAfter(coupon);
  const isFree = price === 0;

  const redeem = () => {
    const res = applyCoupon(code);
    if (!res.ok) {
      setCoupon(null);
      setCodeError(COUPON_ERROR_TEXT[res.reason]);
      return;
    }
    setCoupon(res.coupon);
    setCodeError(null);
    ctx.toast(`Đã áp dụng mã — giảm ${res.coupon.percent}% 🎉`);
  };

  const clearCoupon = () => {
    setCoupon(null);
    setCode('');
    setCodeError(null);
  };

  const [busy, setBusy] = useState(false);

  /* What the row and the button say. Apple shows the price in the
     buyer's currency, so once the store answers it wins - except with a
     coupon, which is our discount and not one the store knows about. */
  const shownPrice = coupon == null && ctx.storePrice ? ctx.storePrice : formatVnd(price);

  const buy = async () => {
    /* A full-price coupon is our own giveaway, not Apple's business -
       it unlocks here without touching the store. */
    if (isFree) {
      ctx.setPremium(true);
      ctx.closePaywall();
      ctx.toast('Đã mở khoá Muby Premium bằng mã giảm giá 💛');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const r = await ctx.buyPremium();
      /* The paywall stays open unless she actually owns it now. Closing
         on a failure would look like something had happened. A null say
         means she backed out at Apple's sheet: the app does not talk
         over a decision she just made. */
      if (r.ok) ctx.closePaywall();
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
      if (r.ok) ctx.closePaywall();
      ctx.toast(r.say);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onClose={ctx.closePaywall} height="88%">
      {/* E2 leads with the mark, the name and one line on what the app
          becomes - not with Bống, who sells nothing here. */}
      <View style={{ alignItems: 'center', paddingTop: 2 }}>
        <View style={{ width: 64, height: 64, borderRadius: radii.lg, backgroundColor: colors.accentPrimary, alignItems: 'center', justifyContent: 'center' }}>
          <Ic name="crown" size={30} sw={2} color="#fff" />
        </View>
        {/* The trigger line says why this opened now; the line under the
            title says what the app becomes. They are different things, so
            the frame's promise stays put and the trigger sits above it. */}
        {ctx.paywall?.title ? (
          <Txt style={{ fontSize: 12.5, fontWeight: '700', color: colors.textBrand, marginTop: 12, letterSpacing: 0.2 }}>
            {ctx.paywall.title}
          </Txt>
        ) : null}
        <Txt serif style={{ fontSize: 28, color: colors.textPrimary, marginTop: 6 }}>Muby Premium</Txt>
        <Txt style={{ fontSize: 14, lineHeight: 21, color: colors.textSecondary, textAlign: 'center', marginTop: 6, maxWidth: 290 }}>
          Hiểu bé sâu hơn qua từng leap — nhẹ nhàng, không vội vã.
        </Txt>
      </View>

      <Card pad={16} style={{ marginTop: 18, gap: 14 }}>
        {PAYWALL_BENEFITS.map(([icon, t, d], i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <IconTile name={icon} bg={colors.aiTonal} fg={colors.ai} />
            <View style={{ flex: 1 }}>
              <Txt style={{ fontSize: 14.5, fontWeight: '700', color: colors.textPrimary }}>{t}</Txt>
              <Txt style={{ fontSize: 12.5, color: colors.textSecondary, marginTop: 1 }}>{d}</Txt>
            </View>
          </View>
        ))}
      </Card>

      {/* The one thing on sale, stated as a chosen option: there is no
          subscription to compare it against, and that is the point. */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          marginTop: 16,
          padding: 14,
          borderRadius: radii.lg,
          borderWidth: 1.5,
          borderColor: colors.accentPrimary,
          backgroundColor: colors.bgAccentSoft,
        }}
      >
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.accentPrimary, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accentPrimary }} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Txt style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary }}>Trọn đời</Txt>
            <Tag label="Một lần" bg={colors.bgElevated} fg={colors.textBrand} />
          </View>
          <Txt style={{ fontSize: 12.5, color: colors.textSecondary, marginTop: 2 }}>Không gia hạn · không trừ tiền tự động</Txt>
        </View>
        <Txt style={{ fontSize: 19, fontWeight: '700', color: colors.textPrimary }}>{shownPrice}</Txt>
      </View>

      {/* ---- Mã giảm giá ---- */}
      <View style={{ marginTop: 18 }}>
        {coupon ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              padding: 12,
              borderRadius: radii.md,
              backgroundColor: colors.successSoft,
            }}
          >
            <Txt style={{ fontSize: 17 }}>🎟️</Txt>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Txt style={{ fontSize: 13.5, fontWeight: '700', color: colors.textPrimary }}>
                {coupon.code} · giảm {coupon.percent}%
              </Txt>
              <Txt style={{ fontSize: 12, color: colors.textSecondary }}>{coupon.label}</Txt>
            </View>
            <Pressable
              onPress={clearCoupon}
              accessibilityLabel="Bỏ mã giảm giá"
              style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}
            >
              <Txt style={{ fontSize: 13, fontWeight: '700', color: colors.textMuted }}>Bỏ mã</Txt>
            </Pressable>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Input
                label="Mã giảm giá"
                value={code}
                onChange={(v) => {
                  setCode(normalizeCode(v));
                  if (codeError) setCodeError(null);
                }}
                placeholder="Nhập mã nếu có"
                error={codeError ?? undefined}
              />
            </View>
            <Pressable
              onPress={redeem}
              style={{
                minHeight: 50,
                paddingHorizontal: 18,
                justifyContent: 'center',
                borderRadius: radii.md,
                backgroundColor: colors.bgSunken,
                borderWidth: 1,
                borderColor: colors.borderDefault,
              }}
            >
              <Txt style={{ fontSize: 14, fontWeight: '700', color: colors.textPrimary }}>Áp dụng</Txt>
            </Pressable>
          </View>
        )}
      </View>

      <View style={{ gap: 10, marginTop: 18 }}>
        {coupon ? (
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, justifyContent: 'center' }}>
            <Txt style={{ fontSize: 14, color: colors.textMuted, textDecorationLine: 'line-through' }}>
              {formatVnd(PREMIUM_PRICE)}
            </Txt>
            <Txt serif style={{ fontSize: 22, fontWeight: '700', color: colors.textPrimary }}>
              {isFree ? 'Miễn phí' : formatVnd(price)}
            </Txt>
          </View>
        ) : null}
        <ButtonPrimary onPress={buy} disabled={busy}>
          {busy
            ? 'Đang xử lý…'
            : isFree
              ? 'Mở khoá trọn đời — miễn phí'
              : `Mở khóa trọn đời — ${shownPrice}`}
        </ButtonPrimary>
      </View>

      <Txt style={{ textAlign: 'center', fontSize: 11.5, color: colors.textMuted, marginTop: 10, lineHeight: 17 }}>
        Trả một lần. Không gia hạn. Không trừ tiền tự động. Kỷ niệm của bé luôn miễn phí.
      </Txt>
      {/* App Store requires restore to be reachable from the purchase
          screen, and the frame puts it here beside the two policies. */}
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 12, paddingBottom: 10 }}>
        <Txt
          onPress={restore}
          style={{ fontSize: 12.5, fontWeight: '600', color: colors.textBrand }}
        >
          Khôi phục giao dịch
        </Txt>
        <Txt style={{ fontSize: 12.5, color: colors.textMuted }}>·</Txt>
        <Txt onPress={ctx.closePaywall} style={{ fontSize: 12.5, fontWeight: '600', color: colors.textBrand }}>Để sau</Txt>
      </View>
    </Sheet>
  );
}
