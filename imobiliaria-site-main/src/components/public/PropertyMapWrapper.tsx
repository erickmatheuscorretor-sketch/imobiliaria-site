"use client";

import dynamic from "next/dynamic";
import type { LocationPrecision } from "@/types/database";

const PropertyMap = dynamic(
  () => import("@/components/public/PropertyMap").then((m) => m.PropertyMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[340px] sm:h-[400px] rounded-sm border border-[#E2DBD0] bg-[#F3EFE6] flex items-center justify-center text-sm text-[#64635E]">
        Carregando mapa interativo...
      </div>
    ),
  }
);

interface PropertyMapWrapperProps {
  latitude: number | null;
  longitude: number | null;
  precision: LocationPrecision;
  neighborhood: string;
  city: string;
  title: string;
}

export function PropertyMapWrapper(props: PropertyMapWrapperProps) {
  return <PropertyMap {...props} />;
}
