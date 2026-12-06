import { describe, expect, it } from "vitest";
import {
  buildCheckoutDiscount,
  buildCheckoutLines,
  parseCheckoutItems,
  parseCouponCode,
} from "./checkout";
import { sampleProducts, type Product } from "./products";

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

describe("parseCouponCode", () => {
  it("문자열 쿠폰 코드를 읽고, 형식이 이상하면 undefined이다", () => {
    expect(parseCouponCode({ couponCode: "WELCOME10" })).toBe("WELCOME10");
    expect(parseCouponCode({ couponCode: 10 })).toBeUndefined();
    expect(parseCouponCode({})).toBeUndefined();
    expect(parseCouponCode(null)).toBeUndefined();
  });
});

describe("buildCheckoutDiscount", () => {
  const product: Product = { ...sampleProducts[1], id: 100, price: 20000, salePrice: undefined };
  const items = [{ productId: 100, quantity: 1 }];

  it("20,000원 상품에 WELCOME10을 쓰면 2,000원 할인이다", () => {
    expect(buildCheckoutDiscount([product], items, "WELCOME10")).toEqual({
      code: "WELCOME10",
      amountOff: 2000,
    });
  });

  it("20,000원 상품에 HARU3000을 쓰면 3,000원 할인이다", () => {
    expect(buildCheckoutDiscount([product], items, "HARU3000")).toEqual({
      code: "HARU3000",
      amountOff: 3000,
    });
  });

  it("소문자와 공백이 섞인 코드도 인식한다", () => {
    expect(buildCheckoutDiscount([product], items, "  welcome10 ")?.code).toBe("WELCOME10");
  });

  it("할인가가 있는 상품은 할인가 기준으로 계산한다", () => {
    const sale: Product = { ...product, salePrice: 10000 };
    expect(buildCheckoutDiscount([sale], items, "WELCOME10")?.amountOff).toBe(1000);
  });

  it("없는 쿠폰 코드는 null이다", () => {
    expect(buildCheckoutDiscount([product], items, "NOPE")).toBeNull();
  });

  it("쿠폰이 없으면 null이다", () => {
    expect(buildCheckoutDiscount([product], items)).toBeNull();
  });

  it("할인액은 상품 금액 합계를 넘지 않는다", () => {
    const cheap: Product = { ...product, price: 2000 };
    expect(buildCheckoutDiscount([cheap], items, "HARU3000")?.amountOff).toBe(2000);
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
