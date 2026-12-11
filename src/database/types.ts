export type CategoryName =
  | "Fast Food"
  | "Pizza"
  | "Biryani"
  | "Desi"
  | "Desserts"
  | "Chinese"
  | "Drinks";

export type DayHours = {
  day: string; // "Monday"
  // Each entry is one opening window, e.g. "10:00 AM – 12:00 PM". Empty = closed.
  slots: string[];
};

export type Restaurant = {
  id: string;
  name: string;
  category: string;
  description: string;
  location: string;
  address: string;
  phone: string | null;
  website: string | null;
  /** Button label for the link: "Website", "Foodpanda", "Instagram", "WhatsApp" */
  websiteLabel?: string | null;
  /** Short summary shown on cards, e.g. "10 AM – 4 AM" */
  hours: string;
  /** Detailed per-day hours, when verified from Google Maps */
  weeklyHours?: DayHours[];
  /** Real Google Maps rating (null until verified) */
  rating: number | null;
  ratingCount: number | null;
  /** Used to open the exact place in Google Maps */
  mapsQuery: string;
  /** Verified coordinates when known (otherwise looked up on the device) */
  coords?: { latitude: number; longitude: number };
  tags: CategoryName[];
  image: any;
};

export type Food = {
  id: string;
  name: string;
  restaurantId: string;
  /** Categories this dish appears under on the home screen */
  categories: CategoryName[];
  /** Sub-type such as "Burger", "Pizza", "Karahi" (used for chips) */
  type: string;
  /** Price in PKR */
  price: number | null;
  rating: number | null;
  image?: any;
};
