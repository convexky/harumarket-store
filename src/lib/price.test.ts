import { describe, expect, it } from "vitest";
import { calcDiscountRate } from "./price";

describe("calcDiscountRate", () => {
  it("할인율을 반올림한 정수 %로 돌려준다", () => {
    expect(calcDiscountRate(32900, 26900)).toBe(18);
  });
  it("할인가가 없으면 0이다", () => {
    expect(calcDiscountRate(10000)).toBe(0);
  });
});
