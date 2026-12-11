import { RESTAURANT_DATA } from "./restaurant-data";
import { restaurants as baseRestaurants } from "./restaurants-base";
import { CategoryName, Restaurant } from "./types";

/** Base list + real data (restaurant-data.ts) merged together. */
export const restaurants: Restaurant[] = baseRestaurants.map((base) => {
  const data = RESTAURANT_DATA[base.id] ?? {};
  const menuTags = Array.from(
    new Set((data.menu ?? []).flatMap((dish) => dish.categories)),
  ) as CategoryName[];

  return {
    ...base,
    address: data.address ?? base.address,
    phone: data.phone === undefined ? base.phone : data.phone,
    website: data.website === undefined ? base.website : data.website,
    websiteLabel: data.websiteLabel ?? (data.website ? "Website" : null),
    hours: data.hours ?? base.hours,
    weeklyHours: data.weeklyHours ?? base.weeklyHours,
    rating: data.rating === undefined ? base.rating : data.rating,
    ratingCount:
      data.ratingCount === undefined ? base.ratingCount : data.ratingCount,
    mapsQuery: `${base.name} ${data.address ?? base.address} Islamabad`,
    tags: menuTags.length ? menuTags : base.tags,
  };
});

export const getRestaurant = (id: string) =>
  restaurants.find((item) => item.id === id);
