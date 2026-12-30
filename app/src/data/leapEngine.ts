/* ============================================================
   LEAP ENGINE: derives everything age-dependent from the baby's
   real date of birth (and optional due date), so the app is correct
   for every baby. Leap timing counts from the DUE date when given;
   a missing due date means the schedule uses birth as an estimate.
   ============================================================ */
import { dayAt } from './leapCalendar';
import { ForecastDay, Leap, LEAPS } from './sampleData';

export interface BabyProfile {
  name: string;      // '' allowed (optional in onboarding)
  dob: string;       // ISO 'YYYY-MM-DD'
  dueDate?: string;  // ISO, optional; leap weeks count from this when set
  gender: string;    // 'Bé gái' | 'Bé trai' | 'Chưa rõ' | ''
}

export type LeapStatus = 'in-leap' | 'between' | 'before-first' | 'after-all';

export interface SunnyState {
  daysToNext: number | null;
  nextLeap: Leap | null;
  nextDate: string | null;   // 'dd/mm'
  refLeap: Leap;             // leap the sunny content refers to (current or last finished)
}

export interface BabyState {
  ageDays: number;
  ageWeeks: number;          // whole weeks (from DOB, for age display/calendar)
  ageWeeksFrac: number;
  leapWeeksFrac: number;     // fractional weeks from due date (or DOB); drives leap math
  ageLabel: string;
  ageMonths: number;
  /** Age in months with the days kept. ageMonths floors to a whole month,
   *  which is right for a bracket label and wrong for a WHO percentile:
   *  at 3 months 14 days the two differ by 13 percentile points. */
  ageMonthsFrac: number;

  status: LeapStatus;
  leap: Leap;
  leapDay: number;
  leapTotal: number;
  daysUntilLeap: number;
  todayIntensity: number;    // 1..5
  forecast: ForecastDay[];

  sunny: SunnyState;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const VN_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/* ---------- date helpers ---------- */

/** Parse 'DD/MM/YYYY' (accepts '-' or '.' separators, loose spacing) → ISO date or null. */
export function parseDobInput(input: string): string | null {
  const m = input.trim().match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})$/);
  if (!m) return null;
  const d = parseInt(m[1], 10), mo = parseInt(m[2], 10), y = parseInt(m[3], 10);
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  if (date.getTime() > Date.now()) return null;                       // not in the future
  if (Date.now() - date.getTime() > 5 * 365 * DAY_MS) return null;    // sanity: < 5 years old
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${y}-${pad(mo)}-${pad(d)}`;
}

/** Due dates may sit slightly in the future (overdue estimates) or past. ±1 year window. */
export function parseDueDateInput(input: string): string | null {
  const m = input.trim().match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})$/);
  if (!m) return null;
  const d = parseInt(m[1], 10), mo = parseInt(m[2], 10), y = parseInt(m[3], 10);
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  if (Math.abs(Date.now() - date.getTime()) > 5 * 365 * DAY_MS) return null;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${y}-${pad(mo)}-${pad(d)}`;
}

export function formatDobDisplay(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function startOfDay(t: Date): Date {
  return new Date(t.getFullYear(), t.getMonth(), t.getDate());
}

function daysSince(iso: string, now: Date): number {
  const [y, m, d] = iso.split('-').map((s) => parseInt(s, 10));
  return Math.round((startOfDay(now).getTime() - new Date(y, m - 1, d).getTime()) / DAY_MS);
}

/** Calendar-accurate 'x tháng y ngày'. */
function ageLabelFor(dobIso: string, now: Date): { label: string; months: number } {
  const [y, m, d] = dobIso.split('-').map((s) => parseInt(s, 10));
  const dob = new Date(y, m - 1, d);
  const today = startOfDay(now);
  /* new Date(2026, 1, 31) is not 31 February, it is 3 March: the Date
     constructor rolls the overflow into the next month. A baby born on the
     31st then got an anchor PAST today and the age read "1 tháng -2 ngày".
     Clamp to the last day of the target month instead, so the 31st of
     January becomes one month old on 28 February. */
  const monthAnchor = (step: number) => {
    const t = new Date(dob.getFullYear(), dob.getMonth() + step, 1);
    const lastDay = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    return new Date(t.getFullYear(), t.getMonth(), Math.min(dob.getDate(), lastDay));
  };
  let months = (today.getFullYear() - dob.getFullYear()) * 12 + (today.getMonth() - dob.getMonth());
  let anchor = monthAnchor(months);
  /* A loop, not one correction: clamping can still leave the anchor ahead
     of today by more than a month's worth of slack. */
  while (months > 0 && anchor.getTime() > today.getTime()) {
    months -= 1;
    anchor = monthAnchor(months);
  }
  const days = Math.max(0, Math.round((today.getTime() - anchor.getTime()) / DAY_MS));
  if (months <= 0) return { label: `${Math.max(0, days)} ngày tuổi`, months: 0 };
  if (months >= 24) {
    const years = Math.floor(months / 12);
    const remM = months % 12;
    return { label: remM ? `${years} tuổi ${remM} tháng` : `${years} tuổi`, months };
  }
  return { label: days ? `${months} tháng ${days} ngày` : `${months} tháng`, months };
}

/** The Leaps count from the due date. When that is two weeks or more from the
 *  birth she sees the other age too, or the Leap looks wrong for her baby. `short` is
 *  for the narrow place beside the baby's face. */
export function dueAge(baby: BabyProfile | null, s: BabyState): { short: string; full: string } | null {
  if (!baby?.dueDate) return null;
  const leapDays = Math.round(s.leapWeeksFrac * 7);
  if (Math.abs(s.ageDays - leapDays) < 14) return null;
  if (leapDays < 0) return { short: 'Trước dự sinh', full: 'Chưa tới ngày dự sinh' };
  const weeks = Math.floor(leapDays / 7);
  const age = weeks ? weeks + ' tuần' : leapDays + ' ngày';
  return { short: 'Dự sinh: ' + age, full: age + ' tính từ ngày dự sinh' };
}

/* ---------- leap math ---------- */

/** Intensity for a fractional leap-week, the Muby v3 curve (min 1 inside a leap). */
export function intensityAtWeek(weekFrac: number): number {
  for (const lp of LEAPS) {
    if (weekFrac >= lp.range[0] && weekFrac <= lp.range[1]) {
      return Math.max(1, Math.min(5, 5 - Math.round(Math.abs(weekFrac - lp.wk) * 1.3)));
    }
  }
  return 1;
}

/* ---------- main ---------- */

export function computeBabyState(dobIso: string, dueDateIso?: string | null, now: Date = new Date()): BabyState {
  const ageDays = Math.max(0, daysSince(dobIso, now));
  const ageWeeksFrac = ageDays / 7;
  /* 30.4375 = 365.25/12, the average month WHO ages are read against. */
  const ageMonthsFrac = ageDays / 30.4375;
  const ageWeeks = Math.floor(ageWeeksFrac);
  const { label: ageLabel, months: ageMonths } = ageLabelFor(dobIso, now);

  // Keep days before the due date in the countdown for a baby born early.
  const leapDays = dueDateIso ? daysSince(dueDateIso, now) : ageDays;
  const leapWeeksFrac = leapDays / 7;

  const inLeap = LEAPS.find((lp) => leapWeeksFrac >= lp.range[0] && leapWeeksFrac <= lp.range[1]) ?? null;
  const next = LEAPS.find((lp) => lp.range[0] > leapWeeksFrac) ?? null;
  const last = [...LEAPS].reverse().find((lp) => lp.range[1] < leapWeeksFrac) ?? null;

  let status: LeapStatus;
  let leap: Leap;
  let daysUntilLeap = 0;
  if (inLeap) {
    status = 'in-leap';
    leap = inLeap;
  } else if (next) {
    status = leapWeeksFrac < LEAPS[0].range[0] ? 'before-first' : 'between';
    leap = next;
    daysUntilLeap = Math.max(1, Math.ceil(next.range[0] * 7 - leapDays));
  } else {
    status = 'after-all';
    leap = LEAPS[LEAPS.length - 1];
  }

  const leapTotal = Math.max(1, Math.round((leap.range[1] - leap.range[0]) * 7));
  const leapDay = status === 'in-leap'
    ? Math.min(leapTotal, Math.max(1, Math.floor(leapDays - leap.range[0] * 7) + 1))
    : 0;

  const todayIntensity = intensityAtWeek(leapWeeksFrac);

  const forecast: ForecastDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = dayAt(i, now);
    forecast.push({
      day: VN_DAYS[d.getDay()],
      n: intensityAtWeek((leapDays + i) / 7),
      today: i === 0,
    });
  }

  /* ---- Sunny-state engine ---- */
  const refLeap = inLeap ?? last ?? leap;
  const daysToNext = next ? Math.max(0, Math.ceil(next.range[0] * 7 - leapDays)) : null;
  const nextStart = next && daysToNext != null ? dayAt(daysToNext, now) : null;
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const sunny: SunnyState = {
    daysToNext,
    nextLeap: next,
    nextDate: nextStart ? `${pad2(nextStart.getDate())}/${pad2(nextStart.getMonth() + 1)}` : null,
    refLeap,
  };

  return {
    ageDays,
    ageWeeks,
    ageWeeksFrac,
    leapWeeksFrac,
    ageLabel,
    ageMonths,
    ageMonthsFrac,
    status,
    leap,
    leapDay,
    leapTotal,
    daysUntilLeap,
    todayIntensity,
    forecast,
    sunny,
  };
}
