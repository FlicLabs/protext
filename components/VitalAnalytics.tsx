"use client";

import Script from "next/script";

export function VitalAnalytics() {
  return (
    <Script
      id="rsio-vital"
      src="https://rsio.org/vital.js"
      data-site="protext.org"
      strategy="afterInteractive"
    />
  );
}
