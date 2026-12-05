import { describe, expect, it } from "vitest";
import { calcDiscountRate } from "./price";

describe("calcDiscountRate", () => {
  it("할인율을 반올림한 정수 %로 돌려준다", () => {
    expect(calcDiscountRate(32900, 26900)).toBe(18);
  });
  it("할인가가 없으면 0이다", () => {
    expect(calcDiscountRate(10000)).toBe(0);
  });
  it("12,900원에서 9,900원이 되면 23%다", () => {
    expect(calcDiscountRate(12900, 9900)).toBe(23);
  });
  it("반올림 경계: 12.5%는 13으로 올리고 0.4%는 0으로 내린다", () => {
    expect(calcDiscountRate(8, 7)).toBe(13);
    expect(calcDiscountRate(1000, 996)).toBe(0);
  });
  it("가격이 문자열로 들어와도 할인율을 계산한다", () => {
    // DB 드라이버가 문자열을 돌려주는 경우를 흉내 내기 위해 타입을 단언한다
    expect(calcDiscountRate("12900" as unknown as number, 9900)).toBe(23);
  });
});
