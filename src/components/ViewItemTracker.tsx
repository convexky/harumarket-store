"use client";

import { useEffect } from "react";
import { trackViewItem } from "@/lib/analytics";
import type { Product } from "@/lib/products";

/** 상품 상세를 볼 때 view_item 이벤트를 한 번 보낸다. 화면에는 아무것도 그리지 않는다. */
export function ViewItemTracker({ product }: { product: Product }) {
  useEffect(() => {
    trackViewItem(product);
  }, [product]);
  return null;
}
