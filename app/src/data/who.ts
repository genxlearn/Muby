/* ============================================================
   WHO CHILD GROWTH STANDARDS: weight-for-age & length-for-age.

   Values are the -2SD / median / +2SD points of the WHO 2006 standards,
   at whole months 0-24. -2SD..+2SD is what the app draws as "Vùng khoẻ
   mạnh theo WHO" (it covers ~95% of healthy children).

   ⚠️ These tables were transcribed for the app and should be checked
   against the official WHO tables before release:
   https://www.who.int/tools/child-growth-standards/standards
   ============================================================ */

import { WHO_LMS, WHO_LMS_MAX_MONTH, LmsMetric, LmsRow } from './whoLms';

export type Sex = 'boy' | 'girl' | 'unknown';

/** Index = age in whole months, 0..24. */
interface Band {
  lo: number[];
  med: number[];
  hi: number[];
}

const WEIGHT_BOY: Band = {
  lo:  [2.5, 3.4, 4.3, 5.0, 5.6, 6.0, 6.4, 6.7, 6.9, 7.1, 7.4, 7.6, 7.7, 7.9, 8.1, 8.3, 8.4, 8.6, 8.8, 8.9, 9.1, 9.2, 9.4, 9.5, 9.7],
  med: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6, 9.9, 10.1, 10.3, 10.5, 10.7, 10.9, 11.1, 11.3, 11.5, 11.8, 12.0, 12.2],
  hi:  [4.4, 5.8, 7.1, 8.0, 8.7, 9.3, 9.8, 10.3, 10.7, 11.0, 11.4, 11.7, 12.0, 12.3, 12.6, 12.8, 13.1, 13.4, 13.7, 13.9, 14.2, 14.5, 14.7, 15.0, 15.3],
};

const WEIGHT_GIRL: Band = {
  lo:  [2.4, 3.2, 3.9, 4.5, 5.0, 5.4, 5.7, 6.0, 6.3, 6.5, 6.7, 6.9, 7.0, 7.2, 7.4, 7.6, 7.7, 7.9, 8.1, 8.2, 8.4, 8.6, 8.7, 8.9, 9.0],
  med: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9, 9.2, 9.4, 9.6, 9.8, 10.0, 10.2, 10.4, 10.6, 10.9, 11.1, 11.3, 11.5],
  hi:  [4.2, 5.5, 6.6, 7.5, 8.2, 8.8, 9.3, 9.8, 10.2, 10.5, 10.9, 11.2, 11.5, 11.8, 12.1, 12.4, 12.6, 12.9, 13.2, 13.5, 13.7, 14.0, 14.3, 14.6, 14.8],
};

const HEIGHT_BOY: Band = {
  lo:  [46.1, 50.8, 54.4, 57.3, 59.7, 61.7, 63.3, 64.8, 66.2, 67.5, 68.7, 69.9, 71.0, 72.1, 73.1, 74.1, 75.0, 76.0, 76.9, 77.7, 78.6, 79.4, 80.2, 81.0, 81.7],
  med: [49.9, 54.7, 58.4, 61.4, 63.9, 65.9, 67.6, 69.2, 70.6, 72.0, 73.3, 74.5, 75.7, 76.9, 78.0, 79.1, 80.2, 81.2, 82.3, 83.2, 84.2, 85.1, 86.0, 86.9, 87.8],
  hi:  [53.7, 58.6, 62.4, 65.5, 68.0, 70.1, 71.9, 73.5, 75.0, 76.5, 77.9, 79.2, 80.5, 81.8, 83.0, 84.2, 85.4, 86.5, 87.7, 88.8, 89.8, 90.9, 91.9, 92.9, 93.9],
};

const HEIGHT_GIRL: Band = {
  lo:  [45.4, 49.8, 53.0, 55.6, 57.8, 59.6, 61.2, 62.7, 64.0, 65.3, 66.5, 67.7, 68.9, 70.0, 71.0, 72.0, 73.0, 74.0, 74.9, 75.8, 76.7, 77.5, 78.4, 79.2, 80.0],
  med: [49.1, 53.7, 57.1, 59.8, 62.1, 64.0, 65.7, 67.3, 68.7, 70.1, 71.5, 72.8, 74.0, 75.2, 76.4, 77.5, 78.6, 79.7, 80.7, 81.7, 82.7, 83.7, 84.6, 85.5, 86.4],
  hi:  [52.9, 57.6, 61.1, 64.0, 66.4, 68.5, 70.3, 71.9, 73.5, 75.0, 76.4, 77.8, 79.2, 80.5, 81.7, 83.0, 84.2, 85.4, 86.5, 87.6, 88.7, 89.8, 90.8, 91.9, 92.9],
};

export const WHO_MAX_MONTH = 24;

/** 'Bé gái' / 'Bé trai' / anything else → the table to read. */
export function sexOf(gender: string | undefined): Sex {
  if (gender === 'Bé trai') return 'boy';
  if (gender === 'Bé gái') return 'girl';
  return 'unknown';
}

function bandFor(metric: 'weight' | 'height', sex: Sex): Band {
  const boy = metric === 'weight' ? WEIGHT_BOY : HEIGHT_BOY;
  const girl = metric === 'weight' ? WEIGHT_GIRL : HEIGHT_GIRL;
  if (sex === 'boy') return boy;
  if (sex === 'girl') return girl;
  // Gender not given in onboarding, sit between the two tables rather than
  // silently picking one, and widen to the outer bounds so we never flag a
  // healthy baby just because we guessed wrong.
  return {
    lo: boy.lo.map((v, i) => Math.min(v, girl.lo[i])),
    med: boy.med.map((v, i) => (v + girl.med[i]) / 2),
    hi: boy.hi.map((v, i) => Math.max(v, girl.hi[i])),
  };
}

/** Linear interpolation between whole months; clamped at both ends. */
function at(series: number[], months: number): number {
  const m = Math.max(0, Math.min(WHO_MAX_MONTH, months));
  const i = Math.floor(m);
  if (i >= WHO_MAX_MONTH) return series[WHO_MAX_MONTH];
  return series[i] + (series[i + 1] - series[i]) * (m - i);
}

export interface WhoPoint {
  lo: number;
  med: number;
  hi: number;
}

export function whoAt(metric: 'weight' | 'height', sex: Sex, months: number): WhoPoint {
  const b = bandFor(metric, sex);
  return { lo: at(b.lo, months), med: at(b.med, months), hi: at(b.hi, months) };
}

/** Evenly spaced band points across [fromMonth, toMonth], for the chart. */
export function whoSeries(
  metric: 'weight' | 'height',
  sex: Sex,
  fromMonth: number,
  toMonth: number,
  steps = 7
): { lo: number[]; hi: number[]; months: number[] } {
  const lo: number[] = [];
  const hi: number[] = [];
  const months: number[] = [];
  for (let i = 0; i < steps; i++) {
    const m = fromMonth + ((toMonth - fromMonth) * i) / (steps - 1);
    const p = whoAt(metric, sex, m);
    lo.push(p.lo);
    hi.push(p.hi);
    months.push(m);
  }
  return { lo, hi, months };
}

export type VerdictTone = 'good' | 'below' | 'above' | 'unknown';

export interface Verdict {
  tone: VerdictTone;
  text: string;
}

/**
 * Where a measurement sits against the WHO band for this baby's age.
 * Deliberately gentle: outside the band is "hỏi bác sĩ ở lần khám tới",
 * never a diagnosis.
 */
export function growthVerdict(
  metric: 'weight' | 'height',
  sex: Sex,
  months: number,
  value: number | null | undefined
): Verdict {
  if (value == null || !isFinite(value)) {
    return { tone: 'unknown', text: 'Thêm số đo để xem biểu đồ.' };
  }
  if (months > WHO_MAX_MONTH) {
    return { tone: 'unknown', text: 'Muby chỉ so sánh với số liệu WHO đến 24 tháng.' };
  }
  if (sex === 'unknown') {
    return { tone: 'unknown', text: 'Để so sánh với biểu đồ WHO, chọn bé trai hoặc bé gái trong hồ sơ.' };
  }
  const { lo, hi } = whoAt(metric, sex, months);
  if (value < lo) {
    return {
      tone: 'below',
      text: 'Số đo thấp hơn khoảng tham khảo của WHO. Kiểm tra lại số đo và trao đổi với bác sĩ.',
    };
  }
  if (value > hi) {
    return {
      tone: 'above',
      text: 'Số đo cao hơn khoảng tham khảo của WHO. Kiểm tra lại số đo và trao đổi với bác sĩ.',
    };
  }
  return { tone: 'good', text: 'Số đo này nằm trong khoảng tham khảo của WHO.' };
}

/* ============================================================
   PERCENTILE: where inside the healthy band a baby sits.

   The lo/med/hi table above can only say in or out. D1 asks for a
   figure, and a figure needs the WHO LMS parameters, which live in
   whoLms.ts. The maths is the WHO's own:

     z = ((X/M)^L − 1) / (L·S)     when L ≠ 0
     z = ln(X/M) / S               when L = 0

   then the percentile is the normal CDF of z.
   ============================================================ */

/** Normal CDF, via Abramowitz & Stegun 7.1.26. Max error ~1.5e-7,
 *  far below the precision a percentile is ever quoted to. */
function normalCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t *
      Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

/** Linear interpolation between whole-month LMS rows. */
function lmsAt(metric: LmsMetric, sex: Sex, months: number): LmsRow | null {
  if (sex === 'unknown') return null;
  const table = WHO_LMS[metric]?.[sex];
  if (!table) return null;
  const m = Math.max(0, Math.min(WHO_LMS_MAX_MONTH, months));
  const i = Math.floor(m);
  const lo = table[i];
  if (!lo) return null;
  const hi = table[i + 1];
  if (!hi || i >= WHO_LMS_MAX_MONTH) return lo;
  const f = m - i;
  return [lo[0] + (hi[0] - lo[0]) * f, lo[1] + (hi[1] - lo[1]) * f, lo[2] + (hi[2] - lo[2]) * f];
}

export interface Percentile {
  /** 1..99, rounded. Clamped: the tails are not worth a decimal place. */
  p: number;
  z: number;
}

/** Null when the baby's sex is unknown, the age is off the table, or the
 *  measurement is not a positive number, all cases where a figure would
 *  be made up rather than measured. */
export function percentileAt(
  metric: LmsMetric,
  sex: Sex,
  months: number,
  value: number
): Percentile | null {
  if (!(value > 0) || months < 0 || months > WHO_LMS_MAX_MONTH) return null;
  const row = lmsAt(metric, sex, months);
  if (!row) return null;
  const [L, M, S] = row;
  const z = L === 0 ? Math.log(value / M) / S : (Math.pow(value / M, L) - 1) / (L * S);
  if (!Number.isFinite(z)) return null;
  return { p: Math.min(99, Math.max(1, Math.round(normalCdf(z) * 100))), z };
}

/** The WHO median for this age and sex, including head circumference,
 *  which the lo/med/hi table above does not carry. Null when the sex is
 *  unknown or the baby is past the tables. */
export function whoMedian(metric: LmsMetric, sex: Sex, months: number): number | null {
  const row = lmsAt(metric, sex, months);
  return row ? row[1] : null;
}
