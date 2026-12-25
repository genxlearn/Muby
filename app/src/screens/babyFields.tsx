/* The baby's own details: the boxes on "Thông tin của bé" and "Sửa hồ sơ",
   and the pages they open. Shared so that first launch and Cài đặt cannot
   ask for the same date in two different ways. */
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ic } from '../components';
import type { IconName } from '../components/Icon';
import { Action, Copy, Heading, HeroBong, Link, SoftButton, useWonder, WonderPage } from '../components/Wonder';
import { WEEKDAYS } from '../data/logText';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { fontFamily } from '../theme/tokens';

export const FORM_SKY = ['#FFDCCF', '#FFF0DC'] as const;

/* ---------- One box ---------- */
export function FieldBox({
  label,
  value,
  placeholder,
  icon,
  error,
  onPress,
  children,
}: {
  label: string;
  value?: string;
  placeholder?: string;
  icon: IconName;
  error?: string;
  /** Opens the page where this is chosen. */
  onPress?: () => void;
  /** A real text input, on the page itself. */
  children?: React.ReactNode;
}) {
  const c = useWonder();
  const { colors } = useTheme();
  const box = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        minHeight: 56,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: error ? colors.danger : c.dark ? '#5C4852' : '#F1DFCF',
        backgroundColor: c.paper,
        paddingHorizontal: 16,
      }}
    >
      {children ?? (
        <Txt style={{ flex: 1, fontSize: 16, color: value ? c.text : c.muted }}>{value || placeholder}</Txt>
      )}
      <Ic name={icon} size={20} color={c.muted} />
    </View>
  );
  return (
    <View style={{ gap: 8 }}>
      <Txt style={{ fontSize: 14, fontWeight: '600', color: c.text }}>{label}</Txt>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityValue={{ text: value || placeholder || '' }}
          onPress={onPress}
        >
          {box}
        </Pressable>
      ) : (
        box
      )}
      {error ? (
        <Txt accessibilityRole="alert" style={{ fontSize: 13, lineHeight: 19, color: colors.danger }}>
          {error}
        </Txt>
      ) : null}
    </View>
  );
}

function useInputStyle() {
  const c = useWonder();
  return { flex: 1, fontSize: 16.5, color: c.text, fontFamily: fontFamily(400), paddingVertical: 0, minHeight: 50 };
}

/** Pale pink pills, three to a row: gender, months, years. */
export function PinkPills({
  options,
  value,
  onPick,
  isOff,
}: {
  options: readonly string[];
  value?: string;
  onPick: (value: string, index: number) => void;
  isOff?: (index: number) => boolean;
}) {
  const c = useWonder();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
      {options.map((o, i) => {
        const on = o === value;
        const off = !!isOff?.(i);
        return (
          <Pressable
            key={o}
            disabled={off}
            accessibilityRole="button"
            accessibilityState={{ selected: on, disabled: off }}
            onPress={() => onPick(o, i)}
            style={({ pressed }) => ({
              flexBasis: '30%',
              flexGrow: 1,
              minHeight: 48,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? '#B63746' : c.dark ? c.pink : '#FFEFE9',
              opacity: off ? 0.4 : pressed ? 0.75 : 1,
            })}
          >
            <Txt style={{ fontSize: 15, fontWeight: '600', color: on ? '#FFFFFF' : c.brown }}>{o}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Due dates realistically sit within a few weeks of the birth date. */
export const DUE_WINDOW = 120 * 86400000;
/** Changing the birth date can leave an old due date far behind it. */
export const dueProblem = (dobIso: string | null, dueIso: string | null) =>
  dobIso && dueIso && Math.abs(new Date(dueIso).getTime() - new Date(dobIso).getTime()) > DUE_WINDOW
    ? 'Ngày dự sinh cách ngày sinh hơn 120 ngày. Mẹ kiểm tra lại cả hai ngày nhé.'
    : '';

export const GENDERS = ['Bé gái', 'Bé trai', 'Chưa rõ'] as const;

/* ---------- Dates ---------- */
const two = (n: number) => String(n).padStart(2, '0');
const show = (d: Date, gap = '/') => [two(d.getDate()), two(d.getMonth() + 1), d.getFullYear()].join(gap);
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

function dateOf(day: number, month: number, year: number): Date | null {
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day ? d : null;
}
function parse(value: string): Date | null {
  const m = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? dateOf(+m[1], +m[2], +m[3]) : null;
}

/** "0512" → "05 / 12". A slash appears only once the next group has a digit,
 *  so deleting never gets stuck on a separator. */
const mask = (digits: string) =>
  [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)].filter(Boolean).join(' / ');

const DATE_TEXT = {
  birth: { title: 'Ngày sinh', of: 'Bé sinh', name: 'ngày sinh' },
  due: { title: 'Ngày dự sinh', of: 'Bé dự sinh', name: 'ngày dự sinh' },
  measure: { title: 'Ngày đo', of: 'Mẹ đo bé', name: 'ngày đo' },
} as const;

const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

/** "Ngày sinh": a month she can tap through, with the chosen day read back in
 *  words before she confirms, and a way to type it instead. */
export function DatePage({
  kind,
  value,
  min,
  max,
  initial,
  onPick,
  onClear,
  onBack,
}: {
  kind: keyof typeof DATE_TEXT;
  /** dd/mm/yyyy, or empty. */
  value: string;
  min?: Date;
  max?: Date;
  /** Month to open on when nothing is chosen yet. */
  initial?: Date;
  onPick: (value: string) => void;
  /** Offered only where the date may be left out. */
  onClear?: () => void;
  onBack: () => void;
}) {
  const c = useWonder();
  const text = DATE_TEXT[kind];
  const today = new Date();
  const from = min ?? new Date(today.getFullYear() - 5, 0, 1);
  const to = max ?? new Date(today.getFullYear() + 1, 11, 31);
  const [mode, setMode] = useState<'days' | 'month' | 'year' | 'type'>('days');
  const [chosen, setChosen] = useState<Date | null>(() => parse(value));
  const [view, setView] = useState(() => {
    const base = chosen ?? initial ?? (to < today ? to : today);
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [digits, setDigits] = useState('');
  const inputStyle = useInputStyle();
  const inRange = (d: Date) => midnight(d) >= midnight(from) && midnight(d) <= midnight(to);
  const toDays = () => setMode('days');
  const take = (d: Date) => {
    setChosen(d);
    setView(new Date(d.getFullYear(), d.getMonth(), 1));
    toDays();
  };

  if (mode === 'type') {
    const year = digits.slice(4);
    const day = +digits.slice(0, 2);
    const month = +digits.slice(2, 4);
    let match: Date | null = null;
    /* With the day and month in, the latest year that fits is nearly always
       the one she means, so offer it instead of making her finish typing. */
    if (digits.length >= 4)
      for (let y = to.getFullYear(); y >= from.getFullYear() && !match; y--) {
        const d = String(y).startsWith(year) ? dateOf(day, month, y) : null;
        if (d && inRange(d)) match = d;
      }
    const missing = 4 - year.length;
    const hint =
      digits.length === 0
        ? ''
        : digits.length < 4
          ? 'Mẹ nhập ngày, tháng rồi đến năm nhé.'
          : !match
            ? `Mẹ kiểm tra lại ${text.name}. Ngày cần nằm trong khoảng ${show(from)} đến ${show(to)}.`
            : missing === 4
              ? 'Mẹ nhập thêm năm nhé.'
              : missing > 0
                ? `Mẹ nhập thêm ${missing} chữ số cuối của năm.`
                : '';
    return (
      <WonderPage title={'Nhập ' + text.name} sky={['#FFE3D3', '#FFF1DF']} hero={<View style={{ height: 22 }} />} inset={36} gap={18} onBack={toDays}>
        <Heading>{text.of} ngày nào?</Heading>
        <FieldBox label="Ngày / tháng / năm" icon="cal">
          <TextInput
            autoFocus
            accessibilityLabel={'Nhập ' + text.name}
            keyboardType="number-pad"
            value={mask(digits)}
            onChangeText={v => setDigits(v.replace(/\D/g, '').slice(0, 8))}
            placeholder="05 / 12 / 2025"
            placeholderTextColor={c.muted}
            maxLength={14}
            style={inputStyle}
          />
        </FieldBox>
        {hint ? (
          <Txt accessibilityLiveRegion="polite" style={{ fontSize: 15, lineHeight: 22, fontWeight: '600', color: c.accent }}>
            {hint}
          </Txt>
        ) : null}
        {match && (
          <SoftButton wide tone="teal" icon="check" onPress={() => take(match)}>
            {'Điền ' + show(match)}
          </SoftButton>
        )}
        <Link onPress={toDays}>Chọn trên lịch</Link>
      </WonderPage>
    );
  }

  if (mode !== 'days') {
    const months = mode === 'month';
    const first = from.getFullYear();
    const options = months
      ? Array.from({ length: 12 }, (_, i) => 'Tháng ' + (i + 1))
      : Array.from({ length: to.getFullYear() - first + 1 }, (_, i) => String(first + i));
    const y = view.getFullYear();
    return (
      <WonderPage
        title={months ? 'Chọn tháng' : 'Chọn năm'}
        sky={months ? FORM_SKY : ['#D9F1E4', '#F8F7E4']}
        hero={<HeroBong emotion="curious" onesie="sage" size={140} />}
        inset={36}
        gap={26}
        onBack={toDays}
        footer={<Link onPress={toDays}>Quay lại lịch</Link>}
      >
        <Heading center>{text.of + (months ? ' tháng mấy?' : ' năm nào?')}</Heading>
        <PinkPills
          options={options}
          value={months ? 'Tháng ' + (view.getMonth() + 1) : String(y)}
          isOff={i => months && (new Date(y, i + 1, 0) < new Date(midnight(from)) || new Date(y, i, 1) > to)}
          onPick={(_, i) => {
            let next = months ? new Date(y, i, 1) : new Date(first + i, view.getMonth(), 1);
            /* A new year can leave the month outside the range. */
            if (next > to) next = new Date(to.getFullYear(), to.getMonth(), 1);
            if (next < from) next = new Date(from.getFullYear(), from.getMonth(), 1);
            setView(next);
            toDays();
          }}
        />
      </WonderPage>
    );
  }

  const lead = (view.getDay() + 6) % 7;
  const count = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  return (
    <WonderPage
      title={text.title}
      sky={['#FFE0D3', '#FFF0DE']}
      hero={
        <View style={{ paddingTop: 14, paddingBottom: 8 }}>
          <View
            style={{
              flexDirection: 'row',
              gap: 9,
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 54,
              borderRadius: 27,
              backgroundColor: c.tile,
            }}
          >
            <Ic name="cal" size={20} color={c.brown} />
            <Txt style={{ fontSize: 18, fontWeight: '600', color: chosen ? c.text : c.muted }}>
              {chosen ? show(chosen, ' / ') : 'Chọn ' + text.name}
            </Txt>
          </View>
        </View>
      }
      inset={8}
      gap={10}
      onBack={onBack}
      footer={
        <>
          {chosen && (
            <Txt style={{ fontSize: 16, fontWeight: '600', textAlign: 'center', color: c.brown, paddingBottom: 14 }}>
              {`${WEEKDAYS[chosen.getDay()]}, ngày ${chosen.getDate()} tháng ${chosen.getMonth() + 1} năm ${chosen.getFullYear()}`}
            </Txt>
          )}
          <Action disabled={!chosen || !inRange(chosen)} onPress={() => chosen && onPick(show(chosen))}>
            {'Chọn ' + text.name}
          </Action>
          {onClear && value ? <Link onPress={onClear}>Để trống và dùng ngày sinh</Link> : null}
        </>
      }
    >
      <Link
        onPress={() => {
          setDigits('');
          setMode('type');
        }}
      >
        Nhập ngày bằng bàn phím
      </Link>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {(['month', 'year'] as const).map(unit => (
          <Pressable
            key={unit}
            accessibilityRole="button"
            accessibilityLabel={unit === 'month' ? 'Chọn tháng' : 'Chọn năm'}
            onPress={() => setMode(unit)}
            style={{
              flex: 1,
              flexDirection: 'row',
              gap: 8,
              minHeight: 50,
              borderRadius: 25,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: c.dark ? c.pink : '#FFEFE9',
            }}
          >
            <Ic name="chevron" size={16} color={c.accent} />
            <Txt style={{ fontSize: 16, fontWeight: '600', color: c.accent }}>
              {unit === 'month' ? 'Tháng ' + (view.getMonth() + 1) : view.getFullYear()}
            </Txt>
          </Pressable>
        ))}
      </View>
      <View style={{ marginTop: 6 }}>
        <View style={{ flexDirection: 'row' }}>
          {DOW.map(d => (
            <Txt key={d} style={{ flex: 1, textAlign: 'center', fontSize: 13, fontWeight: '600', color: c.muted, paddingVertical: 8 }}>
              {d}
            </Txt>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: lead + count }, (_, i) => {
            const width = `${100 / 7}%` as const;
            if (i < lead) return <View key={i} style={{ width, height: 48 }} />;
            const d = new Date(view.getFullYear(), view.getMonth(), i - lead + 1);
            const off = !inRange(d);
            const on = !!chosen && midnight(d) === midnight(chosen);
            return (
              <Pressable
                key={i}
                disabled={off}
                accessibilityRole="button"
                accessibilityState={{ selected: on, disabled: off }}
                accessibilityLabel={`Ngày ${d.getDate()} tháng ${d.getMonth() + 1}`}
                onPress={() => setChosen(d)}
                style={{ width, height: 48, alignItems: 'center', justifyContent: 'center' }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: on ? '#B63746' : 'transparent',
                  }}
                >
                  <Txt style={{ fontSize: 16, fontWeight: '600', color: on ? '#FFFFFF' : c.brown, opacity: off ? 0.3 : 1 }}>
                    {d.getDate()}
                  </Txt>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </WonderPage>
  );
}

/* ---------- "Tên gọi ở nhà" ---------- */
export function NamePage({ value, onUse, onBack }: { value: string; onUse: (name: string) => void; onBack: () => void }) {
  const c = useWonder();
  const [name, setName] = useState(value);
  const inputStyle = useInputStyle();
  const trimmed = name.trim();
  return (
    <WonderPage
      title="Tên gọi ở nhà"
      sky={FORM_SKY}
      hero={<HeroBong emotion="curious" onesie="sage" size={146} />}
      inset={40}
      gap={30}
      onBack={onBack}
      footer={
        <>
          <Action disabled={!trimmed} onPress={() => onUse(trimmed)}>
            {trimmed ? 'Dùng tên ' + trimmed : 'Dùng tên này'}
          </Action>
          <Link onPress={() => onUse('')}>Để trống</Link>
        </>
      }
    >
      <Heading center>Mẹ thường gọi con là gì?</Heading>
      <FieldBox label="Tên bé" icon="me">
        <TextInput
          autoFocus
          accessibilityLabel="Tên bé"
          value={name}
          onChangeText={setName}
          placeholder="Ví dụ Bống"
          placeholderTextColor={c.muted}
          maxLength={24}
          returnKeyType="done"
          onSubmitEditing={() => trimmed && onUse(trimmed)}
          style={inputStyle}
        />
      </FieldBox>
      <Copy center color={c.muted}>
        Tên này sẽ xuất hiện trên lịch của bé.
      </Copy>
    </WonderPage>
  );
}
