/* ============================================================
   APP CONTEXT: state machine ported from app-clean.jsx.
   Pure immersive flow (no external controls): Auth → Onboarding → App.
   Premium is a reverse trial: 7 days start automatically at signup
   (no card), then the app falls back to Free until the one-time
   one-off unlock. Both are persisted per account.
   ============================================================ */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { fetchProduct, ownsPremium, purchasePremium, restorePremium } from '../data/iap';
import { ThemeMode, ThemePref } from '../theme/tokens';

export type Flow = 'auth' | 'onboard' | 'app';
/** Bottom Nav v2 (MVP v2.1): Mama is no longer a tab, it opens as the `me`
 *  stack from the avatar at the top of every tab. */
export type Tab = 'today' | 'leap' | 'growth' | 'community';
export type Stack =
  | 'leapdetail' | 'measure' | 'history' | 'library' | 'notifications'
  | 'easy' | 'me' | 'designsystem'
  /* MVP v2.1: the two running-timer screens, opened from Ghi nhanh. */
  | 'feedtimer' | 'sleeptimer' | null;
export type Sheet = 'quicklog' | 'soothing' | null;

export interface Route {
  flow: Flow;
  tab: Tab;
  stack: Stack;
  authStep?: string;
  obStep?: string;
}

export interface Toast { text: string; id: number }
export interface Trial { daysLeft: number }
export interface Paywall { title: string }

export interface AppCtx {
  theme: ThemeMode;
  route: Route;
  sheet: Sheet;
  toastVal: Toast | null;
  intensity: number;
  empty: boolean;
  paywall: Paywall | null;
  premium: boolean;       // effective unlock (purchased OR reverse trial running)
  purchased: boolean;
  trial: Trial | null;

  /** One-time unlock, persists for this account. */
  /** Runs the real StoreKit purchase. `ok` says whether she now owns
   *  it; a null `say` means say nothing at all, because she cancelled. */
  buyPremium: () => Promise<{ ok: boolean; say: string | null }>;
  /** Apple requires this next to a non-consumable. */
  restorePremium: () => Promise<{ ok: boolean; say: string }>;
  /** The store's own localised price, once fetched. Null until then,
   *  or where the product does not exist yet, show PREMIUM_PRICE. */
  storePrice: string | null;
  /** (Re)start the 7-day reverse trial, normally only fired at signup. */
  startTrial: () => void;
  cancelTrial: () => void;
  setTheme: (m: ThemeMode) => void;
  /** Which of the three she picked - the settings row needs to tell
   *  "following the phone" apart from "pinned to light". */
  themePref: ThemePref;
  setThemePref: (p: ThemePref) => void;
  setTab: (t: Tab) => void;
  go: (stack: Exclude<Stack, null>) => void;
  back: () => void;
  goFlow: (flow: Flow, extra?: Partial<Route>) => void;
  setRoute: React.Dispatch<React.SetStateAction<Route>>;
  openSheet: (s: Exclude<Sheet, null>) => void;
  closeSheet: () => void;
  setIntensity: (n: number) => void;
  setEmpty: (b: boolean) => void;
  setPremium: (b: boolean) => void;
  openPaywall: (title: string) => void;
  closePaywall: () => void;
  toast: (text: string) => void;
}

const Ctx = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp must be used within <AppProvider>');
  return c;
}

/* ---- persisted premium record (per account) ---- */
const TRIAL_DAYS = 7;
const premiumKey = (account: string) => `bww.premium.v2.${account}`;
interface PremiumRecord { purchased: boolean; trialStart: number | null }

function daysLeftOf(rec: PremiumRecord): number {
  if (rec.trialStart == null) return 0;
  const elapsed = Math.floor((Date.now() - rec.trialStart) / 86400000);
  return Math.max(0, TRIAL_DAYS - elapsed);
}

export function AppProvider({
  themeMode,
  themePref,
  setThemePref,
  initialRoute,
  accountKey = 'local',
  children,
}: {
  themeMode: ThemeMode;
  themePref: ThemePref;
  setThemePref: (p: ThemePref) => void;
  initialRoute?: Route;
  /** Normalized phone of the signed-in account, premium/trial persist per account. */
  accountKey?: string;
  children: React.ReactNode;
}) {
  const [route, setRoute] = useState<Route>(
    initialRoute ?? { flow: 'auth', tab: 'today', stack: null, authStep: 'A1' }
  );
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toastVal, setToastVal] = useState<Toast | null>(null);
  const [intensity, setIntensity] = useState(2);
  const [empty, setEmpty] = useState(false);
  const [rec, setRec] = useState<PremiumRecord>({ purchased: false, trialStart: null });
  const [paywall, setPaywall] = useState<Paywall | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastSeq = useRef(0);

  // Load the account's premium record; first entry starts the reverse trial.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(premiumKey(accountKey));
        if (raw) {
          if (alive) setRec(JSON.parse(raw) as PremiumRecord);
        } else {
          const fresh: PremiumRecord = { purchased: false, trialStart: Date.now() };
          if (alive) setRec(fresh);
          await AsyncStorage.setItem(premiumKey(accountKey), JSON.stringify(fresh));
        }
      } catch {}
    })();
    return () => {
      alive = false;
    };
  }, [accountKey]);

  /* Takes an updater, not a value. A purchase can sit at Apple's sheet
     for a minute, and the old code then wrote `{...rec, purchased: true}`
     using the `rec` captured when she pressed buy, undoing anything saved
     meanwhile. */
  const saveRec = (update: (cur: PremiumRecord) => PremiumRecord) => {
    setRec((cur) => {
      const next = update(cur);
      AsyncStorage.setItem(premiumKey(accountKey), JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  /* Ask the store what it calls this product. Apple shows the price in
     the buyer's own currency, which may not be the đồng figure we wrote
     down - so when the store answers, it wins. */
  const [storePrice, setStorePrice] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetchProduct()
      .then((p) => {
        if (alive && p?.displayPrice) setStorePrice(p.displayPrice);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  /* A reinstall, or a new phone, wipes AsyncStorage but not her purchase.
     Ask the store once at launch so she is never shown a paywall for
     something she has already paid for. Nothing is said either way: a
     negative answer just leaves the local record as it is. */
  useEffect(() => {
    let alive = true;
    ownsPremium()
      .then((owns) => {
        if (alive && owns) saveRec((cur) => (cur.purchased ? cur : { ...cur, purchased: true }));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountKey]);

  const daysLeft = daysLeftOf(rec);
  const trial: Trial | null = !rec.purchased && daysLeft > 0 ? { daysLeft } : null;

  const ctx: AppCtx = {
    theme: themeMode,
    themePref,
    setThemePref,
    route,
    sheet,
    toastVal,
    intensity,
    empty,
    paywall,
    premium: rec.purchased || !!trial, // trial unlocks everything
    purchased: rec.purchased,
    trial,
    storePrice,
    buyPremium: async () => {
      const r = await purchasePremium();
      if (r.kind === 'owned') {
        saveRec((cur) => ({ ...cur, purchased: true }));
        return { ok: true, say: 'Cảm ơn mama đã tin Muby 💛 Premium đã mở trọn đời.' };
      }
      return { ok: false, say: r.kind === 'cancelled' ? null : r.message };
    },
    restorePremium: async () => {
      const r = await restorePremium();
      if (r.kind === 'owned') {
        saveRec((cur) => ({ ...cur, purchased: true }));
        return { ok: true, say: 'Đã khôi phục Premium cho mama 💛' };
      }
      return { ok: false, say: r.kind === 'cancelled' ? 'Đã huỷ.' : r.message };
    },
    startTrial: () => saveRec((cur) => ({ ...cur, trialStart: Date.now() })),
    cancelTrial: () => saveRec((cur) => ({ ...cur, trialStart: null })),
    setTheme: setThemePref,
    setTab: (t) => { setRoute({ flow: 'app', tab: t, stack: null }); setSheet(null); },
    go: (stack) => { setRoute((r) => ({ ...r, flow: 'app', stack })); setSheet(null); },
    back: () => setRoute((r) => ({ ...r, stack: null })),
    goFlow: (flow, extra = {}) => { setRoute({ flow, tab: 'today', stack: null, ...extra }); setSheet(null); },
    setRoute,
    openSheet: (s) => setSheet(s),
    closeSheet: () => setSheet(null),
    setIntensity,
    setEmpty,
    setPremium: (b) => saveRec((cur) => ({ ...cur, purchased: b })),
    openPaywall: (title) => setPaywall({ title }),
    closePaywall: () => setPaywall(null),
    toast: (text) => {
      toastSeq.current += 1;
      setToastVal({ text, id: toastSeq.current });
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToastVal(null), 3000);
    },
  };

  return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>;
}
