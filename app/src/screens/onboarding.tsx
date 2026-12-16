/* ============================================================
   MUBY ONBOARDING (ob1 Welcome · ob2 Mừng mama · ob3 Thêm bé + ngày dự sinh)

   There is no sign-in. The baby's profile is written to this phone and
   stays there, so the first thing the app asks for is the baby, not a
   phone number. Face ID is the lock, see state/LockContext.
   ============================================================ */
import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import {
  AppBar,
  Banner,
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
import { Bong } from '../mascot/Bong';
import { AppCtx, useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTheme } from '../theme/ThemeContext';
import { fontFamily } from '../theme/tokens';
import { Txt } from '../theme/Txt';
import { PREMIUM_PRICE, formatVnd } from '../data/pricing';

/* ---- Scaffold: bg canvas + optional flowers + keyboard-aware scroll ---- */
function AuthScaffold({
  children,
  flowers = true,
}: {
  children: React.ReactNode;
  flowers?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      {flowers ? (
        <FlowerField
          items={[
            { x: 28, y: 70, s: 46, c: colors.warning, o: 0.5, r: 10 },
            { x: 320, y: 120, s: 34, c: colors.success, o: 0.45, r: -8 },
            { x: 300, y: 300, s: 52, c: colors.accentSoftBg, o: 0.6, r: 18 },
            { x: 16, y: 360, s: 30, c: colors.onesieLavender, o: 0.4 },
          ]}
        />
      ) : null}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={{ flex: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/* ---- ob1 Welcome ---- */
function Welcome({ go }: ObProps) {
  const { colors } = useTheme();
  const [showTerms, setShowTerms] = useState(false);
  return (
    <AuthScaffold>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 20 }}>
        <Bong emotion="happy" onesie="orange" size={184} float />
        <Txt serif style={{ fontSize: 46, fontWeight: '600', lineHeight: 48, marginTop: 18, color: colors.textPrimary, textAlign: 'center' }}>
          Muby
        </Txt>
        <Txt style={{ fontSize: 14, fontWeight: '700', letterSpacing: 2.5, textTransform: 'uppercase', color: colors.accentPrimary, marginTop: 8 }}>
          Mẹ hiểu Bé
        </Txt>
        <Txt style={{ fontSize: 15.5, color: colors.textSecondary, marginTop: 16, maxWidth: 280, lineHeight: 23, textAlign: 'center' }}>
          Người chị thân thiết đồng hành cùng mama qua từng tuần của bé 💛
        </Txt>
      </View>
      <View style={{ paddingHorizontal: 24, paddingBottom: 48 }}>
        <ButtonPrimary onPress={() => go('ob2')}>Bắt đầu</ButtonPrimary>
        <Txt style={{ fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 14, lineHeight: 18 }}>
          Khi tiếp tục, bạn đồng ý với{' '}
          <Txt onPress={() => setShowTerms(true)} style={{ color: colors.accentPrimary, fontWeight: '600' }}>Điều khoản</Txt> &{' '}
          <Txt onPress={() => setShowTerms(true)} style={{ color: colors.accentPrimary, fontWeight: '600' }}>Quyền riêng tư</Txt>.
        </Txt>
      </View>
      <TermsSheet open={showTerms} onClose={() => setShowTerms(false)} />
    </AuthScaffold>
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
        <P b="Dữ liệu của bé là của bạn." t="Mọi ghi chép (cữ ăn, giấc ngủ, đo lường, khoảnh khắc, ảnh) thuộc về bạn mãi mãi, kể cả khi không dùng Premium." />
        <P b="Không bán dữ liệu." t="Chúng mình không chia sẻ thông tin của bạn và bé cho bên thứ ba." />
        <P b="Nội dung tham khảo." t="Dự báo leap và gợi ý EASY mang tính tham khảo, không thay thế tư vấn y khoa. Khi lo lắng về sức khoẻ của bé, hãy hỏi bác sĩ nhi." />
        <P b="Muby Premium." t={`7 ngày đầu, mọi tính năng đều mở, không cần thẻ, không trừ tiền. Sau đó về gói Miễn phí. Premium là khoản mua một lần ${formatVnd(PREMIUM_PRICE)}, trọn đời, không gia hạn.`} />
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
  go: (s: string) => void;
  ctx: AppCtx;
  draft: ObDraft;
  setDraft: React.Dispatch<React.SetStateAction<ObDraft>>;
  finish: () => Promise<void>;
};

function Greeting({ go }: ObProps) {
  const { colors } = useTheme();
  return (
    <AuthScaffold>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, paddingVertical: 20 }}>
        <Bong emotion="excited" onesie="orange" size={250} float />
        <Txt serif style={{ fontSize: 34, fontWeight: '600', lineHeight: 37, marginTop: 16, color: colors.textPrimary, textAlign: 'center' }}>
          Mừng mama{'\n'}đã đến
        </Txt>
        <Txt style={{ fontSize: 15, color: colors.textSecondary, marginTop: 12, maxWidth: 290, lineHeight: 23, textAlign: 'center' }}>
          Mỗi ngày mình sẽ hiểu bé thêm một chút.
        </Txt>
      </View>
      <View style={{ paddingHorizontal: 24, paddingBottom: 48 }}>
        <ButtonPrimary onPress={() => go('ob3')}>Thêm thông tin bé</ButtonPrimary>
      </View>
    </AuthScaffold>
  );
}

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
  const dob = anchorDob ? new Date(anchorDob) : null;
  const win = DUE_WINDOW_DAYS * 86400000;
  return (
    <View>
      <DateField
        label="Ngày dự sinh (không bắt buộc)"
        value={value}
        onChange={onChange}
        error={error}
        minDate={dob ? new Date(dob.getTime() - win) : undefined}
        maxDate={dob ? new Date(dob.getTime() + win) : undefined}
        initialMonth={dob ?? undefined}
      />
      <Txt style={{ fontSize: 12.5, color: colors.textSecondary, lineHeight: 19, marginTop: 8 }}>
        Leap tính theo ngày dự sinh, vì não bé phát triển từ trong bụng mẹ. Với bé sinh sớm/muộn 2 tuần trở lên, điền ngày dự sinh giúp dự báo đúng hơn nhiều 💛
      </Txt>
    </View>
  );
}

function BabyForm({ go, draft, setDraft, finish }: ObProps) {
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);
  const dobIso = parseDobInput(draft.dobInput);
  const dobErr =
    draft.dobInput.length >= 8 && !dobIso
      ? 'Ngày sinh chưa hợp lệ. Bé cần đã chào đời và dưới 5 tuổi nhé'
      : '';
  const dueIso = parseDueDateInput(draft.dueInput);
  const dueFar =
    !!dobIso && !!dueIso &&
    Math.abs(new Date(dueIso).getTime() - new Date(dobIso).getTime()) > DUE_WINDOW_DAYS * 86400000;
  const dueErr =
    draft.dueInput.length >= 8 && !dueIso
      ? 'Ngày dự sinh chưa đúng. Mama nhập dạng DD/MM/YYYY nhé'
      : dueFar
        ? 'Ngày dự sinh thường chỉ cách ngày sinh vài tuần. Mama kiểm tra lại nhé'
        : '';
  const submit = async () => {
    setBusy(true);
    try {
      await finish();
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthScaffold flowers={false}>
      <AppBar title="Thông tin của bé" onBack={() => go('ob2')} />
      {/* This is where onboarding ends, so both segments are filled. The
          second one used to be left pale, which told a mother there was
          another screen after this one. There is not: saving goes
          straight into the app. */}
      <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 24, marginBottom: 20 }}>
        <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.accentPrimary }} />
        <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.accentPrimary }} />
      </View>
      <View style={{ paddingHorizontal: 24, flex: 1 }}>
        {/* The frame leads with the heading and the reason, not a picture:
            this screen asks for the one date every forecast rests on, and
            saying why earns it. */}
        <Txt serif style={{ fontSize: 28, lineHeight: 36, color: colors.textPrimary }}>Chào bé yêu</Txt>
        <Txt style={{ fontSize: 15, lineHeight: 23, color: colors.textSecondary, marginTop: 4, marginBottom: 20 }}>
          Giúp Muby tính leap và nhịp ăn ngủ đúng cho riêng bé.
        </Txt>
        <View style={{ gap: 16 }}>
          <Input label="Tên bé (không bắt buộc)" value={draft.name} onChange={(v) => setDraft((d) => ({ ...d, name: v }))} placeholder="VD: Bống" />
          <DateField
            label="Ngày sinh"
            value={draft.dobInput}
            onChange={(v) => setDraft((d) => ({ ...d, dobInput: v }))}
            error={dobErr}
            minDate={new Date(Date.now() - 5 * 365 * 86400000)}
            maxDate={new Date()}
          />
          <DueDateField
            value={draft.dueInput}
            onChange={(v) => setDraft((d) => ({ ...d, dueInput: v }))}
            error={dueErr}
            anchorDob={dobIso}
          />
          <View>
            <Txt style={{ fontSize: 13.5, fontWeight: '600', color: colors.textSecondary, marginBottom: 7 }}>Giới tính (không bắt buộc)</Txt>
            <View style={{ flexDirection: 'row', gap: 9 }}>
              {['Bé gái', 'Bé trai', 'Chưa rõ'].map((g) => (
                <View key={g} style={{ flex: 1 }}>
                  <ChipV2 label={g} selected={draft.gender === g} onPress={() => setDraft((d) => ({ ...d, gender: g }))} />
                </View>
              ))}
            </View>
          </View>
        </View>
        <Banner tone="soft" style={{ marginTop: 18, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ic name="heart" size={18} color={colors.accentPrimary} />
            <Txt style={{ flex: 1, fontSize: 13.5, color: colors.textSecondary, lineHeight: 20 }}>
              Chỉ ngày sinh là cần thiết, còn lại để sau cũng được.
            </Txt>
          </View>
        </Banner>
        <View style={{ paddingTop: 24, paddingBottom: 44 }}>
          <ButtonPrimary disabled={!dobIso || (!!draft.dueInput && !dueIso) || dueFar || busy} onPress={submit}>Tiếp tục</ButtonPrimary>
        </View>
      </View>
    </AuthScaffold>
  );
}

export function OnboardFlow() {
  const ctx = useApp();
  const babyApi = useBaby();
  const [step, setStep] = useState(ctx.route.obStep || 'ob1');
  const [draft, setDraft] = useState<ObDraft>({ name: '', dobInput: '', dueInput: '', gender: '' });
  useEffect(() => {
    if (ctx.route.obStep) setStep(ctx.route.obStep);
  }, [ctx.route.obStep]);
  const go = (s: string) => setStep(s);

  const finish = async () => {
    const dobIso = parseDobInput(draft.dobInput);
    if (dobIso) {
      const dueIso = parseDueDateInput(draft.dueInput);
      await babyApi.saveBaby({
        name: draft.name.trim(),
        dob: dobIso,
        gender: draft.gender,
        ...(dueIso ? { dueDate: dueIso } : {}),
      });
    }
    ctx.goFlow('app');
    ctx.setTab('today');
    ctx.toast('Chào mừng hai mẹ con 💛');
  };

  const M: Record<string, React.ComponentType<ObProps>> = { ob1: Welcome, ob2: Greeting, ob3: BabyForm };
  const S = M[step] || Welcome;
  return <S go={go} ctx={ctx} draft={draft} setDraft={setDraft} finish={finish} />;
}
