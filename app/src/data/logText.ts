/* The words an entry is stored and shown with. Kept free of React so the
   diary, the forms and the confirmation page cannot drift apart. */

const MIN = 60 * 1000;
const pad2 = (n: number) => String(n).padStart(2, '0');

/** 13 → "13 phút", 65 → "1 giờ 5 phút". */
export function durationText(minutes: number): string {
  const m = Math.max(1, Math.round(minutes));
  if (m < 60) return `${m} phút`;
  return m % 60 ? `${Math.floor(m / 60)} giờ ${m % 60} phút` : `${m / 60} giờ`;
}

/** Entries written before `minutes` existed only have the sentence. */
export function minutesFrom(detail: string): number | null {
  const hours = detail.match(/(\d+) giờ(?: (\d+))?/);
  if (hours) return Number(hours[1]) * 60 + Number(hours[2] ?? 0);
  const mins = detail.match(/(\d+) phút/);
  return mins ? Number(mins[1]) : null;
}

/** "Hôm nay, 19/12" · "Hôm qua, 18/12" · "Thứ Sáu, 17/12". */
export function dayText(at: number, now = Date.now()): string {
  const d = new Date(at);
  const date = `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
  const day = (t: number) => {
    const x = new Date(t);
    return Date.UTC(x.getFullYear(), x.getMonth(), x.getDate()) / 86400000;
  };
  const ago = day(now) - day(at);
  if (ago === 0) return `Hôm nay, ${date}`;
  if (ago === 1) return `Hôm qua, ${date}`;
  return `${WEEKDAYS[d.getDay()]}, ${date}`;
}

export const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export const DIAPERS = ['Tã ướt', 'Tã bẩn', 'Cả hai'] as const;
export const MOODS = ['Vui vẻ', 'Bình thường', 'Khó chịu'] as const;

/** Older builds wrote "Ướt" and five moods. Opening one of those entries has
 *  to land on the closest of today's answers. */
export function diaperOf(detail: string): (typeof DIAPERS)[number] {
  if (detail === 'Cả hai') return 'Cả hai';
  return /bẩn/i.test(detail) ? 'Tã bẩn' : 'Tã ướt';
}
export function moodOf(detail: string): (typeof MOODS)[number] {
  if (detail === 'Vui vẻ' || detail === 'Vui lắm') return 'Vui vẻ';
  if (detail === 'Bình thường' || detail === 'Thoải mái') return 'Bình thường';
  return 'Khó chịu';
}

/** A bottle is "120 ml"; anything else in "Cữ ăn" is a timed feed. */
export const mlOf = (detail: string): number | null => {
  const m = detail.match(/^(\d+) ?ml$/);
  return m ? Number(m[1]) : null;
};

export type BreastSide = 'left' | 'right' | 'both';
export const SIDES = ['Trái', 'Phải', 'Cả hai'] as const;
const SIDE_KEYS = ['left', 'right', 'both'] as const;
export const sideName = (s: BreastSide): (typeof SIDES)[number] => SIDES[SIDE_KEYS.indexOf(s)];
export const sideKey = (name: (typeof SIDES)[number]): BreastSide => SIDE_KEYS[SIDES.indexOf(name)];

/** What the diary keeps of an entry, as far as these helpers care. */
interface Feed {
  detail: string;
  minutes?: number;
  side?: BreastSide;
  lastSide?: 'left' | 'right';
}

/** Entries written before `side` existed name the sides in the sentence. */
export function sideOf(e: Feed): BreastSide | null {
  if (e.side) return e.side;
  const left = /bên trái/.test(e.detail);
  const right = /bên phải/.test(e.detail);
  return left && right ? 'both' : left ? 'left' : right ? 'right' : null;
}

/** The side to mark "Lần trước": where the latest breastfeed ended. Both sides
 *  typed in by hand, or an old entry with both, say nothing about the order. */
export function lastSide(newestFirst: readonly (Feed & { type: string })[]): 'left' | 'right' | null {
  const e = newestFirst.find(l => l.type === 'feed' && l.detail.startsWith('Bú mẹ'));
  if (!e) return null;
  const side = sideOf(e);
  return side === 'both' ? (e.lastSide ?? null) : side;
}

/** "Bú mẹ · Trái · 6 phút". With the split from the clock the sides are
 *  already named: "Bú mẹ · 6 phút (bên trái 4p · bên phải 2p)". */
export function feedText(kind: string, minutes: number, side: BreastSide | null, split?: string): string {
  if (split) return `${kind} · ${durationText(minutes)} (${split})`;
  return [kind, side && sideName(side), durationText(minutes)].filter(Boolean).join(' · ');
}

/** The clock's two sides, for `feedText`. */
export const splitText = (leftMs: number, rightMs: number) => {
  const p = (ms: number) => (ms < MIN ? 'dưới 1 phút' : Math.round(ms / MIN) + 'p');
  return `bên trái ${p(leftMs)} · bên phải ${p(rightMs)}`;
};
function splitOf(detail: string): [left: string, right: string] | null {
  const both = detail.match(/bên trái (\d+p|dưới 1 phút) · bên phải (\d+p|dưới 1 phút)/);
  return both && ['Trái ' + both[1].replace(/p$/, ' phút'), 'Phải ' + both[2].replace(/p$/, ' phút')];
}

/** "Trái 8 phút rồi Phải 6 phút": in the order the baby drank, when the clock
 *  knows it, so she sees which side to begin with. */
export function lastFeedText(e: Feed): string {
  const both = splitOf(e.detail);
  if (!both || !e.lastSide) return sidesText(e);
  return (e.lastSide === 'left' ? [both[1], both[0]] : both).join(' rồi ');
}

/** "Trái 8 phút · Phải 6 phút", "Trái 8 phút", "8 phút". */
export function sidesText(e: Feed): string {
  const both = splitOf(e.detail);
  if (both) return both.join(' · ');
  const minutes = e.minutes ?? minutesFrom(e.detail);
  const side = sideOf(e);
  return [side && (side === 'both' ? 'Cả hai bên' : sideName(side)), minutes && durationText(minutes)].filter(Boolean).join(' ');
}

/** "Bú mẹ" out of either of the two above. Older entries could also be
 *  "Bú bình · 20 phút" or "Ăn dặm · 15 phút". */
export const feedKind = (detail: string): string => detail.match(/^([^·]+?) · /)?.[1] ?? 'Bú mẹ';

export const MEALS = ['Ít', 'Vừa', 'Nhiều'] as const;
/** "Ăn dặm · Vừa". Older meals were timed: "Ăn dặm · 15 phút". */
export const mealOf = (detail: string): (typeof MEALS)[number] | null =>
  MEALS.find(m => detail === 'Ăn dặm · ' + m) ?? null;

/** Solids are kept beside the feeds, but they are not a "cữ bú". */
export const isMeal = (e: { type: string; detail: string }) => e.type === 'feed' && feedKind(e.detail) === 'Ăn dặm';

/** An entry as the diary shows it. */
interface Entry extends Feed {
  type: string;
  label: string;
  at: number;
  note?: string;
}

/** The figure that goes with an entry: "100 ml", "Trái · 10 phút". */
export function amountOf(e: Entry): string {
  if (e.type !== 'feed') return '';
  if (mlOf(e.detail) != null) return e.detail;
  const rest = e.detail.startsWith(feedKind(e.detail) + ' · ') ? e.detail.slice(feedKind(e.detail).length + 3) : e.detail;
  return [rest, e.note].filter(Boolean).join(' · ');
}

/** The two lines of a row in the diary. */
export function entryLines(e: Entry): [title: string, sub: string] {
  switch (e.type) {
    case 'feed':
      return [mlOf(e.detail) != null ? 'Bú bình' : feedKind(e.detail), amountOf(e)];
    case 'sleep': {
      const minutes = e.minutes ?? minutesFrom(e.detail);
      if (!minutes) return ['Ngủ', e.detail];
      return ['Ngủ ' + durationText(minutes), timeAndDay(e.at, e.at) + ' đến ' + timeAndDay(e.at + minutes * MIN, e.at + minutes * MIN)];
    }
    case 'diaper':
      return [e.detail === 'Cả hai' ? 'Tã ướt và bẩn' : diaperOf(e.detail), 'Thay tã'];
    case 'mood':
      return [e.detail, 'Tâm trạng'];
    default:
      return [e.label, e.detail];
  }
}

/** A toy by its number, or a drawing by its name. */
export function entryArt(e: Entry): number | 'smile' | 'listen' | 'frown' | 'nursing' | 'hungry' {
  if (e.type === 'mood') return ({ 'Vui vẻ': 'smile', 'Bình thường': 'listen', 'Khó chịu': 'frown' } as const)[moodOf(e.detail)];
  if (isMeal(e)) return 'hungry';
  if (e.type === 'feed') return mlOf(e.detail) == null && feedKind(e.detail) === 'Bú mẹ' ? 'nursing' : 0;
  return ({ sleep: 1, diaper: 2, soothe: 3 } as Record<string, number>)[e.type] ?? 8;
}

/** "tã ướt" in "Đã ghi tã ướt lúc 9:41". */
export function savedName(e: Entry): string {
  if (e.type === 'feed') return ({ 'Bú bình': 'cữ bú bình', 'Ăn dặm': 'bữa ăn dặm' } as Record<string, string>)[entryLines(e)[0]] ?? 'cữ bú mẹ';
  if (e.type === 'sleep') return 'giấc ngủ';
  if (e.type === 'diaper') return entryLines(e)[0].toLowerCase();
  return e.type === 'mood' ? 'tâm trạng ' + e.detail.toLowerCase() : 'lần ghi này';
}

/** What has just been written, for the line that says so: "giấc ngủ 3 giờ
 *  (12:25 đến 15:25)", "cữ bú bình 100 ml lúc 17:25". */
export function savedText(e: Entry): string {
  const minutes = e.minutes ?? minutesFrom(e.detail);
  if (e.type === 'sleep' && minutes) return `giấc ngủ ${durationText(minutes)} (${timeAndDay(e.at)} đến ${timeAndDay(e.at + minutes * MIN)})`;
  const much = e.type !== 'feed' ? '' : mlOf(e.detail) != null ? ' ' + e.detail : feedKind(e.detail) === 'Bú mẹ' ? ' ' + sidesText(e).toLowerCase() : '';
  return `${savedName(e)}${much} lúc ${timeAndDay(e.at)}`;
}

/** "1 giờ 30": a tile has no room for the last word. "5 giờ 2" says nothing
 *  without it. */
const shortDuration = (minutes: number) => durationText(minutes).replace(/( giờ \d\d) phút$/, '$1');

/** "18:30", "18:30 hôm qua", "18:30 ngày 17/12". */
export function timeAndDay(at: number, now = Date.now()): string {
  const d = new Date(at);
  const time = `${d.getHours()}:${pad2(d.getMinutes())}`;
  const day = shortDay(at, now);
  return day === 'Hôm nay' ? time : time + (day === 'Hôm qua' ? ' hôm qua' : ' ngày ' + day);
}

/** The three figures of one day, zeros included. A night's sleep belongs to
 *  the day it started. */
export function dayTotals(items: readonly Entry[]): { feeds: string; sleep: string; diapers: string } {
  const slept = items.filter(e => e.type === 'sleep').reduce((n, e) => n + (e.minutes ?? minutesFrom(e.detail) ?? 0), 0);
  return {
    feeds: items.filter(e => e.type === 'feed' && !isMeal(e)).length + ' cữ',
    sleep: slept ? shortDuration(slept) : '0 giờ',
    diapers: items.filter(e => e.type === 'diaper').length + ' lần',
  };
}

const startOf = (at: number, days = 0) => {
  const d = new Date(at);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
};

/** The two days the time sheet offers. Normally the day of the time and the
 *  one after; when that one has not come, or is past `max`, the day before. */
export function dayPair(at: number, max: number): [number, number] {
  return startOf(at, 1) <= max ? [startOf(at), startOf(at, 1)] : [startOf(at, -1), startOf(at)];
}

/** "Hôm qua" · "Hôm nay" · "17/12". */
export function shortDay(at: number, now = Date.now()): string {
  const day = startOf(at);
  if (day === startOf(now)) return 'Hôm nay';
  if (day === startOf(now, -1)) return 'Hôm qua';
  const d = new Date(at);
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}`;
}

/** That hour and minute on that day, kept between the two ends. */
export function timeOn(day: number, hour: number, minute: number, min: number, max: number): number {
  const d = new Date(day);
  const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, minute).getTime();
  const low = Math.floor(min / MIN) * MIN;
  const high = Math.floor(max / MIN) * MIN;
  return Math.max(low, Math.min(high, at));
}

/* Past these, in minutes, a clock was most likely forgotten. Every question
   about it reads them here. */
export const LONG_FEED = 60;
export const LONG_SLEEP = 14 * 60;
/** For a sleep that began between 6 and 18 o'clock. */
export const LONG_NAP = 4 * 60;
/** Between the two times as she reads them: loose seconds must not add a
 *  minute. */
export const sleepMinutes = (start: number, end: number) => Math.max(1, Math.floor(end / MIN) - Math.floor(start / MIN));
/** "4 giờ", "26 giờ" as "1 ngày": what comes after "hơn". */
export const overText = (minutes: number) => (minutes < 24 * 60 ? Math.floor(minutes / 60) + ' giờ' : Math.floor(minutes / 1440) + ' ngày');
export const sleepLimit = (startedAt: number) => {
  const hour = new Date(startedAt).getHours();
  return hour >= 6 && hour < 18 ? LONG_NAP : LONG_SLEEP;
};
