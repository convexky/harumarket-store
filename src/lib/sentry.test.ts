import { describe, expect, it } from "vitest";
import { getSentryOptions } from "./sentry";

describe("getSentryOptions", () => {
  it("DSN이 없으면 null을 돌려준다", () => {
    expect(getSentryOptions(undefined)).toBeNull();
  });

  it("공백뿐인 DSN도 null을 돌려준다", () => {
    expect(getSentryOptions("   ")).toBeNull();
  });

  it("DSN이 있으면 옵션을 만들고 개인정보 전송을 끈다", () => {
    const options = getSentryOptions("https://key@example.ingest.sentry.io/1");
    expect(options?.dsn).toBe("https://key@example.ingest.sentry.io/1");
    expect(options?.sendDefaultPii).toBe(false);
  });
});
