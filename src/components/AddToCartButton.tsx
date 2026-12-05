"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { trackAddToCart } from "@/lib/analytics";
import type { Product } from "@/lib/products";

export function AddToCartButton({ product }: { product: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function handleClick() {
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      unitPrice: product.salePrice ?? product.price,
    });
    trackAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="rounded-lg bg-zinc-900 px-6 py-3 font-semibold text-white hover:bg-zinc-700"
    >
      {added ? "담았어요!" : "장바구니 담기"}
    </button>
  );
}
