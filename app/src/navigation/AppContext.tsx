import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  observePremium,
  fetchProduct,
  ownsPremium,
  purchasePremium,
  restorePremium,
  PREMIUM_SAVE_ERROR,
} from '../data/iap';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { beginTrial, trialDays, TRIAL_MS, PremiumRecord, updatePremiumRecord } from '../data/premiumRecord';
import { ThemeMode, ThemePref } from '../theme/tokens';

export type Flow = 'onboard' | 'app';
export type Tab = 'today' | 'leap' | 'play' | 'tools';
export type LeapView = 'today' | 'calendar' | 'days' | 'guide';
export type Stack =
  | 'article'
  | 'weekDetail'
  | 'dates'
  | 'afterLeaps'
  | 'chart'
  | 'settings'
  | 'growth'
  | 'sign'
  | 'week'
  | 'weeks'
  | 'catalog'
  | 'games'
  | 'game'
  | 'skills'
  | 'benefits'
  | 'leapdetail'
  | 'measure'
  | 'history'
  | 'library'
  | 'notifications'
  | 'easy'
  | 'me'
  | 'designsystem'
  /* MVP v2.1: the two running-timer screens, opened from Ghi nhanh. */
  | 'feedtimer'
  | 'sleeptimer'
  | 'sunnyplay'
  | null;
export type Sheet = 'logsleep' | 'quicklog' | 'soothing' | null;

export interface Route {
  flow: Flow;
  tab: Tab;
  leapView?: LeapView;
  stack: Stack;
  obStep?: string;
  leapNo?: number;
  item?: number;
  previous?: Route;
}

export interface Toast {
  text: string;
  id: number;
}
export interface Trial {
  daysLeft: number;
  endsAt: number;
}
export interface Paywall {
  title: string;
  resume?: () => void;
  action?: string;
}

export interface AppCtx {
  theme: ThemeMode;
  route: Route;
  sheet: Sheet;
  toastVal: Toast | null;
  intensity: number;
  empty: boolean;
  paywall: Paywall | null;
  premium: boolean; // effective unlock (purchased OR trial running)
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
  canTry: boolean;
  premiumReady: boolean;
  trialUsed: boolean;
  startTrial: () => Promise<boolean>;
  imperial: boolean;
  setImperial: (value: boolean) => void;
  setTheme: (m: ThemeMode) => void;
  /** Which of the three she picked - the settings row needs to tell
   *  "following the phone" apart from "pinned to light". */
  themePref: ThemePref;
  setThemePref: (p: ThemePref) => void;
  setTab: (t: Tab, leapView?: LeapView) => void;
  go: (stack: Exclude<Stack, null>, leapNo?: number, item?: number) => void;
  back: () => void;
  goFlow: (flow: Flow, extra?: Partial<Route>) => void;
  setRoute: React.Dispatch<React.SetStateAction<Route>>;
  openSheet: (s: Exclude<Sheet, null>) => void;
  closeSheet: () => void;
  setIntensity: (n: number) => void;
  setEmpty: (b: boolean) => void;
  setPremium: (b: boolean) => void;
  openPaywall: (title: string, resume?: () => void, action?: string) => void;
  closePaywall: () => void;
  toast: (text: string) => void;
}

const Ctx = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp must be used within <AppProvider>');
  return c;
}

export function AppProvider({
  themeMode,
  themePref,
  setThemePref,
  initialRoute,
  children,
}: {
  themeMode: ThemeMode;
  themePref: ThemePref;
  setThemePref: (p: ThemePref) => void;
  initialRoute?: Route;
  children: React.ReactNode;
}) {
  const [route, setRoute] = useState<Route>(
    initialRoute ?? { flow: 'onboard', tab: 'today', stack: null, obStep: 'ob1' },
  );
  const [sheet, setSheet] = useState<Sheet>(null);
  const [toastVal, setToastVal] = useState<Toast | null>(null);
  const [intensity, setIntensity] = useState(2);
  const [empty, setEmpty] = useState(false);
  const [rec, setRec] = useState<PremiumRecord>({ purchased: false, trialStart: null });
  const [loaded, setLoaded] = useState(false);
  const [imperial, showImperial] = useState(false);
  const [, refresh] = useState(0);
  const [paywall, setPaywall] = useState<Paywall | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastSeq = useRef(0);

  const saveRec = useCallback(async (update?: (cur: PremiumRecord) => PremiumRecord) => {
    const saved = await updatePremiumRecord(update);
    setRec(saved);
    setLoaded(true);
    return saved;
  }, []);

  const grantPremium = useCallback(async () => {
    await saveRec(cur => (cur.purchased ? cur : { ...cur, purchased: true }));
  }, [saveRec]);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem('muby.imperial')
      .then(x => {
        if (alive) showImperial(x === '1');
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    if (rec.purchased || rec.trialStart == null) return;
    const tick = () => refresh(i => i + 1);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') tick();
    });
    const handle = setInterval(tick, 30000);
    const remaining = rec.trialStart + TRIAL_MS - Date.now();
    const timeout = remaining > 0 && remaining <= TRIAL_MS ? setTimeout(tick, remaining) : null;
    return () => {
      subscription.remove();
      clearInterval(handle);
      if (timeout) clearTimeout(timeout);
    };
  }, [rec]);
  useEffect(() => {
    if (rec.purchased && paywall) {
      setPaywall(null);
      paywall.resume?.();
    }
  }, [rec.purchased, paywall]);
  useEffect(() => {
    void saveRec().catch(() => {});
    return observePremium(grantPremium);
  }, [saveRec, grantPremium]);

  useEffect(() => {
    if (paywall && !loaded) void saveRec().catch(() => {});
  }, [paywall, loaded, saveRec]);

  /* Ask the store what it calls this product. Apple shows the price in
     the buyer's own currency, which may not be the đồng figure we wrote
     down - so when the store answers, it wins. */
  const [storePrice, setStorePrice] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetchProduct()
      .then(p => {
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
      .then(owns => {
        if (alive && owns) return grantPremium();
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [grantPremium]);

  const daysLeft = trialDays(rec);
  const trial: Trial | null =
    !rec.purchased && daysLeft > 0 ? { daysLeft, endsAt: rec.trialStart! + TRIAL_MS } : null;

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
        return { ok: true, say: 'Đã mở Muby Premium trọn đời.' };
      }
      return { ok: false, say: r.kind === 'cancelled' ? null : r.message };
    },
    restorePremium: async () => {
      const r = await restorePremium();
      if (r.kind === 'owned') {
        try {
          await grantPremium();
        } catch {
          return { ok: false, say: PREMIUM_SAVE_ERROR };
        }
        return { ok: true, say: 'Đã khôi phục Muby Premium.' };
      }
      return { ok: false, say: r.kind === 'cancelled' ? 'Đã huỷ.' : r.message };
    },
    premiumReady: loaded,
    canTry: loaded && !rec.purchased && rec.trialStart === null,
    trialUsed: rec.trialStart !== null && daysLeft === 0,
    startTrial: async () => {
      const saved = await saveRec(beginTrial);
      return trialDays(saved) > 0;
    },
    imperial,
    setImperial: value => {
      void AsyncStorage.setItem('muby.imperial', value ? '1' : '0')
        .then(() => showImperial(value))
        .catch(() => ctx.toast('Chưa lưu được đơn vị đo.'));
    },
    setTheme: setThemePref,
    setTab: (t, leapView) => {
      setRoute({ flow: 'app', tab: t, stack: null, leapView });
      setSheet(null);
    },
    go: (stack, leapNo, item) => {
      setRoute(r => ({ flow: 'app', tab: r.tab, stack, leapNo, item, previous: r }));
      setSheet(null);
    },
    back: () => {
      setSheet(null);
      setRoute(r => r.previous ?? { flow: 'app', tab: r.tab, stack: null });
    },
    goFlow: (flow, extra = {}) => {
      setRoute({ flow, tab: 'today', stack: null, ...extra });
      setSheet(null);
    },
    setRoute,
    openSheet: s => setSheet(s),
    closeSheet: () => setSheet(null),
    setIntensity,
    setEmpty,
    setPremium: b => saveRec(cur => ({ ...cur, purchased: b })).catch(() => {}),
    openPaywall: (title, resume, action) => setPaywall({ title, resume, action }),
    closePaywall: () => setPaywall(null),
    toast: text => {
      toastSeq.current += 1;
      setToastVal({ text, id: toastSeq.current });
      if (toastTimer.current) clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToastVal(null), 3000);
    },
  };

  return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>;
}
