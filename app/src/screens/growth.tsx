/* Số đo của bé: the latest figures beside the WHO range, one measure over
   time, and the sheet that adds or corrects a reading. */
import React, { useRef, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { Ic } from '../components';
import { GrowthChart, Reading } from '../components/GrowthChart';
import { Line, ListCard, MainButton, MonthGrid, Note, PlainPage, Segmented, StepButton, usePlain } from '../components/Plain';
import { Sheet } from '../components/Sheet';
import { Art, Heading, Link, Picture } from '../components/Wonder';
import { ART } from '../data/art';
import { WEIGHT_ARTICLE } from '../data/library';
import { BodyMetric, measureUnits, oddMeasure, pressKey } from '../data/measureUnits';
import { ageOn, isEarly, sexOf, Verdict, verdictOf, WHO_MAX_MONTH } from '../data/who';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Measurement, useLogs } from '../state/LogContext';
import { Txt } from '../theme/Txt';
import { GenderSheet } from './profile';

const MEASURES: { key: BodyMetric; label: string; toy: number; more: string }[] = [
  { key: 'weight', label: 'Cân nặng', toy: 6, more: 'Nặng hơn' },
  { key: 'height', label: 'Chiều cao', toy: 7, more: 'Cao hơn' },
  { key: 'head', label: 'Vòng đầu', toy: 7, more: 'Lớn hơn' },
];

const two = (n: number) => String(n).padStart(2, '0');
const shortDate = (at: number) => {
  const d = new Date(at);
  return `${two(d.getDate())}/${two(d.getMonth() + 1)}`;
};
const longDate = (at: number) => shortDate(at) + '/' + new Date(at).getFullYear();
const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();

/** Every reading of one measure, newest first. */
function useReadings() {
  const logs = useLogs();
  return (key: BodyMetric) =>
    logs.measurements.flatMap(m => (m[key] == null ? [] : [{ id: m.id, at: m.at, value: m[key] as number }]));
}

/** What the sheet is open on: a new reading, or one figure of an old one. */
type Editing = 'new' | { id: string; key: BodyMetric } | null;

function LoadError() {
  const logs = useLogs();
  return (
    <>
      <Note>Chưa đọc được số đo trên máy.</Note>
      <MainButton tone="teal" onPress={logs.reload}>
        Thử tải lại số đo
      </MainButton>
    </>
  );
}

/** Why there is no comparison, when there is none. */
function NoCompare({ kind, onGender }: { kind: Verdict['kind']; onGender: () => void }) {
  const c = usePlain();
  const { baby } = useBaby();
  if (kind === 'gender')
    return (
      <Note tint={c.lilac}>
        <Txt style={{ fontSize: 15, lineHeight: 21, color: c.text }}>
          WHO có bảng riêng cho bé trai và bé gái. Mẹ chọn giới tính để so sánh nhé.
        </Txt>
        <Pressable
          accessibilityRole="button"
          onPress={onGender}
          style={({ pressed }) => ({
            alignSelf: 'flex-start',
            minHeight: 44,
            borderRadius: 22,
            paddingHorizontal: 32,
            justifyContent: 'center',
            backgroundColor: c.violet,
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Txt style={{ fontSize: 14, fontWeight: '600', color: c.ink }}>Chọn giới tính</Txt>
        </Pressable>
      </Note>
    );
  if (kind === 'past')
    return (
      <Note tint={c.lilac}>
        Muby so sánh với WHO đến khi bé 24 tháng. Từ tuổi này, mẹ xem cùng bác sĩ ở lần khám tới.
      </Note>
    );
  return (
    <Note tint={c.lilac}>
      {`Bé sinh sớm nên Muby so sánh với WHO từ ngày dự sinh ${longDate(+new Date(baby!.dueDate + 'T00:00:00'))}.`}
    </Note>
  );
}

/* ---------- Số đo của bé ---------- */
export function MeasuresOverview() {
  const ctx = useApp();
  const logs = useLogs();
  const c = usePlain();
  const { baby } = useBaby();
  const readings = useReadings();
  const units = measureUnits(ctx.imperial);
  const [editing, setEditing] = useState<Editing>(null);
  const [asking, setAsking] = useState(false);
  const [saved, setSaved] = useState<number | null>(null);
  const latest = logs.latestMeasurement;
  const sex = sexOf(baby?.gender);
  const sheets = (
    <>
      <MeasureSheet editing={editing} onClose={() => setEditing(null)} onSaved={setSaved} />
      <GenderSheet open={asking} onClose={() => setAsking(false)} />
    </>
  );

  if (logs.error)
    return (
      <PlainPage title="Số đo của bé">
        <LoadError />
      </PlainPage>
    );
  if (!latest || !baby)
    return (
      <PlainPage title="Số đo của bé">
        <View style={{ height: 70 }} />
        <Art name="measuring" size={171} />
        <View style={{ height: 10 }} />
        <Heading size={22} center>
          Bé chưa có số đo
        </Heading>
        <Txt style={{ fontSize: 15, lineHeight: 21, textAlign: 'center', paddingHorizontal: 20, paddingBottom: 20, color: c.muted }}>
          Mẹ nhập cân nặng, chiều cao và vòng đầu của bé từ lần đo gần nhất.
        </Txt>
        <MainButton onPress={() => setEditing('new')}>Thêm số đo</MainButton>
        {sheets}
      </PlainPage>
    );

  const { months, past } = ageOn(baby, latest.at);
  /* One reason for the whole page, said once, above the cards. */
  const why = past ? 'past' : sex === 'unknown' ? 'gender' : months < 0 ? 'before' : null;
  return (
    <PlainPage title="Số đo của bé" footer={<MainButton onPress={() => setEditing('new')}>Thêm số đo</MainButton>}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 96, borderRadius: 26, paddingHorizontal: 16, paddingVertical: 6, backgroundColor: c.mint }}>
        <Art name="measuring" size={84} />
        <View style={{ flex: 1, gap: 4 }} accessibilityLiveRegion="polite">
          <Txt style={{ fontSize: 15, fontWeight: '600', color: c.teal }}>{saved != null ? 'Đã lưu số đo' : 'Lần đo gần nhất'}</Txt>
          <Heading size={24}>{longDate(saved ?? latest.at)}</Heading>
        </View>
      </View>
      <View style={{ gap: 4, paddingTop: 8, paddingBottom: 2, paddingHorizontal: why ? 0 : 4 }}>
        {why ? (
          <NoCompare kind={why} onGender={() => setAsking(true)} />
        ) : (
          <>
            <Heading size={21}>
              So với {baby.gender.toLowerCase()} {Math.floor(months)} tháng tuổi
            </Heading>
            <Txt style={{ fontSize: 13, lineHeight: 18, color: c.muted }}>
              {isEarly(baby) ? 'Khoảng tham khảo của WHO, tính theo tuổi điều chỉnh' : 'Khoảng tham khảo của WHO'}
            </Txt>
          </>
        )}
      </View>
      {MEASURES.map((m, i) => (
        <MeasureCard
          key={m.key}
          measure={m}
          readings={readings(m.key)}
          latest={latest}
          units={units}
          onPress={open => (open ? ctx.go('chart', undefined, i) : setEditing('new'))}
        />
      ))}
      {sheets}
    </PlainPage>
  );
}

/** "Tăng 0,2 kg từ 02/01" */
function changeText(key: BodyMetric, list: { at: number; value: number }[], units: ReturnType<typeof measureUnits>) {
  const [now, ...older] = list;
  const before = older.find(r => !sameDay(r.at, now.at));
  if (!before) return 'Lần đo đầu tiên';
  /* The difference of the two figures as they are printed. */
  const parsed = (r: { value: number }) => Number(units.figure(key, r.value).replace(',', '.'));
  const diff = Math.round((parsed(now) - parsed(before)) * 100) / 100;
  const from = ' từ ' + shortDate(before.at);
  if (!diff) return 'Không đổi' + from;
  const size = String(Math.abs(diff)).replace('.', ',');
  return `${diff > 0 ? 'Tăng' : 'Giảm'} ${size.includes(',') ? size : size + ',0'} ${units.label(key)}${from}`;
}

function MeasureCard({
  measure: { key, label, toy },
  readings,
  latest,
  units,
  onPress,
}: {
  measure: (typeof MEASURES)[number];
  readings: { at: number; value: number }[];
  latest: Measurement;
  units: ReturnType<typeof measureUnits>;
  onPress: (hasReading: boolean) => void;
}) {
  const c = usePlain();
  const { baby } = useBaby();
  const now = readings[0];
  const verdict = now && baby ? verdictOf(key, baby, now, readings.length) : null;
  const band = verdict && 'band' in verdict ? verdict.band : null;
  const months = now && baby ? Math.max(0, Math.floor(ageOn(baby, now.at).months)) : 0;
  /* A figure from an earlier day is compared at the age it was taken. */
  const sub = !now
    ? 'Thêm số đo'
    : sameDay(now.at, latest.at)
      ? changeText(key, readings, units)
      : `Đo ngày ${shortDate(now.at)}, lúc ${months} tháng`;
  const disc = { weight: c.peach, height: c.lilac, head: c.mint }[key];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[label, now ? units.format(key, now.value) : 'chưa đo', sub, band && `khoảng tham khảo ${units.format(key, band.lo)} đến ${units.format(key, band.hi)}`].filter(Boolean).join(', ')}
      onPress={() => onPress(!!now)}
      style={({ pressed }) => ({ borderRadius: 24, paddingHorizontal: 17, paddingTop: 13, paddingBottom: 14, backgroundColor: c.tile, opacity: pressed ? 0.8 : 1 })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 48, height: 48, marginLeft: -4, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: disc }}>
          {key === 'height' ? <Image accessible={false} source={ART.ruler} style={{ width: 16, height: 41, borderRadius: 3 }} /> : <Picture toy index={toy} size={40} />}
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{label}</Txt>
            <Txt style={{ fontSize: now ? 20 : 16, lineHeight: 26, fontWeight: now ? '700' : '400', color: now ? c.text : c.muted }}>
              {now ? units.format(key, now.value) : 'Chưa đo'}
            </Txt>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Txt style={{ flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600', color: c.teal }}>{sub}</Txt>
            <Ic name="chevron" size={17} color={c.teal} />
          </View>
        </View>
      </View>
      {now && band && <RangeBar value={now.value} band={band} text={v => units.format(key, v)} />}
    </Pressable>
  );
}

const END = 50;
/** The WHO range as the middle of a line, the baby as a dot on it. */
function RangeBar({ value, band, text }: { value: number; band: { lo: number; med: number; hi: number }; text: (n: number) => string }) {
  const c = usePlain();
  const [w, setW] = useState(0);
  const inner = w - END * 2;
  const x = (n: number) => Math.max(8, Math.min(w - 8, END + ((n - band.lo) / (band.hi - band.lo)) * inner));
  const round = (n: number) => Math.round(n * 10) / 10;
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={{ paddingTop: 17 }}>
      <View style={{ height: 18, justifyContent: 'center' }}>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: c.line }} />
        {w > 0 && (
          <>
            <View style={{ position: 'absolute', left: END, right: END, height: 10, borderRadius: 5, opacity: 0.55, backgroundColor: c.teal }} />
            <View style={{ position: 'absolute', left: x(band.med) - 1, width: 2, height: 18, backgroundColor: c.teal }} />
            <View style={{ position: 'absolute', left: x(value) - 9, width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: c.paper, backgroundColor: c.accent }} />
          </>
        )}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 6 }}>
        {[band.lo, band.hi].map(n => (
          <Txt key={n} numberOfLines={1} style={{ width: END * 2, textAlign: 'center', fontSize: 13, fontWeight: '600', color: c.muted }}>
            {text(round(n))}
          </Txt>
        ))}
      </View>
    </View>
  );
}

/* ---------- Biểu đồ lớn lên ---------- */
export function GrowthScreen() {
  const ctx = useApp();
  const logs = useLogs();
  const c = usePlain();
  const { baby, displayName } = useBaby();
  const readings = useReadings();
  const units = measureUnits(ctx.imperial);
  const [key, setKey] = useState<BodyMetric>((MEASURES[ctx.route.item ?? 0] ?? MEASURES[0]).key);
  const [editing, setEditing] = useState<Editing>(null);
  const [asking, setAsking] = useState(false);
  const measure = MEASURES.find(m => m.key === key)!;
  const list = readings(key);
  const now = list[0];
  if (logs.error || !baby)
    return (
      <PlainPage title="Biểu đồ lớn lên">
        <LoadError />
      </PlainPage>
    );
  /* Two readings on one day would draw a cliff; both stay in the list. */
  const drawn: Reading[] = list
    .map(r => ({ ...r, ...ageOn(baby, r.at) }))
    .filter(r => !r.past && r.months >= 0 && r.months <= WHO_MAX_MONTH)
    .map(r => ({ id: r.id, months: r.months, value: r.value, day: 'Đo ngày ' + longDate(r.at) }))
    .reverse();
  const verdict = now && verdictOf(key, baby, now, list.length);
  return (
    <PlainPage title="Biểu đồ lớn lên" gap={12} footer={<MainButton onPress={() => setEditing('new')}>Thêm số đo</MainButton>}>
      <Segmented options={MEASURES.map(m => [m.key, m.label] as const)} value={key} onPick={setKey} />
      {!now ? (
        <View style={{ paddingTop: 60, gap: 14 }}>
          <Art name="measuring" size={140} />
          <Heading size={22} center>
            Chưa có số đo nào
          </Heading>
          <Txt style={{ fontSize: 15, lineHeight: 21, textAlign: 'center', paddingHorizontal: 20, color: c.muted }}>
            Mẹ thêm {measure.label.toLowerCase()} và ngày đo để xem con lớn lên ra sao.
          </Txt>
        </View>
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 3 }}>
            <Heading size={30}>{units.format(key, now.value)}</Heading>
            <Txt style={{ fontSize: 15, fontWeight: '600', color: c.muted }}>{longDate(now.at)}</Txt>
          </View>
          {'band' in verdict! ? (
            <VerdictBox verdict={verdict} measure={measure} at={now.at} units={units} />
          ) : (
            <NoCompare kind={verdict!.kind} onGender={() => setAsking(true)} />
          )}
          <GrowthChart key={key} metric={key} imperial={ctx.imperial} sex={sexOf(baby.gender)} readings={drawn} name={displayName} />
          {isEarly(baby) && sexOf(baby.gender) !== 'unknown' && drawn.length > 0 && (
            <Txt style={{ fontSize: 13, lineHeight: 18, paddingHorizontal: 4, color: c.muted }}>
              Đang tính theo tuổi điều chỉnh từ ngày dự sinh {longDate(+new Date(baby.dueDate + 'T00:00:00'))}.
            </Txt>
          )}
          <View style={{ marginVertical: -8 }}>
            <Link color={c.violet} onPress={() => ctx.go('reader', undefined, WEIGHT_ARTICLE)}>
              Cách đọc biểu đồ
            </Link>
          </View>
          <View style={{ paddingHorizontal: 4 }}>
            <Heading size={19}>Các lần đo</Heading>
          </View>
          <ListCard>
            {list.map(r => (
              <Line
                key={r.id}
                strong
                height={60}
                label={longDate(r.at)}
                value={units.format(key, r.value)}
                accessibilityLabel={`${longDate(r.at)}: ${units.format(key, r.value)}, sửa lần đo`}
                onPress={() => setEditing({ id: r.id, key })}
              />
            ))}
          </ListCard>
        </>
      )}
      <MeasureSheet editing={editing} onClose={() => setEditing(null)} onSaved={() => ctx.toast('Đã lưu số đo.')} />
      <GenderSheet open={asking} onClose={() => setAsking(false)} />
    </PlainPage>
  );
}

function VerdictBox({
  verdict,
  measure,
  at,
  units,
}: {
  verdict: Extract<Verdict, { band: unknown }>;
  measure: (typeof MEASURES)[number];
  at: number;
  units: ReturnType<typeof measureUnits>;
}) {
  const c = usePlain();
  const { baby } = useBaby();
  const { kind, band, percent } = verdict;
  if (kind === 'stale') return <Note tint={c.lilac}>{`Số này đo ngày ${shortDate(at)}. Mẹ đo lại để xem con bây giờ nhé.`}</Note>;
  if (kind === 'first') return <Note>Thêm lần đo sau để thấy con lớn lên ra sao.</Note>;
  const round = (n: number) => Math.round(n * 10) / 10;
  const range = `từ ${units.figure(measure.key, round(band.lo))} đến ${units.format(measure.key, round(band.hi))}`;
  if (kind !== 'in')
    return (
      <Note tint={c.pink}>
        {`${kind === 'low' ? 'Thấp' : 'Cao'} hơn khoảng tham khảo của WHO, ${range}. Mẹ ${measure.key === 'weight' ? 'cân' : 'đo'} lại cho chắc, rồi cho bác sĩ xem biểu đồ này nhé.`}
      </Note>
    );
  return (
    <Note>
      <Txt style={{ fontSize: 15, lineHeight: 21, color: c.text }}>Nằm trong khoảng tham khảo của WHO, {range}.</Txt>
      <Txt style={{ fontSize: 13, lineHeight: 18, fontWeight: '600', color: c.teal }}>
        {measure.more} khoảng {percent} trong 100 {baby!.gender.toLowerCase()} cùng tuổi.
      </Txt>
    </Note>
  );
}

/* ---------- Thêm và sửa ---------- */
const PAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'] as const;

/** A number pad of our own: the comma is always on it, and it never covers
 *  the button. */
function NumberPad({
  label,
  value: value0,
  unit,
  valid,
  mayClear,
  onUse,
}: {
  label: string;
  value: string;
  unit: string;
  valid: (value: string) => boolean;
  /** Emptied, the figure goes back to "not measured". */
  mayClear: boolean;
  onUse: (value: string) => void;
}) {
  const c = usePlain();
  const [value, setValue] = useState(value0);
  /* Typing over an old figure starts a new one instead of adding to it. */
  const fresh = useRef(!!value0);
  const press = (key: string) => {
    const from = fresh.current && key !== 'del' ? '' : value;
    fresh.current = false;
    setValue(pressKey(from, key));
  };
  const done = value.replace(/,$/, '');
  const ok = done ? valid(done) : mayClear && !!value0;
  return (
    <>
      <Txt style={{ fontSize: 17, fontWeight: '600', textAlign: 'center', color: c.text }}>{label}</Txt>
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={value ? value + ' ' + unit : 'Chưa nhập'}
        style={{ minHeight: 64, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: c.mint }}
      >
        <Txt style={{ flex: 1, textAlign: 'right', fontSize: 29, lineHeight: 38, fontWeight: '700', color: c.teal }}>{value}</Txt>
        <View style={{ width: 2, height: 30, borderRadius: 1, backgroundColor: c.teal }} />
        <Txt style={{ flex: 1, paddingLeft: 10, fontSize: 19, fontWeight: '600', color: c.teal }}>{unit}</Txt>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8, paddingVertical: 4 }}>
        {PAD.map(key => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={key === 'del' ? 'Xóa một số' : key === ',' ? 'Dấu phẩy' : key}
            onPress={() => press(key)}
            onLongPress={key === 'del' ? () => setValue('') : undefined}
            style={({ pressed }) => ({
              width: '32%',
              minHeight: 52,
              borderRadius: 26,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: c.tile,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Txt style={{ fontSize: key === 'del' ? 16 : 21, fontWeight: '600', color: c.text }}>{key === 'del' ? 'Xóa' : key}</Txt>
          </Pressable>
        ))}
      </View>
      <MainButton disabled={!ok} onPress={() => onUse(done)}>
        Xong
      </MainButton>
    </>
  );
}

function MeasureSheet({ editing, ...rest }: { editing: Editing; onClose: () => void; onSaved: (at: number) => void }) {
  if (!editing) return null;
  return <MeasureFlow key={editing === 'new' ? 'new' : editing.id + editing.key} editing={editing} {...rest} />;
}

type Step = 'form' | 'date' | 'check' | 'remove' | BodyMetric;

/** "Thêm số đo" and "Sửa lần đo". The pad, the calendar and the questions
 *  are steps inside the same sheet. */
function MeasureFlow({ editing, onClose, onSaved }: { editing: Exclude<Editing, null>; onClose: () => void; onSaved: (at: number) => void }) {
  const ctx = useApp();
  const c = usePlain();
  const logs = useLogs();
  const { baby } = useBaby();
  const units = measureUnits(ctx.imperial);
  /* Kept from the first render: deleting it must not turn this sheet into
     another one on its way out. */
  const [old] = useState(() => (editing === 'new' ? undefined : logs.measurements.find(m => m.id === editing.id)));
  const only = editing === 'new' ? null : editing.key;
  const [first] = useState(() => old?.at ?? Date.now());
  const [day, setDay] = useState(first);
  /** Only what she has touched. Last time's figure is shown pale and never
   *  saved under today's date. */
  const [typed, setTyped] = useState<Partial<Record<BodyMetric, string>>>({});
  const [step, setStep] = useState<Step>('form');
  const [busy, setBusy] = useState(false);
  const form = () => setStep('form');

  const last = (key: BodyMetric) => {
    if (old) return units.figure(key, old[key] ?? 0);
    const entry = logs.latestEntryOf(key);
    return entry ? units.figure(key, entry.value) : '';
  };
  const given = MEASURES.filter(m => typed[m.key] && units.parse(m.key, typed[m.key]!) != null);
  const moved = !sameDay(day, first);
  const canSave = !busy && (only ? given.length > 0 || moved : given.length > 0);
  const odd = given
    .map(m => ({ key: m.key, value: units.parse(m.key, typed[m.key]!)!, odd: oddMeasure(m.key, units.parse(m.key, typed[m.key]!)!) }))
    .find(m => m.odd);

  /** The chosen day with a time of day of its own, so that two readings on
   *  one day keep their order. */
  const instant = () => {
    if (old && !moved) return old.at;
    const clock = new Date(old?.at ?? Date.now());
    const d = new Date(day);
    d.setHours(clock.getHours(), clock.getMinutes(), clock.getSeconds());
    return Math.min(+d, Date.now());
  };

  async function save(): Promise<boolean> {
    setBusy(true);
    const at = instant();
    const values = Object.fromEntries(given.map(m => [m.key, units.parse(m.key, typed[m.key]!)]));
    try {
      if (!old || !only) await logs.addMeasurement({ ...values, at });
      else if (!moved) await logs.updateMeasurement(old.id, values);
      else if (MEASURES.some(m => m.key !== only && old[m.key] != null)) {
        /* The other figures of that day stay on that day. */
        await logs.addMeasurement({ [only]: old[only], ...values, at });
        await logs.updateMeasurement(old.id, { [only]: undefined });
      } else await logs.updateMeasurement(old.id, { ...values, at });
      return true;
    } catch {
      setBusy(false);
      form();
      ctx.toast('Chưa lưu được số đo. Mẹ thử lại nhé.');
      return false;
    }
  }

  async function remove(): Promise<boolean> {
    setBusy(true);
    try {
      if (MEASURES.some(m => m.key !== only && old?.[m.key] != null)) await logs.updateMeasurement(old!.id, { [only!]: undefined });
      else await logs.removeMeasurement(old!.id);
      return true;
    } catch {
      setBusy(false);
      ctx.toast('Chưa xóa được. Mẹ thử lại nhé.');
      return false;
    }
  }

  const label = (key: BodyMetric) => MEASURES.find(m => m.key === key)!.label;
  const nudge = (key: BodyMetric, sign: 1 | -1) => {
    const from = typed[key] ?? last(key);
    if (!from) return setStep(key);
    const next = Number(from.replace(',', '.')) + sign * units.step(key);
    if (next <= 0) return;
    const text = String(Math.round(next * 100) / 100).replace('.', ',');
    const shown = text.includes(',') ? text : text + ',0';
    setTyped(t => ({ ...t, [key]: shown === last(key) ? undefined : shown }));
  };

  /* A saved figure can be a long one: 9,65 or 104,5. */
  const oldCard = (tint: string, live: boolean) => (
    <View style={{ borderRadius: 21, backgroundColor: tint, paddingHorizontal: 15, paddingVertical: 4 }}>
      <Pressable
        disabled={!live}
        accessibilityRole={live ? 'button' : undefined}
        accessibilityLabel={live ? `Ngày đo ${longDate(day)}, đổi ngày` : undefined}
        onPress={() => setStep('date')}
        style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{label(only!)}</Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Txt style={{ fontSize: 15, color: c.muted }}>{longDate(day)}</Txt>
          {live && <Ic name="cal" size={17} color={c.teal} />}
        </View>
      </Pressable>
      <Pressable
        disabled={!live}
        accessibilityRole={live ? 'button' : undefined}
        onPress={() => setStep(only!)}
        style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 8 }}
      >
        <Txt style={{ flex: 1, fontSize: 25, lineHeight: 32, fontWeight: '700', color: c.text }}>
          {typed[only!] ?? last(only!)} {units.label(only!)}
        </Txt>
        {live && (
          <>
            <Txt style={{ fontSize: 15, fontWeight: '600', color: c.teal }}>Sửa số đo</Txt>
            <Ic name="chevron" size={18} color={c.teal} />
          </>
        )}
      </Pressable>
    </View>
  );

  const pad = MEASURES.find(m => m.key === step);
  return (
    <Sheet
      plain
      open
      onClose={onClose}
      onBack={step === 'form' ? undefined : form}
      guard={!busy && (moved || Object.values(typed).some(Boolean))}
      title={
        pad ? 'Nhập số đo' : { form: only ? 'Sửa lần đo' : 'Thêm số đo', date: 'Ngày đo', check: 'Mẹ kiểm tra lại nhé', remove: 'Xóa lần đo này?' }[step as 'form']
      }
    >
      {close => {
        const finish = () => void save().then(ok => ok && close(() => onSaved(instant())));
        if (pad)
          return (
            <NumberPad
              key={pad.key}
              label={pad.label}
              value={typed[pad.key] ?? (only ? last(pad.key) : '')}
              unit={units.label(pad.key)}
              valid={v => units.parse(pad.key, v) != null}
              mayClear={!only}
              onUse={v => {
                setTyped(t => ({ ...t, [pad.key]: v || undefined }));
                form();
              }}
            />
          );
        if (step === 'date')
          return (
            <>
              <MonthGrid
                value={new Date(day)}
                min={baby?.dob ? new Date(baby.dob + 'T00:00:00') : undefined}
                max={new Date()}
                onPick={d => {
                  setDay(+d);
                  form();
                }}
              />
              <Link
                onPress={() => {
                  setDay(Date.now());
                  form();
                }}
              >
                Hôm nay
              </Link>
            </>
          );
        if (step === 'remove')
          return (
            <>
              {oldCard(c.pink, false)}
              <View style={{ height: 8 }} />
              <MainButton tone="teal" onPress={form}>
                Giữ lại
              </MainButton>
              <Link onPress={() => !busy && void remove().then(ok => ok && close(() => ctx.toast(`Đã xóa ${label(only!).toLowerCase()} ngày ${longDate(first)}.`)))}>
                Xóa lần đo
              </Link>
            </>
          );
        if (step === 'check')
          return (
            <>
              <Txt style={{ fontSize: 16, lineHeight: 23, color: c.text }}>
                {odd?.odd?.meant != null
                  ? `Mẹ muốn nhập ${units.format(odd.key, odd.odd.meant)} hay ${units.format(odd.key, odd.value)}? Kiểm tra dấu phẩy trước khi lưu nhé.`
                  : 'Số này khác thường. Mẹ kiểm tra lại trước khi lưu nhé.'}
              </Txt>
              <Note tint={c.pink}>
                {given.map(m => (
                  <View key={m.key} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                    <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{m.label}</Txt>
                    <Txt style={{ fontSize: 17, fontWeight: '700', color: c.text }}>
                      {typed[m.key]} {units.label(m.key)}
                    </Txt>
                  </View>
                ))}
              </Note>
              <MainButton tone="teal" onPress={() => setStep(odd?.key ?? 'form')}>
                Sửa lại
              </MainButton>
              <Link color={c.teal} onPress={() => !busy && finish()}>
                Số đo đúng, lưu
              </Link>
            </>
          );
        const submit = (
          <MainButton disabled={!canSave} onPress={() => (odd ? setStep('check') : finish())}>
            {busy ? 'Đang lưu…' : only ? 'Lưu thay đổi' : 'Lưu số đo'}
          </MainButton>
        );
        if (only)
          return (
            <>
              {oldCard(c.mint, true)}
              <Txt style={{ fontSize: 14, lineHeight: 20, textAlign: 'center', paddingBottom: 14, color: c.muted }}>Chạm vào số để nhập lại.</Txt>
              {submit}
              <Link onPress={() => setStep('remove')}>Xóa lần đo</Link>
            </>
          );
        return (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={'Ngày đo ' + longDate(day)}
              onPress={() => setStep('date')}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 14,
                minHeight: 56,
                borderRadius: 20,
                paddingHorizontal: 15,
                backgroundColor: c.lilac,
                opacity: pressed ? 0.75 : 1,
              })}
            >
              <Ic name="cal" size={22} color={c.violet} />
              <Txt style={{ flex: 1, fontSize: 15, fontWeight: '600', color: c.text }}>Ngày đo</Txt>
              <Txt style={{ fontSize: 16, fontWeight: '600', color: c.violet }}>{longDate(day)}</Txt>
              <Ic name="chevron" size={18} color={c.violet} />
            </Pressable>
            {MEASURES.map(m => {
              const value = typed[m.key];
              const before = last(m.key);
              const unit = units.label(m.key);
              return (
                <View key={m.key} style={{ gap: 8, paddingTop: 4 }}>
                  <View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <Txt style={{ fontSize: 17, fontWeight: '600', color: c.text }}>{m.label}</Txt>
                      {!!before && (
                        <Txt style={{ fontSize: 14, color: c.muted }}>
                          Lần trước {before} {unit}
                        </Txt>
                      )}
                    </View>
                    {m.key === 'height' && <Txt style={{ fontSize: 14, lineHeight: 20, color: c.muted }}>Đo khi bé nằm thẳng</Txt>}
                  </View>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <StepButton width={56} sign={-1} label={`Bớt ${m.label.toLowerCase()}`} onPress={() => nudge(m.key, -1)} />
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${m.label}, ${value ? value + ' ' + unit : 'chưa nhập'}`}
                      onPress={() => setStep(m.key)}
                      style={({ pressed }) => ({
                        flex: 1,
                        minHeight: 54,
                        borderRadius: 18,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 9,
                        backgroundColor: value ? c.mint : c.tile,
                        opacity: pressed ? 0.75 : 1,
                      })}
                    >
                      <Txt style={{ flex: 3, textAlign: 'right', fontSize: 23, lineHeight: 30, fontWeight: '600', color: value ? c.text : c.muted, opacity: value ? 1 : 0.55 }}>
                        {value ?? before}
                      </Txt>
                      <Txt style={{ flex: 2, fontSize: 16, fontWeight: '600', color: value ? c.teal : c.muted }}>{unit}</Txt>
                    </Pressable>
                    <StepButton width={56} sign={1} label={`Thêm ${m.label.toLowerCase()}`} onPress={() => nudge(m.key, 1)} />
                  </View>
                </View>
              );
            })}
            <Txt style={{ fontSize: 14, lineHeight: 20, textAlign: 'center', color: c.muted }}>Chỉ lưu những số mẹ đã thay đổi.</Txt>
            {submit}
          </>
        );
      }}
    </Sheet>
  );
}
