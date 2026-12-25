/* Số đo của bé: the overview, one measure over time, and adding a new one. */
import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, TextInput, View } from 'react-native';
import { Ic } from '../components';
import {
  Action,
  BigText,
  Copy,
  Heading,
  HeroArt,
  Picture,
  Row,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { library } from '../data/library';
import { parseDobInput } from '../data/leapEngine';
import { BodyMetric, measureUnits } from '../data/measureUnits';
import { Bong } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Measurement, useLogs } from '../state/LogContext';
import { Txt } from '../theme/Txt';
import { fontFamily } from '../theme/tokens';
import { DatePage } from './babyFields';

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
          <View style={{ paddingRight: 22 }}>
            <Bong size={122} emotion="happy" onesie="orange" />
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
            <Txt style={{ fontSize: 16, fontWeight: '700', color: c.teal }}>{bars.length} lần đo gần nhất</Txt>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end' }}>
              {bars.map((m, i) => {
                const last = i === bars.length - 1;
                /* The columns compare the four readings with each other, so
                   the shortest still stands at half height. */
                const height = spread ? BAR * (0.5 + 0.5 * ((m[key] - low) / spread)) : BAR;
                const value = units.format(key, m[key]);
                return (
                  <View
                    key={m.id}
                    accessible
                    accessibilityLabel={`${dateOf(m.at)}: ${value}`}
                    style={{ alignItems: 'center', gap: 8, minWidth: 58 }}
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
                  </View>
                );
              })}
            </View>
          </View>
          {older.length > 0 && (
            <View style={{ gap: 4, paddingHorizontal: 6, paddingTop: 12 }}>
              <Heading size={20}>Các lần đo trước</Heading>
              {older.map(m => (
                <View key={m.id} style={{ flexDirection: 'row', minHeight: 40, alignItems: 'center' }}>
                  <Txt style={{ flex: 1, fontSize: 15, color: c.muted }}>{fullDate(new Date(m.at))}</Txt>
                  <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{units.format(key, m[key])}</Txt>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </WonderPage>
  );
}

export function MeasureScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { baby } = useBaby();
  const logs = useLogs();
  const units = measureUnits(ctx.imperial);
  const inputs = useRef<Partial<Record<BodyMetric, TextInput | null>>>({});
  const [values, setValues] = useState<Record<BodyMetric, string>>({ weight: '', height: '', head: '' });
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    const show = Keyboard.addListener('keyboardWillShow', () => setTyping(true));
    const hide = Keyboard.addListener('keyboardWillHide', () => setTyping(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const [date, setDate] = useState(() => fullDate(new Date()));
  const iso = parseDobInput(date);
  const parsed = (key: BodyMetric) => units.parse(key, values[key]);
  const wrong = (key: BodyMetric) => !!values[key] && parsed(key) == null;
  const canSave =
    !!iso && !busy && MEASURES.some(m => parsed(m.key) != null) && !MEASURES.some(m => wrong(m.key));

  if (picking)
    return (
      <DatePage
        kind="measure"
        value={date}
        min={baby?.dob ? new Date(baby.dob + 'T00:00:00') : undefined}
        max={new Date()}
        onBack={() => setPicking(false)}
        onPick={v => {
          setDate(v);
          setPicking(false);
        }}
      />
    );

  async function save() {
    if (!canSave) return;
    setBusy(true);
    try {
      const now = new Date();
      const at = new Date(iso + 'T00:00:00');
      at.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
      await logs.addMeasurement({
        weight: parsed('weight'),
        height: parsed('height'),
        head: parsed('head'),
        at: at.getTime(),
      });
      ctx.back();
      ctx.toast('Đã lưu số đo mới.');
    } catch {
      setBusy(false);
      ctx.toast('Chưa lưu được số đo. Mẹ thử lại nhé.');
    }
  }

  return (
    <View style={{ flex: 1 }}>
    <WonderPage
      title="Thêm số đo"
      sky={['#D7F1E8', '#FCF1CD']}
      hero={<HeroArt toy={6} />}
      inset={20}
      gap={16}
      footer={
        <Action tone="teal" icon="check" disabled={!canSave} onPress={() => void save()}>
          {busy ? 'Đang lưu…' : 'Lưu số đo'}
        </Action>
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
        const previous = logs.latestEntryOf(key);
        return (
          <Pressable
            key={key}
            accessible={false}
            onPress={() => inputs.current[key]?.focus()}
            style={{
              minHeight: 82,
              borderRadius: 22,
              backgroundColor: c.tile,
              paddingHorizontal: 14,
              paddingVertical: 8,
              justifyContent: 'center',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Picture toy index={toy} size={50} />
              <Txt style={{ flex: 1, fontSize: 16, fontWeight: '600', color: c.text }}>{label}</Txt>
              <TextInput
                ref={r => {
                  inputs.current[key] = r;
                }}
                accessibilityLabel={label + ', ' + units.label(key)}
                keyboardType="decimal-pad"
                value={values[key]}
                onChangeText={v => setValues(old => ({ ...old, [key]: v }))}
                /* Last time's figure as a grey hint, never as a value: saved
                   untouched it would log an old weight under today's date. */
                placeholder={previous ? units.format(key, previous.value).split(' ')[0] : 'Nhập'}
                placeholderTextColor={c.dark ? '#8F7F87' : '#A89A9A'}
                maxLength={6}
                style={{
                  minWidth: 76,
                  minHeight: 48,
                  textAlign: 'right',
                  fontSize: 19,
                  color: c.teal,
                  fontFamily: fontFamily(700),
                }}
              />
              <Txt style={{ fontSize: 17, fontWeight: '700', color: c.teal }}>{units.label(key)}</Txt>
              <Ic name="chevron" size={16} color={c.teal} />
            </View>
            {wrong(key) && (
              <Txt accessibilityRole="alert" style={{ fontSize: 13, lineHeight: 19, color: c.accent }}>
                Nhập số lớn hơn 0, tối đa 2 chữ số sau dấu phẩy.
              </Txt>
            )}
          </Pressable>
        );
      })}
    </WonderPage>
      {/* The number pad has no return key and covers the save button. Up here
          it never sits on the field she is filling in. */}
      {typing && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xong, đóng bàn phím"
          onPress={() => Keyboard.dismiss()}
          style={{
            position: 'absolute',
            right: 18,
            top: 4,
            minHeight: 48,
            borderRadius: 24,
            paddingHorizontal: 26,
            justifyContent: 'center',
            backgroundColor: '#216257',
          }}
        >
          <Txt style={{ fontSize: 16, fontWeight: '700', color: '#FFFFFF' }}>Xong</Txt>
        </Pressable>
      )}
    </View>
  );
}
