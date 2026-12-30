/* ============================================================
   GHI NHANH

   Everything she logs is written in a sheet over the page she is on:
   feeds, sleep, nappies, mood, what a clock has counted, and one line of
   the diary. There is one Sheet for all of them, so going from a list to a
   form changes what is in it instead of closing one and opening another.
   ============================================================ */
import React, { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ic } from '../components';
import { MainButton, Note, Pill, Segmented, Stepper, TimeRow, usePlain, ArtRow } from '../components/Plain';
import { CloseSheet, Dialog, Sheet } from '../components/Sheet';
import { TimeBody } from '../components/TimeWheel';
import { Art, Heading, Link, Picture } from '../components/Wonder';
import {
  amountOf,
  BreastSide,
  dayText,
  diaperOf,
  DIAPERS,
  durationText,
  entryArt,
  entryLines,
  feedKind,
  feedText,
  lastSide as lastSideOf,
  LONG_SLEEP,
  MEALS,
  mealOf,
  minutesFrom,
  mlOf,
  moodOf,
  MOODS,
  savedName,
  shortDay,
  sideKey,
  sideName,
  sideOf,
  SIDES,
  timeAndDay,
} from '../data/logText';
import { useApp } from '../navigation/AppContext';
import { LogEntry, timeOf, useLogs } from '../state/LogContext';
import { elapsedMs, RunningTimer, Side, sideMs, useTimers } from '../state/TimerContext';
import { fontFamily } from '../theme/tokens';
import { Txt } from '../theme/Txt';

const MIN = 60 * 1000;

/* ---------- the one sheet ---------- */
const Head = createContext<{ show: (title: string, step: boolean) => void; back: React.RefObject<(() => void) | undefined> } | null>(null);

/** The title over what is in the sheet now. `back` makes the corner button go
 *  a step back instead of closing. */
function useHead(title: string, back?: () => void) {
  const head = useContext(Head)!;
  const step = !!back;
  useLayoutEffect(() => {
    head.back.current = back;
  });
  useLayoutEffect(() => head.show(title, step), [head, title, step]);
}

export function LogSheets() {
  const ctx = useApp();
  const { logSheet } = ctx;
  const { logs } = useLogs();
  const { timer } = useTimers();
  const [title, setTitle] = useState('');
  const [step, setStep] = useState(false);
  const back = useRef<(() => void) | undefined>(undefined);
  const [head] = useState(() => ({
    show: (t: string, s: boolean) => {
      setTitle(t);
      setStep(s);
    },
    back,
  }));
  const entry = logSheet?.logId ? logs.find(l => l.id === logSheet.logId) : undefined;
  /* The last thing it showed stays up while it slides away, though the entry
     or the clock it was about is gone by then. */
  const [held, setHeld] = useState<{ entry?: LogEntry; timer: RunningTimer }>({ timer: null });
  const shown = { entry: entry ?? held.entry, timer: timer ?? held.timer };
  if (logSheet && (shown.entry !== held.entry || shown.timer !== held.timer)) setHeld(shown);
  if (!logSheet && (held.entry || held.timer)) setHeld({ timer: null });
  const body = (close: CloseSheet) => {
    switch (logSheet?.kind) {
      case 'feed':
        return <FeedForm close={close} editing={logSheet.logId ? shown.entry : undefined} />;
      case 'sleep':
        return <SleepForm close={close} editing={logSheet.logId ? shown.entry : undefined} />;
      case 'diaper':
      case 'mood':
        return <PickForm close={close} kind={logSheet.kind} editing={logSheet.logId ? shown.entry : undefined} />;
      case 'entry':
        return shown.entry ? <EntryDetail close={close} entry={shown.entry} /> : null;
      case 'woke':
        return shown.timer?.kind === 'sleep' ? <Woke close={close} startedAt={shown.timer.startedAt} /> : null;
      case 'fed':
        return shown.timer?.kind === 'feed' ? <Fed close={close} feed={shown.timer} next={logSheet.next} /> : null;
      default:
        return null;
    }
  };
  return (
    <Sheet
      plain
      open={!!logSheet}
      onClose={ctx.closeLog}
      title={title}
      onBack={step ? () => back.current?.() : undefined}
    >
      {close => (
        <Head.Provider key={logSheet ? logSheet.kind + (logSheet.logId ?? '') : ''} value={head}>
          {body(close)}
        </Head.Provider>
      )}
    </Sheet>
  );
}

/* ---------- saving ---------- */

/** Writes the entry, closes the sheet, and says so with a way to take it back.
 *  If it cannot be written nothing she typed is lost; `problem` asks what
 *  next. */
function useSave(close: CloseSheet) {
  const ctx = useApp();
  const { addLog, updateLog, removeLog, restoreLog } = useLogs();
  const { cancel, restore } = useTimers();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState<(() => void) | null>(null);
  /* State alone let two quick taps through before the re-render. */
  const busy = useRef(false);
  const save = async (
    entry: Omit<LogEntry, 'id'>,
    {
      editing,
      counted,
      swapped,
      after,
    }: {
      editing?: LogEntry;
      /** The clock this came from. Taking the entry back sets it going again. */
      counted?: RunningTimer;
      /** `after` starts the other clock, which that has to stop first. */
      swapped?: boolean;
      after?: () => Promise<unknown>;
    } = {},
  ) => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      const saved = editing ? await updateLog(editing.id, entry) : await addLog(entry);
      close();
      const undo = async () => {
        try {
          if (editing) await restoreLog(editing);
          else await removeLog(saved.id);
          if (swapped) await cancel();
          if (counted) await restore(counted);
          ctx.toast('Đã hoàn tác', { label: 'Đóng', onPress: () => {} });
        } catch {
          ctx.toast('Chưa hoàn tác được. Mẹ thử lại nhé.');
        }
      };
      ctx.toast(`${editing ? 'Đã sửa' : 'Đã ghi'} ${savedName(saved)} lúc ${timeOf(saved.at)}`, {
        label: 'Hoàn tác',
        onPress: () => void undo(),
      });
      /* Stopping the clock comes last: the entry is already on disk, and what
         is in the sheet stays as it was until it has slid away. */
      if (after) setTimeout(() => void after().catch(() => {}), 260);
    } catch {
      setFailed(() => () => void save(entry, { editing, counted, swapped, after }));
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };
  const problem = (
    <Dialog
      open={!!failed}
      title="Chưa lưu được lần ghi"
      text="Thông tin mẹ vừa nhập vẫn ở đây. Mẹ có thể kiểm tra và lưu lại."
      keep="Sửa tiếp"
      act="Thử lại"
      onKeep={() => setFailed(null)}
      onAct={() => {
        const again = failed;
        setFailed(null);
        again?.();
      }}
    />
  );
  return { save, saving, problem };
}

/** "9:41", with the day in front when it is not today. */
const whenText = (at: number) => (shortDay(at) === 'Hôm nay' ? timeOf(at) : shortDay(at) + ' ' + timeOf(at));

const Hint = ({ children }: { children: string }) => {
  const c = usePlain();
  return <Txt style={{ fontSize: 14, lineHeight: 20, textAlign: 'center', color: c.muted }}>{children}</Txt>;
};

/** Room between the fields and the button that saves them. */
const Gap = () => <View style={{ height: 2 }} />;

/* ---------- cữ bú ---------- */
type FeedTab = 'breast' | 'bottle' | 'meal';
const FEED_TABS = [
  ['breast', 'Bú mẹ'],
  ['bottle', 'Bú bình'],
  ['meal', 'Ăn dặm'],
] as const;
const tabOf = (e?: LogEntry): FeedTab =>
  !e ? 'breast' : mlOf(e.detail) != null ? 'bottle' : mealOf(e.detail) ? 'meal' : 'breast';

function FeedForm({ close, editing }: { close: CloseSheet; editing?: LogEntry }) {
  const c = usePlain();
  const ctx = useApp();
  const { logs } = useLogs();
  const { timer, startFeed, switchSide, cancel } = useTimers();
  const { save, saving, problem } = useSave(close);
  /* It opens on the way her baby fed last. */
  const [tab, setTab] = useState<FeedTab>(() => tabOf(editing ?? logs.find(l => l.type === 'feed')));
  const [step, setStep] = useState<'minutes' | 'note' | 'time' | Side | null>(null);
  /** null is "just now", and stays just now for as long as the sheet is up. */
  const [at, setAt] = useState<number | null>(editing?.at ?? null);

  const [lastMl] = useState(() => mlOf((editing ?? logs.find(l => l.type === 'feed' && mlOf(l.detail) != null))?.detail ?? ''));
  const [ml, setMl] = useState(lastMl ?? 100);

  const minutes0 = editing ? (editing.minutes ?? minutesFrom(editing.detail) ?? 10) : 10;
  const side0 = editing ? sideOf(editing) : null;
  const [minutes, setMinutes] = useState(minutes0);
  const [side, setSide] = useState<BreastSide | null>(side0);

  const [meal, setMeal] = useState<(typeof MEALS)[number]>(() => mealOf(editing?.detail ?? '') ?? 'Vừa');
  const [note, setNote] = useState(editing?.note ?? '');

  /* An old "Bú bình · 20 phút" keeps its name and is not asked which breast. */
  const kind = editing ? feedKind(editing.detail) : 'Bú mẹ';
  const byMinutes = step === 'minutes' || (!!editing && tab === 'breast');
  /** Where the clock goes back to. */
  const [from, setFrom] = useState<'minutes' | null>(null);
  const home = editing || !byMinutes ? null : 'minutes';

  useHead(
    step === 'time'
      ? 'Đổi giờ'
      : step === 'note'
        ? 'Ghi chú món ăn'
        : step === 'left' || step === 'right'
          ? 'Bé đã dậy chưa?'
          : editing
            ? 'Sửa cữ bú'
            : byMinutes
              ? 'Nhập số phút'
              : 'Ghi cữ bú',
    step ? () => setStep(step === 'time' ? from : null) : undefined,
  );

  if (step === 'time')
    return (
      <TimeBody
        value={at ?? Date.now()}
        onUse={t => {
          setAt(t);
          setStep(from);
        }}
      />
    );
  if (step === 'note') return <MealNote value={note} onUse={v => (setNote(v), setStep(null))} />;
  if ((step === 'left' || step === 'right') && timer?.kind === 'sleep')
    return (
      <AskAwake
        saving={saving}
        onStay={() => close()}
        onSave={() =>
          void save(sleepEntry(timer.startedAt, Math.max(Date.now(), timer.startedAt + MIN)), {
            counted: timer,
            swapped: true,
            after: async () => {
              await cancel();
              await startFeed(step);
            },
          })
        }
      >
        {problem}
      </AskAwake>
    );

  const time = (label: string) => (
    <TimeRow
      label={label}
      value={at == null ? timeOf(Date.now()) : whenText(at)}
      onPress={() => {
        setFrom(home);
        setStep('time');
      }}
    />
  );
  const write = (entry: Pick<LogEntry, 'detail'> & Partial<LogEntry>) =>
    void save(
      /* What the other two kinds keep is cleared, or a corrected entry would
         still carry it. */
      { minutes: undefined, side: undefined, lastSide: undefined, note: undefined, ...entry, type: 'feed', label: 'Cữ ăn', icon: '🍼', at: at ?? Date.now() },
      { editing },
    );

  if (byMinutes) {
    const nursing = kind === 'Bú mẹ';
    const same = minutes === minutes0 && side === side0;
    const split = same ? editing?.detail.match(/\((.+ · .+)\)$/)?.[1] : undefined;
    return (
      <>
        <Hint>{nursing ? 'Thời gian bé bú mẹ' : kind === 'Ăn dặm' ? 'Thời gian bé ăn dặm' : 'Thời gian bé bú bình'}</Hint>
        <Stepper
          value={durationText(minutes)}
          less="Bớt 1 phút"
          more="Thêm 1 phút"
          onLess={minutes > 1 ? () => setMinutes(m => m - 1) : undefined}
          onMore={() => setMinutes(m => m + 1)}
        />
        {nursing && (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {SIDES.map(name => {
              const on = side != null && sideName(side) === name;
              return <Pill key={name} flex tone="mint" label={name} on={on} onPress={() => setSide(on ? null : sideKey(name))} />;
            })}
          </View>
        )}
        {time('Giờ bú')}
        <Gap />
        <MainButton
          disabled={saving}
          onPress={() =>
            write({
              detail: feedText(kind, minutes, side, split),
              minutes,
              side: side ?? undefined,
              lastSide: side === 'both' ? (side0 === 'both' ? editing?.lastSide : undefined) : (side ?? undefined),
            })
          }
        >
          Lưu
        </MainButton>
        {problem}
      </>
    );
  }

  const before = lastSideOf(logs);
  const begin = (s: Side) => {
    if (timer?.kind === 'sleep') return setStep(s);
    void (timer ? switchSide(s) : startFeed(s)).then(() => close());
  };
  return (
    <>
      {!editing && <Segmented options={FEED_TABS} value={tab} onPick={setTab} />}
      {tab === 'breast' ? (
        <>
          <Hint>{timer?.kind === 'feed' ? 'Đang đếm giờ bú. Chọn bên để đổi.' : 'Chọn bên bé bắt đầu bú để đếm giờ'}</Hint>
          <View style={{ flexDirection: 'row', gap: 9 }}>
            {(['left', 'right'] as const).map(s => (
              <Pressable
                key={s}
                accessibilityRole="button"
                accessibilityLabel={'Đếm giờ bú bên ' + sideName(s).toLowerCase()}
                onPress={() => begin(s)}
                style={({ pressed }) => ({
                  flex: 1,
                  minHeight: 110,
                  borderRadius: 22,
                  paddingVertical: 8,
                  gap: 2,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: s === 'left' ? c.peach : c.lilac,
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <Art name="nursing" size={54} />
                <Txt style={{ fontSize: 19, fontWeight: '600', color: s === 'left' ? c.rust : c.violet }}>{sideName(s)}</Txt>
                {s === before && <Txt style={{ fontSize: 13, lineHeight: 18, color: c.muted }}>Lần trước</Txt>}
              </Pressable>
            ))}
          </View>
          <Link onPress={() => setStep('minutes')}>Nhập số phút</Link>
        </>
      ) : tab === 'bottle' ? (
        <>
          <Hint>{editing || lastMl == null ? 'Lượng sữa' : 'Lượng sữa lần trước'}</Hint>
          <Stepper
            value={ml + ' ml'}
            less="Giảm 10 ml"
            more="Tăng 10 ml"
            onLess={ml > 10 ? () => setMl(v => Math.max(10, v - 10)) : undefined}
            onMore={() => setMl(v => v + 10)}
          />
          {time('Giờ bú')}
          <Gap />
          <MainButton disabled={saving} onPress={() => write({ detail: ml + ' ml' })}>
            Lưu
          </MainButton>
        </>
      ) : (
        <>
          <Heading size={18}>Bé ăn được bao nhiêu?</Heading>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {MEALS.map(m => (
              <Pill key={m} flex tone="mint" height={46} label={m} on={m === meal} onPress={() => setMeal(m)} />
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={note ? 'Ghi chú món ăn: ' + note : 'Ghi chú món ăn, không bắt buộc'}
            onPress={() => setStep('note')}
            style={({ pressed }) => ({
              minHeight: 52,
              borderRadius: 26,
              paddingHorizontal: 18,
              paddingVertical: 8,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: c.tile,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Txt numberOfLines={2} style={{ fontSize: 14, fontWeight: '600', textAlign: 'center', color: note ? c.text : c.muted }}>
              {note || 'Ghi chú món ăn (không bắt buộc)'}
            </Txt>
          </Pressable>
          {time('Giờ ăn')}
          <Gap />
          <MainButton disabled={saving} onPress={() => write({ detail: 'Ăn dặm · ' + meal, note: note || undefined })}>
            Lưu
          </MainButton>
        </>
      )}
      {problem}
    </>
  );
}

function MealNote({ value, onUse }: { value: string; onUse: (note: string) => void }) {
  const c = usePlain();
  const [text, setText] = useState(value);
  return (
    <>
      <TextInput
        autoFocus={!value}
        accessibilityLabel="Ghi chú món ăn"
        value={text}
        onChangeText={setText}
        placeholder="Ví dụ bí đỏ nghiền"
        placeholderTextColor={c.muted}
        maxLength={80}
        returnKeyType="done"
        onSubmitEditing={e => onUse(e.nativeEvent.text.trim())}
        style={{ minHeight: 70, borderRadius: 35, paddingHorizontal: 24, fontSize: 16, textAlign: 'center', fontFamily: fontFamily(600), color: c.text, backgroundColor: c.tile }}
      />
      {!!text && <Link onPress={() => setText('')}>Xóa ghi chú</Link>}
      <Gap />
      <MainButton onPress={() => onUse(text.trim())}>Xong</MainButton>
    </>
  );
}

/** The feed clock is asked for while the sleep clock runs. */
function AskAwake({ onSave, onStay, saving, children }: { onSave: () => void; onStay: () => void; saving: boolean; children: React.ReactNode }) {
  const c = usePlain();
  return (
    <>
      <Txt style={{ fontSize: 16, lineHeight: 23, color: c.text }}>
        Mẹ có thể lưu giấc ngủ và bắt đầu đếm giờ bú ngay. Nếu cần, mẹ chọn Đổi bên khi bé bú.
      </Txt>
      <Gap />
      <MainButton disabled={saving} onPress={onSave}>
        Lưu giấc ngủ và bắt đầu bú
      </MainButton>
      <Link onPress={onStay}>Đếm giấc ngủ tiếp</Link>
      {children}
    </>
  );
}

/* ---------- giấc ngủ ---------- */
function sleepEntry(start: number, end: number): Omit<LogEntry, 'id'> {
  /* Between the two times as she reads them: loose seconds must not add a
     minute. */
  const minutes = Math.max(1, Math.floor(end / MIN) - Math.floor(start / MIN));
  return { type: 'sleep', label: 'Giấc ngủ', detail: durationText(minutes), icon: '🌙', at: start, minutes };
}

function SleepForm({ close, editing }: { close: CloseSheet; editing?: LogEntry }) {
  const c = usePlain();
  const ctx = useApp();
  const { timer, startSleep } = useTimers();
  const [now] = useState(() => Date.now());
  const [past, setPast] = useState(!!editing);
  if (past) {
    const minutes = editing ? (editing.minutes ?? minutesFrom(editing.detail) ?? 60) : 60;
    const start = editing?.at ?? now - 60 * MIN;
    return (
      <SleepTimes
        title={editing ? 'Sửa giấc ngủ' : 'Giấc ngủ đã qua'}
        start={start}
        end={start + minutes * MIN}
        editing={editing}
        onBack={editing ? undefined : () => setPast(false)}
        close={close}
      />
    );
  }
  const asleep = timer?.kind === 'sleep';
  return (
    <SleepChoice>
      <ArtRow
        height={76}
        tint={c.lilac}
        art={<Art name="moon" size={50} />}
        title={asleep ? 'Bé vừa dậy' : 'Bé vừa ngủ'}
        sub={asleep ? 'Dừng đồng hồ và lưu giấc ngủ' : 'Bắt đầu đếm giờ'}
        onPress={() =>
          asleep
            ? ctx.openLog('woke')
            : timer
              ? ctx.openLog('fed', undefined, 'sleep')
              : void startSleep().then(() => close())
        }
      />
      <ArtRow
        height={76}
        art={<Picture toy index={1} size={50} />}
        title="Bé đã ngủ dậy"
        sub="Ghi lại giấc ngủ đã qua"
        onPress={() => setPast(true)}
      />
    </SleepChoice>
  );
}

function SleepChoice({ children }: { children: React.ReactNode }) {
  useHead('Ghi giấc ngủ');
  return <>{children}</>;
}

/** The two ends of a sleep: one she types in, one she corrects, or one the
 *  clock has counted. */
function SleepTimes({
  title,
  start: start0,
  end: end0,
  editing,
  counted,
  onBack,
  close,
}: {
  title: string;
  start: number;
  end: number;
  editing?: LogEntry;
  counted?: RunningTimer;
  onBack?: () => void;
  close: CloseSheet;
}) {
  const { cancel } = useTimers();
  const { save, saving, problem } = useSave(close);
  const [start, setStart] = useState(start0);
  const [end, setEnd] = useState(end0);
  const [picking, setPicking] = useState<'start' | 'end' | null>(null);
  useHead(picking ? 'Đổi giờ' : title, picking ? () => setPicking(null) : onBack);
  if (picking === 'start')
    return <TimeBody key="start" value={start} max={end - MIN} onUse={at => (setStart(at), setPicking(null))} />;
  if (picking === 'end')
    return <TimeBody key="end" value={end} from={start} min={start + MIN} onUse={at => (setEnd(at), setPicking(null))} />;
  const entry = sleepEntry(start, end);
  return (
    <>
      <TimeRow label="Bắt đầu ngủ" value={whenText(start)} onPress={() => setPicking('start')} />
      <TimeRow label="Bé dậy" value={whenText(end)} onPress={() => setPicking('end')} />
      {entry.minutes! > LONG_SLEEP && <LongSleep counted={!!counted} />}
      <Gap />
      <MainButton
        disabled={saving}
        onPress={() => void save(entry, { editing, counted, after: counted ? cancel : undefined })}
      >
        Lưu giấc ngủ
      </MainButton>
      {problem}
    </>
  );
}

const LongSleep = ({ counted }: { counted: boolean }) => {
  const c = usePlain();
  return (
    <Note tint={c.yellow}>
      {(counted ? 'Đồng hồ đã chạy hơn 14 giờ.' : 'Giấc này dài hơn 14 giờ.') + ' Nếu bé đã dậy sớm hơn, mẹ đổi lại giờ bé dậy nhé.'}
    </Note>
  );
};

/** What a clock has counted, over the button that saves it. */
function Counted({
  art,
  figure,
  sub,
  subColor,
  children,
}: {
  art: 'moon' | 'nursing';
  figure: string;
  sub: string;
  subColor?: string;
  children?: React.ReactNode;
}) {
  const c = usePlain();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 4, paddingVertical: 6 }}>
      <Art name={art} size={88} />
      <View style={{ flex: 1, gap: 5 }}>
        <Txt style={{ fontSize: 24, lineHeight: 32, fontWeight: '700', color: c.text }}>{figure}</Txt>
        <Txt style={{ fontSize: subColor ? 16 : 15, lineHeight: 22, fontWeight: subColor ? '600' : '400', color: subColor ?? c.muted }}>{sub}</Txt>
        {children}
      </View>
    </View>
  );
}

/** Lets go of a clock started by mistake, and offers it back. */
function useDrop(close: CloseSheet) {
  const ctx = useApp();
  const { cancel, restore } = useTimers();
  return (timer: RunningTimer, text: string) => {
    close();
    void cancel();
    ctx.toast(text, { label: 'Hoàn tác', onPress: () => void restore(timer) });
  };
}

/** "Bé đã dậy": the clock goes on behind the sheet until she saves. */
function Woke({ close, startedAt }: { close: CloseSheet; startedAt: number }) {
  const c = usePlain();
  const { cancel } = useTimers();
  const { save, saving, problem } = useSave(close);
  const drop = useDrop(close);
  const [end] = useState(() => Math.max(Date.now(), startedAt + MIN));
  const [timer] = useState<RunningTimer>({ kind: 'sleep', startedAt });
  const [editing, setEditing] = useState(false);
  const entry = sleepEntry(startedAt, end);
  if (editing)
    return <SleepTimes title="Đổi giờ ngủ" start={startedAt} end={end} counted={timer} onBack={() => setEditing(false)} close={close} />;
  return (
    <WokeHead>
      <Counted art="moon" figure={entry.detail} sub={timeAndDay(startedAt) + ' đến ' + timeOf(end)}>
        <Pressable accessibilityRole="button" accessibilityLabel="Sửa giờ ngủ" hitSlop={12} onPress={() => setEditing(true)} style={{ alignSelf: 'flex-start' }}>
          <Txt style={{ fontSize: 15, lineHeight: 22, fontWeight: '600', color: c.violet }}>Sửa giờ</Txt>
        </Pressable>
      </Counted>
      {entry.minutes! > LONG_SLEEP && <LongSleep counted />}
      <MainButton disabled={saving} onPress={() => void save(entry, { counted: timer, after: cancel })}>
        Lưu giấc ngủ
      </MainButton>
      <View>
        <Link onPress={() => close()}>Đếm giấc ngủ tiếp</Link>
        <Link color={c.muted} onPress={() => drop(timer, 'Đã bỏ giấc ngủ đang đếm')}>
          Không lưu giấc này
        </Link>
      </View>
      {problem}
    </WokeHead>
  );
}

function WokeHead({ children }: { children: React.ReactNode }) {
  useHead('Bé đã dậy');
  return <>{children}</>;
}

/** 385 → "6 phút 25 giây" */
const exact = (ms: number) => {
  const s = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(s / 60);
  if (m >= 60) return durationText(m);
  return [m && m + ' phút', s % 60 && (s % 60) + ' giây'].filter(Boolean).join(' ');
};

function Fed({ close, feed: feed0, next }: { close: CloseSheet; feed: Extract<RunningTimer, { kind: 'feed' }>; next?: 'sleep' }) {
  const c = usePlain();
  const { cancel, startSleep } = useTimers();
  const { save, saving, problem } = useSave(close);
  const drop = useDrop(close);
  /* What it had counted when she opened this. */
  const [[feed, now]] = useState(() => [feed0, Date.now()] as const);
  useHead('Lưu cữ bú mẹ');
  const left = sideMs(feed, 'left', now);
  const right = sideMs(feed, 'right', now);
  /* A few seconds on the wrong side do not make it both. */
  const both = left >= MIN / 2 && right >= MIN / 2;
  const side: BreastSide = both ? 'both' : left >= right ? 'left' : 'right';
  const minutes = Math.max(1, Math.round((left + right) / MIN));
  const parts = [Math.max(1, Math.round(left / MIN)), Math.max(1, Math.round(right / MIN))];
  const lastSide = side === 'both' ? (feed.side ?? feed.last) : side;
  return (
    <>
      {next && <Hint>Mẹ lưu cữ bú trước, rồi Muby đếm giờ ngủ ngay.</Hint>}
      <Counted
        art="nursing"
        figure={exact(elapsedMs(feed, now))}
        sub={both ? `Trái ${parts[0]} phút · Phải ${parts[1]} phút` : sideName(side)}
        subColor={side === 'right' ? c.violet : c.rust}
      />
      <MainButton
        disabled={saving}
        onPress={() =>
          void save(
            {
              type: 'feed',
              label: 'Cữ ăn',
              detail: feedText('Bú mẹ', minutes, side, both ? `bên trái ${parts[0]}p · bên phải ${parts[1]}p` : undefined),
              icon: '🍼',
              at: feed.startedAt,
              minutes,
              side,
              lastSide,
            },
            {
              counted: feed,
              swapped: !!next,
              after: async () => {
                await cancel();
                if (next) await startSleep();
              },
            },
          )
        }
      >
        {next ? 'Lưu cữ bú và đếm giờ ngủ' : 'Lưu cữ bú'}
      </MainButton>
      <View>
        <Link onPress={() => close()}>Đếm giờ bú tiếp</Link>
        <Link color={c.muted} onPress={() => drop(feed, 'Đã bỏ cữ bú đang đếm')}>
          Không lưu cữ này
        </Link>
      </View>
      {problem}
    </>
  );
}

/* ---------- tã, tâm trạng: one tap saves ---------- */
const PICKS = {
  diaper: { title: 'Ghi lần thay tã', edit: 'Sửa lần thay tã', options: DIAPERS, of: diaperOf, entry: { type: 'diaper', label: 'Tã', icon: '💧' } },
  mood: { title: 'Tâm trạng của bé', edit: 'Sửa tâm trạng', options: MOODS, of: moodOf, entry: { type: 'mood', label: 'Tâm trạng', icon: '💛' } },
} as const;
const FACES = ['smile', 'listen', 'frown'] as const;

function PickForm({ close, kind, editing }: { close: CloseSheet; kind: keyof typeof PICKS; editing?: LogEntry }) {
  const c = usePlain();
  const { save, saving, problem } = useSave(close);
  const { title, edit, options, of, entry } = PICKS[kind];
  const [at, setAt] = useState<number | null>(editing?.at ?? null);
  const [picking, setPicking] = useState(false);
  useHead(picking ? 'Đổi giờ' : editing ? edit : title, picking ? () => setPicking(false) : undefined);
  if (picking) return <TimeBody value={at ?? Date.now()} onUse={t => (setAt(t), setPicking(false))} />;
  const chosen = editing && of(editing.detail);
  const tints = [c.mint, c.yellow, c.peach];
  return (
    <>
      <TimeRow label={shortDay(at ?? Date.now())} value={timeOf(at ?? Date.now())} onPress={() => setPicking(true)} />
      <View style={{ gap: 10, paddingTop: 4 }}>
        {options.map((o, i) => (
          <Pressable
            key={o}
            accessibilityRole="button"
            accessibilityState={{ selected: o === chosen }}
            disabled={saving}
            onPress={() => void save({ ...entry, detail: o, at: at ?? Date.now() }, { editing })}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 19,
              minHeight: 64,
              borderRadius: 20,
              paddingHorizontal: 13,
              paddingVertical: 8,
              backgroundColor: tints[i],
              opacity: pressed ? 0.7 : 1,
            })}
          >
            {kind === 'diaper' ? <Picture toy index={2} size={46} /> : <Art name={FACES[i]} size={46} />}
            <Txt style={{ flex: 1, fontSize: 16, fontWeight: '600', color: c.text }}>{o}</Txt>
            {o === chosen && <Ic name="check" size={20} color={c.text} />}
          </Pressable>
        ))}
      </View>
      {problem}
    </>
  );
}

/* ---------- one line of the diary ---------- */
function EntryDetail({ close, entry }: { close: CloseSheet; entry: LogEntry }) {
  const c = usePlain();
  const ctx = useApp();
  const { removeLog, restoreLog } = useLogs();
  const busy = useRef(false);
  useHead('Chi tiết lần ghi');
  const [name, sub] = entryLines(entry);
  const art = entryArt(entry);
  const { type } = entry;
  const remove = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const gone = await removeLog(entry.id);
      close();
      ctx.toast('Đã xóa ' + savedName(gone), {
        label: 'Hoàn tác',
        onPress: () =>
          void restoreLog(gone)
            .then(() => ctx.toast('Đã hoàn tác', { label: 'Đóng', onPress: () => {} }))
            .catch(() => ctx.toast('Chưa hoàn tác được. Mẹ thử ghi lại nhé.')),
      });
    } catch {
      busy.current = false;
      close();
      ctx.toast('Chưa xóa được. Mẹ thử lại nhé.');
    }
  };
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 99, borderRadius: 22, paddingHorizontal: 12, paddingVertical: 14, backgroundColor: c.tile }}>
        {typeof art === 'number' ? <Picture toy index={art} size={67} /> : <Art name={art} size={67} />}
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Txt style={{ flex: 1, fontSize: 17, lineHeight: 24, fontWeight: '600', color: c.text }}>{name}</Txt>
            <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{timeOf(entry.at)}</Txt>
          </View>
          <Txt style={{ fontSize: 15, lineHeight: 21, color: c.muted }}>{amountOf(entry) || sub}</Txt>
          {shortDay(entry.at) !== 'Hôm nay' && <Txt style={{ fontSize: 14, lineHeight: 20, color: c.muted }}>{dayText(entry.at)}</Txt>}
        </View>
      </View>
      <Gap />
      {/* Sounds and milestones come only from older builds and have no form. */}
      {type !== 'soothe' && type !== 'milestone' && <MainButton onPress={() => ctx.openLog(type, entry.id)}>Sửa</MainButton>}
      <Link onPress={() => void remove()}>Xóa lần ghi</Link>
    </>
  );
}
