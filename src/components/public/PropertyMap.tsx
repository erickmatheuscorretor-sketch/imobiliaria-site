"use client";

import L from "leaflet";
import { useEffect, useRef } from "react";
import { PRESIDENTE_PRUDENTE_CENTER } from "@/lib/constants";
import type { LocationPrecision } from "@/types/database";

interface PropertyMapProps {
  latitude: number | null;
  longitude: number | null;
  precision: LocationPrecision;
  neighborhood: string;
  city: string;
  title: string;
}

export function PropertyMap({
  latitude,
  longitude,
  precision,
  neighborhood,
  city,
  title,
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  const hasCoordinates =
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude);

  const centerLat = hasCoordinates ? latitude : PRESIDENTE_PRUDENTE_CENTER.lat;
  const centerLng = hasCoordinates ? longitude : PRESIDENTE_PRUDENTE_CENTER.lng;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(el, {
      center: [centerLat, centerLng],
      zoom: hasCoordinates ? (precision === "exact" ? 16 : 14) : 13,
      scrollWheelZoom: false,
    });

    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    if (hasCoordinates && precision === "exact") {
      const markerIcon = L.divIcon({
        className: "eh-map-pin",
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:#1E3A5F;border:3px solid #FAF8F4;box-shadow:0 4px 12px rgba(21,40,66,0.4);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

      L.marker([centerLat, centerLng], { icon: markerIcon })
        .addTo(map)
        .bindPopup(
          `<div style="font-size:12px;color:#23262B;"><strong>${title}</strong><br/>${neighborhood} · ${city}</div>`
        );
    } else {
      L.circle([centerLat, centerLng], {
        color: "#1E3A5F",
        weight: 1.5,
        fillColor: "#4A6B8A",
        fillOpacity: 0.22,
        radius: hasCoordinates ? 380 : 1200,
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-size:12px;color:#23262B;"><strong>Região aproximada</strong><br/>${neighborhood} · ${city}<br/><span style="color:#64635E;">Endereço exato preservado para privacidade do proprietário.</span></div>`
        );
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [centerLat, centerLng, hasCoordinates, precision, neighborhood, city, title]);

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        aria-label={`Mapa da localização em ${neighborhood}, ${city}`}
        className="w-full h-[340px] sm:h-[400px] rounded-sm border border-[#E2DBD0] overflow-hidden"
      />
      <p className="text-xs text-[#64635E]">
        {hasCoordinates && precision === "exact"
          ? `Localização exata em ${neighborhood}, ${city}.`
          : `Localização aproximada no bairro ${neighborhood}, ${city} — endereço exato informado mediante agendamento de visita.`}
      </p>
    </div>
  );
}
