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
