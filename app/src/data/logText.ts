/* The words an entry is stored and shown with. Kept free of React so the
   diary, the forms and the confirmation page cannot drift apart. */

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
