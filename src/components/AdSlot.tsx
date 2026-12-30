"use client";

import { useEffect } from "react";
import Script from "next/script";

type AdPlacement = "home-banner" | "exam-banner" | "blog-in-content" | "result-banner" | "mobile-banner";

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "";

const AD_SLOTS: Record<AdPlacement, string> = {
  "home-banner": process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME?.trim() || "",
  "exam-banner": process.env.NEXT_PUBLIC_ADSENSE_SLOT_EXAM?.trim() || "",
  "blog-in-content": process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG?.trim() || "",
  "result-banner": process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULT?.trim() || "",
  "mobile-banner": process.env.NEXT_PUBLIC_ADSENSE_SLOT_MOBILE?.trim() || "",
};

/**
 * Responsive AdSense slot. It renders nothing until BOTH the publisher client
 * (NEXT_PUBLIC_ADSENSE_CLIENT, e.g. ca-pub-123...) and the placement slot ID are set.
 * Space is reserved only when ads are enabled, so there is no layout shift.
 */
export function AdSlot({
  placement,
  className = "",
}: {
  placement: AdPlacement;
  className?: string;
}) {
  const slot = AD_SLOTS[placement];
  const enabled = Boolean(ADSENSE_CLIENT && slot);

  useEffect(() => {
    if (!enabled) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore ad blocker or script errors.
    }
  }, [enabled]);

  if (!enabled) return null;

  const minHeight =
    placement === "mobile-banner" ? "min-h-[100px]" : placement === "exam-banner" ? "min-h-[120px]" : "min-h-[90px]";

  return (
    <div
      className={`${minHeight} w-full overflow-hidden rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-2 dark:border-slate-800 dark:bg-slate-900/40 ${className}`}
      aria-label="Advertisement"
    >
      <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        Advertisement
      </span>
      <Script
        id="adsbygoogle-script"
        async
        strategy="afterInteractive"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
        crossOrigin="anonymous"
      />
      <ins
        className="adsbygoogle block w-full"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format={placement === "blog-in-content" ? "fluid" : "auto"}
        data-ad-layout={placement === "blog-in-content" ? "in-article" : undefined}
        data-full-width-responsive="true"
      />
    </div>
  );
}
