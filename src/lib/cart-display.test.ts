import { describe, expect, it } from "vitest";
import type { CartItem } from "./cart";
import { calculateDisplayTotal } from "./cart-display";

const item: CartItem = {
  productId: 1,
  slug: "test-item",
  name: "테스트 상품",
  image: "/test.png",
  unitPrice: 10000,
  quantity: 2,
};

describe("장바구니 화면 합계", () => {
  it("쿠폰이 없으면 소계 그대로 보여준다", () => {
    expect(calculateDisplayTotal([item])).toBe(20000);
  });

  it("WELCOME10 적용 시 합계가 정확히 10%만 할인된다", () => {
    // 20,000원의 10% 할인 → 18,000원이어야 한다
    expect(calculateDisplayTotal([item], "WELCOME10")).toBe(18000);
  });
});
