import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ProductPrice } from "@/components/ProductPrice";
import { ViewItemTracker } from "@/components/ViewItemTracker";
import { getCachedProduct, getCachedProducts } from "@/lib/catalog";

export async function generateStaticParams() {
  const products = await getCachedProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getCachedProduct(slug);
  if (!product) notFound();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <Link href="/" className="text-sm text-zinc-500 hover:underline">
        ← 목록으로
      </Link>
      <Image
        src={product.image}
        alt={product.name}
        width={300}
        height={225}
        unoptimized
        className="w-full rounded-xl"
      />
      <h1 className="text-2xl font-bold">{product.name}</h1>
      <ProductPrice product={product} large />
      <p className="text-zinc-600">{product.description}</p>
      <AddToCartButton product={product} />
      <ViewItemTracker product={product} />
    </main>
  );
}
