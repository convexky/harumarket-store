"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { trackBeginCheckout } from "@/lib/analytics";
import { calculateTotals, normalizeCouponCode } from "@/lib/cart";
import { calculateDisplayTotal } from "@/lib/cart-display";
import { formatKRW } from "@/lib/format";
import { onPageRestore } from "@/lib/page-restore";

const PAY_ERROR_MESSAGE = "결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.";

export default function CartPage() {
  const { items, setQuantity, remove } = useCart();
  const [input, setInput] = useState("");
  const [couponCode, setCouponCode] = useState<string | undefined>();
  const [message, setMessage] = useState("");
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  // 결제 페이지에서 뒤로 가기로 돌아오면(bfcache) 결제 버튼 상태를 되돌린다
  useEffect(() => {
    return onPageRestore(() => {
      setPaying(false);
      setPayError("");
    });
  }, []);

  const { subtotal, discount } = calculateTotals(items, couponCode);
  // 화면에 보여줄 결제 예정 금액 (원 단위로 맞춘다)
  const displayTotal = calculateDisplayTotal(items, couponCode);

  function applyCoupon() {
    const code = normalizeCouponCode(input);
    if (!code) {
      setCouponCode(undefined);
      setMessage("사용할 수 없는 쿠폰이에요.");
      return;
    }
    setCouponCode(code);
    setMessage(`${code} 쿠폰을 적용했어요.`);
  }

  async function checkout() {
    setPaying(true);
    setPayError("");
    trackBeginCheckout(items);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          couponCode,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setPayError(PAY_ERROR_MESSAGE);
        setPaying(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setPayError(PAY_ERROR_MESSAGE);
      setPaying(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-4 px-6 py-16">
        <h1 className="text-2xl font-bold">장바구니</h1>
        <p className="text-zinc-500">장바구니가 비어 있어요.</p>
        <Link href="/" className="rounded-lg bg-zinc-900 px-5 py-2 text-white">
          쇼핑하러 가기
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <h1 className="text-2xl font-bold">장바구니</h1>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center gap-4 rounded-xl border border-zinc-200 p-3">
            <Image src={item.image} alt={item.name} width={96} height={72} unoptimized className="rounded-lg" />
            <div className="flex flex-1 flex-col gap-1">
              <Link href={`/products/${item.slug}`} className="font-medium hover:underline">
                {item.name}
              </Link>
              <span className="text-sm text-zinc-500">{formatKRW(item.unitPrice)}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`${item.name} 수량 줄이기`}
                  onClick={() => setQuantity(item.productId, item.quantity - 1)}
                  className="h-8 w-8 rounded border border-zinc-300"
                >
                  −
                </button>
                <span className="w-6 text-center">{item.quantity}</span>
                <button
                  type="button"
                  aria-label={`${item.name} 수량 늘리기`}
                  onClick={() => setQuantity(item.productId, item.quantity + 1)}
                  className="h-8 w-8 rounded border border-zinc-300"
                >
                  +
                </button>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="font-bold">{formatKRW(item.unitPrice * item.quantity)}</span>
              <button type="button" onClick={() => remove(item.productId)} className="text-sm text-zinc-500 hover:underline">
                삭제
              </button>
            </div>
          </li>
        ))}
      </ul>

      <section className="flex flex-col gap-2">
        <label htmlFor="coupon" className="text-sm font-medium">
          쿠폰 코드
        </label>
        <div className="flex gap-2">
          <input
            id="coupon"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="쿠폰 코드를 입력하세요"
            className="flex-1 rounded-lg border border-zinc-300 px-3 py-2"
          />
          <button type="button" onClick={applyCoupon} className="rounded-lg bg-zinc-900 px-4 py-2 text-white">
            적용
          </button>
        </div>
        {message && <p className="text-sm text-zinc-600">{message}</p>}
      </section>

      <section className="flex flex-col gap-1 rounded-xl bg-zinc-50 p-4">
        <div className="flex justify-between">
          <span>상품 금액</span>
          <span>{formatKRW(subtotal)}</span>
        </div>
        <div className="flex justify-between text-red-600">
          <span>쿠폰 할인</span>
          <span>-{formatKRW(discount)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold">
          <span>결제 예정 금액</span>
          <span data-testid="cart-total">{formatKRW(displayTotal)}</span>
        </div>
      </section>

      {payError && (
        <p role="alert" className="text-sm text-red-600">
          {payError}
        </p>
      )}
      <button
        type="button"
        onClick={checkout}
        disabled={paying}
        className="rounded-lg bg-zinc-900 px-5 py-3 font-bold text-white disabled:opacity-50"
      >
        {paying ? "결제 페이지로 이동 중..." : "결제하기"}
      </button>
    </main>
  );
}
