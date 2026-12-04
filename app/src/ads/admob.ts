/* ============================================================
   ADMOB - banner ads for the free tier.
   Rules (product decisions, keep in sync with docs/PHAT-HANH.md):
   - Premium (purchased) never sees ads; the 7-day trial doesn't either.
   - No ads on hard days (intensity 4-5), on timers, sheets, paywall,
     onboarding or sign-in. Only inline banners inside Today/Leap/Lớn khôn.
   - Non-personalized ads only: no cross-app tracking, no ATT prompt,
     matching the privacy policy.
   react-native-google-mobile-ads is native: missing in Expo Go, so it is
   loaded lazily and every call degrades to "no ad".
   ============================================================ */
import { Platform } from 'react-native';

type AdsModule = typeof import('react-native-google-mobile-ads');
let mod: AdsModule | null | undefined;
let started: Promise<boolean> | null = null;

export function ads(): AdsModule | null {
  if (mod !== undefined) return mod;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    mod = require('react-native-google-mobile-ads') as AdsModule;
  } catch {
    mod = null;
  }
  return mod;
}

/** Banner unit id for this platform; Google's test unit in development. */
export function bannerUnitId(): string | null {
  const m = ads();
  if (!m) return null;
  if (__DEV__) return m.TestIds.ADAPTIVE_BANNER;
  const id = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_ADMOB_BANNER_IOS : process.env.EXPO_PUBLIC_ADMOB_BANNER_ANDROID;
  return id && id.startsWith('ca-app-pub-') && !id.includes('0000000000000000') ? id : null;
}

/** Consent (UMP, only shown where the law asks for it) + SDK start. Runs once. */
export function startAds(): Promise<boolean> {
  if (started) return started;
  started = (async () => {
    const m = ads();
    if (!m || Platform.OS === 'web') return false;
    try {
      await m.default().setRequestConfiguration({
        maxAdContentRating: m.MaxAdContentRating.PG,
        tagForChildDirectedTreatment: false,
        tagForUnderAgeOfConsent: false,
      });
      try {
        await m.AdsConsent.gatherConsent();
      } catch {}
      const info = await m.AdsConsent.getConsentInfo().catch(() => null);
      if (info && !info.canRequestAds) return false;
      await m.default().initialize();
      return true;
    } catch {
      return false;
    }
  })();
  return started;
}

/** Whether the "Tuỳ chọn quyền riêng tư quảng cáo" row must be offered (EEA/UK). */
export async function privacyOptionsRequired(): Promise<boolean> {
  const m = ads();
  if (!m) return false;
  try {
    const info = await m.AdsConsent.getConsentInfo();
    return info.privacyOptionsRequirementStatus === m.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
  } catch {
    return false;
  }
}

export async function showPrivacyOptions(): Promise<void> {
  try {
    await ads()?.AdsConsent.showPrivacyOptionsForm();
  } catch {}
}
