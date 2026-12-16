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

let connected = false;
async function connect(): Promise<Iap | null> {
  const m = load();
  if (!m) return null;
  if (connected) return m;
  try {
    await m.initConnection();
    connected = true;
    return m;
  } catch {
    return null;
  }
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
    if (!p) return null;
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
  /** Paid, or already owned and restored. The caller unlocks. */
  | { kind: 'owned' }
  /** She backed out at the sheet. Say nothing. */
  | { kind: 'cancelled' }
  /** No product, no store, no network. Message is for her, in Vietnamese. */
  | { kind: 'unavailable'; message: string };

const UNAVAILABLE =
  'Thanh toán chưa sẵn sàng. Mama thử lại sau giúp mình nhé 💛';

/** expo-iap carries the SKU on `productId`. `id` is the TRANSACTION id,
 *  so comparing it to the product id never matches and restore always
 *  came up empty. Both fields are optional in the typings, hence the
 *  shape check here rather than at the call site. */
function isOurProduct(p: unknown): boolean {
  return (p as { productId?: string })?.productId === PREMIUM_PRODUCT_ID;
}

function looksCancelled(e: unknown): boolean {
  const s = String((e as { code?: string; message?: string })?.code ?? '') +
    String((e as { message?: string })?.message ?? '');
  return /cancel/i.test(s);
}

/** Buy the unlock. Resolves only once StoreKit has settled. */
export async function purchasePremium(): Promise<PurchaseOutcome> {
  const m = await connect();
  if (!m) return { kind: 'unavailable', message: UNAVAILABLE };
  try {
    const result = await m.requestPurchase({
      /* 'apple', not 'ios': expo-iap keys these by SDK platform. */
      request: { apple: { sku: PREMIUM_PRODUCT_ID } },
      type: 'in-app',
    });
    const p = Array.isArray(result) ? result[0] : result;
    if (!p) return { kind: 'unavailable', message: UNAVAILABLE };
    /* Only ours unlocks. Without this any purchase StoreKit happened to
       hand back would open Premium. */
    if (!isOurProduct(p)) return { kind: 'unavailable', message: UNAVAILABLE };
    /* A non-consumable must be finished, or StoreKit replays it on every
       launch and Apple rejects the build. But she has already been
       charged by this point, so a finish that throws must not read as a
       failed purchase: unlock her, and StoreKit will offer the unfinished
       transaction again next launch. */
    try {
      await m.finishTransaction({ purchase: p, isConsumable: false });
    } catch {
      /* deliberately swallowed, see above */
    }
    return { kind: 'owned' };
  } catch (e) {
    if (looksCancelled(e)) return { kind: 'cancelled' };
    return { kind: 'unavailable', message: UNAVAILABLE };
  }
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
 *  twice. Returns 'owned' only if the store really has the purchase. */
export async function restorePremium(): Promise<PurchaseOutcome> {
  const m = await connect();
  if (!m) return { kind: 'unavailable', message: UNAVAILABLE };
  try {
    await m.restorePurchases();
    const owned = await m.getAvailablePurchases();
    const hit = (owned ?? []).some(isOurProduct);
    return hit
      ? { kind: 'owned' }
      : {
          kind: 'unavailable',
          message: 'Chưa tìm thấy giao dịch nào trên Apple ID này.',
        };
  } catch {
    return { kind: 'unavailable', message: UNAVAILABLE };
  }
}
