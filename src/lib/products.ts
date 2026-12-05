/** 상품 분류 */
export type ProductCategory = "주방" | "욕실" | "수납" | "청소";

/** 상품 정보. 금액은 모두 원화 정수(원)이다. */
export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  price: number;
  salePrice?: number;
  image: string;
  category: ProductCategory;
};

/** 샘플 상품 12개 */
export const sampleProducts: Product[] = [
  {
    id: 1,
    slug: "dish-rack",
    name: "2단 스테인리스 식기건조대",
    description: "물이 고이지 않는 경사 설계의 2단 식기건조대예요. 녹에 강한 스테인리스 소재입니다.",
    price: 32900,
    salePrice: 26900,
    image: "/products/dish-rack.svg",
    category: "주방",
  },
  {
    id: 2,
    slug: "silicone-spatula-set",
    name: "실리콘 조리도구 5종 세트",
    description: "내열 230도 실리콘 소재로 코팅 팬이 긁히지 않아요. 주걱, 뒤집개, 국자 등 5종 구성.",
    price: 19800,
    image: "/products/silicone-spatula-set.svg",
    category: "주방",
  },
  {
    id: 3,
    slug: "glass-food-container",
    name: "내열 유리 밀폐용기 6종",
    description: "전자레인지와 오븐에서 모두 쓸 수 있는 내열 유리 용기. 냄새와 색이 배지 않아요.",
    price: 28500,
    salePrice: 22800,
    image: "/products/glass-food-container.svg",
    category: "주방",
  },
  {
    id: 4,
    slug: "bamboo-cutting-board",
    name: "대나무 도마 (대형)",
    description: "칼자국이 덜 남고 가벼운 대나무 도마입니다. 한쪽 면에 물 빠짐 홈이 있어요.",
    price: 15900,
    image: "/products/bamboo-cutting-board.svg",
    category: "주방",
  },
  {
    id: 5,
    slug: "bath-towel-set",
    name: "호텔식 순면 수건 4장 세트",
    description: "180g 순면 코마사로 짠 부드럽고 흡수력 좋은 수건 세트예요.",
    price: 24900,
    salePrice: 19900,
    image: "/products/bath-towel-set.svg",
    category: "욕실",
  },
  {
    id: 6,
    slug: "shower-caddy",
    name: "무타공 욕실 선반",
    description: "벽에 구멍을 내지 않고 붙이는 흡착식 욕실 선반. 최대 5kg까지 올릴 수 있어요.",
    price: 17900,
    image: "/products/shower-caddy.svg",
    category: "욕실",
  },
  {
    id: 7,
    slug: "toothbrush-holder",
    name: "세라믹 칫솔 홀더",
    description: "물때가 잘 끼지 않는 세라믹 소재의 칫솔 홀더입니다. 4인 가족까지 사용 가능해요.",
    price: 12900,
    image: "/products/toothbrush-holder.svg",
    category: "욕실",
  },
  {
    id: 8,
    slug: "storage-basket",
    name: "접이식 패브릭 수납바구니",
    description: "쓰지 않을 땐 납작하게 접어 보관하는 패브릭 바구니. 손잡이가 달려 있어요.",
    price: 9900,
    salePrice: 7900,
    image: "/products/storage-basket.svg",
    category: "수납",
  },
  {
    id: 9,
    slug: "stackable-box",
    name: "투명 적층 수납박스 3개입",
    description: "위로 차곡차곡 쌓을 수 있는 투명 수납박스. 내용물이 한눈에 보여요.",
    price: 29900,
    image: "/products/stackable-box.svg",
    category: "수납",
  },
  {
    id: 10,
    slug: "hanging-organizer",
    name: "문걸이 다용도 정리함",
    description: "문 뒤 빈 공간을 활용하는 걸이형 정리함. 못이나 타공 없이 걸 수 있어요.",
    price: 13900,
    image: "/products/hanging-organizer.svg",
    category: "수납",
  },
  {
    id: 11,
    slug: "microfiber-cloth-set",
    name: "초극세사 청소포 10매",
    description: "먼지와 얼룩을 말끔히 닦아내는 초극세사 청소포. 세탁해서 반복 사용할 수 있어요.",
    price: 8900,
    image: "/products/microfiber-cloth-set.svg",
    category: "청소",
  },
  {
    id: 12,
    slug: "spin-mop",
    name: "회전식 물걸레 청소기 세트",
    description: "발로 눌러 물기를 짜는 회전식 물걸레 세트. 교체용 걸레 헤드 2개가 포함돼요.",
    price: 39900,
    salePrice: 31900,
    image: "/products/spin-mop.svg",
    category: "청소",
  },
];
