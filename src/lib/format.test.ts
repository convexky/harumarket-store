import { describe, expect, it } from "vitest";
import { formatKRW } from "./format";

describe("formatKRW", () => {
  it("천 단위 구분 기호와 '원'을 붙인다", () => {
    expect(formatKRW(12900)).toBe("12,900원");
  });
});
