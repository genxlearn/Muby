/* ============================================================
   COUPON CODES for the one-time Muby Premium unlock.

   ⚠️ These are validated on-device, so the codes ship inside the app
   bundle and a determined user can read them. That is fine for launch
   promos and for testing, but a code that must not leak (press, partner,
   high-value) needs server-side validation.

   ⚠️ A 100% coupon is NOT a substitute for In-App Purchase. Apple requires
   digital unlocks to go through StoreKit (Guideline 3.1.1); the paid path
   still has to be wired up before release.
   ============================================================ */

export const PREMIUM_PRICE = 199000;

export interface Coupon {
  /** Stored uppercase; input is normalised before lookup. */
  code: string;
  /** 1–100. 100 unlocks without payment. */
  percent: number;
  /** Shown next to the applied code. */
  label: string;
  /** Optional ISO date ('YYYY-MM-DD'); the coupon stops working after it. */
  expires?: string;
}

export const COUPONS: Coupon[] = [
  { code: 'MUBYTEST100', percent: 100, label: 'Mã dùng thử nội bộ' },
  { code: 'MUBYRAMAT', percent: 50, label: 'Ưu đãi ra mắt' },
  { code: 'MAMA30', percent: 30, label: 'Ưu đãi cho mama mới' },
];

export type CouponError = 'empty' | 'unknown' | 'expired';

export type CouponResult =
  | { ok: true; coupon: Coupon }
  | { ok: false; reason: CouponError };

export const COUPON_ERROR_TEXT: Record<CouponError, string> = {
  empty: 'Mama nhập mã giảm giá nhé 💛',
  unknown: 'Mã này không đúng — mama kiểm tra lại giúp mình nhé.',
  expired: 'Mã này đã hết hạn rồi mama ạ 💛',
};

/** Trim + uppercase + drop inner spaces, so "muby test100" still matches. */
export function normalizeCode(raw: string): string {
  return raw.replace(/\s+/g, '').toUpperCase();
}

export function applyCoupon(raw: string, now = new Date()): CouponResult {
  const code = normalizeCode(raw);
  if (!code) return { ok: false, reason: 'empty' };
  const hit = COUPONS.find((c) => c.code === code);
  if (!hit) return { ok: false, reason: 'unknown' };
  if (hit.expires) {
    // Compare date-only so a coupon stays valid through its last day.
    const end = new Date(`${hit.expires}T23:59:59`);
    if (now > end) return { ok: false, reason: 'expired' };
  }
  return { ok: true, coupon: hit };
}

export function priceAfter(coupon: Coupon | null): number {
  if (!coupon) return PREMIUM_PRICE;
  return Math.max(0, Math.round((PREMIUM_PRICE * (100 - coupon.percent)) / 100));
}

/** 199000 → '199.000đ' */
export function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN').replace(/,/g, '.')}đ`;
}
