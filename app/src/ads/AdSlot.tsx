import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { ads, bannerUnitId, startAds } from './admob';

/** Inline banner for free users. Renders nothing for Premium, during the
 *  trial, on hard days, in Expo Go, or when no ad fills. */
export function AdSlot({ marginTop = 24, inset = 0 }: { marginTop?: number; inset?: number }) {
  const ctx = useApp();
  const { state } = useBaby();
  // Hard days (intensity 4-5): mama is exhausted, keep the screen quiet.
  const eligible = ctx.showAds && state.todayIntensity < 4;
  const { colors, radii } = useTheme();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const show = eligible && !failed;

  useEffect(() => {
    if (!eligible) return;
    let alive = true;
    startAds().then((ok) => alive && setReady(ok));
    return () => { alive = false; };
  }, [eligible]);

  const m = ads();
  const unit = bannerUnitId();
  if (!show || !ready || !m || !unit) return null;
  const { BannerAd, BannerAdSize } = m;

  return (
    <View style={{ marginHorizontal: inset, marginTop, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.borderSubtle, backgroundColor: colors.bgElevated, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 }}>
        <Txt style={{ fontSize: 11, color: colors.textMuted }}>Quảng cáo</Txt>
        <Pressable onPress={() => ctx.openPaywall('Gỡ quảng cáo với Muby Premium')} hitSlop={8} accessibilityRole="button">
          <Txt style={{ fontSize: 11, fontWeight: '600', color: colors.textBrand }}>Gỡ quảng cáo</Txt>
        </Pressable>
      </View>
      <View style={{ alignItems: 'center' }}>
        <BannerAd
          unitId={unit}
          size={BannerAdSize.INLINE_ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          onAdFailedToLoad={() => setFailed(true)}
        />
      </View>
    </View>
  );
}
