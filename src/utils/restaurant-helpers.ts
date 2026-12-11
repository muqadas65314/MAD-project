import { foods } from "../database/foods";
import { Food } from "../database/types";
import { Restaurant } from "../database/types";

/** Lowest known dish price for a restaurant (null when no price is verified). */
export function getStartingPrice(restaurantId: string): number | null {
  const prices = foods
    .filter((f) => f.restaurantId === restaurantId && f.price !== null)
    .map((f) => f.price as number);
  return prices.length ? Math.min(...prices) : null;
}

export const formatPrice = (price: number | null | undefined) =>
  price === null || price === undefined
    ? "Check price"
    : `Rs ${price.toLocaleString("en-US")}`;

export const formatRating = (rating: number | null | undefined) =>
  rating === null || rating === undefined ? null : rating.toFixed(1);

export type SortKey =
  | "default"
  | "az"
  | "za"
  | "priceLow"
  | "priceHigh"
  | "rating";

export type Filters = {
  sort: SortKey;
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
};

export const DEFAULT_FILTERS: Filters = {
  sort: "default",
  minPrice: null,
  maxPrice: null,
  minRating: null,
};

export const activeFilterCount = (f: Filters) =>
  (f.sort !== "default" ? 1 : 0) +
  (f.minPrice !== null || f.maxPrice !== null ? 1 : 0) +
  (f.minRating !== null ? 1 : 0);

/** Applies price range + rating filters and then the chosen sort order. */
export function applyFilters(list: Restaurant[], f: Filters): Restaurant[] {
  let result = list.filter((item) => {
    if (f.minPrice !== null || f.maxPrice !== null) {
      const price = getStartingPrice(item.id);
      if (price === null) return false;
      if (f.minPrice !== null && price < f.minPrice) return false;
      if (f.maxPrice !== null && price > f.maxPrice) return false;
    }
    if (f.minRating !== null) {
      if (item.rating === null || item.rating < f.minRating) return false;
    }
    return true;
  });

  // Items without data always go to the end of price / rating sorts.
  const byNumber = (
    get: (r: Restaurant) => number | null,
    direction: 1 | -1,
  ) =>
    [...result].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      if (x === null && y === null) return a.name.localeCompare(b.name);
      if (x === null) return 1;
      if (y === null) return -1;
      return (x - y) * direction || a.name.localeCompare(b.name);
    });

  switch (f.sort) {
    case "az":
      return [...result].sort((a, b) => a.name.localeCompare(b.name));
    case "za":
      return [...result].sort((a, b) => b.name.localeCompare(a.name));
    case "priceLow":
      return byNumber((r) => getStartingPrice(r.id), 1);
    case "priceHigh":
      return byNumber((r) => getStartingPrice(r.id), -1);
    case "rating":
      return byNumber((r) => r.rating, -1);
    default:
      return result;
  }
}

/** Same filters as restaurants, but applied to dishes (price range, rating, sort). */
export function applyFoodFilters(list: Food[], f: Filters): Food[] {
  const filtered = list.filter((item) => {
    if (f.minPrice !== null || f.maxPrice !== null) {
      if (item.price === null) return false;
      if (f.minPrice !== null && item.price < f.minPrice) return false;
      if (f.maxPrice !== null && item.price > f.maxPrice) return false;
    }
    if (f.minRating !== null) {
      if (item.rating === null || item.rating < f.minRating) return false;
    }
    return true;
  });

  const byNumber = (get: (x: Food) => number | null, direction: 1 | -1) =>
    [...filtered].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      if (x === null && y === null) return a.name.localeCompare(b.name);
      if (x === null) return 1;
      if (y === null) return -1;
      return (x - y) * direction || a.name.localeCompare(b.name);
    });

  switch (f.sort) {
    case "az":
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    case "za":
      return [...filtered].sort((a, b) => b.name.localeCompare(a.name));
    case "priceLow":
      return byNumber((x) => x.price, 1);
    case "priceHigh":
      return byNumber((x) => x.price, -1);
    case "rating":
      return byNumber((x) => x.rating, -1);
    default:
      return filtered;
  }
}
