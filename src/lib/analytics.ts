import type { CartItem } from "./cart";
import type { Product } from "./products";

/** GA4 이벤트에 담기는 상품 한 줄. 개인정보는 넣지 않는다. */
export type AnalyticsItem = {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
};

/** 첫 방문 URL의 UTM 값 */
export type UtmParams = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
};

/** 결제 페이지로 떠나기 전에 저장해 두는 구매 정보 (결제 완료 화면에서 purchase로 보낸다) */
export type PendingPurchase = {
  transactionId: string;
  value: number;
  items: AnalyticsItem[];
};

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;
const UTM_STORAGE_KEY = "harumarket-utm";
const PENDING_STORAGE_KEY = "harumarket-pending-purchase";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** 측정 ID. 없으면 추적을 하지 않는다. */
export function getMeasurementId(): string | undefined {
  return process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || undefined;
}

/** 운영 환경이 아니면 GA4 DebugView에서 볼 수 있도록 debug_mode를 켠다. */
export function isDebugMode(): boolean {
  return process.env.NEXT_PUBLIC_VERCEL_ENV !== "production";
}

/** URL 쿼리 문자열에서 UTM 값을 뽑는다. 값이 없거나 비어 있는 항목은 뺀다. */
export function parseUtm(search: string): UtmParams {
  const query = new URLSearchParams(search);
  const result: UtmParams = {};
  for (const key of UTM_KEYS) {
    const value = query.get(key)?.trim();
    if (value) result[key] = value;
  }
  return result;
}

/** 장바구니 항목을 GA4 상품 형태로 바꾼다. */
export function toAnalyticsItems(items: CartItem[]): AnalyticsItem[] {
  return items.map((i) => ({
    item_id: String(i.productId),
    item_name: i.name,
    price: i.unitPrice,
    quantity: i.quantity,
  }));
}

/** 상품 한 개를 GA4 상품 형태로 바꾼다. */
export function productToAnalyticsItem(product: Product, quantity = 1): AnalyticsItem {
  return {
    item_id: String(product.id),
    item_name: product.name,
    price: product.salePrice ?? product.price,
    quantity,
  };
}

/** view_item / add_to_cart / begin_checkout 공통 파라미터 */
export function buildItemEventParams(items: AnalyticsItem[]) {
  const value = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { currency: "KRW", value, items };
}

/** purchase 이벤트 파라미터. UTM이 있으면 함께 보낸다. */
export function buildPurchaseParams(pending: PendingPurchase, utm: UtmParams = {}) {
  return {
    transaction_id: pending.transactionId,
    currency: "KRW",
    value: pending.value,
    items: pending.items,
    ...utm,
  };
}

/** 이벤트를 보낸다. 측정 ID가 없거나 gtag가 아직 없으면 아무것도 하지 않는다. */
export function trackEvent(name: string, params: Record<string, unknown>): void {
  if (typeof window === "undefined" || !getMeasurementId() || !window.gtag) return;
  window.gtag("event", name, params);
}

export function trackViewItem(product: Product): void {
  trackEvent("view_item", buildItemEventParams([productToAnalyticsItem(product)]));
}

export function trackAddToCart(product: Product): void {
  trackEvent("add_to_cart", buildItemEventParams([productToAnalyticsItem(product)]));
}

/** 결제 버튼을 눌렀을 때. 결제 완료 화면에서 쓸 구매 정보도 함께 저장한다. */
export function trackBeginCheckout(items: CartItem[]): void {
  if (typeof window === "undefined" || !getMeasurementId()) return;
  const analyticsItems = toAnalyticsItems(items);
  const params = buildItemEventParams(analyticsItems);
  trackEvent("begin_checkout", params);
  const pending: PendingPurchase = {
    transactionId: crypto.randomUUID(),
    value: params.value,
    items: analyticsItems,
  };
  try {
    window.sessionStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(pending));
  } catch {
    // 저장소를 쓸 수 없으면 purchase만 건너뛴다.
  }
}

/** 결제 완료 화면에서 한 번만 purchase를 보낸다. 새로고침해도 중복 전송하지 않는다. */
export function trackPurchase(): void {
  if (typeof window === "undefined" || !getMeasurementId()) return;
  try {
    const raw = window.sessionStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) return;
    window.sessionStorage.removeItem(PENDING_STORAGE_KEY);
    const pending = JSON.parse(raw) as PendingPurchase;
    trackEvent("purchase", buildPurchaseParams(pending, readStoredUtm()));
  } catch {
    // 깨진 값은 무시한다.
  }
}

/** 첫 방문 URL의 UTM을 sessionStorage에 저장한다. 이미 저장돼 있으면 덮어쓰지 않는다. */
export function captureUtm(): void {
  if (typeof window === "undefined") return;
  try {
    if (window.sessionStorage.getItem(UTM_STORAGE_KEY)) return;
    const utm = parseUtm(window.location.search);
    if (Object.keys(utm).length > 0) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utm));
    }
  } catch {
    // 저장소를 쓸 수 없으면 UTM 없이 진행한다.
  }
}

function readStoredUtm(): UtmParams {
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmParams) : {};
  } catch {
    return {};
  }
}
