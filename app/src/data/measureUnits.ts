export type BodyMetric = 'weight' | 'height' | 'head';

// Logs and WHO tables always use kg and cm, independent of the preference.
export function measureUnits(imperial: boolean) {
  const scale = (key: BodyMetric) => (!imperial ? 1 : key === 'weight' ? 0.45359237 : 2.54);
  const label = (key: BodyMetric) => (key === 'weight' ? (imperial ? 'lb' : 'kg') : imperial ? 'in' : 'cm');
  const display = (key: BodyMetric, metric: number) => metric / scale(key);
  const format = (key: BodyMetric, metric: number) => {
    const value = Number(display(key, metric).toFixed(key === 'weight' ? 2 : 1));
    return String(value).replace('.', ',') + ' ' + label(key);
  };
  const parse = (key: BodyMetric, input: string) => {
    const value = input.trim().replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(value)) return undefined;
    const n = Number(value) * scale(key);
    return n > 0 && Number.isFinite(n) ? n : undefined;
  };
  return { label, display, format, parse };
}

/** What a child of the ages in this app can measure, in kg and cm. */
const USUAL: Record<BodyMetric, readonly [number, number]> = { weight: [1, 25], height: [35, 110], head: [25, 60] };
const usual = (key: BodyMetric, metric: number) => metric >= USUAL[key][0] && metric <= USUAL[key][1];

/** null when the figure looks right. Otherwise the figure ten times smaller,
 *  if that one would: 96 kg is most likely 9,6 with its comma forgotten. */
export function oddMeasure(key: BodyMetric, metric: number): { meant: number | null } | null {
  if (usual(key, metric)) return null;
  return { meant: usual(key, metric / 10) ? metric / 10 : null };
}

/** The figure after one key of the pad. "del" takes the last character. */
export function pressKey(value: string, key: string): string {
  if (key === 'del') return value.slice(0, -1);
  if (key === ',') return value.includes(',') ? value : (value || '0') + ',';
  const next = value === '0' ? key : value + key;
  return /^\d{1,3}(,\d{0,2})?$/.test(next) ? next : value;
}
