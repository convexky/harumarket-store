// Sentry 초기화 옵션. DSN이 없으면 null을 돌려주어 초기화하지 않는다.
export function getSentryOptions(dsn: string | undefined) {
  const trimmed = dsn?.trim();
  if (!trimmed) return null;
  return {
    dsn: trimmed,
    // 운영 환경만 구분 (Vercel 환경 이름이 있으면 우선 사용)
    environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
    // 검증된 기본값: 성능 추적은 낮은 비율로, 개인정보는 보내지 않음
    tracesSampleRate: 0.1,
    sendDefaultPii: false,
  };
}
