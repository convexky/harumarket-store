import type { Product } from "./products";

/** 결제 요청에 담겨 오는 항목. 가격은 클라이언트 값을 믿지 않고 서버에서 다시 찾는다. */
export type CheckoutRequestItem = { productId: number; quantity: number };

/** Stripe Checkout 세션에 넘길 한 줄 (krw는 소수 단위가 없어 원 그대로 쓴다). */
export type CheckoutLine = {
  price_data: {
    currency: "krw";
    unit_amount: number;
    product_data: { name: string };
  };
  quantity: number;
};

/** 요청 본문이 올바른 형태인지 확인하고 항목 목록을 돌려준다. 올바르지 않으면 null. */
export function parseCheckoutItems(body: unknown): CheckoutRequestItem[] | null {
  if (typeof body !== "object" || body === null) return null;
  const items = (body as { items?: unknown }).items;
  if (!Array.isArray(items) || items.length === 0) return null;
  const result: CheckoutRequestItem[] = [];
  for (const item of items) {
    if (typeof item !== "object" || item === null) return null;
    const { productId, quantity } = item as Record<string, unknown>;
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || (quantity as number) <= 0) {
      return null;
    }
    result.push({ productId: productId as number, quantity: quantity as number });
  }
  return result;
}

/** 요청 항목을 상품 정보와 맞춰 Stripe 결제 줄로 바꾼다. 없는 상품이 있으면 null. */
export function buildCheckoutLines(products: Product[], items: CheckoutRequestItem[]): CheckoutLine[] | null {
  const lines: CheckoutLine[] = [];
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return null;
    lines.push({
      price_data: {
        currency: "krw",
        unit_amount: product.salePrice ?? product.price,
        product_data: { name: product.name },
      },
      quantity: item.quantity,
    });
  }
  return lines;
}
