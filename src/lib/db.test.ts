import { describe, expect, it } from "vitest";
import { getProductBySlug, getProducts } from "./db";
import { sampleProducts } from "./products";

describe("상품 조회 (DATABASE_URL 없음)", () => {
  it("샘플 상품 12개를 그대로 돌려준다", async () => {
    const products = await getProducts();
    expect(products).toHaveLength(12);
    expect(products).toEqual(sampleProducts);
  });

  it("slug로 상품 하나를 찾는다", async () => {
    const product = await getProductBySlug("spin-mop");
    expect(product?.name).toBe("회전식 물걸레 청소기 세트");
  });

  it("없는 slug는 undefined를 돌려준다", async () => {
    expect(await getProductBySlug("no-such-product")).toBeUndefined();
  });

  it("slug와 id는 중복되지 않고 가격은 정수다", () => {
    expect(new Set(sampleProducts.map((p) => p.slug)).size).toBe(12);
    expect(new Set(sampleProducts.map((p) => p.id)).size).toBe(12);
    for (const p of sampleProducts) {
      expect(Number.isInteger(p.price)).toBe(true);
      if (p.salePrice !== undefined) expect(p.salePrice).toBeLessThan(p.price);
    }
  });
});
