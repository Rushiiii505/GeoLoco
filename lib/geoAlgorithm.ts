import { LatLng, RoundTarget } from './types';

/**
 * Generates a random coordinate within a specified radius (in kilometers) of a center coordinate.
 */
export function generateRandomCoordinate(center: LatLng, radiusKm: number): LatLng {
  const r = radiusKm / 111.32; // Convert radius from km to degrees (approx)
  
  const u = Math.random();
  const v = Math.random();
  
  const w = r * Math.sqrt(u);
  const t = 2 * Math.PI * v;
  const x = w * Math.cos(t);
  const y = w * Math.sin(t);

  // Adjust for latitude contraction
  const xAdjusted = x / Math.cos((center.lat * Math.PI) / 180);

  return {
    lat: center.lat + y,
    lng: center.lng + xAdjusted,
  };
}

/**
 * Uses Google StreetViewService to find valid panorama locations near candidate coordinates.
 * Retries iteratively until targetCount valid panoramas are collected.
 */
export async function generateValidPanoramas(
  svService: google.maps.StreetViewService,
  center: LatLng,
  radiusKm: number,
  targetCount: number = 5,
  onProgress?: (found: number, total: number) => void
): Promise<RoundTarget[]> {
  const validTargets: RoundTarget[] = [];
  const usedPanoIds = new Set<string>();
  let attempts = 0;
  const maxAttempts = 60;

  while (validTargets.length < targetCount && attempts < maxAttempts) {
    attempts++;
    const candidate = generateRandomCoordinate(center, radiusKm);

    try {
      const response = await new Promise<google.maps.StreetViewPanoramaData | null>((resolve) => {
        svService.getPanorama(
          {
            location: candidate,
            radius: 150, // Look within 150 meters of candidate for road panorama
            source: google.maps.StreetViewSource.OUTDOOR, // Prefer outdoor street panoramas
          },
          (data, status) => {
            if (status === google.maps.StreetViewStatus.OK && data && data.location?.latLng) {
              resolve(data);
            } else {
              resolve(null);
            }
          }
        );
      });

      if (response && response.location && response.location.latLng) {
        const panoId = response.location.pano || `${candidate.lat},${candidate.lng}`;
        if (!usedPanoIds.has(panoId)) {
          usedPanoIds.add(panoId);
          const validatedLocation: LatLng = {
            lat: response.location.latLng.lat(),
            lng: response.location.latLng.lng(),
          };

          validTargets.push({
            id: validTargets.length + 1,
            location: validatedLocation,
            panoId: panoId,
            locationName: response.location.description || `Spot #${validTargets.length + 1}`,
          });

          if (onProgress) {
            onProgress(validTargets.length, targetCount);
          }
        }
      }
    } catch (err) {
      console.warn('Street view search attempt failed:', err);
    }
  }

  // Fallback if Google API couldn't find enough panoramas in strict outdoor mode
  if (validTargets.length < targetCount) {
    console.warn(`Only found ${validTargets.length} exact Street View locations out of ${targetCount}. Generating fallback points near center.`);
    while (validTargets.length < targetCount) {
      const fallbackCoord = generateRandomCoordinate(center, 0.8);
      validTargets.push({
        id: validTargets.length + 1,
        location: fallbackCoord,
        locationName: `Local Neighborhood Spot #${validTargets.length + 1}`,
      });
    }
  }

  return validTargets;
}

/**
 * Calculates distance using Haversine formula (meters).
 */
export function calculateHaversineDistance(point1: LatLng, point2: LatLng): number {
  const R = 6371000; // Radius of Earth in meters
  const dLat = ((point2.lat - point1.lat) * Math.PI) / 180;
  const dLng = ((point2.lng - point1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((point1.lat * Math.PI) / 180) *
      Math.cos((point2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculates exact distance and GeoGuessr proximity score (0 - 5000 points).
 */
export function calculateRoundScore(guess: LatLng, target: LatLng): { distanceMeters: number; score: number } {
  let distanceMeters = 0;

  if (typeof google !== 'undefined' && google.maps && google.maps.geometry && google.maps.geometry.spherical) {
    const p1 = new google.maps.LatLng(guess.lat, guess.lng);
    const p2 = new google.maps.LatLng(target.lat, target.lng);
    distanceMeters = google.maps.geometry.spherical.computeDistanceBetween(p1, p2);
  } else {
    distanceMeters = calculateHaversineDistance(guess, target);
  }

  distanceMeters = Math.round(distanceMeters);

  // Proximity scoring logic:
  // - Within 15 meters: Perfect 5,000 points
  // - Exponential decay scaling across a 3km neighborhood scale
  let score = 0;
  if (distanceMeters <= 15) {
    score = 5000;
  } else {
    // 5000 * e^(-dist / 500)
    score = Math.round(5000 * Math.exp(-distanceMeters / 500));
  }

  // Ensure bounds
  score = Math.max(0, Math.min(5000, score));

  return { distanceMeters, score };
}

/**
 * Utility to format distance cleanly (meters vs kilometers)
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

/**
 * Returns performance title based on total score (out of 25,000)
 */
export function getPerformanceTitle(totalScore: number): { title: string; badge: string; quote: string } {
  if (totalScore >= 22500) {
    return {
      title: "👑 NEIGHBORHOOD LEGEND",
      badge: "ULTRA LOCAL HERO",
      quote: "You know every alley, streetlight, and tea stall in this hood!"
    };
  } else if (totalScore >= 17500) {
    return {
      title: "⚡ HOOD NAVIGATOR",
      badge: "LOCAL EXPERT",
      quote: "Impressive geographic memory! You rarely take a wrong turn."
    };
  } else if (totalScore >= 12000) {
    return {
      title: "🧭 STREET SCOUT",
      badge: "COMMUTE MASTER",
      quote: "Solid local intuition. A few turns threw you off, but you found your way."
    };
  } else if (totalScore >= 6000) {
    return {
      title: "🚗 CASUAL COMMUTER",
      badge: "SUNDAY DRIVER",
      quote: "You pass these places every day, time to look out the window more!"
    };
  } else {
    return {
      title: "📍 LOST TOURIST",
      badge: "OUT OF TOWNER",
      quote: "Were you blindfolded? Time to go explore your neighborhood on foot!"
    };
  }
}
