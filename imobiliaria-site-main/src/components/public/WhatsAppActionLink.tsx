"use client";

import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

interface WhatsAppActionLinkProps {
  href: string;
  location: string;
  propertyCode?: string;
  className?: string;
  children: ReactNode;
}

export function WhatsAppActionLink({
  href,
  location,
  propertyCode,
  className = "",
  children,
}: WhatsAppActionLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackEvent("whatsapp_click", {
          location,
          property_code: propertyCode,
        })
      }
      className={className}
    >
      {children}
    </a>
  );
}
