/* ============================================================
   IN-APP PURCHASE, the one-off Muby Premium unlock.

   Wraps expo-iap, which is one of the two libraries Expo's own guide
   points to for SDK 57 (https://docs.expo.dev/guides/in-app-purchases/).
   It talks to StoreKit directly: no third-party service, no extra
   account, which is the right weight for a single non-consumable.

   Everything here degrades to "unavailable" rather than throwing. The
   native module is absent in Expo Go and in any build made before this
   library was added, and a paywall that crashes is worse than one that
   says it cannot sell right now.

   ⚠️ Nothing sells until the product id below exists as a
   non-consumable in App Store Connect, in the "Ready to Submit" state
   at least. Until then fetchProduct returns null and the paywall says
   so honestly.

   On validation: the unlock is granted on the device's word. For a
   one-off purchase at this price that is the usual trade, and it is
   what the app already does with its local premium record. Server-side
   receipt checking would need a server this app does not have.
   ============================================================ */

/** Must match the Product ID created in App Store Connect exactly. */
export const PREMIUM_PRODUCT_ID = 'com.muby.app.premium.lifetime';

export interface IapProduct {
  id: string;
  /** Localised, with the store's own currency symbol, show this rather
   *  than our hardcoded đồng figure whenever it is available. */
  displayPrice: string;
  title: string;
}

type Iap = typeof import('expo-iap');

/** The native module, or null where it isn't built in. Resolved once. */
let mod: Iap | null | undefined;
function load(): Iap | null {
  if (mod !== undefined) return mod;
  try {
    // Required lazily: importing at module scope would throw at startup
    // in a build without the native side.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    mod = require('expo-iap') as Iap;
  } catch {
    mod = null;
  }
  return mod;
}

let connection: Promise<Iap | null> | undefined;
async function connect(): Promise<Iap | null> {
  const m = load();
  if (!m) return null;
  connection ??= Promise.resolve().then(() => m.initConnection())
    .then(ok => ok ? m : null).catch(() => null);
  const current = connection;
  const result = await current;
  if (!result && current === connection) connection = undefined;
  return result;
}

/** True when this build can actually reach the store. */
export async function isStoreAvailable(): Promise<boolean> {
  return (await connect()) != null;
}

/** The product as the store describes it, or null when the store is
 *  unreachable or the product has not been created yet. */
export async function fetchProduct(): Promise<IapProduct | null> {
  const m = await connect();
  if (!m) return null;
  try {
    const found = await m.fetchProducts({ skus: [PREMIUM_PRODUCT_ID], type: 'in-app' });
    const p = Array.isArray(found) ? found[0] : null;
    if (p?.id !== PREMIUM_PRODUCT_ID) return null;
    return {
      id: p.id ?? PREMIUM_PRODUCT_ID,
      displayPrice: p.displayPrice ?? '',
      title: p.title ?? 'Muby Premium',
    };
  } catch {
    return null;
  }
}

export type PurchaseOutcome =
  /** Purchase saved by the observer, or ownership confirmed on restore. */
  | { kind: 'owned' }
  /** She backed out at the sheet, or Apple reported it that way. */
  | { kind: 'cancelled' }
  /** No product, no store, no network. Message is for her, in Vietnamese. */
  | { kind: 'unavailable'; message: string };

const UNAVAILABLE =
  'Chưa thể thanh toán. Hãy thử lại sau.';

/** expo-iap carries the SKU on `productId`. `id` is the TRANSACTION id,
 *  so comparing it to the product id never matches and restore always
 *  came up empty. Both fields are optional in the typings, hence the
 *  shape check here rather than at the call site. */
function isOurProduct(p: unknown): boolean {
  const item = p as import('expo-iap').Purchase;
  return item?.productId === PREMIUM_PRODUCT_ID && item.purchaseState === 'purchased'
    && !('revocationDateIOS' in item && item.revocationDateIOS != null);
}

/** Why Apple said no, in words she can act on. The code stays in the
 *  message: every failure used to read the same, so neither she nor anyone
 *  helping her could tell a dropped network from a refused account. */
export function purchaseFailure(e: unknown): PurchaseOutcome {
  if (looksCancelled(e)) return { kind: 'cancelled' };
  const code = String((e as { code?: string })?.code || 'unknown');
  const why: Record<string, string> = {
    'network-error': 'Mất kết nối với App Store. Kiểm tra mạng rồi thử lại.',
    'deferred-payment': 'Giao dịch đang chờ phê duyệt. Muby sẽ tự mở khi được duyệt.',
    'iap-not-available': 'iPhone này đang chặn mua trong ứng dụng. Xem lại mục Thời gian sử dụng.',
    'item-unavailable': 'App Store của Apple ID này chưa bán Muby Premium.',
    'sku-not-found': 'App Store của Apple ID này chưa bán Muby Premium.',
  };
  return { kind: 'unavailable', message: (why[code] ?? 'Apple chưa xử lý được giao dịch. Hãy thử lại sau.') + ' (' + code + ')' };
}

function looksCancelled(e: unknown): boolean {
  const s = String((e as { code?: string; message?: string })?.code ?? '') +
    String((e as { message?: string })?.message ?? '');
  return /cancel/i.test(s);
}

type Settle = (result: PurchaseOutcome) => void;
let pending: Settle | undefined;
let listening = false;
const unavailable: PurchaseOutcome = { kind: 'unavailable', message: UNAVAILABLE };
export const PREMIUM_SAVE_ERROR =
  'Chưa lưu được Premium. Chọn Khôi phục giao dịch, không cần mua lại.';

// Stay subscribed after the sheet closes, including deferred approvals.
export function observePremium(grant: () => Promise<void>): () => void {
  const m = load();
  if (!m) return () => {};
  const seen = new Set<string>();
  const subscriptions: { remove(): void }[] = [];
  const cleanup = () => {
    listening = false;
    subscriptions.forEach(sub => sub.remove());
    pending?.({ kind: 'cancelled' });
  };
  try {
    subscriptions.push(m.purchaseUpdatedListener(async p => {
      if (!isOurProduct(p) || !p.id || seen.has(p.id)) return;
      seen.add(p.id);
      const settle = pending;
      try {
        await grant();
      } catch {
        seen.delete(p.id);
        settle?.({ kind: 'unavailable', message: PREMIUM_SAVE_ERROR });
        return;
      }
      settle?.({ kind: 'owned' });
      try {
        await m.finishTransaction({ purchase: p, isConsumable: false });
      } catch {
        // Access is durable. Retry acknowledgement on StoreKit redelivery.
        seen.delete(p.id);
      }
    }, { dedupeTransactionIOS: false }));
    subscriptions.push(m.purchaseErrorListener(error => {
      pending?.(purchaseFailure(error));
    }));
    listening = true;
  } catch {
    cleanup();
    return () => {};
  }
  return cleanup;
}

export async function purchasePremium(): Promise<PurchaseOutcome> {
  const m = await connect();
  if (!m || !listening || pending) return unavailable;
  if (!(await fetchProduct())) return purchaseFailure({ code: 'sku-not-found' });
  if (!listening || pending) return unavailable;
  return new Promise(resolve => {
    const settle: Settle = result => {
      if (pending !== settle) return;
      clearTimeout(timer);
      pending = undefined;
      resolve(result);
    };
    const timer = setTimeout(() => settle({
      kind: 'unavailable', message: 'Muby chưa nhận được xác nhận từ Apple. Chọn Khôi phục giao dịch để kiểm tra lại.',
    }), 120000);
    pending = settle;
    // The request only dispatches. Never grant access from its return value.
    void (async () => {
      try {
        await m.requestPurchase({
          request: { apple: { sku: PREMIUM_PRODUCT_ID, andDangerouslyFinishTransactionAutomatically: false } },
          type: 'in-app',
        });
      } catch (error) {
        settle(purchaseFailure(error));
      }
    })();
  });
}

/** Does the store already have her unlock? Called at launch so a mother
 *  on a new phone, or after a reinstall that wiped AsyncStorage, is not
 *  shown a paywall for something she owns. Unlike restorePremium this
 *  prompts for nothing and says nothing: a false answer just means the
 *  local record stands. */
export async function ownsPremium(): Promise<boolean> {
  const m = await connect();
  if (!m) return false;
  try {
    const owned = await m.getAvailablePurchases();
    return (owned ?? []).some(isOurProduct);
  } catch {
    return false;
  }
}

/** Restore. Apple requires this on any screen selling a non-consumable:
 *  a mother who buys a new phone must get her unlock back without paying
 *  twice. Returns 'owned' only if the store really has the purchase.
 *
 *  What the phone already knows is read first: the sync after it makes her
 *  sign in, and Apple can refuse that sign-in while the purchase is there. */
export async function restorePremium(): Promise<PurchaseOutcome> {
  const m = await connect();
  if (!m) return restoreFailure({ code: 'not-connected' });
  if (await ownsPremium()) return { kind: 'owned' };
  try {
    await m.restorePurchases();
    const owned = await m.getAvailablePurchases();
    return (owned ?? []).some(isOurProduct)
      ? { kind: 'owned' }
      : { kind: 'unavailable', message: 'Chưa tìm thấy giao dịch nào trên Apple ID này.' };
  } catch (error) {
    return restoreFailure(error);
  }
}

/** Never says "thanh toán": nobody is paying here. */
function restoreFailure(e: unknown): PurchaseOutcome {
  if (looksCancelled(e)) return { kind: 'cancelled' };
  const code = String((e as { code?: string })?.code || 'unknown');
  const say = code === 'network-error'
    ? 'Mất kết nối với App Store. Kiểm tra mạng rồi thử lại.'
    : 'Apple chưa xác nhận được tài khoản. Hãy thử lại sau.';
  return { kind: 'unavailable', message: say + ' (' + code + ')' };
}
