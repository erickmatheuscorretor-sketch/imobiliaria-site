"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

interface PropertyViewTrackerProps {
  slug: string;
  code: string;
  title: string;
  price: number;
}

export function PropertyViewTracker({
  slug,
  code,
  title,
  price,
}: PropertyViewTrackerProps) {
  useEffect(() => {
    trackEvent("property_view", {
      property_code: code,
      property_title: title,
      value: price,
    });

    const storageKey = `eh_viewed_${slug}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) return;
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // prossegue mesmo sem sessionStorage
    }

    const { configured } = getSupabasePublicConfig();
    if (!configured) return;

    try {
      const supabase = createSupabaseBrowserClient();
      void supabase.rpc("increment_property_view", { target_slug: slug });
    } catch {
      // ignora silenciosamente caso não configurado
    }
  }, [slug, code, title, price]);

  return null;
}
