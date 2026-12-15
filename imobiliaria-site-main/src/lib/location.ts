import type { LocationPrecision } from "@/types/database";

/**
 * Computes deterministic public coordinates from private exact coordinates.
 * When `precision === "approximate"`, offsets and rounds the position (~250m-400m)
 * so the exact street/house cannot be reverse-engineered from public API payloads.
 */
export function computePublicCoordinates(
  exactLat: number | null | undefined,
  exactLng: number | null | undefined,
  precision: LocationPrecision,
  seedString: string
): { publicLat: number | null; publicLng: number | null } {
  if (
    exactLat === null ||
    exactLat === undefined ||
    exactLng === null ||
    exactLng === undefined ||
    Number.isNaN(exactLat) ||
    Number.isNaN(exactLng)
  ) {
    return { publicLat: null, publicLng: null };
  }

  if (precision === "exact") {
    return {
      publicLat: Number(exactLat.toFixed(6)),
      publicLng: Number(exactLng.toFixed(6)),
    };
  }

  // Deterministic pseudo-random offset (~0.0020 to 0.0035 deg, roughly 220m - 380m)
  let hash = 0;
  for (let i = 0; i < seedString.length; i += 1) {
    hash = (hash * 31 + seedString.charCodeAt(i)) | 0;
  }
  const angle = ((Math.abs(hash) % 360) * Math.PI) / 180;
  const radius = 0.0022 + ((Math.abs(hash >> 4) % 100) / 100) * 0.0012;

  const latOffset = Math.sin(angle) * radius;
  const lngOffset = Math.cos(angle) * radius;

  return {
    publicLat: Number((exactLat + latOffset).toFixed(4)),
    publicLng: Number((exactLng + lngOffset).toFixed(4)),
  };
}
