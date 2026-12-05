import { defineConfig, devices } from "@playwright/test";

// 프리뷰 주소는 BASE_URL로 받고, 없으면 로컬 개발 서버를 쓴다
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: 1,
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
  },
  // BASE_URL이 없을 때만 로컬 서버를 자동 실행
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: true,
      },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
