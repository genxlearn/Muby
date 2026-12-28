/* The baby's own details: the boxes on "Thông tin của bé" and "Sửa hồ sơ",
   and the sheets they open. Shared so that first launch and Cài đặt cannot
   ask for the same date in two different ways. */
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ic } from '../components';
import type { IconName } from '../components/Icon';
import { Sheet } from '../components/Sheet';
import { Action, Copy, Heading, HeroScene, Link, useWonder, WonderPage } from '../components/Wonder';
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
  /** Opens the sheet where this is chosen. */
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

/** Pale pink pills, three to a row. */
export function PinkPills({
  options,
  value,
  onPick,
}: {
  options: readonly string[];
  value?: string;
  onPick: (value: string) => void;
}) {
  const c = useWonder();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
      {options.map(o => {
        const on = o === value;
        return (
          <Pressable
            key={o}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onPick(o)}
            style={({ pressed }) => ({
              flexBasis: '30%',
              flexGrow: 1,
              minHeight: 48,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? '#B63746' : c.dark ? c.pink : '#FFEFE9',
              opacity: pressed ? 0.75 : 1,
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
const show = (d: Date) => [two(d.getDate()), two(d.getMonth() + 1), d.getFullYear()].join('/');
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

function dateOf(day: number, month: number, year: number): Date | null {
  const d = new Date(year, month - 1, day);
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day ? d : null;
}
function parse(value: string): Date | null {
  const m = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? dateOf(+m[1], +m[2], +m[3]) : null;
}

const DATE_TEXT = {
  birth: { title: 'Ngày sinh', name: 'ngày sinh' },
  due: { title: 'Ngày dự sinh', name: 'ngày dự sinh' },
  measure: { title: 'Ngày đo', name: 'ngày đo' },
} as const;

interface DateChoice {
  kind: keyof typeof DATE_TEXT;
  /** dd/mm/yyyy, or empty. */
  value: string;
  min?: Date;
  max?: Date;
  /** Month and year to start from when nothing is chosen yet. */
  initial?: Date;
  onPick: (value: string) => void;
  /** Offered only where the date may be left out. */
  onClear?: () => void;
}

/** Day, month and year side by side: three taps, in any order. */
export function DateSheet({ open, onClose, onPick, onClear, ...date }: DateChoice & { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title={DATE_TEXT[date.kind].title}>
      {close => (
        <DateBody
          {...date}
          onPick={v => close(() => onPick(v))}
          onClear={onClear && (() => close(onClear))}
        />
      )}
    </Sheet>
  );
}

function DateBody({ kind, value, min, max, initial, onPick, onClear }: DateChoice) {
  const c = useWonder();
  const { name } = DATE_TEXT[kind];
  const today = new Date();
  const from = min ?? new Date(today.getFullYear() - 5, 0, 1);
  const to = max ?? new Date(today.getFullYear() + 1, 11, 31);
  const years = Array.from({ length: to.getFullYear() - from.getFullYear() + 1 }, (_, i) => from.getFullYear() + i);
  const start = parse(value);
  const near = start ?? initial;
  const [day, setDay] = useState(start?.getDate() ?? null);
  const [month, setMonth] = useState(near ? near.getMonth() + 1 : null);
  const [year, setYear] = useState(near?.getFullYear() ?? (years.length === 1 ? years[0] : null));
  const date = day && month && year ? dateOf(day, month, year) : null;
  const fits = !!date && midnight(date) >= midnight(from) && midnight(date) <= midnight(to);
  const hint =
    !day || !month || !year || fits
      ? ''
      : date
        ? `Ngày cần nằm trong khoảng ${show(from)} đến ${show(to)}.`
        : `Tháng ${month}/${year} không có ngày ${day}.`;
  const part = (n: number | null, empty: string) => (
    <Txt style={{ minWidth: 48, textAlign: 'center', fontSize: 25, fontWeight: '700', color: n ? c.teal : c.muted }}>
      {n ? two(n) : empty}
    </Txt>
  );
  const slash = <Txt style={{ fontSize: 22, fontWeight: '600', color: c.teal }}>/</Txt>;
  return (
    <>
      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={date ? show(date) : 'Chưa chọn đủ ngày, tháng, năm'}
        style={{
          minHeight: 58,
          borderRadius: 22,
          flexDirection: 'row',
          gap: 16,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: c.mint,
        }}
      >
        {part(day, '––')}
        {slash}
        {part(month, '––')}
        {slash}
        {part(year, '––––')}
      </View>
      <Cells
        label="Ngày"
        note={hint}
        values={Array.from({ length: 31 }, (_, i) => i + 1)}
        columns={7}
        value={day}
        onPick={setDay}
        bg={c.dark ? c.tile : '#FFF0E6'}
        ink={c.brown}
        on="#B63746"
      />
      <Cells
        label="Tháng"
        values={Array.from({ length: 12 }, (_, i) => i + 1)}
        columns={6}
        value={month}
        onPick={setMonth}
        bg={c.lilac}
        ink={c.violet}
        on="#634999"
      />
      <Cells label="Năm" hideLabel values={years} columns={3} value={year} onPick={setYear} bg={c.mint} ink={c.teal} on="#23665C" />
      <View>
        <Action disabled={!fits} onPress={() => date && onPick(show(date))}>
          {'Chọn ' + name}
        </Action>
        {onClear && value ? <Link onPress={onClear}>Để trống và dùng ngày sinh</Link> : null}
      </View>
    </>
  );
}

/** One part of a date, every choice in view. */
function Cells({
  label,
  note,
  hideLabel,
  values,
  columns,
  value,
  onPick,
  bg,
  ink,
  on,
}: {
  label: string;
  /** What is wrong with the date. Beside the label, so the button below
      never moves off the screen when it appears. */
  note?: string | null;
  hideLabel?: boolean;
  values: number[];
  columns: number;
  value: number | null;
  onPick: (n: number) => void;
  bg: string;
  ink: string;
  on: string;
}) {
  const c = useWonder();
  return (
    <View style={{ gap: 7 }}>
      {!hideLabel && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Txt style={{ fontSize: 16, fontWeight: '600', color: c.brown }}>{label}</Txt>
          {note ? (
            <Txt accessibilityRole="alert" style={{ flex: 1, fontSize: 14, lineHeight: 20, textAlign: 'right', color: c.accent }}>
              {note}
            </Txt>
          ) : null}
        </View>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -2, rowGap: 4 }}>
        {values.map(n => {
          const chosen = n === value;
          return (
            <View key={n} style={{ width: `${100 / columns}%`, paddingHorizontal: 2 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={label + ' ' + n}
                accessibilityState={{ selected: chosen }}
                onPress={() => onPick(n)}
                style={({ pressed }) => ({
                  minHeight: 44,
                  borderRadius: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: chosen ? on : bg,
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <Txt style={{ fontSize: 16, fontWeight: '600', color: chosen ? '#FFFFFF' : ink }}>{two(n)}</Txt>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/* ---------- "Tên gọi ở nhà" ---------- */
const NAMES = ['Bống', 'Bin', 'Bé'];

export function NameSheet({
  open,
  onClose,
  value,
  onUse,
}: {
  open: boolean;
  onClose: () => void;
  value: string;
  onUse: (name: string) => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Tên gọi ở nhà">
      {close => <NameBody value={value} onUse={v => close(() => onUse(v))} />}
    </Sheet>
  );
}

/** The same question as a page of its own, on first launch. */
export function NamePage({ value, onBack, onUse }: { value: string; onBack: () => void; onUse: (name: string) => void }) {
  const c = useWonder();
  const [name, setName] = useState(value);
  const inputStyle = useInputStyle();
  const trimmed = name.trim();
  return (
    <WonderPage
      title="Tên gọi ở nhà"
      sky={['#FFE0D6', '#FFF1DA']}
      hero={<HeroScene name="name" />}
      inset={32}
      gap={22}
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
          accessibilityLabel="Tên bé"
          value={name}
          onChangeText={setName}
          placeholder="Ví dụ Bống"
          placeholderTextColor={c.muted}
          maxLength={24}
          returnKeyType="done"
          /* The event has the last letter; the state can be one behind. */
          onSubmitEditing={e => {
            const typed = e.nativeEvent.text.trim();
            if (typed) onUse(typed);
          }}
          style={inputStyle}
        />
      </FieldBox>
      <Copy center small color={c.muted}>
        Tên này sẽ xuất hiện trên lịch của bé.
      </Copy>
    </WonderPage>
  );
}

function NameBody({ value, onUse }: { value: string; onUse: (name: string) => void }) {
  const c = useWonder();
  const [name, setName] = useState(value);
  const inputStyle = useInputStyle();
  const trimmed = name.trim();
  return (
    <>
      <FieldBox label="Mẹ thường gọi con là gì?" icon="me">
        <TextInput
          accessibilityLabel="Tên bé"
          value={name}
          onChangeText={setName}
          placeholder="Ví dụ Bống"
          placeholderTextColor={c.muted}
          maxLength={24}
          returnKeyType="done"
          /* The event has the last letter; the state can be one behind. */
          onSubmitEditing={e => {
            const typed = e.nativeEvent.text.trim();
            if (typed) onUse(typed);
          }}
          style={inputStyle}
        />
      </FieldBox>
      <View style={{ flexDirection: 'row', gap: 7 }}>
        {NAMES.map(n => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityState={{ selected: n === trimmed }}
            onPress={() => setName(n)}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: 50,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: n === trimmed ? '#23665C' : c.mint,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Txt style={{ fontSize: 16, fontWeight: '600', color: n === trimmed ? '#FFFFFF' : c.teal }}>{n}</Txt>
          </Pressable>
        ))}
      </View>
      <Copy center small color={c.muted}>
        Tên này sẽ xuất hiện trên lịch của bé.
      </Copy>
      <View>
        <Action disabled={!trimmed} onPress={() => onUse(trimmed)}>
          {trimmed ? 'Dùng tên ' + trimmed : 'Dùng tên này'}
        </Action>
        <Link onPress={() => onUse('')}>Để trống</Link>
      </View>
    </>
  );
}
