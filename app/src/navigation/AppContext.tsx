import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  observePremium,
  fetchProduct,
  ownsPremium,
  purchasePremium,
  restorePremium,
  PREMIUM_SAVE_ERROR,
} from '../data/iap';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PremiumRecord, updatePremiumRecord } from '../data/premiumRecord';
import { SELLING } from '../data/pricing';
import { ThemeMode, ThemePref } from '../theme/tokens';

export type Flow = 'onboard' | 'app';
export type Tab = 'today' | 'leap' | 'play' | 'tools';
export type LeapView = 'today' | 'calendar' | 'days' | 'guide';
export type Stack =
  | 'article'
  | 'dates'
  | 'chart'
  | 'settings'
  | 'growth'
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
  | 'easystages'
  | 'me'
  | 'designsystem'
  /* MVP v2.1: the two running-timer screens, opened from Ghi nhanh. */
  | 'feedtimer'
  | 'sleeptimer'
  | 'sunnyplay'
  /* The forms Ghi nhanh leads to. Tã and Tâm trạng are sheets. */
  | 'logfeed'
  | 'logsleep'
  | 'feedreview'
  /* Âm thanh dỗ bé: the list, then one sound */
  | 'sounds'
  | 'sound'
  /* Tùy chọn ứng dụng */
  | 'faceid'
  | 'reminder'
  | 'terms'
  | 'about'
  | 'deletedata'
  | 'profile'
  | 'reader'
  | null;

export interface Route {
  flow: Flow;
  tab: Tab;
  leapView?: LeapView;
  stack: Stack;
  obStep?: string;
  leapNo?: number;
  item?: number;
  /** The diary entry a form is correcting. */
  logId?: string;
  previous?: Route;
}

export interface ToastAction {
  label: string;
  onPress: () => void;
}
export interface Toast {
  text: string;
  id: number;
  action?: ToastAction;
}
/** The sheet over the page: the choice of what to log, or one of the two
 *  entries short enough to be written there. */
export interface LogSheet {
  kind: 'quick' | 'diaper' | 'mood';
  /** The entry being corrected. */
  logId?: string;
}
/** Pages of one entry in the making. Saving leaves all of them at once. */
const FORMS: Stack[] = ['logfeed', 'logsleep', 'feedtimer', 'sleeptimer', 'feedreview'];
export interface Paywall {
  title: string;
  resume?: () => void;
}

export interface AppCtx {
  theme: ThemeMode;
  route: Route;
  toastVal: Toast | null;
  intensity: number;
  empty: boolean;
  paywall: Paywall | null;
  /** Everything is open to her: she bought it, or it is not on sale. */
  premium: boolean;

  /** One-time unlock, persists for this account. */
  /** Runs the real StoreKit purchase. `ok` says whether she now owns
   *  it. A cancel gets a line too: Apple also reports one when its own
   *  sign-in fails after the right password, and silence there reads as
   *  a broken button. */
  buyPremium: () => Promise<{ ok: boolean; say: string }>;
  /** Apple requires this next to a non-consumable. */
  restorePremium: () => Promise<{ ok: boolean; say: string }>;
  /** The store's own localised price, once fetched. Null until then,
   *  or where the product does not exist yet, show PREMIUM_PRICE. */
  storePrice: string | null;
  premiumReady: boolean;
  imperial: boolean;
  setImperial: (value: boolean) => void;
  setTheme: (m: ThemeMode) => void;
  /** Which of the three she picked - the settings row needs to tell
   *  "following the phone" apart from "pinned to light". */
  themePref: ThemePref;
  setThemePref: (p: ThemePref) => void;
  setTab: (t: Tab, leapView?: LeapView) => void;
  go: (stack: Exclude<Stack, null>, leapNo?: number, item?: number, logId?: string) => void;
  /** Like `go`, but the current screen is left out of the way back: a form
   *  she has just saved must not be one tap behind its own confirmation. */
  replace: (stack: Exclude<Stack, null>, leapNo?: number, item?: number, logId?: string) => void;
  back: () => void;
  goFlow: (flow: Flow, extra?: Partial<Route>) => void;
  setRoute: React.Dispatch<React.SetStateAction<Route>>;
  setIntensity: (n: number) => void;
  setEmpty: (b: boolean) => void;
  setPremium: (b: boolean) => void;
  openPaywall: (title: string, resume?: () => void) => void;
  closePaywall: () => void;
  /** Out of a finished entry, to the page she started it from. */
  leaveForm: () => void;
  logSheet: LogSheet | null;
  openLog: (kind: LogSheet['kind'], logId?: string) => void;
  closeLog: () => void;
  toast: (text: string, action?: ToastAction) => void;
  clearToast: () => void;
}

const Ctx = createContext<AppCtx | null>(null);

/** For shared pieces that also render before the app shell exists, such as
 *  the lock screen. */
export const useOptionalApp = () => useContext(Ctx);

/** Shows a screen for a route other than the live one: the page underneath
 *  while she swipes back. */
export function RouteScope({ route, children }: { route: Route; children: React.ReactNode }) {
  const ctx = useApp();
  return <Ctx.Provider value={{ ...ctx, route }}>{children}</Ctx.Provider>;
}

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
  const [toastVal, setToastVal] = useState<Toast | null>(null);
  const [intensity, setIntensity] = useState(2);
  const [empty, setEmpty] = useState(false);
  const [rec, setRec] = useState<PremiumRecord>({ purchased: false });
  const [loaded, setLoaded] = useState(false);
  const [imperial, showImperial] = useState(false);
  const [paywall, setPaywall] = useState<Paywall | null>(null);
  const [logSheet, setLogSheet] = useState<LogSheet | null>(null);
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
    if (rec.purchased && paywall) {
      setPaywall(null);
      paywall.resume?.();
    }
  }, [rec.purchased, paywall]);
  useEffect(() => {
    void saveRec().catch(() => {});
    if (!SELLING) return;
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
    if (!SELLING) return;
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
    if (!SELLING) return;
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

  const ctx: AppCtx = {
    theme: themeMode,
    themePref,
    setThemePref,
    route,
    toastVal,
    intensity,
    empty,
    paywall,
    premium: !SELLING || rec.purchased,
    storePrice,
    buyPremium: async () => {
      const r = await purchasePremium();
      if (r.kind === 'owned') {
        return { ok: true, say: 'Đã mở Muby Premium trọn đời.' };
      }
      return { ok: false, say: r.kind === 'cancelled' ? 'Giao dịch chưa hoàn tất.' : r.message };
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
      return { ok: false, say: r.kind === 'cancelled' ? 'Chưa khôi phục được giao dịch.' : r.message };
    },
    premiumReady: loaded,
    imperial,
    setImperial: value => {
      void AsyncStorage.setItem('muby.imperial', value ? '1' : '0')
        .then(() => showImperial(value))
        .catch(() => ctx.toast('Chưa lưu được đơn vị đo.'));
    },
    setTheme: setThemePref,
    setTab: (t, leapView) => {
      setRoute({ flow: 'app', tab: t, stack: null, leapView });
    },
    go: (stack, leapNo, item, logId) => {
      setRoute(r => ({ flow: 'app', tab: r.tab, stack, leapNo, item, logId, previous: r }));
    },
    replace: (stack, leapNo, item, logId) => {
      setRoute(r => ({ flow: 'app', tab: r.tab, stack, leapNo, item, logId, previous: r.previous }));
    },
    back: () => {
      setRoute(r => r.previous ?? { flow: 'app', tab: r.tab, stack: null });
    },
    leaveForm: () => {
      setRoute(r => {
        let to = r.previous;
        while (to && FORMS.includes(to.stack)) to = to.previous;
        return to ?? { flow: 'app', tab: r.tab, stack: null };
      });
    },
    logSheet,
    openLog: (kind, logId) => setLogSheet({ kind, logId }),
    closeLog: () => setLogSheet(null),
    goFlow: (flow, extra = {}) => {
      setRoute({ flow, tab: 'today', stack: null, ...extra });
    },
    setRoute,
    setIntensity,
    setEmpty,
    setPremium: b => saveRec(cur => ({ ...cur, purchased: b })).catch(() => {}),
    openPaywall: (title, resume) => setPaywall({ title, resume }),
    closePaywall: () => setPaywall(null),
    toast: (text, action) => {
      toastSeq.current += 1;
      setToastVal({ text, id: toastSeq.current, action });
      if (toastTimer.current) clearTimeout(toastTimer.current);
      /* Long enough to reach for the button. */
      toastTimer.current = setTimeout(() => setToastVal(null), action ? 6000 : 3000);
    },
    clearToast: () => setToastVal(null),
  };

  return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>;
}
