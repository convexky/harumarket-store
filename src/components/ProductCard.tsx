import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { ProductPrice } from "./ProductPrice";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      data-testid="product-card"
      className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-3 transition hover:shadow-md"
    >
      <Image
        src={product.image}
        alt={product.name}
        width={300}
        height={225}
        unoptimized
        className="w-full rounded-lg"
      />
      <h2 className="text-sm font-medium">{product.name}</h2>
      <ProductPrice product={product} />
    </Link>
  );
}
