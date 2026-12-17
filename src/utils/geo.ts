import type { Artifact, CameraPointOfView, JourneyArc } from '../types/artifact';

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates the great-circle distance between two coordinates
 * using the Haversine formula. Returns a rounded integer in kilometers.
 */
export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  if (lat1 === lat2 && lng1 === lng2) {
    return 0;
  }

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c);
}

/**
 * Computes the geographic midpoint between two coordinates and selects
 * a globe camera altitude that frames both endpoints comfortably.
 */
export function calculateMidpoint(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): CameraPointOfView {
  const lat = Number(((lat1 + lat2) / 2).toFixed(4));
  const lng = Number(((lng1 + lng2) / 2).toFixed(4));
  const distanceKm = calculateDistanceKm(lat1, lng1, lat2, lng2);

  let altitude = 1.6;
  if (distanceKm > 7000) {
    altitude = 2.4; // Transatlantic (e.g., Egypt <-> New York / Boston)
  } else if (distanceKm > 3500) {
    altitude = 1.9; // Northern / Western Europe (e.g., Egypt <-> London / Madrid)
  }

  return { lat, lng, altitude };
}

/**
 * Builds a 3D globe arc tracing an artifact from its current museum
 * back to its original discovery site in Egypt.
 */
export function buildJourneyArc(artifact: Artifact): JourneyArc {
  const distanceKm = calculateDistanceKm(
    artifact.currentLocation.lat,
    artifact.currentLocation.lng,
    artifact.origin.lat,
    artifact.origin.lng
  );

  return {
    startLat: artifact.currentLocation.lat,
    startLng: artifact.currentLocation.lng,
    endLat: artifact.origin.lat,
    endLng: artifact.origin.lng,
    label: `${artifact.name}: ${artifact.currentLocation.city} → ${artifact.origin.site} (${distanceKm.toLocaleString()} km)`,
  };
}