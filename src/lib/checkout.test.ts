import { describe, expect, it } from "vitest";
import { buildCheckoutLines, parseCheckoutItems } from "./checkout";
import { sampleProducts } from "./products";

describe("parseCheckoutItems", () => {
  it("올바른 항목 목록을 그대로 돌려준다", () => {
    expect(parseCheckoutItems({ items: [{ productId: 1, quantity: 2 }] })).toEqual([
      { productId: 1, quantity: 2 },
    ]);
  });

  it("빈 목록이나 잘못된 형태는 null이다", () => {
    expect(parseCheckoutItems(null)).toBeNull();
    expect(parseCheckoutItems({ items: [] })).toBeNull();
    expect(parseCheckoutItems({ items: [{ productId: 1, quantity: 0 }] })).toBeNull();
    expect(parseCheckoutItems({ items: [{ productId: 1, quantity: 1.5 }] })).toBeNull();
    expect(parseCheckoutItems({ items: [{ productId: "1", quantity: 1 }] })).toBeNull();
  });
});

describe("buildCheckoutLines", () => {
  it("할인가가 있으면 할인가로, 없으면 정가로 계산한다", () => {
    const lines = buildCheckoutLines(sampleProducts, [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
    expect(lines?.[0].price_data.unit_amount).toBe(26900);
    expect(lines?.[0].quantity).toBe(2);
    expect(lines?.[1].price_data.unit_amount).toBe(19800);
    expect(lines?.[1].price_data.currency).toBe("krw");
  });

  it("없는 상품이 있으면 null이다", () => {
    expect(buildCheckoutLines(sampleProducts, [{ productId: 999, quantity: 1 }])).toBeNull();
  });
});
