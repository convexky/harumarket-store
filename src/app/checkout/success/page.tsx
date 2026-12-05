"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";
import { trackPurchase } from "@/lib/analytics";

export default function CheckoutSuccessPage() {
  const { items, remove } = useCart();

  // 결제 완료 전환을 GA4로 보낸다. (중복 전송은 trackPurchase가 막는다)
  useEffect(() => {
    trackPurchase();
  }, []);

  // 결제가 끝났으니 장바구니를 비운다.
  useEffect(() => {
    items.forEach((item) => remove(item.productId));
  }, [items, remove]);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-4 px-6 py-16">
      <h1 className="text-2xl font-bold">결제가 완료됐어요</h1>
      <p className="text-zinc-500">하루마켓을 이용해 주셔서 감사합니다. 곧 안전하게 배송해 드릴게요!</p>
      <Link href="/" className="rounded-lg bg-zinc-900 px-5 py-2 text-white">
        계속 쇼핑하기
      </Link>
    </main>
  );
}
