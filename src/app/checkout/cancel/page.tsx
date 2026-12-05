import Link from "next/link";

export default function CheckoutCancelPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-4 px-6 py-16">
      <h1 className="text-2xl font-bold">결제가 취소됐어요</h1>
      <p className="text-zinc-500">장바구니는 그대로 남아 있어요. 준비되면 다시 결제해 주세요.</p>
      <Link href="/cart" className="rounded-lg bg-zinc-900 px-5 py-2 text-white">
        장바구니로 돌아가기
      </Link>
    </main>
  );
}
