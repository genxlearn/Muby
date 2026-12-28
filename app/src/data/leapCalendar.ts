import type { BabyState } from './leapEngine';
import { buildCalendar, LEAPS } from './sampleData';

// The engine uses half-week boundaries. Week 5 starts on day 32 and ends on
// day 38, so truncating the age would mark the wrong cell for three days.
const weeks = buildCalendar(0);
export const weekCount = weeks.length;
export const firstDay = (week: number) => week * 7 - 3;
export const leapDays = (s: BabyState) => Math.round(s.leapWeeksFrac * 7);

export function dayAt(offset: number, today = new Date()) {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 12);
}

export function dateAt(offset: number, today?: Date) {
  const d = dayAt(offset, today);
  return [d.getDate(), d.getMonth() + 1].map(n => String(n).padStart(2, '0')).join('/');
}

export const fullDateAt = (offset: number, today?: Date) =>
  dateAt(offset, today) + '/' + dayAt(offset, today).getFullYear();

export function dateRange(offset: number, today = new Date(), year = false, full = false) {
  const start = dayAt(offset, today);
  const end = dayAt(offset + 6, today);
  const span = start.getFullYear() !== end.getFullYear();
  const a = dateAt(offset, today);
  return (
    (span
      ? a + '/' + start.getFullYear()
      : !full && start.getMonth() === end.getMonth()
        ? a.slice(0, 2)
        : a) +
    ' – ' +
    dateAt(offset + 6, today) +
    (span || year ? '/' + end.getFullYear() : '')
  );
}

/** "20–26/12", or "30/12–05/01" across two months. For places too narrow to
 *  carry a year. */
export function shortRange(from: number, to: number, today = new Date()) {
  if (from === to) return dateAt(from, today);
  const same = dayAt(from, today).getMonth() === dayAt(to, today).getMonth();
  return dateAt(from, today).slice(0, same ? 2 : 5) + '–' + dateAt(to, today);
}

/** "20 – 26 tháng 12", or "30/12 – 05/01" across two months. */
export function spokenRange(offset: number, today = new Date()) {
  const start = dayAt(offset, today);
  const end = dayAt(offset + 6, today);
  return start.getMonth() === end.getMonth()
    ? start.getDate() + ' – ' + end.getDate() + ' tháng ' + (end.getMonth() + 1)
    : dateAt(offset, today) + ' – ' + dateAt(offset + 6, today);
}

export function phaseAt(day: number) {
  const week = Math.floor((day + 3) / 7);
  const leap = LEAPS.find(l => day >= l.range[0] * 7 && day <= l.range[1] * 7);
  const next = LEAPS.find(l => l.range[0] * 7 > day);
  const before = !leap && next?.n === 1;
  const label = leap
    ? 'Leap ' + leap.n
    : before
      ? 'Trước Leap 1'
      : next
        ? 'Giữa Leap ' + (next.n - 1) + ' và ' + next.n
        : 'Sau Leap 10';
  const level = weeks[week - 1]?.n ?? 1;
  return { week, leap, before, next, label, tone: !leap ? 0 : level >= 4 ? 2 : 1 };
}

export const calendar = weeks.map(({ w }) => phaseAt(w * 7));

export function forecast(s: BabyState, start: 0 | 1, today = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const offset = i + start;
    const date = dayAt(offset, today);
    return {
      ...phaseAt(leapDays(s) + offset),
      offset,
      date,
      weekday: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][date.getDay()],
    };
  });
}

/** Monday to Sunday around today, by the phone's own date. `offset` counts
 *  from today, so the days already gone are negative. */
export function thisWeek(s: BabyState, today = new Date()) {
  const monday = -((today.getDay() + 6) % 7);
  return Array.from({ length: 7 }, (_, i) => {
    const offset = monday + i;
    return {
      ...phaseAt(leapDays(s) + offset),
      offset,
      date: dayAt(offset, today),
      weekday: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i],
    };
  });
}
export type WeekDay = ReturnType<typeof thisWeek>[number];

/** "14 – 20/12", or "28/12 – 03/01" across two months. */
export const plainRange = (from: number, to: number, today?: Date) =>
  shortRange(from, to, today).replace('–', ' – ');

export function nextLabel(s: BabyState, short = false) {
  const { nextLeap, daysToNext, nextDate } = s.sunny;
  if (!nextLeap || daysToNext == null) return null;
  return 'Leap ' + nextLeap.n + (short ? ' từ khoảng ' : ' bắt đầu khoảng ') + nextDate + ' · Còn ' + daysToNext + ' ngày';
}
