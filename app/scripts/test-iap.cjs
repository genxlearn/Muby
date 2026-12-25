// Run with node scripts/test-iap.cjs. No native StoreKit or network required.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const ts = require('typescript');
function compile(path) {
  const source = readFileSync(require.resolve(path), 'utf8');
  return ts.transpileModule(source, {compilerOptions: {
    target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
  }}).outputText;
}
const js = compile('../src/data/iap.ts');
const api = {};
let update, error, timeout, grants = 0, finishes = 0, requests = 0, removed = 0;
let catalog = [], owned = [];
const sub = {remove() { removed++; }};
const store = {
  initConnection: async () => true,
  fetchProducts: async () => catalog,
  purchaseUpdatedListener(fn, options) {
    assert.equal(options.dedupeTransactionIOS, false);
    update = fn;
    return sub;
  },
  purchaseErrorListener(fn) { error = fn; return sub; },
  requestPurchase: async ({request}) => {
    assert.equal(request.apple.andDangerouslyFinishTransactionAutomatically, false);
    requests++;
    return null;
  },
  finishTransaction: async ({isConsumable}) => { assert.equal(isConsumable, false); finishes++; },
  restorePurchases: async () => {},
  getAvailablePurchases: async () => owned,
};
new Function('exports','require','setTimeout','clearTimeout',js)(
  api, name => { assert.equal(name,'expo-iap'); return store; },
  fn => { timeout = fn; return fn; }, () => {}
);
const tick = () => new Promise(resolve => setImmediate(resolve));
async function test() {
  const stop = api.observePremium(async () => { grants++; });
  const p = {productId: api.PREMIUM_PRODUCT_ID, id:'1', purchaseState:'purchased'};
  assert.equal((await api.purchasePremium()).kind,'unavailable');
  assert.equal(requests,0);
  catalog = [{id:p.productId}];
  const first = api.purchasePremium();
  await tick();
  assert.equal(requests,1);
  update({...p, productId:'other'});
  update({...p, purchaseState:'pending'});
  update({...p, revocationDateIOS:123});
  assert.equal(grants,0);
  update(p); update(p);
  assert.equal((await first).kind,'owned');
  assert.deepEqual([grants, finishes],[1,1]);
  const cancelled = api.purchasePremium();
  await tick();
  error({code:'user-cancelled'});
  assert.equal((await cancelled).kind,'cancelled');
  const late = api.purchasePremium();
  await tick();
  timeout();
  assert.equal((await late).kind,'unavailable');
  update({...p,id:'2'});
  await tick();
  assert.deepEqual([grants, finishes],[2,2]);
  owned = [{...p,purchaseState:'pending'}];
  assert.equal((await api.restorePremium()).kind,'unavailable');
  owned = [p];
  assert.equal((await api.restorePremium()).kind,'owned');
  stop();
  assert.equal(removed,2);
  await testPersistence(p);
  console.log('PASS: catalog, dispatch, SKU, pending, revoked, duplicates, cancellation, late approval, restore, cleanup');
}

async function testPersistence(p) {
  let raw = null, cached = null, unblock, failWrite = true, failFinish = true;
  const writes = [];
  const storage = {
    async getItem() { return cached; },
    async setItem(key, value) {
      assert.equal(key, 'bww.premium.v2.local');
      writes.push(JSON.parse(value));
      if (writes.length === 1) await new Promise(resolve => { unblock = resolve; });
      // iOS updates the in-memory manifest before writing it to disk.
      cached = value;
      if (failWrite && JSON.parse(value).purchased) throw new Error('disk full');
      raw = value;
    },
  };
  const records = {};
  new Function('exports','require',compile('../src/data/premiumRecord.ts'))(
    records, () => ({__esModule:true, default: storage})
  );
  let attempts = 0, unlocked = false;
  store.finishTransaction = async () => {
    assert.equal(JSON.parse(raw).purchased, true);
    attempts++;
    if (failFinish) throw new Error('store offline');
  };
  const stop = api.observePremium(async () => {
    await records.updatePremiumRecord(cur => cur.purchased ? cur : {...cur, purchased:true});
    unlocked = true;
  });
  const launch = records.updatePremiumRecord();
  let result;
  const buy = api.purchasePremium().then(r => { result = r; });
  await tick();
  update(p); update(p);
  await tick();
  assert.deepEqual([writes.length, unlocked, attempts, result], [1, false, 0, undefined]);
  unblock();
  const trial = await launch;
  assert.equal(trial.trialStart, null, 'launch must never consume the free trial');
  assert.equal(records.trialDays(trial), 0);
  const started = records.beginTrial(trial);
  assert.equal(records.trialDays(started, started.trialStart), 7);
  // The app says "đến hết ngày …", so the last day runs to midnight.
  const end = records.trialEnd(started.trialStart);
  assert.ok(end >= started.trialStart + 7 * 86400000 && end < started.trialStart + 8 * 86400000);
  assert.equal(records.trialDays(started, end - 1), 1);
  assert.equal(records.trialDays(started, end + 1), 0);
  assert.equal(records.beginTrial(started), started);
  const expired = {...started, trialStart: Date.now() - 8 * 86400000};
  assert.equal(records.beginTrial(expired), expired, 'an expired trial cannot restart');
  const owner = {purchased:true, trialStart:null};
  assert.equal(records.beginTrial(owner), owner);
  assert.equal(records.trialDays({...started, purchased:true}), 0);
  console.log('PASS: opt-in 7-day trial, expiration, no restart, lifetime owner');
  await buy;
  assert.equal(result.kind, 'unavailable');
  assert.equal(result.message, api.PREMIUM_SAVE_ERROR);
  assert.deepEqual([unlocked, attempts, JSON.parse(raw).purchased], [false, 0, false]);
  assert.equal(JSON.parse(cached).purchased, true);
  assert.deepEqual(await records.updatePremiumRecord(), trial);

  failWrite = false;
  const retry = api.purchasePremium();
  await tick();
  update(p); update(p);
  await tick();
  assert.equal((await retry).kind, 'owned');
  assert.deepEqual(JSON.parse(raw), {...trial, purchased:true});
  assert.deepEqual([unlocked, attempts, writes.length], [true, 1, 3]);
  failFinish = false;
  await update(p);
  await update(p);
  assert.deepEqual([attempts, writes.length], [2, 3]);
  stop();
  console.log('PASS: delayed trial write, failed save, redelivery, durable grant, finish retry');
}
const watchdog = setTimeout(() => { throw new Error('IAP test stalled'); }, 5000);
test().catch(e => {console.error(e); process.exitCode = 1;}).finally(() => clearTimeout(watchdog));
