/* ============================================================
   MUBY ONBOARDING (ob1–3 Giới thiệu · ob4 Hồ sơ bé)

   There is no sign-in. The baby's profile is written to this phone and
   stays there, so the first thing the app asks for is the baby, not a
   phone number. Face ID is the lock, see state/LockContext.
   ============================================================ */
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ButtonText, Ic } from '../components';
import { BrandTitle } from '../components/Brand';
import {
  Action,
  Copy,
  Decor,
  FlowerPattern,
  Heading,
  HeroBong,
  Link,
  Picture,
  SoftButton,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { computeBabyState, parseDobInput, parseDueDateInput } from '../data/leapEngine';
import { Bong, BongFace } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useSwipeBack } from '../navigation/SwipeBack';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { DatePage, dueProblem, DUE_WINDOW, FieldBox, FORM_SKY, GENDERS, NamePage, PinkPills } from './babyFields';
import { TermsScreen } from './me';

const INTRO = [
  {
    title: 'Bé đang ở tuần\nkhủng hoảng nào?',
    body: 'Xem lịch 10 giai đoạn phát triển của bé theo Wonder Weeks. Mỗi giai đoạn được gọi là một Leap.',
    sky: ['#FECECB', '#FFE1BA'],
  },
  {
    title: 'Vì sao dạo này\nbé hay quấy?',
    body: 'Bé muốn được bế nhiều hơn hay khó ngủ? Mẹ chọn điều mình thấy để tìm cách giúp con.',
    sky: ['#E5DFFF', '#F3EDF4'],
  },
  {
    title: 'Mẹ có thể làm gì\ncho bé?',
    body: 'Từ lúc bé biết lắng nghe đến khi tự mở hộp, mỗi giai đoạn đều có trò mẹ chơi cùng con.',
    sky: ['#CAF1E5', '#E7F5E9'],
  },
] as const;

const FLOWERS: React.ComponentProps<typeof Decor>['items'][] = [
  [['gold', '14%', 188, 32], ['rose', '77%', 220, 28]],
  [['gold', '9%', 162, 34], ['rose', '77%', 340, 26]],
  [['gold', '9%', 162, 34], ['mint', '75%', 148, 32], ['rose', '77%', 340, 26]],
];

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
  const berryDot = c.dark ? '#5E4852' : '#E3CFCB';
  const berry = mode === 'dark' ? colors.textBrand : '#AF3345';

  useSwipeBack(index > 0 ? back : undefined);

  if (showTerms) return <TermsScreen onDone={() => setShowTerms(false)} />;
  return (
    <ScrollView
      style={{ backgroundColor: c.paper, marginTop: -insets.top }}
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
        <Decor items={FLOWERS[index]} />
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
                backgroundColor: c.tile,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ic name="back" size={22} color={colors.textPrimary} />
            </Pressable>
          )}
          <BrandTitle color={ink} />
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
          backgroundColor: c.paper,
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
                  backgroundColor: i === index ? berry : berryDot,
                }}
              />
            ))}
          </View>
          <Txt
            serif
            accessibilityRole="header"
            style={{ fontSize: 28, lineHeight: 35, fontWeight: '600', color: c.brown, textAlign: 'center' }}
          >
            {slide.title}
          </Txt>
          <Txt
            style={{
              marginHorizontal: 6,
              marginTop: 18,
              marginBottom: 20,
              fontSize: 16.5,
              lineHeight: 24,
              color: c.brown,
              textAlign: 'center',
            }}
          >
            {slide.body}
          </Txt>
          <View style={{ flex: 1 }} />
          <Action onPress={next}>{index === INTRO.length - 1 ? 'Xem lịch của bé' : 'Tiếp tục'}</Action>
          <View style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            {index === 0 && (
              <ButtonText onPress={() => setShowTerms(true)} textStyle={{ fontSize: 15, fontWeight: '600', color: berry }}>
                Điều khoản và quyền riêng tư
              </ButtonText>
            )}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

/* ============================================================
   THE BABY: saves the real profile (+ due date)
   ============================================================ */
interface ObDraft {
  name: string;
  dobInput: string;
  dueInput: string;
  gender: string;
}

function BabyForm({
  goBack,
  draft,
  setDraft,
  finish,
}: {
  goBack: () => void;
  draft: ObDraft;
  setDraft: React.Dispatch<React.SetStateAction<ObDraft>>;
  finish: () => Promise<void>;
}) {
  const { colors } = useTheme();
  const c = useWonder();
  const [page, setPage] = useState<'birth' | 'due' | 'more' | 'name' | 'terms' | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const change = (next: Partial<ObDraft>) => setDraft(d => ({ ...d, ...next }));
  const dobIso = parseDobInput(draft.dobInput);
  const dueIso = parseDueDateInput(draft.dueInput);
  const age = dobIso ? computeBabyState(dobIso) : null;
  const problem = dueProblem(dobIso, dueIso);
  const born = dobIso ? new Date(dobIso + 'T00:00:00') : undefined;
  const close = () => setPage(null);

  if (page === 'terms') return <TermsScreen onDone={close} />;
  if (page === 'birth' || page === 'due') {
    const birth = page === 'birth';
    return (
      <DatePage
        key={page}
        kind={page}
        value={birth ? draft.dobInput : draft.dueInput}
        min={birth ? new Date(Date.now() - 5 * 365 * 86400000) : born && new Date(+born - DUE_WINDOW)}
        max={birth ? new Date() : born && new Date(+born + DUE_WINDOW)}
        initial={born}
        onBack={close}
        onPick={v => {
          change(birth ? { dobInput: v } : { dueInput: v });
          close();
        }}
        onClear={
          birth
            ? undefined
            : () => {
                change({ dueInput: '' });
                close();
              }
        }
      />
    );
  }
  if (page === 'name')
    return (
      <NamePage
        value={draft.name}
        onBack={() => setPage('more')}
        onUse={name => {
          change({ name });
          setPage('more');
        }}
      />
    );
  if (page === 'more')
    return (
      <WonderPage
        title="Thêm thông tin"
        sky={FORM_SKY}
        hero={<HeroBong emotion="excited" onesie="orange" />}
        inset={38}
        gap={28}
        onBack={close}
        footer={<Action onPress={close}>Xong</Action>}
      >
        <FieldBox
          label="Tên gọi ở nhà"
          value={draft.name}
          placeholder="Ví dụ Bống"
          icon="me"
          onPress={() => setPage('name')}
        />
        <View style={{ gap: 12 }}>
          <Txt style={{ fontSize: 14, fontWeight: '600', color: c.text }}>Giới tính</Txt>
          <PinkPills options={GENDERS} value={draft.gender} onPick={gender => change({ gender })} />
        </View>
        <Copy center color={c.muted}>
          Mẹ có thể bổ sung sau trong Cài đặt.
        </Copy>
      </WonderPage>
    );

  const disabled = !dobIso || !!problem || busy;
  const submit = async () => {
    if (disabled) return;
    setBusy(true);
    setSaveError(false);
    try {
      await finish();
    } catch {
      setSaveError(true);
      setBusy(false);
    }
  };
  return (
    <WonderPage
      title="Thông tin của bé"
      sky={['#FFDCCF', '#FFEDE0']}
      hero={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Heading>{'Lịch Wonder Weeks\ncủa bé'}</Heading>
          </View>
          <Bong emotion="curious" onesie="sage" size={92} />
        </View>
      }
      inset={26}
      gap={18}
      onBack={goBack}
      footer={
        <>
          {!age && (
            <Copy center small color={c.muted}>
              Chọn ngày sinh để xem lịch của bé.
            </Copy>
          )}
          <Link icon="shieldCheck" color={c.teal} onPress={() => setPage('terms')}>
            Hồ sơ chỉ lưu trên máy này
          </Link>
          {saveError && (
            <Txt accessibilityRole="alert" style={{ color: colors.danger, textAlign: 'center' }}>
              Chưa lưu được hồ sơ trên máy. Mẹ thử lại nhé.
            </Txt>
          )}
          <Action disabled={disabled} onPress={() => void submit()}>
            {busy ? 'Đang lưu…' : 'Xem lịch của bé'}
          </Action>
        </>
      }
    >
      <FieldBox
        label="Ngày sinh"
        value={draft.dobInput}
        placeholder="Chọn ngày sinh"
        icon="cal"
        onPress={() => setPage('birth')}
      />
      <View style={{ gap: 10 }}>
        <FieldBox
          label="Ngày dự sinh · nếu mẹ nhớ"
          value={draft.dueInput}
          placeholder="Chọn ngày dự sinh"
          icon="cal"
          error={problem}
          onPress={() => setPage('due')}
        />
        <Copy small color={c.muted}>
          Muby tính lịch theo ngày dự sinh. Nếu mẹ bỏ trống, Muby sẽ dùng ngày sinh.
        </Copy>
      </View>
      <SoftButton wide icon="plus" onPress={() => setPage('more')}>
        {draft.name || draft.gender ? 'Sửa tên và giới tính của bé' : 'Thêm tên và giới tính của bé'}
      </SoftButton>
      {age && (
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
              {draft.name || 'Bé'} được {age.ageWeeks ? age.ageWeeks + ' tuần tuổi' : age.ageLabel}
            </Txt>
            <Copy small color={c.teal}>
              Tính đến hôm nay
            </Copy>
          </View>
        </View>
      )}
    </WonderPage>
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
