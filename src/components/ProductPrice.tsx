import { formatKRW } from "@/lib/format";
import { calcDiscountRate } from "@/lib/price";
import type { Product } from "@/lib/products";

export function ProductPrice({ product, large = false }: { product: Product; large?: boolean }) {
  const rate = calcDiscountRate(product.price, product.salePrice);
  const sizeClass = large ? "text-2xl" : "text-base";

  if (rate === 0) {
    return <p className={`${sizeClass} font-bold`}>{formatKRW(product.price)}</p>;
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-zinc-400 line-through">{formatKRW(product.price)}</span>
      <span className={`${sizeClass} font-bold`}>{formatKRW(product.salePrice!)}</span>
      <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-red-600">
        {rate}%
      </span>
    </div>
  );
}
