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
import { TimeBody, TimeSheet } from '../components/TimeWheel';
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
import {
  BreastSide,
  dayText,
  diaperOf,
  DIAPERS,
  durationText,
  feedKind,
  feedText,
  LONG_SLEEP,
  minutesFrom,
  mlOf,
  moodOf,
  MOODS,
  shortDay,
  sideKey,
  sideName,
  sideOf,
  SIDES,
  timeAndDay,
} from '../data/logText';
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

/** Takes the entry out at once and offers it back, instead of asking first. */
function useRemove(done: () => void) {
  const ctx = useApp();
  const { removeLog, restoreLog } = useLogs();
  const busy = useRef(false);
  return async (entry: LogEntry) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const gone = await removeLog(entry.id);
      done();
      ctx.toast(REMOVED[entry.type] ?? 'Đã xóa lần ghi này', {
        label: 'Hoàn tác',
        onPress: () => void restoreLog(gone).catch(() => ctx.toast('Chưa hoàn tác được. Mẹ thử ghi lại nhé.')),
      });
    } catch {
      done();
      ctx.toast('Chưa xóa được. Mẹ thử lại nhé.');
    }
  };
}
const REMOVED: Partial<Record<LogEntry['type'], string>> = {
  feed: 'Đã xóa cữ ăn',
  sleep: 'Đã xóa giấc ngủ',
  diaper: 'Đã xóa lần thay tã',
  mood: 'Đã xóa lần ghi tâm trạng',
};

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
  const remove = useRemove(() => close());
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
      {editing && <Link onPress={() => void remove(editing)}>Xóa lần ghi này</Link>}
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
  red,
}: {
  children: React.ReactNode;
  onStep: (sign: 1 | -1) => void;
  less: string;
  more: string;
  canLess: boolean;
  /** The colours of a breastfeed instead of those of a bottle. */
  red?: boolean;
}) {
  const c = useWonder();
  const rust = red ? c.accent : c.dark ? '#FFB98F' : '#973F25';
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
        backgroundColor: red ? (c.dark ? '#66404A' : c.pink) : c.dark ? '#5A3A30' : '#FFE9D5',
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
  const remove = useRemove(ctx.leaveForm);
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
      title={editing ? 'Sửa cữ ăn' : 'Cữ ăn'}
      sky={FEED_SKY}
      hero={<HeroArt toy={0} />}
      inset={32}
      gap={18}
      footer={
        <>
          {editing && <Link onPress={() => void remove(editing)}>Xóa lần ghi này</Link>}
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
  /** Stops the clock, when this sleep was counted by it. */
  afterSave?: () => Promise<void>;
}) {
  const c = useWonder();
  const ctx = useApp();
  const { save, saving, problem } = useSave(ctx.leaveForm);
  const remove = useRemove(ctx.leaveForm);
  const [start, setStart] = useState(start0);
  const [end, setEnd] = useState(end0);
  /** What the sheet over the page shows: one of the two times, or the
   *  question about a very long sleep. */
  const [sheet, setSheet] = useState<'start' | 'end' | 'long' | null>(null);
  /* Between the two times as she reads them: loose seconds must not add a minute. */
  const minutes = Math.max(1, Math.floor(end / MIN) - Math.floor(start / MIN));
  const write = () =>
    void save(
      { type: 'sleep', label: 'Giấc ngủ', detail: durationText(minutes), icon: '🌙', at: start, minutes },
      editing,
      afterSave,
    );
  const day = (at: number) => <Txt style={{ fontSize: 14, fontWeight: '600', color: c.muted }}>{shortDay(at)}</Txt>;
  return (
    <WonderPage
      title={editing ? 'Sửa giấc ngủ' : 'Giấc ngủ'}
      sky={SLEEP_SKY}
      hero={<HeroArt toy={1} />}
      inset={44}
      gap={18}
      onBack={onBack}
      footer={
        <>
          {editing && <Link onPress={() => void remove(editing)}>Xóa lần ghi này</Link>}
          <Action
            icon="check"
            tone="violet"
            disabled={saving}
            onPress={() => (minutes > LONG_SLEEP ? setSheet('long') : write())}
          >
            Lưu giấc ngủ
          </Action>
        </>
      }
    >
      <View style={{ marginBottom: 22 }}>
        <BigText color={c.violet} size={36}>
          {durationText(minutes)}
        </BigText>
      </View>
      <Row icon="moon" title="Bắt đầu" sub={timeOf(start)} right={day(start)} onPress={() => setSheet('start')} />
      <Row icon="sun" title="Kết thúc" sub={timeOf(end)} right={day(end)} onPress={() => setSheet('end')} />
      <Sheet
        open={!!sheet}
        onClose={() => setSheet(null)}
        title={sheet !== 'long' ? 'Chọn giờ' : afterSave ? 'Mẹ quên bấm dừng?' : 'Giấc này dài hơn 14 giờ'}
      >
        {close =>
          sheet === 'long' ? (
            <>
              <Copy color={c.text}>
                {(afterSave ? 'Đồng hồ đã chạy hơn 14 giờ. Nếu bé đã dậy' : 'Nếu bé đã dậy sớm hơn') +
                  ', mẹ chọn lại giờ bé thức nhé.'}
              </Copy>
              <Action tone="violet" onPress={() => setSheet('end')}>
                Chọn giờ bé dậy
              </Action>
              <View style={{ gap: 8 }}>
                <SoftButton wide tone="violet" onPress={() => close(write)}>
                  Giờ này đúng, tiếp tục
                </SoftButton>
                <Link color={c.muted} onPress={() => close()}>
                  Quay lại
                </Link>
              </View>
            </>
          ) : sheet === 'start' ? (
            <TimeBody key="start" value={start} max={end - MIN} onUse={at => close(() => setStart(at))} />
          ) : (
            <TimeBody key="end" value={end} from={start} min={start + MIN} onUse={at => close(() => setEnd(at))} />
          )
        }
      </Sheet>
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

/* ---------- Cữ bú mẹ: check the length and the side, then save ---------- */
export function FeedReview({
  minutes: minutes0,
  at: at0,
  side: side0 = null,
  lastSide,
  split,
  editing,
  onBack,
  afterSave,
}: {
  minutes: number;
  at: number;
  side?: BreastSide | null;
  /** Where the baby finished, when the clock counted both sides. */
  lastSide?: 'left' | 'right';
  /** "bên trái 4p · bên phải 2p", when the clock counted both sides. */
  split?: string;
  editing?: LogEntry;
  onBack?: () => void;
  afterSave?: () => Promise<void>;
}) {
  const c = useWonder();
  const ctx = useApp();
  const { save, saving, problem } = useSave(ctx.leaveForm);
  const remove = useRemove(ctx.leaveForm);
  const [minutes, setMinutes] = useState(minutes0);
  const [at, setAt] = useState(at0);
  const [side, setSide] = useState(side0);
  const [picking, setPicking] = useState(false);
  /* Correcting an old "Bú bình" or "Ăn dặm" must not turn it into a
     breastfeed, nor ask which breast. */
  const kind = editing ? feedKind(editing.detail) : 'Bú mẹ';
  const nursing = kind === 'Bú mẹ';
  const start = 'Bắt đầu lúc ' + timeAndDay(at);
  const entry = {
    type: 'feed',
    label: 'Cữ ăn',
    /* The split only holds for the figures the clock gave. */
    detail: feedText(kind, minutes, side, minutes === minutes0 && side === side0 ? split : undefined),
    icon: '🍼',
    at,
    minutes,
    side: side ?? undefined,
    lastSide: side === 'both' ? (side0 === 'both' ? lastSide : undefined) : (side ?? undefined),
  } as const;
  return (
    <WonderPage
      title={!editing ? 'Cữ bú mẹ' : nursing ? 'Sửa cữ bú mẹ' : 'Sửa cữ ăn'}
      sky={['#FFE9D1', '#FFF3E2']}
      hero={<HeroScene name="nursing" />}
      inset={36}
      gap={18}
      onBack={onBack}
      footer={
        <>
          {editing && <Link onPress={() => void remove(editing)}>Xóa lần ghi này</Link>}
          <Action icon="check" disabled={saving} onPress={() => void save(entry, editing, afterSave)}>
            Lưu vào nhật ký
          </Action>
        </>
      }
    >
      <Heading center>Bé bú bao lâu?</Heading>
      <Stepper red less="Bớt 1 phút" more="Thêm 1 phút" canLess={minutes > 1} onStep={s => setMinutes(m => Math.max(1, m + s))}>
        {durationText(minutes)}
      </Stepper>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={start + ', sửa giờ'}
        onPress={() => setPicking(true)}
        style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', marginTop: -10, opacity: pressed ? 0.6 : 1 })}
      >
        <Copy center>{start}</Copy>
      </Pressable>
      {nursing && (
        <View style={{ gap: 12 }}>
          <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>Bên bú</Txt>
          <View style={{ flexDirection: 'row', gap: 7 }}>
            {SIDES.map(name => {
              const on = side != null && sideName(side) === name;
              return (
                <Chip
                  key={name}
                  label={name}
                  height={52}
                  selected={on}
                  bg={on ? '#B63746' : c.tile}
                  color={on ? '#FFFFFF' : c.muted}
                  onPress={() => setSide(sideKey(name))}
                />
              );
            })}
          </View>
        </View>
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
  return (
    <FeedReview
      editing={editing}
      minutes={editing ? (editing.minutes ?? minutesFrom(editing.detail) ?? 10) : 10}
      at={editing?.at ?? now - 10 * MIN}
      side={editing && sideOf(editing)}
      lastSide={editing?.lastSide}
      split={editing?.detail.match(/\((.+ · .+)\)$/)?.[1]}
    />
  );
}
