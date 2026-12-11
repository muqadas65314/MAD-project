# Data kahan aur kaise badlein

Sab kuch ek hi file mein hai: `src/database/restaurant-data.ts`
(Is file ke upar bhi bharne ka tareeqa likha hua hai.)

## Restaurant ki details
Har restaurant ka ek block hai (key = restaurant ki id, jese "4" = Cheezious):

```ts
"4": {
  address: "...",
  phone: "051 111 446 699",        // null likhein to Call par "number not available" aayega
  website: "https://cheezious.com/", // null likhein to website wala hissa screen par nazar nahi aayega
  websiteLabel: "Website",         // "Website" | "Foodpanda" | "Instagram" | "WhatsApp"
  hours: "11 AM – 4 AM daily",     // card / short text
  weeklyHours: week("11:00 AM – 4:00 AM"),                       // har din same
  // weeklyHours: week("12:00 PM – 12:00 AM", { Friday: ["2:00 PM – 12:00 AM"] }), // Friday alag
  rating: 4.1,                     // null agar nahi pata
  ratingCount: 89,
  menu: [ ... ],
},
```

## Dishes (menu)
```ts
d("Dish ka naam", price, "Type", "Category letters", rating?)
d("Chicken Karahi (Half)", 1500, "Karahi", "D"),
d("Crown Crust Pizza", 1480, "Pizza", "PF", 4.5),   // Pizza aur Fast Food dono mein dikhegi
d("Chicken Mandi", null, "Mandi", "B"),             // price nahi pata
```
Category letters: F = Fast Food, P = Pizza, B = Biryani, D = Desi, S = Desserts, C = Chinese, K = Drinks

## Foodpanda link
Jis restaurant ki website nahi, uske liye:
```ts
website: foodpanda(nameOf("20")),  websiteLabel: "Foodpanda",
```
Asli Foodpanda page ka link ho to seedha `website: "https://www.foodpanda.pk/restaurant/...."` likh dein.

## Dish ki asli photo
Photo `assets/images/foods/` mein rakhein, phir `src/database/foods.ts` ke `DISH_PHOTOS` mein likhein:
`"4-fries": require("../../assets/images/foods/fries.jpg"),`  (id = restaurant id + dish ka naam)

## Exact map pin
`src/database/restaurants-base.ts` mein restaurant ke block mein `coords: { latitude: 33.6xxx, longitude: 73.1xxx },` add karein.
