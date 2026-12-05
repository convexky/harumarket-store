import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { sampleProducts, type Product, type ProductCategory } from "./products";

type ProductRow = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  sale_price: number | null;
  image: string;
  category: string;
};

type Sql = NeonQueryFunction<false, false>;

// 테이블 생성·시드는 첫 조회 때 한 번만 한다.
let ready: Promise<Sql> | null = null;

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    salePrice: row.sale_price ?? undefined,
    image: row.image,
    category: row.category as ProductCategory,
  };
}

async function init(url: string): Promise<Sql> {
  const sql = neon(url);

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      sale_price INTEGER,
      image TEXT NOT NULL,
      category TEXT NOT NULL
    )
  `;

  const [{ count }] = (await sql`SELECT COUNT(*)::int AS count FROM products`) as { count: number }[];
  if (count === 0) {
    for (const p of sampleProducts) {
      await sql`
        INSERT INTO products (id, slug, name, description, price, sale_price, image, category)
        VALUES (${p.id}, ${p.slug}, ${p.name}, ${p.description}, ${p.price}, ${p.salePrice ?? null}, ${p.image}, ${p.category})
        ON CONFLICT (id) DO NOTHING
      `;
    }
  }
  return sql;
}

/** DB 연결을 준비한다. DATABASE_URL이 없으면 null을 돌려준다. */
function getDb(): Promise<Sql> | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!ready) {
    ready = init(url).catch((error) => {
      // 초기화에 실패하면 다음 조회 때 다시 시도한다.
      ready = null;
      throw error;
    });
  }
  return ready;
}

/** 전체 상품 목록을 읽는다. */
export async function getProducts(): Promise<Product[]> {
  const db = getDb();
  if (!db) return sampleProducts;
  const sql = await db;
  const rows = (await sql`SELECT * FROM products ORDER BY id`) as ProductRow[];
  return rows.map(toProduct);
}

/** slug로 상품 하나를 읽는다. 없으면 undefined. */
export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const db = getDb();
  if (!db) return sampleProducts.find((p) => p.slug === slug);
  const sql = await db;
  const rows = (await sql`SELECT * FROM products WHERE slug = ${slug} LIMIT 1`) as ProductRow[];
  return rows[0] ? toProduct(rows[0]) : undefined;
}
