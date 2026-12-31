// node scripts/test-content.cjs — real leap calculations with local notification APIs stubbed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const modules = {
  'expo-notifications': { __esModule: true, setNotificationHandler() {} },
  'react-native': { Platform: { OS: 'ios' } },
  '@react-native-async-storage/async-storage': {__esModule:true,default:{}},
};
function load(name) {
  if (modules[name]) return modules[name];
  assert.match(name, /^\.\/\w+$/);
  const file = require.resolve('../src/data/' + name + '.ts');
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  });
  const out = {};
  new Function('exports', 'require', outputText)(out, load);
  return (modules[name] = out);
}

const { LEAPS, weekRange, buildCalendar } = load('./sampleData');
const { computeBabyState } = load('./leapEngine');
const { leapReminders } = load('./notifications');
const { featured, library } = load('./library');
const profile = { dob: '2025-12-10', dueDate: '2026-01-01' };
const date = days => new Date(2026, 0, 1 + days, 9);
const at = days => computeBabyState(profile.dob, profile.dueDate, date(days));
const reminders = leapReminders(profile, date(-22));

assert.equal(reminders.length, 20);
assert.equal(at(-22).daysUntilLeap, at(0).daysUntilLeap + 22);
assert.equal(at(0).status, 'before-first');
assert.equal(at(42).status, 'between');
assert.equal(at(600).status, 'after-all');
assert.equal(at(600).sunny.nextLeap, null);
assert.equal(at(379).leap.fullName, 'Bé thử nhiều cách để lấy đồ chơi');
assert.equal(at(379).leapDay, 26);
assert.equal(at(106).leapDay, 5);
assert.equal(at(106).leapTotal, 35);
assert.equal(weekRange(LEAPS[0].range), 'Tuần 5');
assert.equal(buildCalendar(79).at(-1).current, true);
assert.equal(new Set(LEAPS.map(lp => lp.fullName)).size, 10);
assert.equal(new Set(LEAPS.flatMap(lp => lp.actions.map(a => a.what))).size, 30);
for (const lp of LEAPS) {
  const first = Math.ceil(lp.range[0] * 7);
  const last = Math.floor(lp.range[1] * 7);
  const [heads, play] = reminders.slice((lp.n - 1) * 2);
  assert.equal(+heads.at, +date(first - 3));
  // The morning after the Leap, when Tuần này shows what the baby has learned.
  assert.equal(+play.at, +date(last + 1));
  assert.notEqual(at(last + 1).leap.n === lp.n && at(last + 1).status, 'in-leap');
  assert.deepEqual(heads.data, { to: 'leap', leap: lp.n });
  assert.deepEqual(play.data, { to: 'today' });
  assert.equal(at(first - 3).daysUntilLeap, 3);
  assert.equal(at(first).leapDay, 1);
  assert.equal(at(last).leapDay, at(last).leapTotal);
  assert.equal(at(first).leap.n, lp.n);
  assert.equal(at(last).leap.n, lp.n);
  assert.equal(lp.learned.length, 3);
  for (const t of lp.learned) assert(t.length <= 16, t + ' is too long for a tile');
  assert.equal(new Set(lp.actions.map(a => a.sign)).size, 3);
  for (const a of lp.actions) assert.ok(a.title && a.why && a.what && a.sign);
}
assert.equal(leapReminders(profile, date(600)).length, 0);
assert.doesNotMatch(JSON.stringify({ LEAPS, featured, library, reminders }),
  /Sắp đến phần vui|làm bạn bất ngờ|Thế giới kế hoạch|đó là leap|quấn chặt|nằm nghiêng khi dỗ|mama/i);
console.log('PASS 10 leap windows, 30 tips, 30 skill tiles, 20 local reminders, early birth');

const { measureUnits } = load('./measureUnits');
const metric = measureUnits(false),
  imperial = measureUnits(true);
assert.equal(metric.parse('weight', '9,62'), 9.62);
assert.equal(imperial.format('weight', 9.6), '21,16 lb');
assert.equal(imperial.format('height', 76.2), '30,0 in');
assert.equal(imperial.parse('weight', '1'), 0.45359237);
assert.equal(imperial.parse('head', '18'), 45.72);
assert.equal(metric.format('head', 45.2), '45,2 cm');
for (const bad of ['', '0', '-20', '1e3', '2.3.4', '20 kg', '0,001']) {
  assert.equal(metric.parse('weight', bad), undefined);
}
for (let day = -22; day < 600; day++) {
  const s = at(day);
  const end = Math.floor(s.leap.range[1] * 7);
  const start = Math.ceil(s.leap.range[0] * 7);
  if (s.status === 'in-leap') assert.equal(s.leapTotal - s.leapDay, end - day);
  if (s.status === 'before-first' || s.status === 'between') assert.equal(s.daysUntilLeap, start - day);
}
console.log('PASS: metric storage, imperial display, invalid input, 622 daily countdowns');

const { isSample } = load('./sampleData');
for (let current = 1; current <= 10; current++) {
  for (const leap of LEAPS) {
    assert.equal(isSample(leap.n, 0, current), leap.n === current || leap.n === 8);
    assert(!isSample(leap.n, 1, current) && !isSample(leap.n, 2, current));
  }
}
async function checkSchedule() {
  const jobs = [];
  let serial = 0;
  const saved = new Map();
  Object.assign(modules['@react-native-async-storage/async-storage'].default, {
    setItem: async (k, v) => void saved.set(k, v),
    removeItem: async k => void saved.delete(k),
    getItem: async k => saved.get(k) ?? null,
  });
  const notifications = modules['expo-notifications'];
  Object.assign(notifications, {
    getPermissionsAsync: async () => ({ granted: true }),
    SchedulableTriggerInputTypes: { DATE: 'date' },
    AndroidImportance: {},
    getAllScheduledNotificationsAsync: async () => [...jobs],
    cancelScheduledNotificationAsync: async id => {
      const i = jobs.findIndex(j => j.identifier === id);
      if (i >= 0) jobs.splice(i, 1);
    },
    dismissNotificationAsync: async () => {},
    scheduleNotificationAsync: async job => {
      jobs.push({ identifier: 'n' + serial++, ...job });
    },
  });
  const api = load('./notifications');
  const p = { dob: new Date().toISOString().slice(0, 10) };
  const both = { leaps: true, weekly: true };
  assert.equal(await api.setReminders(both, p), true);
  assert.equal(jobs.length, 30);
  assert.ok(jobs.length < 64, 'iOS keeps 64');
  for (const { content } of jobs) assert.ok(['leap', 'today', 'game'].includes(content.data.to));
  // Each of the two on its own, and an install from 1.2 that only knows the first.
  assert.equal(await api.setReminders({ leaps: false, weekly: true }, p), true);
  assert.equal(jobs.length, 10);
  saved.clear();
  saved.set(api.REMINDERS_KEY, '1');
  assert.deepEqual(await api.reminderChoice(), { leaps: true, weekly: false });
  await api.syncReminders(p);
  assert.equal(jobs.length, 20);
  await Promise.all([api.syncReminders(p), api.setReminders(api.NO_REMINDERS, p)]);
  assert.equal(jobs.length, 0);
  // The feed clock keeps its own notice when the reminders are laid down again.
  const soon = { at: new Date(Date.now() + 60000), body: 'Bé đã bú bên Trái 10 phút. Mẹ đổi sang bên Phải nhé.' };
  await api.setFeedNotice(soon);
  await api.setFeedNotice(soon);
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].content.sound, 'quiet.wav');
  await api.setReminders(both, p);
  assert.equal(jobs.length, 31);
  await api.setReminders(api.NO_REMINDERS, p);
  assert.equal(jobs.length, 1);
  await api.setFeedNotice(null);
  assert.equal(jobs.length, 0);
  // Turned off in the phone's settings: "Bật" would be a lie.
  await api.setReminders(both, p);
  notifications.getPermissionsAsync = async () => ({ granted: false, canAskAgain: false });
  assert.deepEqual(await api.reminderChoice(), api.NO_REMINDERS);
  notifications.getPermissionsAsync = async () => ({ granted: true });
  notifications.scheduleNotificationAsync = async () => {
    throw Error('offline');
  };
  assert.equal(await api.setReminders(both, p), false);
  assert.deepEqual(await api.reminderChoice(), api.NO_REMINDERS);
  console.log('PASS: game access for 10 Leaps, schedule changes, failed reminder rollback');
}
checkSchedule().catch(e => {
  console.error(e);
  process.exitCode = 1;
});

// One game a week, never in the week of a Leap reminder, never after Leap 10.
{
  const { weeklyReminders } = load('./notifications');
  const { suggestedGame } = load('./today');
  const { invites } = load('./invite');
  for (let day = -22; day < 600; day += 3) {
    const now = date(day);
    const leaps = leapReminders(profile, now);
    const weekly = weeklyReminders(profile, leaps, now);
    assert.ok(weekly.length <= 10);
    for (const w of weekly) {
      assert.ok(+w.at > +now && w.at.getHours() === 9);
      assert.ok(leaps.every(l => Math.abs(l.at - w.at) >= 3.5 * 86400000));
      const then = computeBabyState(profile.dob, profile.dueDate, w.at);
      assert.notEqual(then.status, 'after-all');
      assert.equal(then.ageDays % 7, 0);
      assert.equal(w.title, 'Bé tròn ' + then.ageDays / 7 + ' tuần');
      const g = suggestedGame(then);
      assert.deepEqual(w.data, { to: 'game', leap: g.leap.n, game: g.index });
      assert.ok(w.body.includes(g.title));
    }
  }
  // The offer: three days, once more a week before the Leap, then never.
  const DAY = 86400000, t0 = 1e12;
  const { mayAsk } = load('./review');
  assert.deepEqual([{}, { first: t0 - 6.9 * DAY }, { first: t0 - 7 * DAY }, { first: t0 - 9 * DAY, asked: '1.3.0' }, { first: t0 - 9 * DAY, asked: '1.2.0' }].map(r => mayAsk(r, '1.3.0', t0)),
    [false, false, true, false, true]);
  assert.equal(invites({}, 2, 30, t0), true);
  assert.equal(invites({ first: t0 }, 2, 28, t0 + 2.9 * DAY), true);
  assert.equal(invites({ first: t0 }, 2, 27, t0 + 3.1 * DAY), false);
  assert.equal(invites({ first: t0 }, 2, 7, t0 + 23 * DAY), true);
  assert.equal(invites({ first: t0, again: 2 }, 2, 5, t0 + 25 * DAY), true);
  assert.equal(invites({ first: t0, again: 2 }, 3, 5, t0 + 60 * DAY), false);
  assert.equal(invites({ on: 'x' }, 2, 7, t0), false);
  assert.equal(invites({}, 10, 2, t0), false);
  console.log('PASS: weekly games, the offer of reminders');
}

// Figma 3.3: the same week and phase must be shown on Home and both calendars.
const { calendar, dayAt, dateAt, dateRange, firstDay, forecast, leapDays, nextLabel, phaseAt } = load('./leapCalendar');
const { leapGuide, seeDoctor } = load('./leapGuide');
assert.equal(calendar.length, 79);
assert.equal(leapGuide.length, LEAPS.length);
assert.equal(new Set(leapGuide.map(a => a.title)).size, 10);
assert.match(seeDoctor.text + seeDoctor.urgent, /38°C.*cấp cứu/);
for (const entry of leapGuide) {
  for (const key of ['title', 'story', 'when', 'learning', 'action']) assert.ok(entry[key]?.trim());
  assert.equal(new Set(entry.signs).size, 3);
  assert.ok(!entry.note || entry.note.every(t => t.trim()));
  assert.doesNotMatch(JSON.stringify(entry), /—|\*\*/);
  assert.match(entry.cdc[1], /^https:\/\/www\.cdc\.gov\//);
}
const sample = new Date(2026, 11, 19, 10);
const sampleState = computeBabyState('2025-12-05', null, sample);
assert.equal(dateAt(sampleState.leapTotal - sampleState.leapDay, sample), '28/12');
assert.equal(nextLabel(sampleState), 'Leap 9 bắt đầu khoảng 26/01 · Còn 38 ngày');
assert.equal(dateRange(1, sample), '20 – 26/12');
assert.equal(dateRange(-4, sample, true, true), '15/12 – 21/12/2026');
assert.equal(dateRange(10, sample), '29/12/2026 – 04/01/2027');
assert.equal(phaseAt(leapDays(sampleState)).week, 54);
assert.equal(phaseAt(leapDays(sampleState)).tone, 2);
assert.equal(nextLabel(at(555)), null);
assert.equal(nextLabel(at(559)), null);
assert.equal(phaseAt(-4).before, true);
assert.equal(phaseAt(557).label, 'Sau Leap 10');
const transition = computeBabyState('2025-12-05', null, new Date(2027, 0, 21));
assert.deepEqual(forecast(transition, 1).map(d => d.leap?.n ?? 0), [0, 0, 0, 0, 9, 9, 9]);
for (const cell of calendar) {
  const { week, leap, tone } = cell;
  assert.equal(tone, !leap ? 0 : Math.abs(week - leap.wk) <= 1 ? 2 : 1);
  for (let i = 0; i < 7; ++i) {
    const day = firstDay(week) + i;
    assert.equal(phaseAt(day).week, week);
    const state = at(day);
    assert.equal(state.status === 'in-leap' ? state.leap.n : null, leap?.n ?? null);
  }
}
for (let day = -22; day < 600; day++) {
  const s = at(day);
  for (const start of [0, 1]) {
    const days = forecast(s, start, date(day));
    assert.equal(days.length, 7);
    days.forEach((d, i) => {
      const target = at(day + start + i);
      assert.equal(d.leap?.n ?? null, target.status === 'in-leap' ? target.leap.n : null);
      assert.equal(d.date.toDateString(), date(day + start + i).toDateString());
      assert.equal(d.offset, start + i);
    });
  }
  if (s.sunny.daysToNext != null) {
    assert.equal(s.sunny.nextDate, dateAt(s.sunny.daysToNext, date(day)));
    assert.equal(at(day + s.sunny.daysToNext).leapDay, 1);
  }
}
assert.equal(dayAt(1, new Date(2026, 10, 1)).getDate(), 2);

// 3.4: what Tuần này, Leap → Hôm nay and their sheets say on every single day.
const { weekTips, tipFor } = load('./weekTips');
const { easyStage, leapToday, suggestedGame, weekCards, weekHeading } = load('./today');
const { SKILLS } = load('./skills');
const { EASY } = load('./easy');
const { gameAt, skillGame } = load('./sampleData');
const { thisWeek } = load('./leapCalendar');
assert.equal(weekTips.length, 79);
assert.equal(new Set(weekTips.map(t => t[0])).size, 79);
assert.equal(new Set(weekTips.map(t => t[1])).size, 79);
const said = x => {
  const text = JSON.stringify(x);
  assert.doesNotMatch(text, /undefined|NaN|null null|\[object|—|quấy nhất/, text);
  for (const s of text.match(/"(?:[^"\\]|\\.)*"/g)) assert.notEqual(s.trim(), '""', text);
};
for (let day = -22; day < 600; day++) {
  const today = date(day);
  const s = at(day);
  const head = weekHeading(s, today);
  const card = leapToday(s, today);
  const sheet = weekCards(s, today);
  said({ title: head.title, sub: head.sub, pill: head.pill ?? '-' });
  said({ ...card, article: card.article ?? 0 });
  said(sheet);
  assert.equal(sheet.cards.length, 2);
  assert.notEqual(sheet.cards[0].text, sheet.cards[1].text);
  const game = suggestedGame(s);
  // A tried one gives way to one that is new; with all three tried it stays.
  assert.notEqual(suggestedGame(s, (_, i) => i === game.index).index, game.index);
  assert.equal(suggestedGame(s, () => true).index, game.index);
  // Another one tomorrow, unless tomorrow is another Leap.
  if (day > -22) {
    const before = suggestedGame(at(day - 1));
    if (before.leap === game.leap) assert.notEqual(before.index, game.index);
  }
  assert.ok(game.leap.sunnyPlay[game.index].title === game.title);
  if (s.status === 'in-leap') assert.equal(game.leap.n, s.leap.n);
  else assert.doesNotMatch(head.title, /đang ở Leap/);
  assert.equal(head.pill === null, s.status === 'after-all');
  assert.ok(tipFor(phaseAt(leapDays(s)).week).every(Boolean));
  // Monday to Sunday by the phone's date, with today where it belongs.
  const days = thisWeek(s, today);
  assert.deepEqual(days.map(d => d.date.getDay()), [1, 2, 3, 4, 5, 6, 0]);
  assert.equal(days.filter(d => !d.offset).length, 1);
  assert.equal(days.find(d => !d.offset).date.toDateString(), today.toDateString());
  for (const d of days) {
    const there = at(day + d.offset);
    assert.equal(d.leap?.n ?? null, there.status === 'in-leap' ? there.leap.n : null);
  }
}
// 1.1: three skills for each Leap, each with its own words and its own game.
said(SKILLS);
said(EASY);
assert.equal(SKILLS.length, 10);
const skills = SKILLS.flatMap(s => s.list);
for (const k of ['name', 'see', 'why', 'try']) assert.equal(new Set(skills.map(s => s[k])).size, 30, k);
assert.equal(new Set(SKILLS.map(s => s.intro)).size, 10);
const practised = LEAPS.map(l => [0, 1, 2].map(i => gameAt(l, skillGame(l.n, i)).title));
assert.equal(new Set(practised.flat()).size, 30);
assert.deepEqual(practised[7], ['Mở hộp lấy bóng', 'Hai lựa chọn', 'Cất đồ cùng mẹ']);
assert.ok(!LEAPS.some(l => l.sunnyPlay.length !== 3 || l.sunnyPlay.some(g => g.title === 'Cất đồ cùng mẹ')));
// EASY: ten Leaps and the three times around them, and every day has one.
assert.deepEqual(EASY.map(e => e.stage), ['before', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 'between', 'after']);
for (const e of EASY) assert.equal(!!e.sub, typeof e.stage === 'number');
for (let day = -22; day < 600; day++) {
  const s = at(day);
  const stage = easyStage(s);
  assert.ok(EASY.some(e => e.stage === stage));
  if (s.status === 'in-leap') assert.equal(stage, s.leap.n);
}
// No solid food before about six months.
assert.deepEqual(EASY.filter(e => e.milk).map(e => e.stage), ['before', 1, 2, 3, 4]);

// 1.1: the diary.
{
  const L = load('./logText');
  const t = (d, h, m = 0) => new Date(2026, 11, d, h, m).getTime();
  const now = t(29, 15, 24);
  // Which side, from new entries and from the sentence of old ones.
  assert.equal(L.feedText('Bú mẹ', 6, 'left'), 'Bú mẹ · Trái · 6 phút');
  assert.equal(L.feedText('Bú mẹ', 6, 'both', 'bên trái 4p · bên phải 2p'), 'Bú mẹ · 6 phút (bên trái 4p · bên phải 2p)');
  assert.equal(L.feedText('Ăn dặm', 15, null), 'Ăn dặm · 15 phút');
  for (const [detail, kind, side] of [
    ['Bú mẹ · Trái · 6 phút', 'Bú mẹ', null],
    ['Bú mẹ · 6 phút (bên trái 4p · bên phải 2p)', 'Bú mẹ', 'both'],
    ['Bú mẹ · 4 phút (bên phải 4p)', 'Bú mẹ', 'right'],
    ['Bú bình · 20 phút', 'Bú bình', null],
  ]) {
    assert.equal(L.feedKind(detail), kind);
    assert.equal(L.sideOf({ detail }), side);
    assert.ok(L.minutesFrom(detail) > 0);
    assert.equal(L.mlOf(detail), null);
  }
  const feed = (detail, more) => ({ type: 'feed', detail, ...more });
  const nursed = feed('Bú mẹ · Trái · 6 phút', { side: 'left', lastSide: 'left', minutes: 6 });
  assert.equal(L.lastSide([feed('120 ml'), { type: 'sleep', detail: '1 giờ' }, nursed]), 'left');
  assert.equal(L.lastSide([feed('Bú mẹ · 6 phút (bên trái 4p · bên phải 2p)', { side: 'both', lastSide: 'right' }), nursed]), 'right');
  // Both sides by hand: nobody knows the order, so an older feed must not answer for it.
  assert.equal(L.lastSide([feed('Bú mẹ · Cả hai · 6 phút', { side: 'both' }), nursed]), null);
  assert.equal(L.lastSide([]), null);
  // The figures over a day.
  assert.deepEqual(
    L.dayTotals([feed('100 ml'), nursed, { type: 'sleep', detail: '1 giờ 30 phút' }, { type: 'diaper', detail: 'Tã ướt' }]),
    { feeds: '2 cữ', sleep: '1 giờ 30', diapers: '1 lần' },
  );
  assert.deepEqual(L.dayTotals([nursed]), { feeds: '1 cữ', sleep: '0 giờ', diapers: '0 lần' });
  assert.deepEqual(L.dayTotals([{ type: 'mood', detail: 'Vui vẻ' }]), { feeds: '0 cữ', sleep: '0 giờ', diapers: '0 lần' });
  // The two days of the time sheet.
  const days = (a, b) => L.dayPair(a, b).map(x => new Date(x).getDate());
  assert.deepEqual(days(now, now), [28, 29]);
  assert.deepEqual(days(t(28, 23), now), [28, 29]);
  assert.deepEqual(days(t(17, 23), now), [17, 18]);
  assert.deepEqual(days(t(17, 9), t(17, 9, 53)), [16, 17]);
  // Never past now, never over the other end; midnight stays on its day.
  assert.equal(L.timeOn(t(29, 0), 23, 0, -Infinity, now), now);
  assert.equal(L.timeOn(t(28, 0), 23, 0, -Infinity, now), t(28, 23));
  assert.equal(L.timeOn(t(29, 0), 5, 0, t(29, 6, 1) + 30000, now), t(29, 6, 1));
  assert.equal(L.shortDay(t(28, 23), now), 'Hôm qua');
  assert.equal(L.timeAndDay(now, now), '15:24');
  assert.equal(L.timeAndDay(t(28, 18, 30), now), '18:30 hôm qua');
  assert.equal(L.timeAndDay(t(17, 8, 5), now), '8:05 ngày 17/12');

  // Measurements: the pad and the forgotten comma.
  const M = load('./measureUnits');
  const type = keys => [...keys].reduce((v, k) => M.pressKey(v, k === '<' ? 'del' : k), '');
  assert.equal(type('9,6'), '9,6');
  assert.equal(type(',5'), '0,5');
  assert.equal(type('9,,655'), '9,65');
  assert.equal(type('12345'), '123');
  assert.equal(type('05'), '5');
  assert.equal(type('96<<<'), '');
  assert.deepEqual(M.oddMeasure('weight', 96), { meant: 9.6 });
  assert.deepEqual(M.oddMeasure('height', 755), { meant: 75.5 });
  assert.deepEqual(M.oddMeasure('head', 12), { meant: null });
  for (const [k, v] of [['weight', 9.6], ['weight', 2.4], ['height', 48], ['head', 45.2]]) assert.equal(M.oddMeasure(k, v), null);
}
console.log('PASS 1.1: 30 skills, 13 EASY stages, sides, day totals, time sheet, number pad');
// The two weeks the design draws.
const drawn = computeBabyState('2025-11-01', null, new Date(2025, 11, 30));
assert.equal(drawn.status, 'in-leap');
const newYear = thisWeek(computeBabyState('2026-10-28', null, new Date(2026, 11, 29)), new Date(2026, 11, 29));
assert.deepEqual(newYear.map(d => dateAt(d.offset, new Date(2026, 11, 29))),
  ['28/12', '29/12', '30/12', '31/12', '01/01', '02/01', '03/01']);
console.log('PASS 3.4: 79 week tips, 622 days of words, Monday weeks, New Year, skills of 10 Leaps');
console.log('PASS 3.3: 79 weeks, 10 articles, 8,708 forecast days, due-date transitions, year boundaries');
