import { NOMINATIM_BASE_URL } from "./constants";
import type { GeoLocation } from "./types";

interface NominatimResponse {
  address: {
    city?: string;
    town?: string;
    village?: string;
    hamlet?: string;
    municipality?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<GeoLocation> {
  const url = `${NOMINATIM_BASE_URL}/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`;

  const res = await fetch(url, {
    headers: { "User-Agent": "GeoPoem/1.0 (art project)" },
  });

  if (!res.ok) {
    throw new Error(`Geocoding failed: ${res.status}`);
  }

  const data: NominatimResponse = await res.json();
  const addr = data.address;

  const city =
    addr.city ||
    addr.town ||
    addr.village ||
    addr.hamlet ||
    addr.municipality ||
    addr.county ||
    addr.state ||
    "Unknown";

  const country = addr.country || "Unknown";

  return { lat, lng, city, country };
}
