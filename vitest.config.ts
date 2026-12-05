import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    // e2e는 Playwright가 실행하므로 vitest에서 제외
    exclude: ["e2e/**", "node_modules/**"],
  },
});
