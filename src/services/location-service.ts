import * as Location from "expo-location";

import { readJson, writeJson } from "../database/storage";
import { Restaurant } from "../database/types";

export type Coords = { latitude: number; longitude: number };

export type DetectResult =
  | { ok: true; coords: Coords }
  | { ok: false; reason: "denied" | "services-off" | "unavailable" };

const withTimeout = <T,>(promise: Promise<T>, ms: number) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });

/**
 * Finds the real GPS position.
 * Never throws and never logs raw errors (that caused the red "development-only
 * warning" screen); it returns a clear reason instead.
 */
export async function detectCurrentPosition(): Promise<DetectResult> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== "granted") return { ok: false, reason: "denied" };

    if (!(await Location.hasServicesEnabledAsync())) {
      return { ok: false, reason: "services-off" };
    }

    try {
      const position = await withTimeout(
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        15000,
      );
      return { ok: true, coords: position.coords };
    } catch {
      // GPS was slow: use the last position the phone already knows.
      const last = await Location.getLastKnownPositionAsync();
      if (last) return { ok: true, coords: last.coords };
      return { ok: false, reason: "unavailable" };
    }
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

const roundedLabel = ({ latitude, longitude }: Coords) =>
  `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

/** Coordinates -> readable address. Falls back to the numbers if the geocoder fails. */
export async function reverseGeocode(coords: Coords): Promise<string> {
  try {
    const places = await Location.reverseGeocodeAsync(coords);
    const place = places[0];
    if (place) {
      const parts = [place.name, place.street, place.district, place.city, place.region].filter(
        Boolean,
      ) as string[];
      if (parts.length) return [...new Set(parts)].join(", ");
    }
  } catch {
    // ignore: use fallback below
  }
  return roundedLabel(coords);
}

/** Text -> coordinates (or null if nothing was found). */
export async function geocodeText(text: string): Promise<Coords | null> {
  try {
    const results = await Location.geocodeAsync(text);
    if (results.length > 0) {
      return { latitude: results[0].latitude, longitude: results[0].longitude };
    }
  } catch {
    // ignore
  }
  return null;
}

// ---------- Restaurant coordinates (looked up once, then cached on the phone) ----------
const CACHE_FILE = "gulbergfoodiz-geocache.json";
const GULBERG_CENTER: Coords = { latitude: 33.6155, longitude: 73.1565 };

type CacheEntry = Coords | null;
let cache: Record<string, CacheEntry> | null = null;

async function loadCache() {
  if (!cache) cache = await readJson<Record<string, CacheEntry>>(CACHE_FILE, {});
  return cache;
}

export type RestaurantPlace = { coords: Coords; exact: boolean };

export async function getRestaurantPlace(restaurant: Restaurant): Promise<RestaurantPlace> {
  if (restaurant.coords) return { coords: restaurant.coords, exact: true };

  const store = await loadCache();
  if (restaurant.id in store) {
    const saved = store[restaurant.id];
    return saved
      ? { coords: saved, exact: true }
      : { coords: GULBERG_CENTER, exact: false };
  }

  const attempts = [
    `${restaurant.name}, ${restaurant.address}`,
    restaurant.address,
    `${restaurant.name}, Gulberg Greens, Islamabad`,
  ];

  let found: Coords | null = null;
  for (const attempt of attempts) {
    found = await geocodeText(attempt);
    if (found) break;
  }

  store[restaurant.id] = found;
  writeJson(CACHE_FILE, store).catch(() => undefined);

  return found
    ? { coords: found, exact: true }
    : { coords: GULBERG_CENTER, exact: false };
}

export const GULBERG_REGION = {
  ...GULBERG_CENTER,
  latitudeDelta: 0.03,
  longitudeDelta: 0.03,
};
