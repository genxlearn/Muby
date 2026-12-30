/* Hồ sơ của bé: each detail opens its own sheet and is saved there. A date
   that moves the Leap calendar is shown before it is saved. */
import React, { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Ic } from '../components';
import { ArtRow, Choice, Line, ListCard, MainButton, MonthGrid, Note, PlainPage, usePlain } from '../components/Plain';
import { Sheet } from '../components/Sheet';
import { Art, Heading, Link } from '../components/Wonder';
import { dateAt, leapDays } from '../data/leapCalendar';
import { BabyProfile, computeBabyState, dueAge, formatDobDisplay } from '../data/leapEngine';
import { measureUnits } from '../data/measureUnits';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useLogs } from '../state/LogContext';
import { fontFamily } from '../theme/tokens';
import { Txt } from '../theme/Txt';
import { dueProblem, DUE_WINDOW, GENDERS } from './babyFields';

type Field = 'name' | 'birth' | 'due' | 'gender';

const two = (n: number) => String(n).padStart(2, '0');
const isoOf = (d: Date) => [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())].join('-');
const dateOf = (iso: string) => new Date(iso + 'T00:00:00');
const DAY = 86400000;

/** Saves part of the profile, and says so when it cannot. */
export function useSaveBaby() {
  const ctx = useApp();
  const { baby, saveBaby } = useBaby();
  return async (change: Partial<BabyProfile>) => {
    if (!baby) return false;
    try {
      await saveBaby({ ...baby, ...change });
      return true;
    } catch {
      ctx.toast('Chưa lưu được hồ sơ. Mẹ thử lại nhé.');
      return false;
    }
  };
}

export function ProfileScreen() {
  const ctx = useApp();
  const c = usePlain();
  const { baby, displayName, state } = useBaby();
  const logs = useLogs();
  const [open, setOpen] = useState<Field | null>(null);
  const [moved, setMoved] = useState(false);
  const units = measureUnits(ctx.imperial);
  const due = dueAge(baby, state);
  const latest = logs.latestMeasurement;
  const figure = latest && (['weight', 'height', 'head'] as const).find(k => latest[k] != null);
  const edit = (field: Field) => () => {
    setMoved(false);
    setOpen(field);
  };
  const close = () => setOpen(null);
  return (
    <PlainPage title="Hồ sơ của bé" gap={14}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 19, minHeight: 153, borderRadius: 28, paddingHorizontal: 18, backgroundColor: c.peach }}>
        <Art name="smile" size={114} />
        <View style={{ flex: 1, gap: 4 }}>
          <Heading size={28}>{displayName}</Heading>
          <Txt style={{ fontSize: 16, lineHeight: 23, color: c.muted }}>
            {state.ageWeeks ? state.ageWeeks + ' tuần tuổi' : state.ageLabel}
          </Txt>
          {due && <Txt style={{ fontSize: 14, lineHeight: 20, color: c.muted }}>{due.full}</Txt>}
        </View>
      </View>
      <ListCard>
        <Line height={62} label="Tên" value={baby?.name?.trim() || 'Chưa đặt'} onPress={edit('name')} />
        <Line height={62} label="Ngày sinh" value={baby ? formatDobDisplay(baby.dob) : ''} onPress={edit('birth')} />
        <Line height={62} label="Ngày dự sinh" value={baby?.dueDate ? formatDobDisplay(baby.dueDate) : 'Chưa chọn'} onPress={edit('due')} />
        <Line height={62} label="Giới tính" value={baby?.gender || 'Chưa chọn'} onPress={edit('gender')} />
      </ListCard>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, minHeight: 64, borderRadius: 21, paddingHorizontal: 15, paddingVertical: 10, backgroundColor: c.lilac }}>
        <Ic name="cal" size={22} color={c.violet} />
        <Txt style={{ flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600', color: c.violet }}>
          Lịch Leap đang tính từ {baby?.dueDate ? 'ngày dự sinh' : 'ngày sinh'}
        </Txt>
      </View>
      <ArtRow
        height={80}
        tint={c.mint}
        art={<Art name="measuring" size={50} />}
        title="Số đo gần nhất"
        sub={latest && figure ? `${units.format(figure, latest[figure]!)} · ${dateAt(Math.round((+new Date(latest.at).setHours(0, 0, 0, 0) - +new Date().setHours(0, 0, 0, 0)) / DAY))}` : 'Chưa có số đo'}
        onPress={() => ctx.go('growth')}
      />
      {moved && (
        <Txt accessibilityLiveRegion="polite" style={{ fontSize: 15, lineHeight: 30, fontWeight: '600', textAlign: 'center', color: c.teal }}>
          Đã cập nhật lịch Leap
        </Txt>
      )}
      {baby && (
        <>
          <NameSheet open={open === 'name'} onClose={close} />
          <DaySheet kind="birth" open={open === 'birth'} onClose={close} onMoved={() => setMoved(true)} />
          <DaySheet kind="due" open={open === 'due'} onClose={close} onMoved={() => setMoved(true)} />
          <GenderSheet open={open === 'gender'} onClose={close} />
        </>
      )}
    </PlainPage>
  );
}

function NameSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet plain open={open} onClose={onClose} title="Tên bé">
      {close => <NameBody done={() => close()} />}
    </Sheet>
  );
}

function NameBody({ done }: { done: () => void }) {
  const c = usePlain();
  const { baby } = useBaby();
  const save = useSaveBaby();
  const [name, setName] = useState(baby?.name?.trim() ?? '');
  const use = (value: string) => void save({ name: value.trim() }).then(ok => ok && done());
  return (
    <>
      <TextInput
        accessibilityLabel="Tên bé"
        value={name}
        onChangeText={setName}
        placeholder="Ví dụ Bống"
        placeholderTextColor={c.muted}
        maxLength={24}
        returnKeyType="done"
        /* The event has the last letter; the state can be one behind. */
        onSubmitEditing={e => use(e.nativeEvent.text)}
        style={{ minHeight: 64, borderRadius: 32, paddingHorizontal: 24, fontSize: 19, textAlign: 'center', fontFamily: fontFamily(600), color: c.text, backgroundColor: c.tile }}
      />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {['Bống', 'Bin'].map(n => (
          <View key={n} style={{ flex: 1 }}>
            <Link color={c.violet} onPress={() => setName(n)}>
              {n}
            </Link>
          </View>
        ))}
      </View>
      <View style={{ height: 8 }} />
      <MainButton onPress={() => use(name)}>Lưu</MainButton>
    </>
  );
}

/** The Leap both calendars are compared on: the one she is in, else the
 *  next one. Null after Leap 10. */
function movedLeap(before: BabyProfile, after: BabyProfile) {
  const a = computeBabyState(before.dob, before.dueDate);
  const b = computeBabyState(after.dob, after.dueDate);
  const leap = a.status === 'in-leap' ? a.leap : a.sunny.nextLeap;
  if (!leap) return null;
  const start = Math.ceil(leap.range[0] * 7);
  return `Leap ${leap.n}: ${dateAt(start - leapDays(a))} thành ${dateAt(start - leapDays(b))}`;
}

function DaySheet({ kind, open, onClose, onMoved }: { kind: 'birth' | 'due'; open: boolean; onClose: () => void; onMoved: () => void }) {
  if (!open) return null;
  return <DayFlow kind={kind} onClose={onClose} onMoved={onMoved} />;
}

function DayFlow({ kind, onClose, onMoved }: { kind: 'birth' | 'due'; onClose: () => void; onMoved: () => void }) {
  const c = usePlain();
  const { baby } = useBaby();
  const save = useSaveBaby();
  const [before] = useState(baby!);
  const old = kind === 'birth' ? before.dob : before.dueDate;
  const [day, setDay] = useState(old ? dateOf(old) : null);
  const [step, setStep] = useState<'pick' | 'preview'>('pick');
  const born = dateOf(before.dob);
  const iso = day ? isoOf(day) : undefined;
  const after: BabyProfile = kind === 'birth' ? { ...before, dob: iso ?? before.dob } : { ...before, dueDate: iso };
  const problem = dueProblem(after.dob, after.dueDate ?? null);
  /* With a due date set, the birth date does not move the calendar. */
  const shifts = (before.dueDate || before.dob) !== (after.dueDate || after.dob);
  const leap = shifts ? movedLeap(before, after) : null;
  const preview = step === 'preview';
  const name = kind === 'birth' ? 'Ngày sinh' : 'Ngày dự sinh';
  return (
    <Sheet
      plain
      open
      onClose={onClose}
      onBack={preview ? () => setStep('pick') : undefined}
      title={preview ? 'Lịch Leap sẽ thay đổi' : name}
    >
      {close => {
        const keep = () => void save(after).then(ok => ok && close(shifts ? onMoved : undefined));
        if (preview)
          return (
            <>
              <Art name="calendar" size={104} />
              <View style={{ borderRadius: 22, paddingVertical: 14, paddingHorizontal: 12, gap: 6, backgroundColor: c.lilac }}>
                <Txt style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', textAlign: 'center', color: c.violet }}>
                  {after.dueDate ? 'Ngày dự sinh' : 'Ngày sinh'}
                </Txt>
                <Txt style={{ fontSize: 19, lineHeight: 26, fontWeight: '700', textAlign: 'center', color: c.text }}>{leap}</Txt>
              </View>
              <View style={{ height: 6 }} />
              <MainButton onPress={keep}>Cập nhật lịch</MainButton>
              <Link onPress={() => close()}>Giữ như cũ</Link>
            </>
          );
        return (
          <>
            <Txt style={{ fontSize: 24, lineHeight: 32, fontWeight: '700', textAlign: 'center', color: c.violet }}>
              {iso ? formatDobDisplay(iso) : kind === 'due' ? 'Đang dùng ngày sinh' : 'Chưa chọn'}
            </Txt>
            <MonthGrid
              value={day}
              initial={born}
              min={kind === 'due' ? new Date(+born - DUE_WINDOW) : new Date(Date.now() - 5 * 365 * DAY)}
              max={kind === 'due' ? new Date(+born + DUE_WINDOW) : new Date()}
              onPick={setDay}
            />
            {!!problem && <Note tint={c.pink}>{problem}</Note>}
            <MainButton disabled={(iso === old) || !!problem} onPress={() => (leap ? setStep('preview') : keep())}>
              {leap ? 'Xem trước lịch Leap' : 'Lưu'}
            </MainButton>
            {kind === 'due' && day && <Link onPress={() => setDay(null)}>Dùng ngày sinh</Link>}
          </>
        );
      }}
    </Sheet>
  );
}

/** Also opened from the measures, which cannot be compared without it. */
export function GenderSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { baby } = useBaby();
  const save = useSaveBaby();
  return (
    <Sheet plain open={open} onClose={onClose} title="Giới tính">
      {close => GENDERS.map(g => <Choice key={g} label={g} on={baby?.gender === g} onPress={() => void save({ gender: g }).then(ok => ok && close())} />)}
    </Sheet>
  );
}
