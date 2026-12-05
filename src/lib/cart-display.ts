import { calculateTotals, type CartItem } from "./cart";

/** 장바구니 화면에 보여줄 결제 예정 금액 (원 단위로 맞춘다) */
export function calculateDisplayTotal(items: CartItem[], couponCode?: string): number {
  const { total } = calculateTotals(items, couponCode);
  return couponCode === "WELCOME10" ? Math.floor(total * 0.9) : total;
}
