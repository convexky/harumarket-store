import { expect, test } from "@playwright/test";

test("메인 페이지가 열리고 상품 카드가 보인다 @smoke", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("product-card").first()).toBeVisible();
});

test("상품 이미지가 모두 정상적으로 로드된다 @smoke", async ({ page }) => {
  await page.goto("/");
  const images = page.locator("[data-testid=product-card] img");
  const count = await images.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const loaded = await images.nth(i).evaluate(async (img: HTMLImageElement) => {
      if (!img.complete) {
        await new Promise((resolve) => img.addEventListener("load", resolve, { once: true }));
      }
      return img.naturalWidth > 0;
    });
    expect(loaded, `이미지 ${i + 1}`).toBe(true);
  }
});

test("상품 카드를 누르면 상세 페이지로 이동한다", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("product-card").first().click();
  await expect(page).toHaveURL(/\/products\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("메인 상단에 연말 세일 배너가 보인다", async ({ page }) => {
  await page.goto("/");
  const banner = page.getByTestId("promo-banner");
  await expect(banner).toBeVisible();
  await expect(banner).toContainText("연말 세일 최대 30%");
});
