import { calculateTotals, type CartItem } from "./cart";

/** 장바구니 화면에 보여줄 결제 예정 금액. 할인은 calculateTotals에서만 계산한다. */
export function calculateDisplayTotal(items: CartItem[], couponCode?: string): number {
  return calculateTotals(items, couponCode).total;
}
