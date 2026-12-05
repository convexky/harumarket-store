import { cacheLife } from "next/cache";
import { getProductBySlug, getProducts } from "./db";
import type { Product } from "./products";

/** 상품 목록을 캐시해서 읽는다. */
export async function getCachedProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  return getProducts();
}

/** slug로 상품 하나를 캐시해서 읽는다. 없으면 undefined. */
export async function getCachedProduct(slug: string): Promise<Product | undefined> {
  "use cache";
  cacheLife("hours");
  return getProductBySlug(slug);
}
