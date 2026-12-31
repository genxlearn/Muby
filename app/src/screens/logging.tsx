/* ============================================================
   GHI NHANH

   Everything she logs is written in a sheet over the page she is on:
   feeds, sleep, nappies, mood, what a clock has counted, and one line of
   the diary. There is one Sheet for all of them, so going from a list to a
   form changes what is in it instead of closing one and opening another.
   ============================================================ */
import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  LONG_FEED,
  lastFeedText,
  LONG_SLEEP,
  MEALS,
  mealOf,
  minutesFrom,
  mlOf,
  moodOf,
  MOODS,
  overText,
  savedName,
  savedText,
  shortDay,
  sideKey,
  sideName,
  sideOf,
  SIDES,
  sidesText,
  sleepLimit,
  sleepMinutes,
  timeAndDay,
} from '../data/logText';
import { useApp } from '../navigation/AppContext';
import { agoOf, LogEntry, timeOf, useLogs } from '../state/LogContext';
import { ensurePermission } from '../data/notifications';
import { bothDone, countFeed, refreshSwitchAfter, setSwitchAfter, SWITCH_AFTER, switchAt, useFinishFeed, useSwitchAfter } from '../state/feedClock';
import { clockOf, elapsedMs, FeedTimer, RunningTimer, Side, sideMs, SleepTimer, useTick, useTimers } from '../state/TimerContext';
import { fontFamily } from '../theme/tokens';
import { Txt } from '../theme/Txt';

const MIN = 60 * 1000;
const DAY = 24 * 60 * MIN;

/* ---------- the one sheet ---------- */
const Head = createContext<{ show: (title: string, step: boolean, dirty: boolean) => void; own: (clock: boolean) => void; back: React.RefObject<(() => void) | undefined> } | null>(null);

/** The title over what is in the sheet now. `back` makes the corner button go
 *  a step back instead of closing; `dirty` makes closing ask first. */
function useHead(title: string, back?: () => void, dirty = false) {
  const head = useContext(Head)!;
  const step = !!back;
  useLayoutEffect(() => {
    head.back.current = back;
  });
  useLayoutEffect(() => head.show(title, step, dirty), [head, title, step, dirty]);
}

/** What is in the sheet now is the clock itself: no need to name it above. */
function useOwnClock(on = true) {
  const head = useContext(Head)!;
  useLayoutEffect(() => {
    head.own(on);
    return () => head.own(false);
  }, [head, on]);
}

export function LogSheets() {
  const ctx = useApp();
  const { logSheet } = ctx;
  const { logs } = useLogs();
  const { timer } = useTimers();
  const [title, setTitle] = useState('');
  const [step, setStep] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [own, setOwn] = useState(false);
  const back = useRef<(() => void) | undefined>(undefined);
  const [head] = useState(() => ({
    show: (t: string, s: boolean, d: boolean) => {
      setTitle(t);
      setStep(s);
      setDirty(d);
    },
    own: setOwn,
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
        return shown.timer?.kind === 'sleep' ? <Woke close={close} sleep={shown.timer} /> : null;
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
      guard={dirty}
      ownClock={own}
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
      ctx.toast(`${editing ? 'Đã sửa' : 'Đã ghi'} ${savedText(saved)}`, {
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
  const { timer, startFeed, cancel, adjustSleep } = useTimers();
  const { save, saving, problem } = useSave(close);
  /* It opens on the clock that is running, or the way her baby fed last. */
  const [tab, setTab] = useState<FeedTab>(() => tabOf(!editing && timer?.kind === 'feed' ? undefined : editing ?? logs.find(l => l.type === 'feed')));
  const [step, setStep] = useState<'minutes' | 'note' | 'time' | 'ask' | 'wake-left' | 'wake-right' | Side | null>(null);
  /** The side to start once she has said how many minutes a side takes. */
  const [ask, setAsk] = useState<Side | null>(null);
  /** null is "just now", and stays just now for as long as the sheet is up. */
  const [at, setAt] = useState<number | null>(editing?.at ?? null);

  const [lastMl] = useState(() => mlOf((editing ?? logs.find(l => l.type === 'feed' && mlOf(l.detail) != null))?.detail ?? ''));
  const ml0 = lastMl ?? 100;
  const [ml, setMl] = useState(ml0);

  const minutes0 = editing ? (editing.minutes ?? minutesFrom(editing.detail) ?? 10) : 10;
  const side0 = editing ? sideOf(editing) : null;
  const [minutes, setMinutes] = useState(minutes0);
  const [side, setSide] = useState<BreastSide | null>(side0);

  const [meal0] = useState<(typeof MEALS)[number]>(() => mealOf(editing?.detail ?? '') ?? 'Vừa');
  const [meal, setMeal] = useState(meal0);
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
        : step === 'ask'
          ? 'Nhắc đổi bên'
        : step === 'left' || step === 'right'
          ? 'Bé đã dậy chưa?'
        : step === 'wake-left' || step === 'wake-right'
          ? 'Bé dậy lúc nào?'
          : editing
            ? 'Sửa cữ bú'
            : byMinutes
              ? 'Nhập số phút'
              : 'Ghi cữ bú',
    step ? () => setStep(step === 'time' ? from : null) : undefined,
    at !== (editing?.at ?? null) ||
      (tab === 'breast'
        ? minutes !== minutes0 || side !== side0
        : tab === 'bottle'
          ? ml !== ml0
          : meal !== meal0 || note !== (editing?.note ?? '')),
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
  if (step === 'ask')
    return (
      <SwitchAfterForm
        start={!!ask}
        onDone={async () => {
          if (!ask || timer?.kind === 'sleep') return setStep(ask);
          await startFeed(ask);
          setStep(null);
        }}
      />
    );
  if ((step === 'left' || step === 'right') && timer?.kind === 'sleep')
    return (
      <AskAwake
        sleep={timer}
        saving={saving}
        onPick={() => setStep(step === 'left' ? 'wake-left' : 'wake-right')}
        onStay={() => close()}
        onSave={end =>
          void save(sleepEntry(timer.startedAt, end), {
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
  if ((step === 'wake-left' || step === 'wake-right') && timer?.kind === 'sleep')
    return (
      <WakeTime
        sleep={timer}
        onUse={at => {
          void adjustSleep({ endedAt: at });
          setStep(step === 'wake-left' ? 'left' : 'right');
        }}
      />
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
        <Minutes value={minutes} onChange={setMinutes} />
        {nursing && <SidePills value={side} onChange={setSide} />}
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

  return (
    <>
      {!editing && <Segmented options={FEED_TABS} value={tab} onPick={setTab} />}
      {tab === 'breast' ? (
        <NursingClock
          close={close}
          onAsleep={setStep}
          onMinutes={() => setStep('minutes')}
          onAsk={side => {
            setAsk(side);
            setStep('ask');
          }}
        />
      ) : tab === 'bottle' ? (
        <>
          <Hint>{editing || lastMl == null || ml !== ml0 ? 'Lượng sữa' : 'Lượng sữa lần trước'}</Hint>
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

/** The length of a feed: a tap for the usual ones, a minute at a time between
 *  them. */
function Minutes({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <>
      <Stepper
        value={durationText(value)}
        less="Bớt 1 phút"
        more="Thêm 1 phút"
        onLess={value > 1 ? () => onChange(value - 1) : undefined}
        onMore={() => onChange(value + 1)}
      />
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[5, 10, 15, 20, 30].map(n => (
          <Pill key={n} flex label={n + ' phút'} on={n === value} onPress={() => onChange(n)} />
        ))}
      </View>
    </>
  );
}

function SidePills({ value, onChange }: { value: BreastSide | null; onChange: (side: BreastSide | null) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {SIDES.map(name => {
        const on = value != null && sideName(value) === name;
        return <Pill key={name} flex tone="mint" label={name} on={on} onPress={() => onChange(on ? null : sideKey(name))} />;
      })}
    </View>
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

const other = (s: Side): Side => (s === 'left' ? 'right' : 'left');

/** The clock for "Bú mẹ". A tap on a side counts it, a tap on the other changes over,
 *  a tap on the same one pauses, and "Bé bú xong" writes it down. */
function NursingClock({
  close,
  onAsleep,
  onMinutes,
  onAsk,
}: {
  close: CloseSheet;
  /** The sleep clock runs, and has to be dealt with first. */
  onAsleep: (side: Side) => void;
  onMinutes: () => void;
  /** How many minutes a side. With a side, that one starts afterwards. */
  onAsk: (side: Side | null) => void;
}) {
  const c = usePlain();
  const ctx = useApp();
  const { logs } = useLogs();
  const { timer, startFeed, switchSide, pauseFeed } = useTimers();
  const after = useSwitchAfter();
  const finish = useFinishFeed();
  /* What it counted stays up while the sheet slides away. */
  const [ended, setEnded] = useState<FeedTimer | null>(null);
  const feed = ended ?? (timer?.kind === 'feed' ? timer : null);
  useTick(!!feed?.side && !ended);
  useOwnClock(!!feed);
  const [last] = useState(() => logs.find(l => l.type === 'feed' && l.detail.startsWith('Bú mẹ')));
  const at = feed && switchAt(feed, after.minutes);
  const due = at != null && at <= Date.now();
  const tap = (s: Side) => {
    if (feed) return void (feed.side === s ? pauseFeed() : switchSide(s));
    if (after.minutes === undefined) return onAsk(s);
    if (timer) return onAsleep(s);
    void startFeed(s);
  };
  return (
    <>
      <Txt
        accessibilityLiveRegion="polite"
        style={{ fontSize: 14, lineHeight: 20, textAlign: 'center', fontWeight: due ? '600' : '400', color: due ? c.accent : c.muted }}
      >
        {!feed
          ? 'Chọn bên bé bắt đầu bú để đếm giờ'
          : !feed.side
            ? 'Đang tạm dừng. Chạm một bên để đếm tiếp.'
            : due
              ? `${sideName(feed.side)} đã ${after.minutes} phút · ${bothDone(feed, after.minutes) ? 'Cả hai bên đã đủ' : `Đổi sang ${sideName(other(feed.side))}?`}`
              : 'Chạm bên kia để đổi, chạm lại để tạm dừng'}
      </Txt>
      <View style={{ flexDirection: 'row', gap: 9 }}>
        {(['left', 'right'] as const).map(s => {
          const on = feed?.side === s;
          const big = on || (!!feed && !feed.side && (feed.held ?? feed.last) === s);
          const time = feed && clockOf(sideMs(feed, s));
          const ink = on && due ? c.ink : s === 'left' ? c.rust : c.violet;
          const name = sideName(s).toLowerCase();
          return (
            <Pressable
              key={s}
              accessibilityRole="button"
              accessibilityLabel={!feed ? 'Đếm giờ bú bên ' + name : `Bên ${name} ${time}. ${on ? 'Tạm dừng' : feed.side ? 'Đổi sang bên ' + name : 'Đếm tiếp bên ' + name}`}
              onPress={() => tap(s)}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: feed ? 136 : 110,
                borderRadius: 22,
                paddingVertical: 8,
                paddingHorizontal: 8,
                gap: 2,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: feed ? 2 : 0,
                borderColor: on ? (due ? c.accent : ink) : 'transparent',
                backgroundColor: on && due ? c.accent : s === 'left' ? c.peach : c.lilac,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              {!feed && <Art name="nursing" size={54} />}
              <Txt style={{ fontSize: 19, fontWeight: '600', color: ink }}>{sideName(s)}</Txt>
              {feed && (
                <View style={{ height: 50, justifyContent: 'center' }}>
                  <Txt
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    maxFontSizeMultiplier={1.2}
                    style={{ fontSize: big ? 38 : 20, lineHeight: big ? 48 : 28, fontWeight: '700', fontVariant: ['tabular-nums'], color: on && due ? c.ink : big ? c.text : c.muted }}
                  >
                    {time}
                  </Txt>
                </View>
              )}
              {feed && (
                <Txt style={{ fontSize: 13, lineHeight: 18, color: on && due ? c.ink : c.muted }}>
                  {on ? 'Đang bú' : big ? 'Tạm dừng' : sideMs(feed, s) ? 'Đã bú' : 'Chưa bú'}
                </Txt>
              )}
            </Pressable>
          );
        })}
      </View>
      {!feed && last && <Hint>{`Lần trước: ${lastFeedText(last)} · ${agoOf(last.at).toLowerCase()}`}</Hint>}
      {feed && (
        <>
          <Gap />
          <MainButton
            onPress={() => {
              if (countFeed(feed).long) return ctx.openLog('fed');
              setEnded(feed);
              void finish(feed).then(r => (r === 'failed' ? setEnded(null) : close()));
            }}
          >
            Bé bú xong
          </MainButton>
        </>
      )}
      <View>
        {after.minutes !== undefined && (
          <Link color={c.muted} onPress={() => onAsk(null)}>
            {after.minutes ? `Nhắc đổi bên: ${after.minutes} phút` : 'Nhắc đổi bên: Không nhắc'}
          </Link>
        )}
        {!feed && <Link onPress={onMinutes}>Nhập số phút</Link>}
      </View>
    </>
  );
}

/** Asked once, before the first feed that is timed. No answer is picked for
 *  her: Muby has no number to suggest. */
function SwitchAfterForm({ start, onDone }: { start: boolean; onDone: () => void | Promise<void> }) {
  const c = usePlain();
  const { minutes } = useSwitchAfter();
  const [pick, setPick] = useState(minutes);
  return (
    <>
      <Txt style={{ fontSize: 16, lineHeight: 23, color: c.text }}>Mỗi bên mẹ muốn cho bé bú khoảng bao lâu?</Txt>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {SWITCH_AFTER.map(n => (
          <Pill key={n} flex label={n + ' phút'} on={n === pick} onPress={() => setPick(n)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row' }}>
        <Pill flex label="Không nhắc" on={pick === null} onPress={() => setPick(null)} />
      </View>
      <Hint>Đến số phút mẹ chọn, Muby rung nhẹ để nhắc đổi bên.</Hint>
      <Gap />
      <MainButton
        disabled={pick === undefined}
        onPress={() => {
          setSwitchAfter(pick!);
          void onDone();
          /* The clock does not wait for the answer. Without it she is still
             told inside the app. */
          if (pick) void ensurePermission().then(ok => ok && refreshSwitchAfter());
        }}
      >
        {start ? 'Bắt đầu' : 'Xong'}
      </MainButton>
    </>
  );
}

/** The feed clock is asked for while the sleep clock runs, or waits to be
 *  saved. One tap does both, unless the sleep clock was likely forgotten. */
function AskAwake({
  sleep,
  onSave,
  onPick,
  onStay,
  saving,
  children,
}: {
  sleep: SleepTimer;
  onSave: (end: number) => void;
  onPick: () => void;
  onStay: () => void;
  saving: boolean;
  children: React.ReactNode;
}) {
  const c = usePlain();
  const [now] = useState(() => Date.now());
  const end = Math.max(sleep.endedAt ?? now, sleep.startedAt + MIN);
  const minutes = sleepMinutes(sleep.startedAt, end);
  const limit = sleepLimit(sleep.startedAt);
  /* A time she has picked herself is taken at its word. */
  const long = minutes > (sleep.picked ? DAY / MIN : limit);
  return (
    <>
      <Txt style={{ fontSize: 16, lineHeight: 23, color: c.text }}>
        {long
          ? `Đồng hồ ngủ đã chạy hơn ${overText(minutes)}. Mẹ chọn giờ bé dậy trước nhé.`
          : sleep.endedAt != null && !sleep.picked
            ? `Giấc ngủ ${durationText(minutes)} chưa lưu. Lưu và bắt đầu cữ bú?`
            : `Bé dậy lúc ${timeAndDay(end)}. Lưu giấc ngủ và bắt đầu cữ bú?`}
      </Txt>
      <Gap />
      {long ? (
        <MainButton onPress={onPick}>Chọn giờ bé dậy</MainButton>
      ) : (
        <MainButton disabled={saving} onPress={() => onSave(end)}>
          Lưu và bắt đầu cữ bú
        </MainButton>
      )}
      <Link onPress={onStay}>Để sau</Link>
      {children}
    </>
  );
}

/** When did the baby wake up? Past a day the time it opens on is no answer. */
function WakeTime({ sleep, onUse }: { sleep: SleepTimer; onUse: (at: number) => void }) {
  const [end] = useState(() => Math.max(sleep.endedAt ?? Date.now(), sleep.startedAt + MIN));
  return <TimeBody value={end} from={sleep.startedAt} min={sleep.startedAt + MIN} must={end - sleep.startedAt > DAY} onUse={onUse} />;
}

/* ---------- giấc ngủ ---------- */
function sleepEntry(start: number, end: number): Omit<LogEntry, 'id'> {
  const minutes = sleepMinutes(start, end);
  return { type: 'sleep', label: 'Giấc ngủ', detail: durationText(minutes), icon: '🌙', at: start, minutes };
}

function SleepForm({ close, editing }: { close: CloseSheet; editing?: LogEntry }) {
  const c = usePlain();
  const ctx = useApp();
  const { timer, startSleep } = useTimers();
  const finish = useFinishFeed();
  /** The feed to write down first. */
  const [fed, setFed] = useState<FeedTimer | null>(null);
  const [now] = useState(() => Date.now());
  const [past, setPast] = useState(!!editing);
  /* Kept here, so a step back does not lose the times she has set. */
  const [times, setTimes] = useState(() => {
    const start = editing?.at ?? now - 60 * MIN;
    return { start, end: start + (editing ? (editing.minutes ?? minutesFrom(editing.detail) ?? 60) : 60) * MIN };
  });
  const [times0] = useState(times);
  const dirty = times.start !== times0.start || times.end !== times0.end;
  /** This sheet has just started it, and is on its way out. */
  const [started, setStarted] = useState(false);
  if (past)
    return (
      <SleepTimes
        title={editing ? 'Sửa giấc ngủ' : 'Giấc ngủ đã qua'}
        times={times}
        dirty={dirty}
        onChange={setTimes}
        editing={editing}
        onBack={editing ? undefined : () => setPast(false)}
        close={close}
      />
    );
  if (fed) return <AskFed close={close} feed={fed} />;
  if (timer?.kind === 'sleep' && !started) return <Asleep sleep={timer} dirty={dirty} onPast={() => setPast(true)} />;
  return (
    <SleepChoice dirty={dirty} started={started}>
      <ArtRow
        height={76}
        tint={c.lilac}
        art={<Art name="moon" size={50} />}
        title="Bé vừa ngủ"
        sub="Bắt đầu đếm giờ"
        onPress={() => {
          if (timer?.kind !== 'feed') {
            setStarted(true);
            return void startSleep().then(() => close());
          }
          const { short, long } = countFeed(timer);
          if (long) return ctx.openLog('fed', undefined, 'sleep');
          if (!short) return setFed(timer);
          setStarted(true);
          void finish(timer, { sleep: true }).then(() => close());
        }}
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

/** The feed clock runs and the baby has fallen asleep: one tap does both. */
function AskFed({ close, feed }: { close: CloseSheet; feed: FeedTimer }) {
  const c = usePlain();
  const finish = useFinishFeed();
  const [now] = useState(() => Date.now());
  useHead('Bé vừa ngủ');
  return (
    <>
      <Txt style={{ fontSize: 16, lineHeight: 23, color: c.text }}>
        {`Lưu cữ bú ${durationText(countFeed(feed, now).minutes)} và bắt đầu đếm giờ ngủ?`}
      </Txt>
      <Gap />
      <MainButton onPress={() => void finish(feed, { now, sleep: true }).then(r => r !== 'failed' && close())}>Lưu và đếm giờ ngủ</MainButton>
      <Link onPress={() => close()}>Để sau</Link>
    </>
  );
}

/** The sleep clock, while it runs. */
function Asleep({ sleep, dirty, onPast }: { sleep: SleepTimer; dirty: boolean; onPast: () => void }) {
  const c = usePlain();
  const ctx = useApp();
  const held = sleep.endedAt != null;
  useTick(!held);
  useHead(held ? 'Giấc ngủ chưa lưu' : 'Bé đang ngủ', undefined, dirty);
  useOwnClock();
  const limit = sleepLimit(sleep.startedAt);
  return (
    <>
      <Counted
        art="moon"
        figure={held ? durationText(sleepMinutes(sleep.startedAt, sleep.endedAt!)) : clockOf(elapsedMs(sleep))}
        sub={'Bắt đầu ngủ ' + timeAndDay(sleep.startedAt)}
      />
      {!held && elapsedMs(sleep) > limit * MIN && <Note tint={c.yellow}>{`Đồng hồ đã chạy hơn ${overText(elapsedMs(sleep) / MIN)}. Bé dậy chưa?`}</Note>}
      <MainButton onPress={() => ctx.openLog('woke')}>{held ? 'Xem và lưu' : 'Bé đã dậy'}</MainButton>
      <Link onPress={onPast}>Ghi giấc ngủ đã qua</Link>
    </>
  );
}

function SleepChoice({ dirty, started, children }: { dirty: boolean; started: boolean; children: React.ReactNode }) {
  useHead('Ghi giấc ngủ', undefined, dirty && !started);
  useOwnClock(started);
  return <>{children}</>;
}

/** The two ends of a sleep: one she types in, or one she corrects. */
function SleepTimes({
  title,
  times: { start, end },
  dirty,
  onChange,
  editing,
  onBack,
  close,
}: {
  title: string;
  times: { start: number; end: number };
  dirty: boolean;
  onChange: (times: { start: number; end: number }) => void;
  editing?: LogEntry;
  onBack?: () => void;
  close: CloseSheet;
}) {
  const { save, saving, problem } = useSave(close);
  const [picking, setPicking] = useState<'start' | 'end' | null>(null);
  const long = end - start > DAY;
  useHead(
    picking ? (long ? 'Bé dậy lúc nào?' : 'Đổi giờ') : title,
    picking ? () => setPicking(null) : onBack,
    dirty,
  );
  if (picking === 'start')
    return <TimeBody key="start" value={start} max={end - MIN} onUse={at => (onChange({ start: at, end }), setPicking(null))} />;
  if (picking === 'end')
    return <TimeBody key="end" value={end} from={start} min={start + MIN} must={long} onUse={at => (onChange({ start, end: at }), setPicking(null))} />;
  const entry = sleepEntry(start, end);
  return (
    <>
      <TimeRow label="Bắt đầu ngủ" value={whenText(start)} onPress={() => setPicking('start')} />
      <TimeRow label="Bé dậy" value={whenText(end)} onPress={() => setPicking('end')} />
      {entry.minutes! > LONG_SLEEP && <LongSleep minutes={entry.minutes!} />}
      <Gap />
      <MainButton
        disabled={saving || long}
        onPress={() => void save(entry, { editing })}
      >
        Lưu giấc ngủ
      </MainButton>
      {problem}
    </>
  );
}

/** Longer than a day is never one sleep: it cannot be saved as it is. */
const LongSleep = ({ minutes, counted }: { minutes: number; counted?: boolean }) => {
  const c = usePlain();
  return (
    <Note tint={c.yellow}>
      {(counted ? 'Đồng hồ đã chạy hơn ' : 'Giấc này dài hơn ') + overText(minutes) + (minutes > DAY / MIN ? '. Mẹ chọn lại giờ bé dậy rồi lưu nhé.' : '. Nếu bé đã dậy sớm hơn, mẹ đổi lại giờ bé dậy nhé.')}
    </Note>
  );
};

/** What a clock has counted, over the button that saves it. */
function Counted({
  art,
  figure,
  sub,
  subColor,
}: {
  art: 'moon' | 'nursing';
  figure: string;
  sub: string;
  subColor?: string;
}) {
  const c = usePlain();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 4, paddingVertical: 6 }}>
      <Art name={art} size={88} />
      <View style={{ flex: 1, gap: 5 }}>
        <Txt style={{ fontSize: 24, lineHeight: 32, fontWeight: '700', color: c.text }}>{figure}</Txt>
        <Txt style={{ fontSize: subColor ? 16 : 15, lineHeight: 22, fontWeight: subColor ? '600' : '400', color: subColor ?? c.muted }}>{sub}</Txt>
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

/** Minutes back from the moment she tapped "Bé đã dậy". */
const WOKE_AGO = [
  [0, 'Vừa dậy'],
  [30, '30 phút trước'],
  [60, '1 giờ trước'],
  [120, '2 giờ trước'],
] as const;

/** "Bé đã dậy": the clock stops at that moment, and waits for her to save it or
 *  to let it run on. What she corrects here is kept with it, so closing the
 *  sheet, or the app, neither adds a minute nor loses one. */
function Woke({ close, sleep }: { close: CloseSheet; sleep: SleepTimer }) {
  const c = usePlain();
  const { cancel, finish, resume, adjustSleep } = useTimers();
  const { save, saving, problem } = useSave(close);
  const drop = useDrop(close);
  useEffect(() => void finish().catch(() => {}), [finish]);
  const [opened] = useState(() => Date.now());
  const said = sleep.saidAt ?? sleep.endedAt ?? opened;
  const start = sleep.startedAt;
  const end = Math.max(sleep.endedAt ?? said, start + MIN);
  const day = end - start > DAY;
  const [step, setStep] = useState<'start' | 'wake' | null>(null);
  useHead(
    step === 'wake' ? 'Bé dậy lúc nào?' : step ? 'Đổi giờ' : 'Bé đã dậy',
    step ? () => setStep(null) : undefined,
  );
  useOwnClock();
  if (step === 'wake')
    return (
      <WakeTime
        sleep={sleep}
        onUse={at => {
          void adjustSleep({ endedAt: at });
          setStep(null);
        }}
      />
    );
  if (step === 'start') return <TimeBody value={start} max={end - MIN} onUse={at => (void adjustSleep({ startedAt: at }), setStep(null))} />;
  const entry = sleepEntry(start, end);
  const limit = sleepLimit(start);
  /* "30 phút trước" is only true for a moment. */
  const ago = opened - said < 5 * MIN ? WOKE_AGO.filter(([n]) => !n || said - n * MIN >= start + MIN) : [];
  const near = ago.find(([n]) => Math.abs(said - n * MIN - end) < 1000)?.[0];
  return (
    <>
      <Counted art="moon" figure={entry.detail} sub={timeAndDay(start) + ' đến ' + timeAndDay(end)} />
      <TimeRow label="Bắt đầu ngủ" value={whenText(start)} onPress={() => setStep('start')} />
      <TimeRow label="Bé dậy" value={whenText(end)} onPress={() => setStep('wake')} />
      {entry.minutes! > LONG_SLEEP ? (
        <LongSleep counted minutes={entry.minutes!} />
      ) : (
        entry.minutes! > limit &&
        !sleep.picked && <Note tint={c.yellow}>{`Bé ngủ ${durationText(Math.floor(entry.minutes! / 60) * 60)} liền? Nếu bé dậy sớm hơn, mẹ chọn giờ dậy.`}</Note>
      )}
      {!day && ago.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {ago.map(([n, label]) => (
            <Pill key={n} tone="violet" label={label} on={n === near} onPress={() => void adjustSleep({ endedAt: said - n * MIN })} />
          ))}
        </View>
      )}
      {day ? (
        <MainButton onPress={() => setStep('wake')}>Chọn giờ bé dậy</MainButton>
      ) : (
        <MainButton disabled={saving} onPress={() => void save(entry, { counted: { ...sleep, endedAt: end }, after: cancel })}>
          Lưu giấc ngủ
        </MainButton>
      )}
      <View>
        {!day && <Link onPress={() => void resume().then(() => close())}>Đếm giấc ngủ tiếp</Link>}
        <Link color={c.muted} onPress={() => drop({ ...sleep, endedAt: end }, 'Đã bỏ giấc ngủ đang đếm')}>
          Không lưu giấc này
        </Link>
      </View>
      {problem}
    </>
  );
}

/** The feed clock ran for longer than a feed is likely to. */
function Fed({ close, feed, next }: { close: CloseSheet; feed: FeedTimer; next?: 'sleep' }) {
  const c = usePlain();
  const finish = useFinishFeed();
  /* What it had counted when she opened this. */
  const [now] = useState(() => Date.now());
  const counted = countFeed(feed, now);
  const [draft, setDraft] = useState<{ minutes: number; side: BreastSide } | null>(null);
  useHead(draft ? 'Sửa số phút' : 'Mẹ quên bấm dừng?', draft ? () => setDraft(null) : undefined);
  useOwnClock();
  const done = (how: { sure?: boolean; fixed?: { minutes: number; side: BreastSide } }) =>
    void finish(feed, { now, sleep: next === 'sleep', ...how }).then(r => r !== 'failed' && close());
  if (draft)
    return (
      <>
        <Minutes value={draft.minutes} onChange={n => setDraft({ ...draft, minutes: n })} />
        <SidePills value={draft.side} onChange={s => s && setDraft({ ...draft, side: s })} />
        <Gap />
        <MainButton onPress={() => done(draft.minutes === counted.minutes && draft.side === counted.side ? { sure: true } : { fixed: draft })}>
          {next ? 'Lưu và đếm giờ ngủ' : 'Lưu cữ bú'}
        </MainButton>
      </>
    );
  return (
    <>
      <Txt style={{ fontSize: 16, lineHeight: 23, color: c.text }}>
        {`Đồng hồ bú đã chạy hơn ${LONG_FEED} phút. Mẹ xem lại số phút trước khi lưu nhé.`}
      </Txt>
      <Counted
        art="nursing"
        figure={durationText(counted.minutes)}
        sub={counted.split ? sidesText({ detail: counted.split }) : sideName(counted.side)}
        subColor={counted.side === 'right' ? c.violet : c.rust}
      />
      <MainButton onPress={() => setDraft({ minutes: counted.minutes, side: counted.side })}>Sửa số phút</MainButton>
      <Link onPress={() => close()}>Bé vẫn đang bú</Link>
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
