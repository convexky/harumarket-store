import { describe, expect, it } from "vitest";
import {
  buildItemEventParams,
  buildPurchaseParams,
  parseUtm,
  productToAnalyticsItem,
  toAnalyticsItems,
} from "./analytics";
import type { CartItem } from "./cart";
import type { Product } from "./products";

const cartItems: CartItem[] = [
  { productId: 1, slug: "dish-rack", name: "식기건조대", image: "/a.svg", unitPrice: 26900, quantity: 2 },
  { productId: 2, slug: "spatula", name: "조리도구", image: "/b.svg", unitPrice: 19800, quantity: 1 },
];

describe("parseUtm", () => {
  it("utm 세 가지 값을 뽑는다", () => {
    expect(parseUtm("?utm_source=naver&utm_medium=cpc&utm_campaign=spring")).toEqual({
      utm_source: "naver",
      utm_medium: "cpc",
      utm_campaign: "spring",
    });
  });

  it("관계없는 파라미터와 빈 값은 무시한다", () => {
    expect(parseUtm("?foo=1&utm_source=&utm_medium=%20&utm_campaign=ad")).toEqual({ utm_campaign: "ad" });
  });

  it("쿼리가 없으면 빈 객체를 돌려준다", () => {
    expect(parseUtm("")).toEqual({});
  });
});

describe("이벤트 파라미터", () => {
  it("장바구니 항목을 GA4 상품 형태로 바꾸고 이름·가격만 담는다", () => {
    const items = toAnalyticsItems(cartItems);
    expect(items[0]).toEqual({ item_id: "1", item_name: "식기건조대", price: 26900, quantity: 2 });
    expect(Object.keys(items[0]).sort()).toEqual(["item_id", "item_name", "price", "quantity"]);
  });

  it("금액은 KRW 정수로 합산한다", () => {
    const params = buildItemEventParams(toAnalyticsItems(cartItems));
    expect(params.currency).toBe("KRW");
    expect(params.value).toBe(26900 * 2 + 19800);
  });

  it("상품 단건은 할인가가 있으면 할인가를 쓴다", () => {
    const product = { id: 1, slug: "x", name: "상품", description: "", price: 30000, salePrice: 25000, image: "", category: "주방" } as Product;
    expect(productToAnalyticsItem(product).price).toBe(25000);
  });

  it("purchase에 UTM을 함께 보낸다", () => {
    const items = toAnalyticsItems(cartItems);
    const params = buildPurchaseParams({ transactionId: "t-1", value: 73600, items }, { utm_source: "naver" });
    expect(params).toMatchObject({ transaction_id: "t-1", currency: "KRW", value: 73600, utm_source: "naver" });
    expect(params.items).toHaveLength(2);
  });

  it("UTM이 없으면 UTM 키를 넣지 않는다", () => {
    const params = buildPurchaseParams({ transactionId: "t-2", value: 100, items: [] });
    expect(params).not.toHaveProperty("utm_source");
  });
});
