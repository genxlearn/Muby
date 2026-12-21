/* ============================================================
   MUBY ONBOARDING (ob1–3 Giới thiệu · ob4 Hồ sơ bé)

   There is no sign-in. The baby's profile is written to this phone and
   stays there, so the first thing the app asks for is the baby, not a
   phone number. Face ID is the lock, see state/LockContext.
   ============================================================ */
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import {
  AppBar,
  ButtonPrimary,
  ButtonText,
  ChipV2,
  DateField,
  FlowerField,
  Ic,
  Input,
  Sheet,
} from '../components';
import { parseDobInput, parseDueDateInput } from '../data/leapEngine';
import { Bong, BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { PREMIUM_PRICE, formatVnd } from '../data/pricing';

import { Copy, FlowerPattern, Picture, useWonder } from '../components/Wonder';
import { computeBabyState } from '../data/leapEngine';

function AuthScaffold({ children }: { children: React.ReactNode }) {
  const { colors, mode } = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <KeyboardAvoidingView
        style={{ flex: 1, marginTop: -top }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <LinearGradient
            colors={mode === 'dark' ? ['#523642', '#382836'] : ['#FFE0D6', '#FFF1DA']}
            style={{ position: 'absolute', width: '100%', height: top + 184 }}
          >
            <FlowerPattern />
          </LinearGradient>
          <View style={{ height: top }} />
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const INTRO = [
  {
    title: 'Bé đang ở tuần\nkhủng hoảng nào?',
    body: 'Xem lịch 10 giai đoạn phát triển của bé theo Wonder Weeks. Mỗi giai đoạn được gọi là một Leap.',
    sky: ['#FFE1D4', '#FFF2CD'],
  },
  {
    title: 'Vì sao dạo này\nbé hay quấy?',
    body: 'Bé muốn được bế nhiều hơn hay khó ngủ? Mẹ chọn điều mình thấy để tìm cách giúp con.',
    sky: ['#E4DEFF', '#FFF9EC'],
  },
  {
    title: 'Mẹ có thể làm gì\ncho bé?',
    body: 'Từ lúc bé biết lắng nghe đến khi tự mở hộp, mỗi giai đoạn đều có trò mẹ chơi cùng con.',
    sky: ['#C9F1E5', '#FFF9EC'],
  },
] as const;

function Intro({
  index,
  next,
  back,
  skip,
}: {
  index: number;
  next: () => void;
  back: () => void;
  skip: () => void;
}) {
  const { colors, mode } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [showTerms, setShowTerms] = useState(false);
  const slide = INTRO[index];
  const hero = Math.min(510, Math.max(255, height - insets.top - insets.bottom - 364));
  const skyHeight = hero + 32 + insets.top;
  const size = Math.min(330, width * 0.85, hero - 66);
  const c = useWonder();
  const ink = mode === 'dark' ? '#FFF8F1' : '#56302F';
  const berry = mode === 'dark' ? colors.textBrand : '#AF3345';

  return (
    <ScrollView
      style={{ backgroundColor: colors.bgCanvas, marginTop: -insets.top }}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={{ flexGrow: 1 }}
    >
      <LinearGradient colors={slide.sky} style={{ height: skyHeight, paddingTop: insets.top }}>
        {index === 0 && (
          <Image
            source={require('../../assets/onboarding/garden.png')}
            style={[StyleSheet.absoluteFill, { width: '100%', height: skyHeight }]}
            resizeMode="cover"
          />
        )}
        {mode === 'dark' && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(38,24,51,0.72)' }]} />}
        {index !== 0 && <FlowerPattern />}
        <FlowerField
          items={[
            { x: width * 0.1, y: hero * 0.34, s: 40, c: colors.warning, r: 15 },
            { x: width * 0.8, y: hero * 0.56, s: 34, c: colors.success, r: 24 },
            { x: width * 0.15, y: hero * 0.77, s: 23, c: '#F6A1A6' },
          ]}
        />
        <View style={{ height: 52, alignItems: 'center', justifyContent: 'center' }}>
          {index > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quay lại"
              onPress={back}
              style={{
                position: 'absolute',
                left: 18,
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: colors.bgCanvas,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ic name="back" size={22} color={colors.textPrimary} />
            </Pressable>
          )}
          <Txt serif style={{ fontSize: 27, color: ink }}>
            Muby
          </Txt>
          {index < INTRO.length - 1 && (
            <ButtonText
              onPress={skip}
              style={{ position: 'absolute', right: 16, minHeight: 44, justifyContent: 'center' }}
              textStyle={{ color: ink }}
            >
              Bỏ qua
            </ButtonText>
          )}
        </View>
        <View style={{ height: hero - 52, alignItems: 'center', justifyContent: 'center' }}>
          {index === 0 ? (
            <>
              <Bong emotion="excited" onesie="orange" size={Math.min(194, (hero - 139) / 1.2)} />
              <View
                style={{
                  backgroundColor: c.paper,
                  padding: 13,
                  borderRadius: 23,
                  width: '93%',
                  maxWidth: 340,
                  marginTop: -4,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Txt style={{ fontSize: 15, fontWeight: '700', color: c.brown }}>Lịch Leap</Txt>
                  <Txt style={{ fontSize: 13, color: c.muted }}>Ví dụ</Txt>
                </View>
                <View style={{ flexDirection: 'row', marginTop: 8 }}>
                  <View
                    style={{
                      position: 'absolute',
                      top: 6,
                      height: 3,
                      left: '12%',
                      right: '12%',
                      backgroundColor: c.pink,
                    }}
                  />
                  {[5, 8, 12, 15].map(w => (
                    <View key={w} style={{ flex: 1, gap: 5, alignItems: 'center' }}>
                      <View
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: 7,
                          backgroundColor: w === 12 ? c.accent : '#ECB7A5',
                        }}
                      />
                      <Txt style={{ fontSize: 13, fontWeight: '600', color: w === 12 ? c.accent : c.muted }}>
                        Tuần {w}
                      </Txt>
                    </View>
                  ))}
                </View>
              </View>
            </>
          ) : (
            <>
              <Picture index={index === 1 ? 0 : 5} size={size} />
              {index === 1 && (
                <View style={{ position: 'absolute', right: 26, top: 4 }}>
                  <BongFace emotion="crying" size={58} />
                  <BongFace emotion="sleeping" size={46} style={{ marginLeft: 42 }} />
                </View>
              )}
            </>
          )}
        </View>
      </LinearGradient>
      <View
        style={{
          flex: 1,
          marginTop: -32,
          backgroundColor: colors.bgCanvas,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          paddingBottom: Math.max(insets.bottom, 14),
        }}
      >
        <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20 }}>
          <View
            accessible
            accessibilityLabel={`Giới thiệu ${index + 1} trên ${INTRO.length}`}
            style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: 25, marginBottom: 18 }}
          >
            {INTRO.map((item, i) => (
              <View
                key={item.title}
                style={{
                  height: 8,
                  width: i === index ? 26 : 8,
                  borderRadius: 4,
                  backgroundColor: i === index ? berry : colors.borderDefault,
                }}
              />
            ))}
          </View>
          <Txt
            serif
            accessibilityRole="header"
            style={{ fontSize: 28, lineHeight: 34, color: colors.textPrimary, textAlign: 'center' }}
          >
            {slide.title}
          </Txt>
          <Txt
            style={{
              marginHorizontal: 6,
              marginTop: 12,
              marginBottom: 20,
              fontSize: 16,
              lineHeight: 23,
              color: colors.textSecondary,
              textAlign: 'center',
            }}
          >
            {slide.body}
          </Txt>
          <View style={{ flex: 1 }} />
          <ButtonPrimary
            onPress={next}
            style={{ backgroundColor: '#AF3345', shadowColor: '#AF3345', shadowOpacity: 0.15 }}
          >
            {index === INTRO.length - 1 ? 'Xem lịch của bé' : 'Tiếp tục'}
          </ButtonPrimary>
          <View style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            {index === 0 && (
              <ButtonText onPress={() => setShowTerms(true)} textStyle={{ fontSize: 13, color: berry }}>
                Điều khoản và quyền riêng tư
              </ButtonText>
            )}
          </View>
        </View>
      </View>
      <TermsSheet open={showTerms} onClose={() => setShowTerms(false)} />
    </ScrollView>
  );
}

/* Terms & privacy content, same copy as the sheet in Mama. */
function TermsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { colors } = useTheme();
  const P = ({ b, t }: { b: string; t: string }) => (
    <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 22 }}>
      <Txt style={{ fontWeight: '700', color: colors.textPrimary }}>{b}</Txt> {t}
    </Txt>
  );
  return (
    <Sheet open={open} onClose={onClose} height="62%" title="Điều khoản & Quyền riêng tư">
      <View style={{ gap: 12, paddingTop: 4 }}>
        <P
          b="Dữ liệu của bé là của bạn."
          t="Nhật ký và số đo được lưu trên máy này. Mẹ vẫn xem và ghi thêm khi hết thời gian dùng thử."
        />
        <P b="Không bán dữ liệu." t="Muby không bán hoặc chia sẻ nhật ký của bé với bên thứ ba." />
        <P
          b="Nội dung tham khảo."
          t="Lịch Leap ước tính theo The Wonder Weeks. Thời điểm học kỹ năng ở mỗi bé có thể khác nhau. Nếu lo về sức khỏe của bé, hãy hỏi bác sĩ."
        />
        <P
          b="Muby Premium."
          t={`Mẹ chọn khi nào bắt đầu dùng thử miễn phí 7 ngày. Hết 7 ngày, Muby tự chuyển về gói miễn phí. Nếu muốn giữ Premium, mẹ trả một lần ${formatVnd(PREMIUM_PRICE)}. Không tự gia hạn.`}
        />
      </View>
    </Sheet>
  );
}

/* ============================================================
   ONBOARDING STEPS: saves the real baby profile (+ due date)
   ============================================================ */
interface ObDraft {
  name: string;
  dobInput: string;
  dueInput: string;
  gender: string;
}
type ObProps = {
  goBack: () => void;
  draft: ObDraft;
  setDraft: React.Dispatch<React.SetStateAction<ObDraft>>;
  finish: () => Promise<void>;
};

/** Due dates realistically sit within a few weeks of the birth date. */
export const DUE_WINDOW_DAYS = 120;

/** Ngày dự sinh, leaps count from the due date, so this matters for
 *  bé sinh sớm/muộn. Optional, with a gentle explainer underneath.
 *  Pass `anchorDob` (ISO) to center the calendar around the birth date. */
export function DueDateField({
  value,
  onChange,
  error,
  anchorDob,
}: {
  value: string;
  onChange: (v: string) => void;
  error?: string;
  anchorDob?: string | null;
}) {
  const { colors } = useTheme();
  const dob = anchorDob ? new Date(anchorDob + 'T00:00:00') : null;
  const win = DUE_WINDOW_DAYS * 86400000;
  return (
    <View>
      <DateField
        label="Ngày dự sinh · nếu mẹ nhớ"
        value={value}
        onChange={onChange}
        error={error}
        minDate={dob ? new Date(dob.getTime() - win) : undefined}
        maxDate={dob ? new Date(dob.getTime() + win) : undefined}
        initialMonth={dob ?? undefined}
      />
      <Txt style={{ fontSize: 15, color: colors.textSecondary, lineHeight: 22, marginTop: 8 }}>
        Muby tính lịch Leap theo ngày dự sinh. Nếu mẹ bỏ trống, Muby tạm dùng ngày sinh.
      </Txt>
    </View>
  );
}

function BabyForm({ goBack, draft, setDraft, finish }: ObProps) {
  const { colors } = useTheme();
  const c = useWonder();
  const [adding, setAdding] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const dobIso = parseDobInput(draft.dobInput);
  const age = dobIso ? computeBabyState(dobIso) : null;
  const dobErr =
    draft.dobInput.length >= 10 && !dobIso
      ? 'Nhập ngày sinh của bé từ hôm nay trở về trước, trong vòng 5 năm.'
      : '';
  const dueIso = parseDueDateInput(draft.dueInput);
  const dueFar =
    !!dobIso &&
    !!dueIso &&
    Math.abs(new Date(dueIso).getTime() - new Date(dobIso).getTime()) > DUE_WINDOW_DAYS * 86400000;
  const dueErr =
    draft.dueInput.length >= 10 && !dueIso
      ? 'Nhập ngày dự sinh theo dạng ngày/tháng/năm, ví dụ 05/08/2026.'
      : dueFar
        ? 'Ngày dự sinh cách ngày sinh hơn 120 ngày. Kiểm tra lại cả hai ngày.'
        : '';
  const disabled = !dobIso || (!!draft.dueInput && !dueIso) || dueFar || busy;
  const submit = async () => {
    if (disabled) return;
    setBusy(true);
    setSaveError(false);
    try {
      await finish();
    } catch {
      setSaveError(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <AuthScaffold>
        <AppBar title="Thông tin của bé" onBack={goBack} />
        <View style={{ paddingHorizontal: 22, flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Txt serif style={{ flex: 1, fontSize: 23, lineHeight: 29, fontWeight: '600', color: c.brown }}>
              {'Lịch Wonder Weeks\ncủa bé'}
            </Txt>
            <Bong emotion="curious" onesie="sage" size={90} />
          </View>
          <View
            style={{
              backgroundColor: colors.bgCanvas,
              marginHorizontal: -22,
              borderTopLeftRadius: 30,
              borderTopRightRadius: 30,
              paddingHorizontal: 22,
              paddingTop: 20,
              gap: 16,
            }}
          >
            <DateField
              label="Ngày sinh"
              value={draft.dobInput}
              onChange={v => setDraft(d => ({ ...d, dobInput: v }))}
              error={dobErr}
              minDate={new Date(Date.now() - 5 * 365 * 86400000)}
              maxDate={new Date()}
            />
            <DueDateField
              value={draft.dueInput}
              onChange={v => setDraft(d => ({ ...d, dueInput: v }))}
              error={dueErr}
              anchorDob={dobIso}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => setAdding(true)}
              style={{
                minHeight: 53,
                backgroundColor: c.pink,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 26,
              }}
            >
              <Txt style={{ fontSize: 15, color: c.accent, fontWeight: '600' }}>
                {draft.name.trim() || draft.gender
                  ? 'Sửa tên và giới tính của bé'
                  : '＋ Thêm tên và giới tính của bé'}
              </Txt>
            </Pressable>
            {age ? (
              <View
                style={{
                  backgroundColor: c.mint,
                  padding: 12,
                  borderRadius: 19,
                  flexDirection: 'row',
                  gap: 12,
                  alignItems: 'center',
                }}
              >
                <BongFace size={48} />
                <View style={{ flex: 1 }}>
                  <Txt style={{ color: c.teal, fontSize: 16, fontWeight: '700' }}>
                    {draft.name.trim() || 'Bé'} được {age.ageWeeks ? age.ageWeeks + ' tuần tuổi' : age.ageLabel}
                  </Txt>
                  <Copy small color={c.teal}>
                    Tính đến hôm nay
                  </Copy>
                </View>
              </View>
            ) : (
              <Copy center small color={c.muted}>
                Chọn ngày sinh để xem lịch của bé.
              </Copy>
            )}
            <ButtonText
              onPress={() => setPrivacy(true)}
              style={{ alignSelf: 'center', minHeight: 44 }}
              textStyle={{ color: c.teal, fontSize: 14 }}
            >
              Hồ sơ chỉ lưu trên máy này
            </ButtonText>
          </View>
          <View style={{ paddingTop: 20, paddingBottom: 44 }}>
            {saveError && (
              <Txt accessibilityRole="alert" style={{ color: colors.danger, marginBottom: 12 }}>
                Chưa lưu được hồ sơ trên máy. Mẹ thử lại nhé.
              </Txt>
            )}
            <ButtonPrimary
              disabled={disabled}
              onPress={submit}
              style={disabled ? undefined : { backgroundColor: '#B63746', shadowOpacity: 0.1 }}
            >
              {busy ? 'Đang lưu…' : 'Xem lịch của bé'}
            </ButtonPrimary>
          </View>
        </View>
      </AuthScaffold>
      <TermsSheet open={privacy} onClose={() => setPrivacy(false)} />
      <Sheet title="Thêm thông tin" open={adding} height="72%" onClose={() => setAdding(false)}>
        <View style={{ gap: 16 }}>
          <View style={{ alignItems: 'center' }}>
            <Bong size={110} emotion="excited" onesie="orange" />
          </View>
          <Input
            label="Tên gọi ở nhà"
            value={draft.name}
            onChange={name => setDraft(d => ({ ...d, name }))}
            placeholder="Ví dụ Bống"
          />
          <View>
            <Txt style={{ fontSize: 13.5, fontWeight: '600', color: colors.textSecondary, marginBottom: 7 }}>
              Giới tính (không bắt buộc)
            </Txt>
            <View style={{ flexDirection: 'row', gap: 9 }}>
              {['Bé gái', 'Bé trai', 'Chưa rõ'].map(g => (
                <View key={g} style={{ flex: 1 }}>
                  <ChipV2
                    label={g}
                    selected={draft.gender === g}
                    onPress={() => setDraft(d => ({ ...d, gender: g }))}
                  />
                </View>
              ))}
            </View>
          </View>
          <Copy center small>
            Mẹ có thể bổ sung sau trong Hồ sơ.
          </Copy>
          <ButtonPrimary onPress={() => setAdding(false)}>Xong</ButtonPrimary>
        </View>
      </Sheet>
    </>
  );
}

export function OnboardFlow() {
  const ctx = useApp();
  const babyApi = useBaby();
  const [step, setStep] = useState(() =>
    Math.max(0, ['ob1', 'ob2', 'ob3', 'ob4'].indexOf(ctx.route.obStep ?? 'ob1')),
  );
  const [returnStep, setReturnStep] = useState(INTRO.length - 1);
  const [draft, setDraft] = useState<ObDraft>({ name: '', dobInput: '', dueInput: '', gender: '' });

  if (step < INTRO.length) {
    return (
      <Intro
        key={step}
        index={step}
        next={() => {
          setReturnStep(step);
          setStep(step + 1);
        }}
        back={() => setStep(step - 1)}
        skip={() => {
          setReturnStep(step);
          setStep(INTRO.length);
        }}
      />
    );
  }

  const finish = async () => {
    const dob = parseDobInput(draft.dobInput);
    if (!dob) return;
    const dueDate = parseDueDateInput(draft.dueInput);
    await babyApi.saveBaby({
      name: draft.name.trim(),
      dob,
      gender: draft.gender,
      ...(dueDate ? { dueDate } : {}),
    });
    ctx.setTab('today');
    ctx.toast('Đã lưu thông tin bé.');
  };

  return <BabyForm goBack={() => setStep(returnStep)} draft={draft} setDraft={setDraft} finish={finish} />;
}
