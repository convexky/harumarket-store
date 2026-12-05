"use client";

// 연말 세일 배너. SVG/CSS로만 구성하고 누르면 상품 목록 위치로 부드럽게 스크롤한다.
export function PromoBanner() {
  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById("products");
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <a
      href="#products"
      onClick={handleClick}
      data-testid="promo-banner"
      className="relative block overflow-hidden rounded-2xl bg-gradient-to-r from-red-600 to-rose-500 px-6 py-8 text-white shadow-md sm:px-10 sm:py-12"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 200 100"
        className="pointer-events-none absolute -right-4 top-0 h-full w-1/2 opacity-30"
        preserveAspectRatio="xMaxYMid slice"
      >
        <circle cx="150" cy="30" r="40" fill="white" />
        <circle cx="190" cy="85" r="30" fill="white" />
        <circle cx="100" cy="80" r="12" fill="white" />
      </svg>
      <div className="relative flex flex-col gap-2">
        <p className="text-2xl font-extrabold tracking-tight break-keep sm:text-4xl">
          연말 세일 최대 30%
        </p>
        <p className="text-sm font-medium text-white/90 sm:text-base">12/20 ~ 12/31</p>
      </div>
    </a>
  );
}
