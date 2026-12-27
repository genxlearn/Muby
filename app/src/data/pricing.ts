/* ============================================================
   PRICE OF THE PREMIUM UNLOCK.

   Discount codes used to live here. They were removed: the full-price
   code unlocked Premium without touching StoreKit, which breaks App
   Store guideline 3.1.1, and the percentage codes only changed the
   figure on screen while StoreKit still charged the full amount, so a
   mother who entered one was shown "giảm 50%" and billed 79.000đ.

   Promotions now go through Apple's own Offer Codes, set up in App
   Store Connect. The store applies the discount, takes the payment and
   tells the app what was actually bought, so the price she sees is the
   price she pays.
   ============================================================ */

/** Whether Muby Premium is on sale. Off for version 1.0 (Đức, 27/12/2026):
 *  every game, sound and article is open to everyone, nothing in the app
 *  mentions Premium and StoreKit is never called. The buying code stays,
 *  so selling again starts with `true` here, plus the in-app purchase on
 *  the version in App Store Connect and the text on the support pages. */
export const SELLING: boolean = false;

/** The one-off price in đồng. ctx.storePrice from StoreKit wins over this
 *  wherever it has loaded: it carries her real currency. This is the
 *  fallback for the offline case and for copy written before the store
 *  answers. */
export const PREMIUM_PRICE = 79000;

/** 79000 -> "79.000đ". Vietnamese groups thousands with a full stop. */
export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}
