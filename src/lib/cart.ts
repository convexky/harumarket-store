/** 장바구니에 담긴 상품 한 줄. 금액은 원화 정수(원)이다. */
export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  image: string;
  /** 실제 판매 단가 (할인가가 있으면 할인가) */
  unitPrice: number;
  quantity: number;
};

/** 장바구니 합계 계산 결과 */
export type CartTotals = {
  subtotal: number;
  discount: number;
  total: number;
};

/** 쿠폰 정의 */
type Coupon = { type: "percent"; value: number } | { type: "amount"; value: number };

export const COUPONS: Record<string, Coupon> = {
  WELCOME10: { type: "percent", value: 10 },
  HARU3000: { type: "amount", value: 3000 },
};

/** 쿠폰 코드가 유효한지 확인한다 (대소문자·공백 무시). */
export function normalizeCouponCode(code?: string): string | undefined {
  const normalized = code?.trim().toUpperCase();
  return normalized && normalized in COUPONS ? normalized : undefined;
}

/** 상품을 담는다. 이미 있으면 수량을 늘린다. */
export function addItem(items: CartItem[], item: Omit<CartItem, "quantity">, quantity = 1): CartItem[] {
  if (quantity <= 0) return items;
  const exists = items.some((i) => i.productId === item.productId);
  if (exists) {
    return items.map((i) =>
      i.productId === item.productId ? { ...i, quantity: i.quantity + quantity } : i,
    );
  }
  return [...items, { ...item, quantity }];
}

/** 수량을 바꾼다. 0 이하이면 삭제한다. */
export function updateQuantity(items: CartItem[], productId: number, quantity: number): CartItem[] {
  if (quantity <= 0) return removeItem(items, productId);
  return items.map((i) => (i.productId === productId ? { ...i, quantity: Math.floor(quantity) } : i));
}

/** 상품을 삭제한다. */
export function removeItem(items: CartItem[], productId: number): CartItem[] {
  return items.filter((i) => i.productId !== productId);
}

/** 담긴 상품의 총 수량 */
export function countItems(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

/** 할인 전 소계 */
export function calcSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
}

/** 소계, 쿠폰 할인액, 최종 합계를 계산한다. 유효하지 않은 쿠폰은 무시한다. */
export function calculateTotals(items: CartItem[], couponCode?: string): CartTotals {
  const subtotal = calcSubtotal(items);
  const code = normalizeCouponCode(couponCode);
  let discount = 0;
  if (code) {
    const coupon = COUPONS[code];
    discount =
      coupon.type === "percent" ? Math.floor((subtotal * coupon.value) / 100) : coupon.value;
  }
  discount = Math.min(discount, subtotal);
  return { subtotal, discount, total: subtotal - discount };
}
