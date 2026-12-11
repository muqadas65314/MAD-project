import { RESTAURANT_DATA } from "./restaurant-data";
import { Food } from "./types";

/**
 * FOOD DATABASE (khud RESTAURANT_DATA ke menu se banta hai).
 * Dishes add / edit karne ke liye sirf restaurant-data.ts badlein.
 *
 * Dish ki photo: abhi category wali tasveer lagti hai. Asli photo lagane ke liye
 * photo ko assets/images/foods mein rakhein aur neeche DISH_PHOTOS mein likh dein.
 */
const categoryImage = {
  "Fast Food": require("../../assets/images/homeIcons/fastfood.jpg"),
  Pizza: require("../../assets/images/homeIcons/pizza.jpeg"),
  Biryani: require("../../assets/images/homeIcons/biryani.jpg"),
  Desi: require("../../assets/images/homeIcons/desi.jpeg"),
  Desserts: require("../../assets/images/homeIcons/desserts.jpg"),
  Chinese: require("../../assets/images/homeIcons/chinese.jpeg"),
  Drinks: require("../../assets/images/homeIcons/drinks.jpeg"),
} as const;

/** Optional real photos. key = dish id, jaise "4-fries" (restaurant id + dish ka naam) */
const DISH_PHOTOS: Record<string, any> = {
  // "4-fries": require("../../assets/images/foods/fries.jpg"),
};

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const used = new Set<string>();

export const foods: Food[] = Object.entries(RESTAURANT_DATA).flatMap(
  ([restaurantId, data]) =>
    (data.menu ?? []).map((dish) => {
      // stable id (restaurant + dish name) so favourites survive menu edits
      let id = `${restaurantId}-${slugify(dish.name)}`;
      for (let n = 2; used.has(id); n++) id = `${restaurantId}-${slugify(dish.name)}-${n}`;
      used.add(id);

      return {
        id,
        name: dish.name,
        restaurantId,
        type: dish.type,
        categories: dish.categories,
        price: dish.price,
        rating: dish.rating ?? null,
        image: DISH_PHOTOS[id] ?? categoryImage[dish.categories[0]],
      } as Food;
    }),
);

export const getFoodsByRestaurant = (restaurantId: string) =>
  foods.filter((item) => item.restaurantId === restaurantId);

export const getFoodsByCategory = (category: string) =>
  foods.filter((item) => (item.categories as string[]).includes(category));
