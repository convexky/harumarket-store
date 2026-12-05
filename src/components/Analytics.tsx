"use client";

import Script from "next/script";
import { useEffect } from "react";
import { captureUtm, getMeasurementId, isDebugMode } from "@/lib/analytics";

/** GA4 gtag를 불러오고 첫 방문 UTM을 저장한다. 측정 ID가 없으면 아무것도 하지 않는다. */
export function Analytics() {
  const measurementId = getMeasurementId();

  useEffect(() => {
    if (measurementId) captureUtm();
  }, [measurementId]);

  if (!measurementId) return null;

  const config = JSON.stringify({ debug_mode: isDebugMode() });
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', ${JSON.stringify(measurementId)}, ${config});`}
      </Script>
    </>
  );
}
