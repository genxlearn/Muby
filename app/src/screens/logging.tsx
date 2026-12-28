/* ============================================================
   GHI NHANH and everything it leads to.

   Tã and Tâm trạng are two taps, so they are written in the sheet itself.
   Cữ ăn and Giấc ngủ have more to them and are pages.

   Every form both creates and edits: opened with an entry's id it loads that
   entry and rewrites it in place. Saving puts her back where she was, with
   "Sửa" on the line that says what was saved.
   ============================================================ */
import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { CloseSheet, Dialog, Sheet } from '../components/Sheet';
import {
  Action,
  Art,
  BigText,
  Copy,
  Heading,
  HeroArt,
  HeroScene,
  Link,
  Picture,
  PillRow,
  Row,
  SoftButton,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { DIAPERS, dayText, diaperOf, durationText, minutesFrom, mlOf, MOODS, moodOf } from '../data/logText';
import { AppCtx, Stack, useApp } from '../navigation/AppContext';
import { LogEntry, timeOf, useLogs } from '../state/LogContext';
import { Txt } from '../theme/Txt';

const MIN = 60 * 1000;
export const FEED_SKY = ['#FFDCBB', '#FFF1DA'] as const;
export const NURSE_SKY = ['#FFE1CD', '#FFEEC4'] as const;
export const SLEEP_SKY = ['#DAD4FC', '#F5EBFA'] as const;

/** Opens the form a stored entry was written with. 'soothe' and 'milestone'
 *  come only from older builds and have none; the diary shows them without an
 *  arrow, so they never get here. */
export function openEntry(ctx: AppCtx, e: LogEntry) {
  if (e.type === 'diaper' || e.type === 'mood') return ctx.openLog(e.type, e.id);
  const stack: Exclude<Stack, null> =
    e.type === 'sleep' ? 'logsleep' : mlOf(e.detail) != null ? 'logfeed' : 'feedreview';
  ctx.go(stack, undefined, undefined, e.id);
}

/** The entry being edited, if there is one. */
function useEditing(id?: string): LogEntry | undefined {
  const { route } = useApp();
  const { logs } = useLogs();
  const wanted = id ?? route.logId;
  return wanted ? logs.find(l => l.id === wanted) : undefined;
}

const NAMES: Partial<Record<LogEntry['type'], string>> = {
  feed: 'cữ ăn',
  sleep: 'giấc ngủ',
  diaper: 'thay tã',
  mood: 'tâm trạng',
};

/** Writes the entry, runs `done`, and says so with a way to correct it. If it
 *  cannot be written nothing she typed is lost; `problem` asks what next. */
function useSave(done: () => void) {
  const ctx = useApp();
  const { addLog, updateLog } = useLogs();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState<{ name: string; again: () => void } | null>(null);
  /* State alone let two quick taps through before the re-render. */
  const busy = useRef(false);
  const save = async (entry: Omit<LogEntry, 'id'>, editing?: LogEntry, after?: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    const name = NAMES[entry.type] ?? 'lần này';
    try {
      const saved = editing ? await updateLog(editing.id, entry) : await addLog(entry);
      done();
      ctx.toast(`${editing ? 'Đã sửa' : 'Đã ghi'} ${name} lúc ${timeOf(entry.at)}`, {
        label: 'Sửa',
        onPress: () => openEntry(ctx, saved),
      });
      /* Stopping the clock comes last: the entry is already on disk, and
         clearing it first would flash the idle clock before she leaves. */
      void after?.().catch(() => {});
    } catch {
      setFailed({ name, again: () => void save(entry, editing, after) });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  const problem = (
    <Dialog
      open={!!failed}
      title={'Chưa lưu được ' + (failed?.name ?? '')}
      text="Thông tin mẹ vừa nhập vẫn ở đây. Mẹ có thể kiểm tra và lưu lại."
      keep="Sửa tiếp"
      act="Thử lại"
      onKeep={() => setFailed(null)}
      onAct={() => {
        const again = failed?.again;
        setFailed(null);
        again?.();
      }}
    />
  );
  return { save, saving, problem };
}

/* ---------- One moment ---------- */
/** Jumps rather than a wheel: she is nudging a time by a little, not
 *  scrubbing a calendar. Never past now, nor over the other end. */
function TimeBody({ value, min, max, onUse }: { value: number; min?: number; max?: number; onUse: (at: number) => void }) {
  const c = useWonder();
  const [at, setAt] = useState(value);
  const latest = Math.min(max ?? Infinity, Date.now());
  const steps = [['−1 giờ', -60], ['−15 phút', -15], ['−5 phút', -5], ['+5 phút', 5], ['+15 phút', 15], ['+1 giờ', 60]] as const;
  return (
    <>
      <View accessibilityLiveRegion="polite" style={{ gap: 2 }}>
        <BigText color={c.teal} size={32}>
          {timeOf(at)}
        </BigText>
        <Copy center small color={c.muted}>
          {dayText(at)}
        </Copy>
      </View>
      <View style={{ gap: 10 }}>
        {[steps.slice(0, 3), steps.slice(3)].map((row, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 7 }}>
            {row.map(([label, step]) => {
              const next = at + step * MIN;
              const off = next > latest || (min != null && next < min);
              return (
                <Chip key={label} label={label} height={50} bg={c.mint} color={c.teal} disabled={off} onPress={() => setAt(next)} />
              );
            })}
          </View>
        ))}
      </View>
      <Action onPress={() => onUse(at)}>Dùng giờ này</Action>
    </>
  );
}

export function TimeSheet({
  open,
  title = 'Chọn giờ',
  onClose,
  onUse,
  ...time
}: {
  open: boolean;
  title?: string;
  value: number;
  min?: number;
  max?: number;
  onUse: (at: number) => void;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      {close => <TimeBody {...time} onUse={at => close(() => onUse(at))} />}
    </Sheet>
  );
}

function Chip({
  label,
  onPress,
  bg,
  color,
  height,
  selected,
  disabled,
}: {
  label: string;
  onPress: () => void;
  bg: string;
  color: string;
  height: number;
  selected?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: height,
        borderRadius: 20,
        paddingHorizontal: 4,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <Txt numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 15.5, fontWeight: '600', color }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/* ---------- Ghi nhanh ---------- */
const KINDS = {
  diaper: {
    title: 'Tã của bé thế nào?',
    options: DIAPERS as readonly string[],
    of: diaperOf as (detail: string) => string,
    entry: { type: 'diaper', label: 'Tã', icon: '💧' },
  },
  mood: {
    title: 'Bé đang thế nào?',
    options: MOODS as readonly string[],
    of: moodOf as (detail: string) => string,
    entry: { type: 'mood', label: 'Tâm trạng', icon: '💛' },
  },
} as const;

/** One sheet for all three, so going from the choice to a form changes what
 *  is in it instead of closing one sheet and opening another. */
export function LogSheets() {
  const ctx = useApp();
  const { logSheet } = ctx;
  const [picking, setPicking] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const [seen, setSeen] = useState(logSheet);
  const editing = useEditing(logSheet?.logId ?? '-');
  if (seen !== logSheet) {
    setSeen(logSheet);
    setPicking(false);
    setAt(editing?.at ?? null);
  }
  const kind = logSheet && logSheet.kind !== 'quick' ? KINDS[logSheet.kind] : null;
  return (
    <Sheet
      open={!!logSheet}
      onClose={ctx.closeLog}
      title={picking ? 'Chọn giờ' : kind ? kind.title : 'Mẹ muốn ghi gì?'}
      onBack={picking ? () => setPicking(false) : undefined}
    >
      {close =>
        picking ? (
          <TimeBody
            value={at ?? Date.now()}
            onUse={t => {
              setAt(t);
              setPicking(false);
            }}
          />
        ) : kind ? (
          <ShortEntry
            key={logSheet!.kind + (logSheet!.logId ?? '')}
            kind={kind}
            editing={editing}
            at={at}
            setAt={setAt}
            pick={() => setPicking(true)}
            close={close}
          />
        ) : (
          <QuickTiles close={close} />
        )
      }
    </Sheet>
  );
}

function QuickTiles({ close }: { close: CloseSheet }) {
  const ctx = useApp();
  const c = useWonder();
  const peach = c.dark ? c.peach : '#FFF0E6';
  const tiles = [
    ['Cữ ăn', 0, peach, () => close(() => ctx.go('logfeed'))],
    ['Giấc ngủ', 1, c.lilac, () => close(() => ctx.go('sleeptimer'))],
    ['Tã', 2, c.mint, () => ctx.openLog('diaper')],
    ['Tâm trạng', null, c.dark ? '#5A3440' : c.pink, () => ctx.openLog('mood')],
    ['Số đo', 6, peach, () => close(() => ctx.go('measure'))],
  ] as const;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
      {tiles.map(([label, toy, bg, press]) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={press}
          style={({ pressed }) => ({
            flexBasis: '45%',
            flexGrow: 1,
            minHeight: 99,
            borderRadius: 24,
            paddingVertical: 9,
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
            backgroundColor: bg,
            opacity: pressed ? 0.75 : 1,
          })}
        >
          {toy != null ? <Picture toy index={toy} size={54} /> : <Art name="smile" size={57} />}
          <Txt style={{ fontSize: 16.5, fontWeight: '600', color: c.text }}>{label}</Txt>
        </Pressable>
      ))}
    </View>
  );
}

function ShortEntry({
  kind,
  editing,
  at,
  setAt,
  pick,
  close,
}: {
  kind: (typeof KINDS)[keyof typeof KINDS];
  editing?: LogEntry;
  /** null is "just now", and stays just now for as long as the sheet is up. */
  at: number | null;
  setAt: (at: number | null) => void;
  pick: () => void;
  close: CloseSheet;
}) {
  const c = useWonder();
  const [choice, setChoice] = useState(() => (editing ? kind.of(editing.detail) : kind.options[0]));
  const { save, saving, problem } = useSave(() => close());
  const [now] = useState(() => Date.now());
  const time = at ?? now;
  return (
    <>
      <View style={{ gap: 12 }}>
        <Txt accessibilityLiveRegion="polite" style={{ fontSize: 17, fontWeight: '700', textAlign: 'center', color: c.teal }}>
          {choice}
        </Txt>
        <View style={{ flexDirection: 'row', gap: 7 }}>
          {kind.options.map(o => (
            <Chip
              key={o}
              label={o}
              height={55}
              selected={o === choice}
              bg={o === choice ? c.mint : c.lilac}
              color={o === choice ? c.teal : c.violet}
              onPress={() => setChoice(o)}
            />
          ))}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Giờ ghi ' + timeOf(time) + ', sửa giờ'}
          onPress={pick}
          style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <Txt style={{ fontSize: 16, fontWeight: '500', color: c.brown }}>Giờ ghi</Txt>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            {new Date(time).toDateString() !== new Date(now).toDateString() && (
              <Txt style={{ fontSize: 14, color: c.muted }}>{dayText(time)}</Txt>
            )}
            <Txt style={{ fontSize: 22, fontWeight: '700', color: c.brown }}>{timeOf(time)}</Txt>
          </View>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 7 }}>
          {[30, 15, 0].map(m => {
            const t = m ? now - m * MIN : null;
            const on = at === t;
            return (
              <Chip
                key={m}
                label={t == null ? 'Vừa xong' : timeOf(t)}
                height={48}
                selected={on}
                bg={on ? (c.dark ? '#7A3440' : '#FFD8CC') : c.dark ? c.tile : '#FFF0E6'}
                color={on ? c.accent : c.brown}
                onPress={() => setAt(t)}
              />
            );
          })}
        </View>
      </View>
      <Action
        disabled={saving}
        onPress={() => void save({ ...kind.entry, detail: choice, at: at ?? Date.now() }, editing)}
      >
        Lưu vào nhật ký
      </Action>
      {problem}
    </>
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
  const { save, saving, problem } = useSave(ctx.leaveForm);
  const { logs } = useLogs();
  /* A new feed starts from the last bottle: most are close to it. */
  const [ml, setMl] = useState(() => {
    const from = editing ?? logs.find(l => l.type === 'feed' && mlOf(l.detail) != null);
    return (from && mlOf(from.detail)) || 120;
  });
  /** null is "just now", and stays just now for as long as the page is open. */
  const [at, setAt] = useState<number | null>(editing?.at ?? null);
  const [picking, setPicking] = useState(false);
  const amount = ml + ' ml';
  return (
    <WonderPage
      title="Cữ ăn"
      sky={FEED_SKY}
      hero={<HeroArt toy={0} />}
      inset={32}
      gap={18}
      footer={
        <Action
          icon="check"
          disabled={saving}
          onPress={() => void save({ type: 'feed', label: 'Cữ ăn', detail: amount, icon: '🍼', at: at ?? Date.now() }, editing)}
        >
          Lưu cữ bú
        </Action>
      }
    >
      <Heading center>Bé vừa bú bao nhiêu?</Heading>
      <Stepper less="Giảm 10 ml" more="Tăng 10 ml" canLess={ml > 10} onStep={s => setMl(v => Math.max(10, v + s * 10))}>
        {amount}
      </Stepper>
      <Row icon="cal" tone="red" title="Giờ bú" sub={whenText(at ?? Date.now())} onPress={() => setPicking(true)} />
      <Copy small>Hoặc chọn nhanh</Copy>
      <PillRow options={QUICK_ML} value={QUICK_ML.find(o => o === amount) ?? null} onPick={o => setMl(parseInt(o, 10))} />
      {!editing && <Link onPress={() => ctx.go('feedtimer')}>Đếm giờ bú mẹ</Link>}
      <TimeSheet open={picking} value={at ?? Date.now()} onClose={() => setPicking(false)} onUse={setAt} />
      {problem}
    </WonderPage>
  );
}

/** "9:41", with the day in front when it is not today. */
const whenText = (at: number) =>
  new Date(at).toDateString() === new Date().toDateString() ? timeOf(at) : dayText(at) + ' · ' + timeOf(at);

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
  const { save, saving, problem } = useSave(useApp().leaveForm);
  const [start, setStart] = useState(start0);
  const [end, setEnd] = useState(end0);
  const [picking, setPicking] = useState<'start' | 'end' | null>(null);
  const first = picking === 'start';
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
      <Row icon="moon" title="Bắt đầu" sub={whenText(start)} onPress={() => setPicking('start')} />
      <Row icon="sun" title="Kết thúc" sub={whenText(end)} onPress={() => setPicking('end')} />
      <TimeSheet
        key={picking}
        open={!!picking}
        title={first ? 'Bé ngủ lúc nào?' : 'Bé dậy lúc nào?'}
        value={first ? start : end}
        min={first ? undefined : start + MIN}
        max={first ? end - MIN : undefined}
        onClose={() => setPicking(null)}
        onUse={first ? setStart : setEnd}
      />
      {problem}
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
  const { save, saving, problem } = useSave(useApp().leaveForm);
  const [minutes, setMinutes] = useState(minutes0);
  const [at, setAt] = useState(at0);
  const [picking, setPicking] = useState(false);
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
      hero={<HeroScene name="nursing" />}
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
      <TimeSheet open={picking} value={at} onClose={() => setPicking(false)} onUse={setAt} />
      {problem}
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
