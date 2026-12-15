"use client";

import { motion, useReducedMotion } from "motion/react";
import { trackEvent } from "@/lib/analytics";
import {
  buildGeneralWhatsAppUrl,
  buildPropertyWhatsAppUrl,
  type PropertyWhatsAppPayload,
} from "@/lib/whatsapp";

interface FloatingWhatsAppButtonProps {
  property?: PropertyWhatsAppPayload;
}

export function FloatingWhatsAppButton({
  property,
}: FloatingWhatsAppButtonProps) {
  const prefersReduced = useReducedMotion();

  const href = property
    ? buildPropertyWhatsAppUrl(property)
    : buildGeneralWhatsAppUrl();

  const label = property
    ? `Tenho interesse em ${property.title} via WhatsApp`
    : "Conversar com Erick Hossotani no WhatsApp";

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      onClick={() =>
        trackEvent("whatsapp_click", {
          location: property ? "floating_property" : "floating_general",
          property_code: property?.code,
        })
      }
      initial={prefersReduced ? false : { opacity: 1, y: 16, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 sm:right-5 z-40 group flex items-center gap-3 bg-[#1E3A5F] hover:bg-[#152842] text-white w-12 h-12 justify-center sm:w-auto sm:h-auto sm:pl-4 sm:pr-5 sm:py-3 rounded-full border border-[#D5C3A1]/40 shadow-[0_14px_34px_rgba(21,40,66,0.28)] transition-all duration-300"
    >
      <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#25D366] text-white shrink-0">
        <svg
          viewBox="0 0 32 32"
          fill="currentColor"
          className="w-4 h-4"
          aria-hidden="true"
        >
          <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.46 1.71 6.404L3.1 28.9l6.648-1.744A12.74 12.74 0 0 0 16.004 28.8c7.06 0 12.8-5.74 12.8-12.8s-5.74-12.8-12.8-12.8zm0 23.434a10.58 10.58 0 0 1-5.402-1.48l-.388-.23-3.944 1.035 1.054-3.846-.252-.4a10.58 10.58 0 0 1-1.622-5.647c0-5.856 4.764-10.62 10.62-10.62 5.855 0 10.62 4.764 10.62 10.62 0 5.855-4.765 10.62-10.62 10.62zm5.826-7.954c-.32-.16-1.89-.932-2.182-1.038-.293-.107-.506-.16-.72.16-.213.32-.826 1.038-1.012 1.25-.187.213-.373.24-.693.08-.32-.16-1.35-.498-2.572-1.588-.95-.847-1.592-1.894-1.778-2.214-.187-.32-.02-.493.14-.652.144-.144.32-.373.48-.56.16-.187.213-.32.32-.533.106-.213.053-.4-.027-.56-.08-.16-.72-1.732-.986-2.37-.26-.623-.523-.538-.72-.548h-.613c-.213 0-.56.08-.853.4-.293.32-1.12 1.093-1.12 2.665s1.146 3.092 1.306 3.305c.16.213 2.256 3.445 5.465 4.83.763.33 1.358.526 1.822.673.766.243 1.463.208 2.014.126.614-.092 1.89-.773 2.156-1.52.267-.746.267-1.385.187-1.52-.08-.133-.293-.213-.613-.373z" />
        </svg>
      </span>
      <span className="hidden sm:inline text-xs uppercase tracking-[0.14em] font-medium">
        WhatsApp
      </span>
    </motion.a>
  );
}
