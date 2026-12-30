/* ============================================================
   WHO CHILD GROWTH STANDARDS, 0 to 24 months: where one measurement of
   one baby sits beside other babies of the same age and sex.

   Everything comes from the WHO LMS parameters in whoLms.ts, with the
   WHO's own formulas:

     z = ((X/M)^L − 1) / (L·S)       z = ln(X/M) / S       when L = 0
     X = M · (1 + L·S·z)^(1/L)       X = M · e^(S·z)       when L = 0

   The range Muby shows is z −2 to +2, the WHO's usual reference range.
   ============================================================ */

import { WHO_LMS, WHO_LMS_MAX_MONTH, LmsMetric, LmsRow } from './whoLms';

export type Sex = 'boy' | 'girl' | 'unknown';

export const WHO_MAX_MONTH = WHO_LMS_MAX_MONTH;

/** 'Bé gái' / 'Bé trai' / anything else → the table to read. */
export function sexOf(gender: string | undefined): Sex {
  if (gender === 'Bé trai') return 'boy';
  if (gender === 'Bé gái') return 'girl';
  return 'unknown';
}

/** Linear interpolation between whole-month LMS rows. Null off the table. */
function lmsAt(metric: LmsMetric, sex: Sex, months: number): LmsRow | null {
  if (sex === 'unknown' || !(months >= 0 && months <= WHO_MAX_MONTH)) return null;
  const table = WHO_LMS[metric][sex];
  const i = Math.floor(months);
  const lo = table[i];
  const hi = table[i + 1];
  if (!hi) return lo;
  const f = months - i;
  return [lo[0] + (hi[0] - lo[0]) * f, lo[1] + (hi[1] - lo[1]) * f, lo[2] + (hi[2] - lo[2]) * f];
}

export interface WhoBand {
  lo: number;
  med: number;
  hi: number;
}

/** Null when the sex is not known or the age is off the table: a range
 *  there would be made up. */
export function whoBand(metric: LmsMetric, sex: Sex, months: number): WhoBand | null {
  const row = lmsAt(metric, sex, months);
  if (!row) return null;
  const [L, M, S] = row;
  const x = (z: number) => (L === 0 ? M * Math.exp(S * z) : M * Math.pow(1 + L * S * z, 1 / L));
  return { lo: x(-2), med: M, hi: x(2) };
}

/** Normal CDF, via Abramowitz & Stegun 7.1.26. Max error ~1.5e-7,
 *  far below the precision a percentile is ever quoted to. */
function normalCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

/** Of 100 babies of this age and sex, how many measure less. 1 to 99. */
export function percentileAt(metric: LmsMetric, sex: Sex, months: number, value: number): number | null {
  const row = lmsAt(metric, sex, months);
  if (!row || !(value > 0)) return null;
  const [L, M, S] = row;
  const z = L === 0 ? Math.log(value / M) / S : (Math.pow(value / M, L) - 1) / (L * S);
  return Number.isFinite(z) ? Math.min(99, Math.max(1, Math.round(normalCdf(z) * 100))) : null;
}

/* ---------- The age to compare at ---------- */

const DAY = 86400000;
const MONTH = 30.4375;
/** Born this many days before the due date or more, a baby is compared by
 *  the age counted from the due date.
 *  ⚠️ For a paediatrician to confirm before release. */
export const EARLY_DAYS = 21;

const midnight = (iso: string) => +new Date(iso + 'T00:00:00');
const daysBetween = (from: number, to: number) => {
  const d = new Date(to);
  return Math.round((+new Date(d.getFullYear(), d.getMonth(), d.getDate()) - from) / DAY);
};

export const isEarly = (baby: { dob: string; dueDate?: string }) =>
  !!baby.dueDate && Math.round((midnight(baby.dueDate) - midnight(baby.dob)) / DAY) >= EARLY_DAYS;

/** Age in months on one day. `months` is the one to read the tables with;
 *  it is below zero before the due date of a baby born early. `past` once
 *  the baby is over 24 months old, counted from birth. */
export function ageOn(baby: { dob: string; dueDate?: string }, at: number) {
  const real = daysBetween(midnight(baby.dob), at) / MONTH;
  const months = isEarly(baby) ? daysBetween(midnight(baby.dueDate!), at) / MONTH : real;
  return { months, past: real > WHO_MAX_MONTH };
}

/* ---------- What to tell her ---------- */

/** A reading older than this no longer says how the baby is doing now. */
export const STALE_DAYS = 60;

export type Verdict =
  | { kind: 'past' | 'gender' | 'before' }
  | { kind: 'low' | 'high' | 'in' | 'stale' | 'first'; band: WhoBand; percent: number };

/** The latest reading of one measure. `round` gives the figure as the page
 *  prints it, so that 7,1 is never "below 7,1". A reading outside the range
 *  is said even when it is old or the only one. */
export function verdictOf(
  metric: LmsMetric,
  baby: { dob: string; dueDate?: string; gender: string },
  reading: { value: number; at: number },
  count: number,
  round: (n: number) => number = n => Math.round(n * 10) / 10,
  now = Date.now(),
): Verdict {
  const { months, past } = ageOn(baby, reading.at);
  if (past) return { kind: 'past' };
  const sex = sexOf(baby.gender);
  if (sex === 'unknown') return { kind: 'gender' };
  const band = whoBand(metric, sex, months);
  if (!band) return { kind: 'before' };
  const percent = percentileAt(metric, sex, months, reading.value) ?? 50;
  const value = round(reading.value);
  const kind =
    value < round(band.lo)
      ? 'low'
      : value > round(band.hi)
        ? 'high'
        : daysBetween(reading.at, now) > STALE_DAYS
          ? 'stale'
          : count < 2
            ? 'first'
            : 'in';
  return { kind, band, percent };
}
