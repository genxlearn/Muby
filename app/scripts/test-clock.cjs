// node scripts/test-clock.cjs — what the feed clock comes to, and what the diary says about it.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const src = path.join(__dirname, '../src');
const stubs = {
  react: { createContext: () => ({}), useSyncExternalStore() {} },
  '@react-native-async-storage/async-storage': { __esModule: true, default: {} },
  '../navigation/AppContext': {},
  './LogContext': {},
};
const cache = {};
function load(file) {
  if (cache[file]) return cache[file];
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React },
  }).outputText;
  const out = (cache[file] = {});
  new Function('exports', 'require', code)(out, id => {
    if (stubs[id]) return stubs[id];
    const at = path.join(path.dirname(file), id);
    return load([at + '.ts', at + '.tsx'].find(fs.existsSync));
  });
  return out;
}
const { countFeed, switchAt, bothDone } = load(src + '/state/feedClock.ts');
const t = load(src + '/data/logText.ts');
const MIN = 60000;
const now = new Date(2026, 11, 30, 14, 0).getTime();
const feed = (side, ran, left, right, more) => ({ kind: 'feed', startedAt: now - 30 * MIN, side, sideSince: now - ran * MIN, leftMs: left * MIN, rightMs: right * MIN, ...more });

let c = countFeed(feed('right', 6, 8, 0), now);
assert.deepEqual([c.minutes, c.side, c.lastSide, c.short, c.long], [14, 'both', 'right', false, false]);
const detail = t.feedText('Bú mẹ', c.minutes, c.side, c.split);
assert.equal(t.sidesText({ detail, minutes: 14, side: 'both' }), 'Trái 8 phút · Phải 6 phút');
// The two sides add up to the total, however they round.
c = countFeed(feed('right', 6.4, 8.4, 0), now);
assert.equal(c.minutes, 14);
// A side that ran is never lost, however short, and the last one is known.
c = countFeed(feed('right', 24 / 60, 38 / 60, 0), now);
assert.deepEqual([c.side, c.lastSide, c.minutes, c.short], ['both', 'right', 1, false]);
let kept = { detail: t.feedText('Bú mẹ', c.minutes, c.side, c.split), minutes: 1, side: 'both', lastSide: 'right' };
assert.equal(t.amountOf({ type: 'feed', label: '', at: 0, ...kept }), '1 phút (bên trái dưới 1 phút · bên phải dưới 1 phút)');
assert.equal(t.sidesText(kept), 'Trái dưới 1 phút · Phải dưới 1 phút');
assert.equal(t.lastFeedText(kept), 'Trái dưới 1 phút rồi Phải dưới 1 phút');
assert.equal(t.minutesFrom(kept.detail), 1);
c = countFeed(feed('left', 0.3, 0, 9), now);
kept = { detail: t.feedText('Bú mẹ', c.minutes, c.side, c.split), lastSide: c.lastSide };
assert.equal(t.lastFeedText(kept), 'Phải 9 phút rồi Trái dưới 1 phút');
assert.equal(t.lastFeedText({ ...kept, lastSide: undefined }), 'Trái dưới 1 phút · Phải 9 phút');
// A tap on the wrong side, put right at once, is not a feed on it.
c = countFeed(feed('left', 3 / 60, 0, 9), now);
assert.deepEqual([c.side, c.split, c.minutes, c.lastSide], ['right', undefined, 9, 'right']);
assert.equal(countFeed(feed('left', 0.1, 0, 0), now).short, true);
assert.equal(countFeed(feed('left', 0.99, 0, 0), now).short, true);
assert.equal(countFeed(feed('left', 1, 0, 0), now).short, false);
assert.equal(countFeed(feed('left', 60, 0, 0), now).long, false);
assert.equal(countFeed(feed('left', 180, 0, 0), now).long, true);
// Paused, now or by an older build: nothing is added.
assert.equal(countFeed(feed(null, 500, 8, 0, { last: 'left' }), now).minutes, 8);
assert.equal(countFeed(feed(null, 500, 8, 6, { held: 'right' }), now).lastSide, 'right');

// Once a side, counted from what it already had.
assert.equal(switchAt(feed('left', 3, 0, 0), 10), now + 7 * MIN);
assert.equal(switchAt(feed('left', 3, 4, 0), 10), now + 3 * MIN);
assert.equal(switchAt(feed('left', 1, 10, 0), 10), null);
assert.equal(switchAt(feed(null, 1, 2, 0), 10), null);
for (const none of [null, undefined]) assert.equal(switchAt(feed('left', 99, 0, 0), none), null);
assert.equal(bothDone(feed('right', 10, 10, 0), 10), true);
assert.equal(bothDone(feed('right', 10, 4, 0), 10), false);

assert.equal(t.sidesText({ detail: 'Bú mẹ · Trái · 6 phút', side: 'left' }), 'Trái 6 phút');
assert.equal(t.sidesText({ detail: 'Bú mẹ · 20 phút', side: 'both', minutes: 20 }), 'Cả hai bên 20 phút');
const at = new Date();
at.setHours(0, 5, 0, 0);
assert.equal(t.savedText({ type: 'sleep', label: '', detail: '3 giờ', minutes: 180, at: +at }), 'giấc ngủ 3 giờ (0:05 đến 3:05)');
assert.equal(t.savedText({ type: 'feed', label: '', detail: '100 ml', at: +at }), 'cữ bú bình 100 ml lúc 0:05');
assert.equal(t.savedText({ type: 'diaper', label: '', detail: 'Tã ướt', at: +at }), 'tã ướt lúc 0:05');
const slept = n => t.dayTotals([{ type: 'sleep', label: '', detail: '', minutes: n, at: 0 }]).sleep;
assert.deepEqual([slept(302), slept(315), slept(300)], ['5 giờ 2 phút', '5 giờ 15', '5 giờ']);
assert.deepEqual([4 * 60 + 1, 14 * 60 + 59, 26 * 60, 72 * 60 + 5].map(t.overText), ['4 giờ', '14 giờ', '1 ngày', '3 ngày']);
const fed = detail => ({ type: 'feed', label: '', detail, at: 0 });
assert.equal(t.dayTotals(['Bú mẹ · Trái · 6 phút', '140 ml', 'Ăn dặm · Vừa', 'Ăn dặm · 15 phút'].map(fed)).feeds, '2 cữ');
assert.deepEqual(['140 ml', 'Bú bình · 20 phút', 'Ăn dặm · Ít'].map(d => t.entryArt(fed(d))), [0, 0, 'hungry']);
const limit = h => t.sleepLimit(new Date(2026, 11, 30, h, 30).getTime()) / 60;
assert.deepEqual([5, 6, 17, 18].map(limit), [14, 4, 4, 14]);
console.log('PASS: feed clock, one reminder a side, what is said after saving, sleep limits');
