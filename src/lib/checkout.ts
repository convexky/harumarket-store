import { calculateTotals, normalizeCouponCode, type CartItem } from "./cart";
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

/** 요청 본문에서 선택 항목 couponCode를 읽는다. 문자열이 아니면 쿠폰 없이 처리한다. */
export function parseCouponCode(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null) return undefined;
  const couponCode = (body as { couponCode?: unknown }).couponCode;
  return typeof couponCode === "string" ? couponCode : undefined;
}

/** Stripe 쿠폰으로 만들 할인 정보 (금액은 원 단위 정수) */
export type CheckoutDiscount = { code: string; amountOff: number };

/**
 * 서버가 찾은 상품 가격으로 쿠폰 할인액을 계산한다.
 * 쿠폰이 없거나 잘못됐거나 할인액이 0이면 null.
 */
export function buildCheckoutDiscount(
  products: Product[],
  items: CheckoutRequestItem[],
  couponCode?: string,
): CheckoutDiscount | null {
  const code = normalizeCouponCode(couponCode);
  if (!code) return null;
  const cartItems: CartItem[] = [];
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return null;
    cartItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      unitPrice: product.salePrice ?? product.price,
      quantity: item.quantity,
    });
  }
  const { discount } = calculateTotals(cartItems, code);
  return discount > 0 ? { code, amountOff: discount } : null;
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
