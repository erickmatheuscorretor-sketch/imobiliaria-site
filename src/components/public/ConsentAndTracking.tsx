"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CONSENT_STORAGE_KEY,
  getAnalyticsConfig,
  hasAnyTrackingConfigured,
  readStoredConsent,
  type ConsentChoice,
} from "@/lib/analytics";

export function ConsentAndTracking() {
  const [consent, setConsent] = useState<ConsentChoice>(null);
  const [bannerVisible, setBannerVisible] = useState(false);

  const cfg = getAnalyticsConfig();
  const trackingActive = hasAnyTrackingConfigured();

  useEffect(() => {
    const stored = readStoredConsent();
    setConsent(stored);
    if (!stored && trackingActive) {
      setBannerVisible(true);
    }
  }, [trackingActive]);

  function handleChoice(choice: "accepted" | "rejected") {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // ignora erro de armazenamento
    }
    setConsent(choice);
    setBannerVisible(false);
  }

  return (
    <>
      {consent === "accepted" && (
        <>
          {/* Google Analytics 4 / Google Ads via gtag.js */}
          {(cfg.gaId || cfg.adsId) && (
            <>
              <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
                  cfg.gaId || cfg.adsId
                )}`}
                strategy="afterInteractive"
              />
              <Script id="google-gtag-init" strategy="afterInteractive">
                {`
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  window.gtag = gtag;
                  gtag('js', new Date());
                  ${cfg.gaId ? `gtag('config', '${cfg.gaId}');` : ""}
                  ${cfg.adsId ? `gtag('config', '${cfg.adsId}');` : ""}
                `}
              </Script>
            </>
          )}

          {/* Google Tag Manager */}
          {cfg.gtmId && (
            <Script id="google-gtm-init" strategy="afterInteractive">
              {`
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${cfg.gtmId}');
              `}
            </Script>
          )}

          {/* Meta Pixel */}
          {cfg.metaPixelId && (
            <Script id="meta-pixel-init" strategy="afterInteractive">
              {`
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${cfg.metaPixelId}');
                fbq('track', 'PageView');
              `}
            </Script>
          )}
        </>
      )}

      {bannerVisible && (
        <aside
          aria-label="Preferências de privacidade e cookies"
          className="fixed bottom-5 left-5 right-20 sm:right-auto sm:max-w-md z-40 bg-white/95 backdrop-blur-md border border-[#E2DBD0] rounded-sm p-4 shadow-xl text-xs text-[#23262B] space-y-3"
        >
          <p className="leading-relaxed text-[#64635E]">
            Utilizamos cookies analíticos para aprimorar sua experiência e
            mensurar campanhas, em conformidade com a{" "}
            <Link
              href="/politica-de-privacidade"
              className="underline text-[#1E3A5F]"
            >
              Política de Privacidade
            </Link>
            .
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleChoice("accepted")}
              className="px-3.5 py-2 rounded-sm bg-[#1E3A5F] text-white font-medium hover:bg-[#152842] transition-colors"
            >
              Aceitar cookies
            </button>
            <button
              type="button"
              onClick={() => handleChoice("rejected")}
              className="px-3.5 py-2 rounded-sm border border-[#E2DBD0] text-[#64635E] hover:text-[#1E3A5F] transition-colors"
            >
              Recusar
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
