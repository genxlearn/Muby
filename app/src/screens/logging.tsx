/* ============================================================
   GHI NHANH and everything it leads to.

   Each of these is a page of its own, as in Figma. They used to share one
   bottom sheet, which had no room for the artwork, no confirmation after
   saving, and no way to correct an entry.

   Every form both creates and edits: opened with `route.logId` it loads that
   entry and rewrites it in place. After saving it is replaced by "Đã lưu",
   so going back never returns to a form that has already been sent.
   ============================================================ */
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChipV2 } from '../components';
import {
  Action,
  BigText,
  CheckBadge,
  CircleButton,
  Copy,
  FlowerPattern,
  Heading,
  HeroArt,
  HeroBong,
  Link,
  OptionRow,
  Picture,
  PillRow,
  Row,
  SoftButton,
  Tone,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { DIAPERS, dayText, diaperOf, durationText, minutesFrom, mlOf, MOODS, moodOf } from '../data/logText';
import { BongFace, Emotion } from '../mascot/Bong';
import { Stack, useApp } from '../navigation/AppContext';
import { LogEntry, timeOf, useLogs } from '../state/LogContext';
import { Txt } from '../theme/Txt';

const MIN = 60 * 1000;
export const FEED_SKY = ['#FFDCBB', '#FFF1DA'] as const;
export const NURSE_SKY = ['#FFE1CD', '#FFEEC4'] as const;
export const SLEEP_SKY = ['#DAD4FC', '#F5EBFA'] as const;
const SAVED_SKY = ['#D4EEE5', '#FBF2CB'] as const;

/** Which form opens a stored entry again. */
export function editStack(entry: LogEntry): Exclude<Stack, null> {
  if (entry.type === 'feed') return mlOf(entry.detail) != null ? 'logfeed' : 'feedreview';
  /* 'soothe' and 'milestone' come only from older builds and have no form;
     the diary shows them without an arrow, so they never get here. */
  return entry.type === 'sleep' ? 'logsleep' : entry.type === 'diaper' ? 'logdiaper' : 'logmood';
}

/** The entry being edited, if the route names one. */
function useEditing(): LogEntry | undefined {
  const { route } = useApp();
  const { logs } = useLogs();
  return route.logId ? logs.find(l => l.id === route.logId) : undefined;
}

/** Writes the entry, then shows "Đã lưu" in place of the form. */
function useSave() {
  const ctx = useApp();
  const { addLog, updateLog } = useLogs();
  const [saving, setSaving] = useState(false);
  /* State alone let two quick taps through before the re-render. */
  const busy = useRef(false);
  const save = async (
    entry: Omit<LogEntry, 'id'>,
    editing?: LogEntry,
    after?: () => Promise<void>,
    next: 'logsaved' | 'history' = 'logsaved',
  ) => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      const saved = editing ? await updateLog(editing.id, entry) : await addLog(entry);
      ctx.replace(next, undefined, undefined, saved.id);
      /* Stopping the clock comes last: the entry is already on disk, and
         clearing it first would flash the idle clock before the next page. */
      void after?.().catch(() => {});
    } catch {
      busy.current = false;
      setSaving(false);
      ctx.toast('Chưa lưu được. Mẹ thử lại nhé.');
    }
  };
  return { save, saving };
}

/* ---------- Ghi nhanh ---------- */
const TILES: { label: string; toy?: number; stack: Exclude<Stack, null> }[] = [
  { label: 'Cữ ăn', toy: 0, stack: 'logfeed' },
  { label: 'Giấc ngủ', toy: 1, stack: 'sleeptimer' },
  { label: 'Tã', toy: 2, stack: 'logdiaper' },
  { label: 'Tâm trạng', stack: 'logmood' },
  { label: 'Số đo', toy: 6, stack: 'measure' },
  { label: 'Xem nhật ký', toy: 5, stack: 'history' },
];

export function QuickLogScreen() {
  const ctx = useApp();
  const c = useWonder();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, marginTop: -insets.top, backgroundColor: c.paper }}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4, paddingHorizontal: 18, paddingBottom: insets.bottom + 14 }}
    >
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 250 }}>
        <LinearGradient colors={c.dark ? ['#442436', '#211C27'] : ['#FFDBD0', '#FFFDF9']} style={{ flex: 1 }}>
          <FlowerPattern />
        </LinearGradient>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48 }}>
        <View style={{ flex: 1 }}>
          <Heading size={28}>Ghi nhanh</Heading>
        </View>
        <CircleButton icon="close" label="Đóng" onPress={ctx.back} />
      </View>
      <Txt style={{ fontSize: 18, lineHeight: 26, color: c.muted, marginTop: 24, marginBottom: 22 }}>Mẹ muốn ghi gì?</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {TILES.map(t => (
          <Pressable
            key={t.label}
            accessibilityRole="button"
            accessibilityLabel={t.label}
            onPress={() => ctx.go(t.stack)}
            style={({ pressed }) => ({
              flexBasis: '45%',
              flexGrow: 1,
              minHeight: 184,
              borderRadius: 30,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              backgroundColor: c.tile,
              opacity: pressed ? 0.8 : 1,
            })}
          >
            {t.toy != null ? <Picture toy index={t.toy} size={112} /> : <BongFace emotion="blissful" size={112} stillOnly />}
            <Txt style={{ fontSize: 17, fontWeight: '600', color: c.text }}>{t.label}</Txt>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

/* ---------- One moment, on a page of its own ---------- */
/** "Giờ bú" and its siblings. Hours and five-minute jumps rather than a
 *  wheel: she is nudging a time by a little, not scrubbing a calendar. */
export function TimePage({
  title,
  question,
  value,
  min,
  max,
  tone = 'red',
  sky = FEED_SKY,
  hero,
  onUse,
  onBack,
}: {
  title: string;
  question: string;
  value: number;
  min?: number;
  max?: number;
  tone?: Tone;
  sky?: readonly [string, string];
  hero?: React.ReactNode;
  onUse: (at: number) => void;
  onBack: () => void;
}) {
  const c = useWonder();
  const [at, setAt] = useState(value);
  const latest = Math.min(max ?? Infinity, Date.now());
  const fits = (t: number) => t <= latest && (min == null || t >= min);
  const color = { red: c.accent, violet: c.violet, teal: c.teal }[tone];
  return (
    <WonderPage
      title={title}
      sky={sky}
      hero={hero ?? <HeroBong size={152} />}
      inset={56}
      gap={22}
      onBack={onBack}
      footer={
        <Action icon="check" tone={tone} onPress={() => onUse(at)}>
          Dùng giờ này
        </Action>
      }
    >
      <Heading center>{question}</Heading>
      <BigText color={color}>{timeOf(at)}</BigText>
      <Copy center>{dayText(at)}</Copy>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 6 }}>
        {([['−1 giờ', -60], ['−5 phút', -5], ['+5 phút', 5], ['+1 giờ', 60]] as const).map(([label, step]) => {
          const next = at + step * MIN;
          const off = !fits(next);
          return (
            <Pressable
              key={label}
              disabled={off}
              accessibilityRole="button"
              accessibilityState={{ disabled: off }}
              onPress={() => setAt(next)}
              style={{
                flex: 1,
                minHeight: 46,
                borderRadius: 23,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: c.tile,
                opacity: off ? 0.4 : 1,
              }}
            >
              <Txt style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{label}</Txt>
            </Pressable>
          );
        })}
      </View>
    </WonderPage>
  );
}

/** The − and + on either side of a figure. */
function Stepper({
  children,
  onStep,
  less,
  more,
  canLess,
}: {
  children: React.ReactNode;
  onStep: (sign: 1 | -1) => void;
  less: string;
  more: string;
  canLess: boolean;
}) {
  const c = useWonder();
  const rust = c.dark ? '#FFB98F' : '#9A4320';
  const button = (sign: 1 | -1) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sign < 0 ? less : more}
      disabled={sign < 0 && !canLess}
      onPress={() => onStep(sign)}
      style={({ pressed }) => ({
        width: 54,
        height: 54,
        borderRadius: 27,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: c.dark ? '#5A3A30' : '#FFE8D3',
        opacity: sign < 0 && !canLess ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Txt style={{ fontSize: 24, lineHeight: 30, fontWeight: '700', color: rust }}>{sign < 0 ? '−' : '+'}</Txt>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 }}>
      {button(-1)}
      <View accessibilityLiveRegion="polite" style={{ flex: 1 }}>
        <BigText color={rust} size={42}>
          {children}
        </BigText>
      </View>
      {button(1)}
    </View>
  );
}

/* ---------- Cữ ăn ---------- */
const QUICK_ML = ['60 ml', '80 ml', '100 ml', '120 ml'] as const;

export function LogFeedScreen() {
  const ctx = useApp();
  const editing = useEditing();
  const { save, saving } = useSave();
  const [ml, setMl] = useState(() => (editing && mlOf(editing.detail)) || 120);
  /** null is "just now", and stays just now for as long as the page is open. */
  const [at, setAt] = useState<number | null>(editing?.at ?? null);
  const [picking, setPicking] = useState(false);
  if (picking)
    return (
      <TimePage
        title="Giờ bú"
        question="Bé bú lúc nào?"
        sky={['#FFE9D1', '#FFF3E2']}
        value={at ?? Date.now()}
        onBack={() => setPicking(false)}
        onUse={t => {
          setAt(t);
          setPicking(false);
        }}
      />
    );
  const amount = ml + ' ml';
  return (
    <WonderPage
      title="Cữ ăn"
      sky={FEED_SKY}
      hero={<HeroArt toy={0} />}
      inset={32}
      gap={18}
      footer={
        <>
          {!editing && <Link onPress={() => ctx.go('feedtimer')}>Đếm giờ bú mẹ</Link>}
          <Action
            icon="check"
            disabled={saving}
            onPress={() => void save({ type: 'feed', label: 'Cữ ăn', detail: amount, icon: '🍼', at: at ?? Date.now() }, editing)}
          >
            Lưu cữ bú
          </Action>
        </>
      }
    >
      <Heading center>Bé vừa bú bao nhiêu?</Heading>
      <Stepper less="Giảm 10 ml" more="Tăng 10 ml" canLess={ml > 10} onStep={s => setMl(v => Math.max(10, v + s * 10))}>
        {amount}
      </Stepper>
      <Row
        icon="cal"
        tone="red"
        title="Giờ bú"
        sub={at == null ? 'Vừa xong · ' + timeOf(Date.now()) : dayText(at) + ' · ' + timeOf(at)}
        onPress={() => setPicking(true)}
      />
      <Copy small>Hoặc chọn nhanh</Copy>
      <PillRow options={QUICK_ML} value={QUICK_ML.find(o => o === amount) ?? null} onPick={o => setMl(parseInt(o, 10))} />
    </WonderPage>
  );
}

/* ---------- Thay tã ---------- */
const AGO = [0, 15, 30] as const;

export function LogDiaperScreen() {
  const editing = useEditing();
  const { save, saving } = useSave();
  const c = useWonder();
  const [kind, setKind] = useState<(typeof DIAPERS)[number]>(editing ? diaperOf(editing.detail) : 'Tã ướt');
  const [ago, setAgo] = useState<number>(0);
  const [at, setAt] = useState<number | null>(editing?.at ?? null);
  const [picking, setPicking] = useState(false);
  const moment = () => at ?? Date.now() - ago * MIN;
  if (picking)
    return (
      <TimePage
        title="Giờ thay tã"
        question="Mẹ thay tã lúc nào?"
        tone="teal"
        sky={['#C5EFE5', '#EDF8E0']}
        value={moment()}
        onBack={() => setPicking(false)}
        onUse={t => {
          setAt(t);
          setPicking(false);
        }}
      />
    );
  return (
    <WonderPage
      title="Thay tã"
      sky={['#C5EFE5', '#EDF8E0']}
      hero={<HeroArt toy={2} />}
      inset={32}
      gap={12}
      footer={
        <Action
          icon="check"
          tone="teal"
          disabled={saving}
          onPress={() => void save({ type: 'diaper', label: 'Tã', detail: kind, icon: '💧', at: moment() }, editing)}
        >
          Lưu vào nhật ký
        </Action>
      }
    >
      <View style={{ marginBottom: 12 }}>
        <Heading center>Tã của bé thế nào?</Heading>
      </View>
      {DIAPERS.map(d => (
        <OptionRow
          key={d}
          title={d}
          selected={kind === d}
          onPress={() => setKind(d)}
          art={<Picture toy index={2} size={48} />}
        />
      ))}
      {/* Not in the frame. Kept until Đức decides (BUG-48): without it a
          nappy changed at night could only be logged as "now". */}
      <Txt style={{ marginTop: 6, fontSize: 14, fontWeight: '600', color: c.text }}>Lúc nào?</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {AGO.map(m => (
          <ChipV2
            key={m}
            label={m ? m + ' phút trước' : 'Vừa xong'}
            selected={at == null && ago === m}
            onPress={() => {
              setAt(null);
              setAgo(m);
            }}
          />
        ))}
        <ChipV2 label={at == null ? 'Chọn giờ…' : timeOf(at)} selected={at != null} onPress={() => setPicking(true)} />
      </View>
    </WonderPage>
  );
}

/* ---------- Tâm trạng ---------- */
const MOOD_FACE: Record<(typeof MOODS)[number], Emotion> = {
  'Vui vẻ': 'blissful',
  'Bình thường': 'curious',
  'Khó chịu': 'uncertain',
};

export function LogMoodScreen() {
  const editing = useEditing();
  const { save, saving } = useSave();
  const [mood, setMood] = useState<(typeof MOODS)[number]>(editing ? moodOf(editing.detail) : 'Vui vẻ');
  return (
    <WonderPage
      title="Tâm trạng"
      sky={['#FFDBD1', '#FFF2DA']}
      hero={
        <View style={{ height: 186, alignItems: 'center', justifyContent: 'center' }}>
          <BongFace emotion={MOOD_FACE[mood]} size={170} stillOnly />
        </View>
      }
      inset={36}
      gap={12}
      footer={
        <Action
          icon="check"
          tone="teal"
          disabled={saving}
          onPress={() =>
            void save({ type: 'mood', label: 'Tâm trạng', detail: mood, icon: '💛', at: editing?.at ?? Date.now() }, editing)
          }
        >
          Lưu vào nhật ký
        </Action>
      }
    >
      <View style={{ marginBottom: 16 }}>
        <Heading center>Bé đang thế nào?</Heading>
      </View>
      {MOODS.map(m => (
        <OptionRow
          key={m}
          title={m}
          selected={mood === m}
          onPress={() => setMood(m)}
          art={<BongFace emotion={MOOD_FACE[m]} size={50} stillOnly />}
        />
      ))}
    </WonderPage>
  );
}

/* ---------- Giấc ngủ: check the two times, then save ---------- */
export function SleepReview({
  start: start0,
  end: end0,
  editing,
  onBack,
  afterSave,
}: {
  start: number;
  end: number;
  editing?: LogEntry;
  onBack?: () => void;
  afterSave?: () => Promise<void>;
}) {
  const c = useWonder();
  const { save, saving } = useSave();
  const [start, setStart] = useState(start0);
  const [end, setEnd] = useState(end0);
  const [picking, setPicking] = useState<'start' | 'end' | null>(null);
  if (picking) {
    const first = picking === 'start';
    return (
      <TimePage
        key={picking}
        title={first ? 'Giờ bắt đầu' : 'Giờ kết thúc'}
        question={first ? 'Bé bắt đầu ngủ lúc nào?' : 'Bé dậy lúc nào?'}
        tone="violet"
        sky={SLEEP_SKY}
        hero={<HeroArt toy={1} />}
        value={first ? start : end}
        min={first ? undefined : start + MIN}
        max={first ? end - MIN : undefined}
        onBack={() => setPicking(null)}
        onUse={t => {
          (first ? setStart : setEnd)(t);
          setPicking(null);
        }}
      />
    );
  }
  const minutes = Math.max(1, Math.round((end - start) / MIN));
  return (
    <WonderPage
      title="Giấc ngủ"
      sky={SLEEP_SKY}
      hero={<HeroArt toy={1} />}
      inset={44}
      gap={18}
      onBack={onBack}
      footer={
        <Action
          icon="check"
          tone="violet"
          disabled={saving}
          onPress={() =>
            void save(
              { type: 'sleep', label: 'Giấc ngủ', detail: durationText(minutes), icon: '🌙', at: start, minutes },
              editing,
              afterSave,
            )
          }
        >
          Lưu giấc ngủ
        </Action>
      }
    >
      <View style={{ marginBottom: 22 }}>
        <BigText color={c.violet} size={36}>
          {durationText(minutes)}
        </BigText>
      </View>
      <Row icon="moon" title="Bắt đầu" sub={timeOf(start)} onPress={() => setPicking('start')} />
      <Row icon="sun" title="Kết thúc" sub={timeOf(end)} onPress={() => setPicking('end')} />
    </WonderPage>
  );
}

/** "Ghi giấc ngủ đã qua", and correcting one already in the diary. */
export function LogSleepScreen() {
  const editing = useEditing();
  const [now] = useState(() => Date.now());
  const minutes = editing ? (editing.minutes ?? minutesFrom(editing.detail) ?? 30) : 30;
  const start = editing?.at ?? now - 30 * MIN;
  return <SleepReview editing={editing} start={start} end={start + minutes * MIN} />;
}

/* ---------- Cữ bú mẹ: check the length, then save ---------- */
export function FeedReview({
  minutes: minutes0,
  at: at0,
  sides,
  editing,
  editable,
  onBack,
  afterSave,
}: {
  minutes: number;
  at: number;
  /** "bên trái 4p · bên phải 2p", when the clock ran. */
  sides?: string;
  editing?: LogEntry;
  /** Typed in by hand or being corrected, so the figures can be changed. */
  editable?: boolean;
  onBack?: () => void;
  afterSave?: () => Promise<void>;
}) {
  const { save, saving } = useSave();
  const [minutes, setMinutes] = useState(minutes0);
  const [at, setAt] = useState(at0);
  const [picking, setPicking] = useState(false);
  if (picking)
    return (
      <TimePage
        title="Giờ bú"
        question="Bé bú lúc nào?"
        sky={['#FFE9D1', '#FFF3E2']}
        value={at}
        onBack={() => setPicking(false)}
        onUse={t => {
          setAt(t);
          setPicking(false);
        }}
      />
    );
  /* Older entries could also be "Bú bình · 20 phút" or "Ăn dặm · 15 phút".
     Correcting one must not turn it into a breastfeed. */
  const kind = editing?.detail.match(/^(.+?) · \d/)?.[1] ?? 'Bú mẹ';
  const kept = sides ?? editing?.detail.match(/\((.+)\)$/)?.[1];
  const split = kept && minutes === minutes0 ? ` (${kept})` : '';
  const start = 'Bắt đầu lúc ' + timeOf(at);
  return (
    <WonderPage
      title="Cữ bú mẹ"
      sky={['#FFE9D1', '#FFF3E2']}
      hero={<HeroBong size={152} />}
      inset={56}
      gap={24}
      onBack={onBack}
      footer={
        <Action
          icon="check"
          disabled={saving}
          onPress={() =>
            void save(
              { type: 'feed', label: 'Cữ ăn', detail: `${kind} · ${durationText(minutes)}${split}`, icon: '🍼', at, minutes },
              editing,
              afterSave,
              'history',
            )
          }
        >
          Lưu vào nhật ký
        </Action>
      }
    >
      <Heading center>Bé bú bao lâu?</Heading>
      {editable ? (
        <>
          <Stepper less="Bớt 1 phút" more="Thêm 1 phút" canLess={minutes > 1} onStep={s => setMinutes(m => Math.max(1, m + s))}>
            {durationText(minutes)}
          </Stepper>
          <SoftButton icon="cal" onPress={() => setPicking(true)}>
            {start}
          </SoftButton>
        </>
      ) : (
        <>
          <BigText>{durationText(minutes)}</BigText>
          <Copy center>{start}</Copy>
        </>
      )}
    </WonderPage>
  );
}

/** "Nhập số phút bú", and correcting a breastfeed already in the diary. */
export function FeedReviewScreen() {
  const editing = useEditing();
  const [now] = useState(() => Date.now());
  const minutes = editing ? (editing.minutes ?? minutesFrom(editing.detail) ?? 10) : 10;
  return <FeedReview editable editing={editing} minutes={minutes} at={editing?.at ?? now - 10 * MIN} />;
}

/* ---------- Đã lưu ---------- */
export function LogSavedScreen() {
  const ctx = useApp();
  const entry = useEditing();
  /* Reached only through a save, so the entry is there. If it is not, the
     data was erased under this page and there is nothing to confirm. */
  useEffect(() => {
    if (!entry) ctx.back();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!entry]);
  if (!entry) return null;
  const edit = () => ctx.replace(editStack(entry), undefined, undefined, entry.id);
  /* Leave the finished form behind: back from there should reach the tab. */
  const leave = (stack: 'me' | 'history') => {
    ctx.setTab(ctx.route.tab);
    ctx.go(stack);
  };
  const time = timeOf(entry.at);
  if (entry.type === 'feed')
    return (
      <WonderPage
        title="Đã lưu"
        sky={FEED_SKY}
        hero={<HeroArt toy={0} />}
        inset={88}
        gap={48}
        footer={
          <>
            <Action icon="book" onPress={() => leave('history')}>
              Xem nhật ký
            </Action>
            <View style={{ minHeight: 66 }}>
              <Link onPress={edit}>Sửa</Link>
            </View>
          </>
        }
      >
        <Heading center size={25}>{`Đã ghi ${entry.detail} · ${time}`}</Heading>
        <Copy center>Mẹ có thể xem lại cữ bú trong nhật ký.</Copy>
      </WonderPage>
    );
  const sleep = entry.type === 'sleep';
  const minutes = entry.minutes ?? minutesFrom(entry.detail) ?? 0;
  return (
    <WonderPage
      title="Nhật ký"
      sky={sleep ? SLEEP_SKY : SAVED_SKY}
      hero={<HeroArt toy={sleep ? 1 : entry.type === 'diaper' ? 2 : 8} />}
      inset={44}
      gap={26}
      footer={
        <>
          <Action icon="home" onPress={() => leave('me')}>
            Về Cài đặt
          </Action>
          <View style={{ paddingTop: 8 }}>
            <SoftButton onPress={edit}>Sửa</SoftButton>
          </View>
        </>
      }
    >
      <CheckBadge />
      <Heading center size={26}>
        {sleep ? 'Đã lưu giấc ngủ' : entry.type === 'diaper' ? 'Đã ghi lần thay tã' : 'Đã ghi tâm trạng'}
      </Heading>
      <Copy center>
        {sleep
          ? `${time} – ${timeOf(entry.at + minutes * MIN)}  ·  ${entry.detail}`
          : `${entry.detail}  ·  ${time}`}
      </Copy>
    </WonderPage>
  );
}
