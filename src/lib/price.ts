/** 할인율을 정수 %로 계산한다 (반올림). 할인이 없거나 값이 올바르지 않으면 0을 돌려준다. */
export function calcDiscountRate(price: number, salePrice?: number): number {
  if (salePrice === undefined || price <= 0 || salePrice >= price) return 0;
  return Math.round(((price - salePrice) / price) * 100);
}
