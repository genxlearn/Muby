/* Số đo của bé: the overview, one measure over time, and adding or correcting
   a measurement. */
import React, { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ic } from '../components';
import { Sheet } from '../components/Sheet';
import {
  Action,
  Art,
  BigText,
  Copy,
  Heading,
  HeroArt,
  Link,
  Picture,
  Row,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { library } from '../data/library';
import { parseDobInput } from '../data/leapEngine';
import { BodyMetric, measureUnits, oddMeasure, pressKey } from '../data/measureUnits';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Measurement, useLogs } from '../state/LogContext';
import { Txt } from '../theme/Txt';
import { DateSheet } from './babyFields';

const MEASURES: { key: BodyMetric; label: string; toy: number }[] = [
  { key: 'weight', label: 'Cân nặng', toy: 6 },
  { key: 'height', label: 'Chiều cao', toy: 7 },
  { key: 'head', label: 'Vòng đầu', toy: 7 },
];

const two = (n: number) => String(n).padStart(2, '0');
const dateOf = (at: number) => {
  const d = new Date(at);
  return `${two(d.getDate())}/${two(d.getMonth() + 1)}`;
};
const fullDate = (d: Date) => `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;

function LoadError() {
  const logs = useLogs();
  return (
    <>
      <Copy center>Chưa đọc được số đo trên máy.</Copy>
      <Action tone="teal" onPress={logs.reload}>
        Thử tải lại số đo
      </Action>
    </>
  );
}

export function MeasuresOverview() {
  const ctx = useApp();
  const logs = useLogs();
  const c = useWonder();
  const { displayName } = useBaby();
  const units = measureUnits(ctx.imperial);
  const latest = logs.latestMeasurement;
  return (
    <WonderPage
      title="Số đo của bé"
      sky={['#D0EBDA', '#F3F3D3']}
      hero={
        <View style={{ flexDirection: 'row', alignItems: 'center', height: 138, paddingHorizontal: 4 }}>
          <View style={{ flex: 1, gap: 8 }}>
            <Heading>{displayName}</Heading>
            <Copy small color={c.teal}>
              {latest ? 'Lần đo ngày ' + dateOf(latest.at) : 'Chưa có lần đo nào'}
            </Copy>
          </View>
          <View style={{ paddingRight: 10 }}>
            <Art name="measuring" size={140} disc />
          </View>
        </View>
      }
      inset={36}
      gap={16}
      footer={
        logs.error ? undefined : (
          <Action tone="teal" icon="plus" onPress={() => ctx.go('measure')}>
            Thêm số đo
          </Action>
        )
      }
    >
      {logs.error ? (
        <LoadError />
      ) : (
        <>
          {MEASURES.map(({ key, label, toy }, i) => {
            const entry = logs.latestEntryOf(key);
            const value = entry ? units.format(key, entry.value) : 'Chưa đo';
            return (
              <Row
                key={key}
                icon="ruler"
                tone="red"
                art={i < 2 ? <Picture toy index={toy} size={46} /> : undefined}
                title={label}
                sub={entry && latest?.at !== entry.at ? value + ' · ' + dateOf(entry.at) : value}
                onPress={() => ctx.go('chart', undefined, i)}
              />
            );
          })}
          <View style={{ height: 12 }} />
          <Row
            icon="book"
            tint={c.lilac}
            iconBg={c.card}
            subColor={c.violet}
            title="Cách đọc biểu đồ"
            sub="Xem bài trong Thư viện"
            onPress={() => ctx.go('reader', undefined, library.findIndex(a => a.topic === 'Lớn khôn'))}
          />
        </>
      )}
    </WonderPage>
  );
}

const BAR = 100;

/** One measure: the latest figure, and the last four as columns. */
export function GrowthScreen() {
  const ctx = useApp();
  const logs = useLogs();
  const c = useWonder();
  const { inlineName } = useBaby();
  const units = measureUnits(ctx.imperial);
  const { key, label, toy } = MEASURES[ctx.route.item ?? 0] ?? MEASURES[0];
  const all = logs.measurements.filter((m): m is Measurement & Record<typeof key, number> => m[key] != null);
  const bars = all.slice(0, 4).reverse();
  const older = all.slice(4);
  const values = bars.map(m => m[key]);
  const low = Math.min(...values);
  const spread = Math.max(...values) - low;
  const edit = (m: Measurement) => ctx.go('measure', undefined, undefined, m.id);
  return (
    <WonderPage
      title={label}
      sky={['#D0E9DF', '#F3F3D8']}
      hero={<HeroArt toy={toy} />}
      inset={34}
      gap={12}
      footer={
        logs.error ? undefined : (
          <Action tone="teal" icon="plus" onPress={() => ctx.go('measure')}>
            Thêm số đo
          </Action>
        )
      }
    >
      {logs.error ? (
        <LoadError />
      ) : !all.length ? (
        <>
          <Heading center>Chưa có số đo nào</Heading>
          <Copy center>
            Mẹ thêm {label.toLowerCase()} và ngày đo để xem {inlineName} lớn lên ra sao.
          </Copy>
        </>
      ) : (
        <>
          <BigText size={38} color={c.teal}>
            {units.format(key, all[0][key])}
          </BigText>
          <Copy center small color={c.muted}>
            Lần đo gần nhất · {dateOf(all[0].at)}
          </Copy>
          <View style={{ marginTop: 22, padding: 20, borderRadius: 24, backgroundColor: c.mint, gap: 18 }}>
            <Txt style={{ fontSize: 16, fontWeight: '700', color: c.teal }}>Các lần đo</Txt>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end' }}>
              {bars.map((m, i) => {
                const last = i === bars.length - 1;
                /* The columns compare the four readings with each other, so
                   the shortest still stands at half height. */
                const height = spread ? BAR * (0.5 + 0.5 * ((m[key] - low) / spread)) : BAR;
                const value = units.format(key, m[key]);
                return (
                  <Pressable
                    key={m.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${dateOf(m.at)}: ${value}, sửa lần đo`}
                    onPress={() => edit(m)}
                    style={({ pressed }) => ({ alignItems: 'center', gap: 8, minWidth: 58, opacity: pressed ? 0.6 : 1 })}
                  >
                    <Txt style={{ fontSize: 15, fontWeight: '600', color: c.teal }}>{value.split(' ')[0]}</Txt>
                    <View
                      style={{
                        width: 40,
                        height,
                        borderRadius: 9,
                        backgroundColor: c.dark ? (last ? '#96E2CF' : '#3F7469') : last ? '#23665C' : '#A9D5C4',
                      }}
                    />
                    <Txt style={{ fontSize: 13, color: c.teal }}>{dateOf(m.at)}</Txt>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <Copy center small color={c.muted}>
            Chạm vào một cột để sửa hoặc xóa lần đo.
          </Copy>
          {older.length > 0 && (
            <View style={{ gap: 4, paddingHorizontal: 6, paddingTop: 12 }}>
              <Heading size={20}>Các lần đo trước</Heading>
              {older.map(m => (
                <Pressable
                  key={m.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${fullDate(new Date(m.at))}: ${units.format(key, m[key])}, sửa lần đo`}
                  onPress={() => edit(m)}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    gap: 10,
                    minHeight: 44,
                    alignItems: 'center',
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <Txt style={{ flex: 1, fontSize: 15, color: c.muted }}>{fullDate(new Date(m.at))}</Txt>
                  <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{units.format(key, m[key])}</Txt>
                  <Ic name="chevron" size={16} color={c.muted} />
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </WonderPage>
  );
}

const PAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'] as const;

/** A number pad of our own: the comma is always on it, and it never covers
 *  the button. */
function NumberPad({
  value: value0,
  unit,
  valid,
  onUse,
}: {
  value: string;
  unit: string;
  valid: (value: string) => boolean;
  onUse: (value: string) => void;
}) {
  const c = useWonder();
  const [value, setValue] = useState(value0);
  /* Typing over an old figure starts a new one instead of adding to it. */
  const fresh = useRef(!!value0);
  const press = (key: string) => {
    const from = fresh.current && key !== 'del' ? '' : value;
    fresh.current = false;
    setValue(pressKey(from, key));
  };
  const done = value.replace(/,$/, '');
  /* Emptied on purpose: this measure was not taken that day. */
  const ok = done ? valid(done) : !!value0;
  return (
    <>
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={value ? value + ' ' + unit : 'Chưa nhập'}
        style={{
          minHeight: 76,
          borderRadius: 22,
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'center',
          paddingVertical: 14,
          gap: 14,
          backgroundColor: c.mint,
        }}
      >
        <Txt style={{ fontSize: 36, lineHeight: 46, fontWeight: '700', color: c.teal, opacity: value ? 1 : 0.35 }}>
          {value || '0'}
        </Txt>
        <Txt style={{ fontSize: 20, fontWeight: '600', color: c.teal }}>{unit}</Txt>
      </View>
      <Copy center small color={c.muted}>
        Dùng dấu phẩy để nhập phần lẻ.
      </Copy>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }}>
        {PAD.map(key => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={key === 'del' ? 'Xóa một số' : key === ',' ? 'Dấu phẩy' : key}
            onPress={() => press(key)}
            onLongPress={key === 'del' ? () => setValue('') : undefined}
            style={({ pressed }) => ({
              width: '32%',
              minHeight: 56,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: c.tile,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <Txt
              style={{
                fontSize: key === 'del' ? 17 : 22,
                fontWeight: '600',
                color: key === 'del' ? c.accent : c.text,
              }}
            >
              {key === 'del' ? 'Xóa' : key}
            </Txt>
          </Pressable>
        ))}
      </View>
      <Action tone="teal" disabled={!ok} onPress={() => onUse(done)}>
        Dùng số này
      </Action>
    </>
  );
}

/** "Thêm số đo", and "Sửa lần đo" when opened with the id of one. */
export function MeasureScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { baby } = useBaby();
  const logs = useLogs();
  const units = measureUnits(ctx.imperial);
  /* Kept from the first render: deleting it must not turn this page into
     "Thêm số đo" on its way out. */
  const [editing] = useState(() => logs.measurements.find(m => m.id === ctx.route.logId));
  const [before] = useState(() => {
    const text = (key: BodyMetric) =>
      editing?.[key] == null ? '' : units.format(key, editing[key]).split(' ')[0];
    return { weight: text('weight'), height: text('height'), head: text('head') };
  });
  const [values, setValues] = useState<Record<BodyMetric, string>>(before);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  /** Over the page: the pad for one measure, the check, or the question. */
  const [sheet, setSheet] = useState<BodyMetric | 'check' | 'remove' | null>(null);
  const [firstDate] = useState(() => fullDate(new Date(editing?.at ?? Date.now())));
  const [date, setDate] = useState(firstDate);
  const iso = parseDobInput(date);
  /* An untouched figure keeps what is stored: in pounds and inches the text
     on screen is rounded. */
  const metric = (key: BodyMetric) =>
    editing && values[key] === before[key] ? editing[key] : units.parse(key, values[key]);
  const given = MEASURES.filter(m => metric(m.key) != null);
  const canSave = !!iso && !busy && given.length > 0;
  /* What she has already confirmed once is not asked again. */
  const odd = given
    .filter(m => values[m.key] !== before[m.key])
    .map(m => ({ key: m.key, value: metric(m.key)!, odd: oddMeasure(m.key, metric(m.key)!) }))
    .find(m => m.odd);
  const pad = MEASURES.find(m => m.key === sheet);

  async function save() {
    if (!canSave) return;
    setBusy(true);
    try {
      const clock = new Date(editing?.at ?? Date.now());
      const at = new Date(iso + 'T00:00:00');
      at.setHours(clock.getHours(), clock.getMinutes(), clock.getSeconds());
      const next = { weight: metric('weight'), height: metric('height'), head: metric('head'), at: at.getTime() };
      if (editing) await logs.updateMeasurement(editing.id, date === firstDate ? { ...next, at: editing.at } : next);
      else await logs.addMeasurement(next);
      ctx.back();
      ctx.toast(editing ? 'Đã sửa số đo.' : 'Đã lưu số đo mới.');
    } catch {
      setBusy(false);
      ctx.toast('Chưa lưu được số đo. Mẹ thử lại nhé.');
    }
  }

  async function remove() {
    if (!editing || busy) return;
    setBusy(true);
    try {
      await logs.removeMeasurement(editing.id);
      ctx.back();
      ctx.toast('Đã xóa lần đo ngày ' + firstDate + '.');
    } catch {
      setBusy(false);
      ctx.toast('Chưa xóa được. Mẹ thử lại nhé.');
    }
  }

  const stored = MEASURES.filter(m => editing?.[m.key] != null).length;
  const rust = c.dark ? '#FFB98F' : '#973F25';
  return (
    <WonderPage
      title={editing ? 'Sửa lần đo' : 'Thêm số đo'}
      sky={['#D7F1E8', '#FCF1CD']}
      hero={<HeroArt toy={6} />}
      inset={20}
      gap={16}
      footer={
        <>
          {editing && <Link onPress={() => setSheet('remove')}>Xóa lần đo này</Link>}
          <Action tone="teal" icon="check" disabled={!canSave} onPress={() => (odd ? setSheet('check') : void save())}>
            {busy ? 'Đang lưu…' : 'Lưu số đo'}
          </Action>
        </>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 14 }}>
        <Txt style={{ fontSize: 17, fontWeight: '600', color: c.text }}>Ngày đo</Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Ngày đo ' + date}
          onPress={() => setPicking(true)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
            minHeight: 48,
            borderRadius: 24,
            paddingHorizontal: 22,
            backgroundColor: c.mint,
            opacity: pressed ? 0.75 : 1,
          })}
        >
          <Ic name="cal" size={18} color={c.teal} />
          <Txt style={{ fontSize: 16, fontWeight: '600', color: c.teal }}>{date}</Txt>
        </Pressable>
      </View>
      {MEASURES.map(({ key, label, toy }) => {
        const value = values[key];
        return (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${value ? value + ' ' + units.label(key) : 'chưa nhập'}`}
            onPress={() => setSheet(key)}
            style={({ pressed }) => ({
              minHeight: 82,
              borderRadius: 24,
              backgroundColor: c.tile,
              paddingHorizontal: 14,
              paddingVertical: 8,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Picture toy index={toy} size={56} />
            <Txt style={{ flex: 1, fontSize: 16, fontWeight: '600', color: c.text }}>{label}</Txt>
            {/* Never last time's figure: saved untouched it would log an old
                weight under today's date. */}
            <Txt style={{ fontSize: value ? 19 : 16, fontWeight: value ? '700' : '500', color: value ? c.teal : c.muted }}>
              {value ? value + ' ' + units.label(key) : 'Nhập'}
            </Txt>
            <Ic name="chevron" size={16} color={value ? c.teal : c.muted} />
          </Pressable>
        );
      })}
      <DateSheet
        open={picking}
        kind="measure"
        value={date}
        min={baby?.dob ? new Date(baby.dob + 'T00:00:00') : undefined}
        max={new Date()}
        onClose={() => setPicking(false)}
        onPick={setDate}
      />
      <Sheet
        open={!!sheet}
        onClose={() => setSheet(null)}
        title={pad ? pad.label : sheet === 'remove' ? 'Xóa lần đo này?' : 'Mẹ kiểm tra lại số đo nhé'}
      >
        {close =>
          pad ? (
            <NumberPad
              key={pad.key}
              value={values[pad.key]}
              unit={units.label(pad.key)}
              valid={v => units.parse(pad.key, v) != null}
              onUse={v => close(() => setValues(old => ({ ...old, [pad.key]: v })))}
            />
          ) : sheet === 'remove' ? (
            <>
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>Ngày đo</Txt>
                  <Txt style={{ fontSize: 16, fontWeight: '700', color: c.text }}>{firstDate}</Txt>
                </View>
                <Copy small color={c.muted}>
                  {['', 'Số đo', 'Cả hai số đo', 'Cả ba số đo'][stored]} của ngày này sẽ bị xóa.
                </Copy>
              </View>
              <Action tone="teal" onPress={() => close()}>
                Giữ lại
              </Action>
              <Link onPress={() => close(() => void remove())}>Xóa lần đo</Link>
            </>
          ) : (
            <>
              <Copy color={c.text}>
                {odd?.odd?.meant != null
                  ? `Mẹ muốn nhập ${units.format(odd.key, odd.odd.meant)} hay ${units.format(odd.key, odd.value)}? Kiểm tra dấu phẩy trước khi lưu nhé.`
                  : 'Số này khác thường. Mẹ kiểm tra lại trước khi lưu nhé.'}
              </Copy>
              <View style={{ borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14, gap: 14, backgroundColor: c.dark ? c.pink : '#FFE9E0' }}>
                {given.map(({ key, label }) => (
                  <View key={key} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Txt style={{ fontSize: 16, fontWeight: '600', color: rust }}>{label}</Txt>
                    <Txt style={{ fontSize: 17, fontWeight: '700', color: rust }}>{units.format(key, metric(key)!)}</Txt>
                  </View>
                ))}
              </View>
              <Action tone="teal" onPress={() => setSheet(odd?.key ?? null)}>
                Sửa lại
              </Action>
              <Link color={c.teal} onPress={() => close(() => void save())}>
                Số đo đúng, lưu
              </Link>
            </>
          )
        }
      </Sheet>
    </WonderPage>
  );
}
