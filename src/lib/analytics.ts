export type ConsentChoice = "accepted" | "rejected" | null;

export const CONSENT_STORAGE_KEY = "eh_imoveis_lgpd_consent_v1";

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function getAnalyticsConfig() {
  return {
    gaId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "",
    gtmId: process.env.NEXT_PUBLIC_GTM_ID?.trim() || "",
    adsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID?.trim() || "",
    adsLeadLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL?.trim() || "",
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "",
  };
}

export function hasAnyTrackingConfigured(): boolean {
  const cfg = getAnalyticsConfig();
  return Boolean(cfg.gaId || cfg.gtmId || cfg.adsId || cfg.metaPixelId);
}

export function readStoredConsent(): ConsentChoice {
  if (typeof window === "undefined") return null;
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "accepted" || val === "rejected") return val;
    return null;
  } catch {
    return null;
  }
}

export function trackEvent(
  eventName: "whatsapp_click" | "lead_submit" | "property_view" | "page_view",
  params: Record<string, string | number | boolean | undefined> = {}
) {
  if (typeof window === "undefined") return;
  if (readStoredConsent() !== "accepted") return;

  const cfg = getAnalyticsConfig();

  if (window.dataLayer) {
    window.dataLayer.push({
      event: eventName,
      ...params,
    });
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, params);

    if (
      (eventName === "lead_submit" || eventName === "whatsapp_click") &&
      cfg.adsId &&
      cfg.adsLeadLabel
    ) {
      window.gtag("event", "conversion", {
        send_to: `${cfg.adsId}/${cfg.adsLeadLabel}`,
      });
    }
  }

  if (typeof window.fbq === "function") {
    if (eventName === "lead_submit") {
      window.fbq("track", "Lead", params);
    } else if (eventName === "whatsapp_click") {
      window.fbq("track", "Contact", params);
    } else if (eventName === "property_view") {
      window.fbq("track", "ViewContent", params);
    }
  }
}
