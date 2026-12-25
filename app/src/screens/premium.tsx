/* Muby Premium: what she has, and the page where she buys it. */
import React, { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ic } from '../components';
import { Action, Copy, Heading, HeroBong, Link, Picture, Row, useWonder, WonderPage } from '../components/Wonder';
import { formatVnd, PREMIUM_PRICE } from '../data/pricing';
import { useApp } from '../navigation/AppContext';

/** Only for a mother who owns Premium; everyone else gets the paywall. */
export function BenefitsScreen() {
  const ctx = useApp();
  return (
    <WonderPage
      title="Muby Premium"
      brand
      sky={['#E7D8FE', '#FDE1D6']}
      hero={<HeroBong emotion="excited" onesie="orange" size={146} />}
      inset={34}
    >
      <Heading center>Premium đã mở khóa</Heading>
      <View style={{ marginTop: 6, marginBottom: 14 }}>
        <Copy center>Đã mở trọn bộ nội dung. Mẹ không cần thanh toán thêm.</Copy>
      </View>
      <Row
        art={<Picture toy index={4} size={46} />}
        title="30 trò theo Leap"
        sub="Xem hướng dẫn từng bước"
        onPress={() => ctx.go('catalog')}
      />
      <Row
        art={<Picture toy index={3} size={46} />}
        title="Âm thanh dỗ bé"
        sub="Chọn âm thanh và hẹn tắt"
        onPress={() => ctx.go('sounds')}
      />
      <Row
        art={<Picture toy index={5} size={46} />}
        title="Thư viện"
        sub="Đọc tất cả bài viết"
        onPress={() => ctx.go('library')}
      />
    </WonderPage>
  );
}

const BENEFITS = [
  ['play', '30 trò chơi có hướng dẫn từng bước'],
  ['music', 'Thêm 3 âm thanh dỗ bé'],
  ['book', 'Đọc trọn bộ bài trong Thư viện'],
] as const;

/** Covers the whole screen, so the page she came from is still there when she
 *  closes it.
 *
 *  It used to close itself on the hardest days of a leap, meant kindly. But
 *  Restore lives only here, so for those two weeks a mother who had already
 *  paid could not get her unlock back. It always opens now. */
export function Paywall() {
  const ctx = useApp();
  const c = useWonder();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  if (!ctx.paywall) return null;

  /* Apple shows the price in the buyer's own currency, so the store's
     answer wins wherever it has arrived. */
  const price = ctx.storePrice ?? formatVnd(PREMIUM_PRICE);

  /* The page stays open unless she owns it now: closing on a failure would
     look like something had happened. A null `say` means she backed out at
     Apple's sheet, and the app does not talk over that decision. */
  const run = async (store: () => Promise<{ say: string | null }>) => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await store();
      if (r.say) ctx.toast(r.say);
    } finally {
      setBusy(false);
    }
  };
  const close = () => {
    if (!busy) ctx.closePaywall();
  };

  return (
    <View
      accessibilityViewIsModal
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, paddingTop: insets.top, backgroundColor: c.paper }}
    >
      <WonderPage
        title="Muby Premium"
        brand
        onBack={close}
        sky={['#E4DCFE', '#FEFAF4']}
        hero={
          <View style={{ alignItems: 'center', paddingBottom: 2 }}>
            <Picture index={5} size={160} />
          </View>
        }
        inset={30}
        gap={18}
        footer={
          <>
            <Action disabled={busy || !ctx.premiumReady} onPress={() => void run(ctx.buyPremium)}>
              {'Mua một lần · ' + price}
            </Action>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              <Link color={c.muted} onPress={close}>
                Để sau
              </Link>
              <Link color={c.violet} onPress={() => void run(ctx.restorePremium)}>
                Khôi phục giao dịch
              </Link>
            </View>
          </>
        }
      >
        <Heading center>{ctx.paywall.title}</Heading>
        {!ctx.premiumReady && (
          <Copy center>Chưa đọc được trạng thái Premium. Đóng rồi mở lại để thử lại.</Copy>
        )}
        <View style={{ gap: 20, paddingHorizontal: 12 }}>
          {BENEFITS.map(([icon, text]) => (
            <View key={icon} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <Ic name={icon} size={21} color={c.violet} />
              <View style={{ flex: 1 }}>
                <Copy>{text}</Copy>
              </View>
            </View>
          ))}
        </View>
        <Copy center>Trả một lần, không tự gia hạn.</Copy>
      </WonderPage>
    </View>
  );
}
