import { describe, expect, it } from "vitest";
import { addItem, calculateTotals, removeItem, updateQuantity, type CartItem } from "./cart";

const spatula = { productId: 2, slug: "silicone-spatula-set", name: "실리콘 조리도구 5종 세트", image: "/a.svg", unitPrice: 19800 };
const board = { productId: 4, slug: "bamboo-cutting-board", name: "대나무 도마 (대형)", image: "/b.svg", unitPrice: 15900 };

describe("장바구니 담기", () => {
  it("새 상품은 수량 1로 담긴다", () => {
    expect(addItem([], spatula)).toEqual([{ ...spatula, quantity: 1 }]);
  });

  it("같은 상품을 또 담으면 수량이 늘어난다", () => {
    const items = addItem(addItem([], spatula), spatula);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });
});

describe("수량 변경과 삭제", () => {
  const items: CartItem[] = [
    { ...spatula, quantity: 2 },
    { ...board, quantity: 1 },
  ];

  it("수량을 바꾼다", () => {
    expect(updateQuantity(items, 2, 5)[0].quantity).toBe(5);
  });

  it("수량을 0으로 바꾸면 삭제된다", () => {
    expect(updateQuantity(items, 2, 0)).toHaveLength(1);
  });

  it("상품을 삭제한다", () => {
    expect(removeItem(items, 4).map((i) => i.productId)).toEqual([2]);
  });
});

describe("HARU3000 쿠폰", () => {
  it("3,000원을 할인한다", () => {
    const items: CartItem[] = [{ ...spatula, quantity: 1 }];
    expect(calculateTotals(items, "HARU3000")).toEqual({ subtotal: 19800, discount: 3000, total: 16800 });
  });

  it("합계가 0원 미만이 되지 않는다", () => {
    const items: CartItem[] = [{ ...spatula, unitPrice: 2000, quantity: 1 }];
    expect(calculateTotals(items, "HARU3000")).toEqual({ subtotal: 2000, discount: 2000, total: 0 });
  });

  it("쿠폰이 없으면 할인이 없다", () => {
    const items: CartItem[] = [{ ...spatula, quantity: 2 }];
    expect(calculateTotals(items)).toEqual({ subtotal: 39600, discount: 0, total: 39600 });
  });
});
