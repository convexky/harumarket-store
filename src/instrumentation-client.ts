import * as Sentry from "@sentry/nextjs";
import { getSentryOptions } from "./lib/sentry";

// 브라우저 초기화: DSN이 없으면 건너뜀
const options = getSentryOptions(process.env.NEXT_PUBLIC_SENTRY_DSN);
if (options) {
  Sentry.init(options);
}

// 페이지 이동 추적
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
