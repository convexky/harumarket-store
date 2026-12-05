import * as Sentry from "@sentry/nextjs";
import { getSentryOptions } from "./lib/sentry";

// 서버·엣지 초기화: DSN이 없으면 건너뜀
export function register() {
  const options = getSentryOptions(process.env.NEXT_PUBLIC_SENTRY_DSN);
  if (!options) return;
  if (
    process.env.NEXT_RUNTIME === "nodejs" ||
    process.env.NEXT_RUNTIME === "edge"
  ) {
    Sentry.init(options);
  }
}

// 서버 요청 오류를 Sentry로 전달
export const onRequestError = Sentry.captureRequestError;
