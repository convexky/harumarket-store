import Stripe from "stripe";
import {
  buildCheckoutDiscount,
  buildCheckoutLines,
  parseCheckoutItems,
  parseCouponCode,
} from "@/lib/checkout";
import { getProducts } from "@/lib/db";

/** 장바구니 항목으로 Stripe Checkout 세션(테스트 모드)을 만들고 결제 URL을 돌려준다. */
export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return Response.json({ error: "결제 기능이 아직 준비되지 않았어요." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "요청 형식이 올바르지 않아요." }, { status: 400 });
  }

  const items = parseCheckoutItems(body);
  if (!items) {
    return Response.json({ error: "장바구니 항목이 올바르지 않아요." }, { status: 400 });
  }

  const products = await getProducts();
  const lines = buildCheckoutLines(products, items);
  if (!lines) {
    return Response.json({ error: "판매하지 않는 상품이 장바구니에 있어요." }, { status: 400 });
  }
  // 할인액은 클라이언트 값이 아니라 서버가 찾은 가격으로 계산한다
  const discount = buildCheckoutDiscount(products, items, parseCouponCode(body));

  try {
    const stripe = new Stripe(secretKey);
    const origin = new URL(request.url).origin;
    const coupon = discount
      ? await stripe.coupons.create({
          amount_off: discount.amountOff,
          currency: "krw",
          duration: "once",
          name: discount.code,
        })
      : null;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lines,
      ...(coupon ? { discounts: [{ coupon: coupon.id }] } : {}),
      success_url: `${origin}/checkout/success`,
      cancel_url: `${origin}/checkout/cancel`,
    });
    if (!session.url) {
      return Response.json({ error: "결제 페이지를 만들지 못했어요." }, { status: 502 });
    }
    return Response.json({ url: session.url });
  } catch {
    return Response.json({ error: "결제 세션을 만드는 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요." }, { status: 502 });
  }
}
