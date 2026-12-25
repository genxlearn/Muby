/* Muby Premium: what she has, and the page where she tries or buys it. */
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ic } from '../components';
import { Action, Copy, Heading, HeroBong, Link, Picture, Row, useWonder, WonderPage } from '../components/Wonder';
import { formatVnd, PREMIUM_PRICE } from '../data/pricing';
import { useApp } from '../navigation/AppContext';
import { Txt } from '../theme/Txt';

const dayOf = (at: number) =>
  new Date(at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

export function BenefitsScreen() {
  const ctx = useApp();
  const price = ctx.storePrice ?? formatVnd(PREMIUM_PRICE);
  const active = ctx.premium;
  const buy = () => ctx.openPaywall('Mở khóa trọn bộ nội dung');
  return (
    <WonderPage
      title="Muby Premium"
      brand
      sky={active ? ['#E7D8FE', '#FDE1D6'] : ['#FFE1DB', '#FFF0DA']}
      hero={
        <HeroBong emotion={active ? 'excited' : 'curious'} onesie={active ? 'orange' : 'sage'} size={146} />
      }
      inset={34}
      footer={
        ctx.purchased ? undefined : active ? (
          /* Not in the frame. Kept until Đức decides (BUG-67). */
          <>
            <Action onPress={buy}>{'Mua một lần · ' + price}</Action>
            <Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>
          </>
        ) : (
          <>
            <Action onPress={buy}>{'Mua một lần · ' + price}</Action>
            <Link onPress={() => ctx.setTab('today')}>Tiếp tục miễn phí</Link>
          </>
        )
      }
    >
      <Heading center>
        {ctx.purchased
          ? 'Premium đã mở khóa'
          : ctx.trial
            ? 'Còn ' + ctx.trial.daysLeft + ' ngày dùng thử'
            : 'Đã hết 7 ngày dùng thử'}
      </Heading>
      <View style={{ marginTop: 6, marginBottom: 14 }}>
        <Copy center>
          {ctx.purchased
            ? 'Đã mở trọn bộ nội dung. Mẹ không cần thanh toán thêm.'
            : ctx.trial
              ? `Hết ngày ${dayOf(ctx.trial.endsAt)}, Muby trở về gói miễn phí. Mẹ không mất phí.`
              : 'Mẹ vẫn xem được lịch Leap và chơi trò miễn phí. Hồ sơ và các lần ghi vẫn còn trên máy.'}
        </Copy>
      </View>
      {active ? (
        <>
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
        </>
      ) : (
        <Copy center>Mở lại 30 trò chơi, âm thanh và bài đọc với một lần mua. Không tự gia hạn.</Copy>
      )}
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
  const open = !!ctx.paywall;
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!open) setStarted(false);
  }, [open]);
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
  const begin = async () => {
    if (busy || !ctx.canTry) return;
    setBusy(true);
    try {
      if (await ctx.startTrial()) setStarted(true);
      else ctx.toast('Thời gian dùng thử đã hết.');
    } catch {
      ctx.toast('Chưa thể bắt đầu dùng thử. Mẹ thử lại nhé.');
    } finally {
      setBusy(false);
    }
  };
  const close = () => {
    if (!busy) ctx.closePaywall();
  };

  const page =
    started && ctx.trial ? (
      <WonderPage
        noBack
        sky={['#D4F5E7', '#F3F8EB']}
        header={<View style={{ height: 26 }} />}
        hero={
          <View style={{ alignItems: 'center', paddingBottom: 6 }}>
            <Picture index={2} size={256} />
          </View>
        }
        inset={42}
        gap={22}
        footer={
          <>
            <Action
              onPress={() => {
                const resume = ctx.paywall?.resume;
                close();
                resume?.();
              }}
            >
              {ctx.paywall.action ?? 'Tiếp tục'}
            </Action>
            <Link
              onPress={() => {
                close();
                ctx.setTab('today');
              }}
            >
              Về Tuần này
            </Link>
          </>
        }
      >
        <Heading center size={27}>
          Đã mở Premium
        </Heading>
        <Txt style={{ fontSize: 18, lineHeight: 25, fontWeight: '600', textAlign: 'center', color: c.teal }}>
          Mẹ có 7 ngày để thử
        </Txt>
        <Copy center>
          Dùng đến hết ngày {dayOf(ctx.trial.endsAt)}. Sau đó Muby tự về gói miễn phí. Mẹ không mất phí.
        </Copy>
      </WonderPage>
    ) : (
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
            {ctx.canTry ? (
              <>
                <Action disabled={busy} onPress={begin}>
                  Bắt đầu 7 ngày miễn phí
                </Action>
                <Link onPress={() => void run(ctx.buyPremium)}>{'Hoặc mua một lần · ' + price}</Link>
              </>
            ) : (
              <Action disabled={busy || !ctx.premiumReady} onPress={() => void run(ctx.buyPremium)}>
                {'Mua một lần · ' + price}
              </Action>
            )}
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
        {ctx.canTry && (
          <Txt style={{ fontSize: 17, lineHeight: 24, fontWeight: '600', textAlign: 'center', color: c.violet }}>
            Dùng thử 7 ngày khi mẹ sẵn sàng
          </Txt>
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
        <Copy center>
          {ctx.canTry
            ? 'Hết 7 ngày, Muby về gói miễn phí. Không tự động thu tiền.'
            : ctx.trialUsed
              ? 'Đã hết 7 ngày dùng thử. Mua một lần để mở lại toàn bộ nội dung.'
              : 'Trả một lần, không tự gia hạn.'}
        </Copy>
      </WonderPage>
    );
  return (
    <View
      accessibilityViewIsModal
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, paddingTop: insets.top, backgroundColor: c.paper }}
    >
      {page}
    </View>
  );
}
