# GulbergFoodiz

A mobile app to discover restaurants, cafes and food in **Gulberg Greens, Islamabad**.
Built with **React Native (Expo)** and **TypeScript** as a Mobile Application Development (MAD) project.

## Features

- **Accounts:** sign up, sign in, change password, logout and permanent account deletion. Passwords are hashed (SHA-256 with a random salt) and kept in secure storage.
- **Home:** GPS location, sticky search bar, 9 food categories and restaurant cards.
- **Smart search:** finds dishes first (tolerates spelling mistakes), with separate **Dishes** and **Restaurants** tabs.
- **Filters:** A to Z, Z to A, price low to high, price high to low, price range and rating.
- **Categories:** Fast Food, Pizza, Biryani, Desi, Desserts, Chinese, Drinks, Tea & Coffee and Healthy, with sub-type chips.
- **Dish page:** full photo, price, rating and the restaurant's details.
- **Restaurant page:** address with map, day-wise opening hours, rating, website / Foodpanda / Instagram link and a call button.
- **Favourites:** save restaurants and dishes (saved separately for every user).
- **Maps:** restaurant pins, restaurant search with suggestions and your own location.
- **Profile:** profile photo from the gallery, edit profile and settings.
- **Animations:** typing intro, 3D card tilt, parallax header, animated heart, spring buttons, smooth screen transitions.

## Tech Stack

| Area | Technology |
|---|---|
| Framework | React Native with Expo |
| Language | TypeScript |
| Navigation | Expo Router (Stack and Bottom Tabs) |
| Animations | React Native Reanimated, Expo Haptics, Expo Linear Gradient, Expo Sensors |
| Maps and location | react-native-maps, Expo Location |
| Storage and security | Expo File System, Expo Secure Store |
| Other | Expo Image Picker, Expo Web Browser |

## Project Structure

```
src/
├── app/          Routes (Stack and Tabs)
├── screens/      All screens
├── components/   Cards, filter sheet, heart button, header
├── animations/   Typing, fade, 3D tilt, press and floating effects
├── database/     Restaurants, menus, users and favourites
├── context/      Login state and app data
├── services/     Location services
└── utils/        Search, filters and helpers
assets/images/    App images, restaurant photos and dish photos
scripts/          Helper scripts
```

## Getting Started

**Requirements:** Node.js (LTS) and the **Expo Go** app on your phone (phone and computer on the same Wi-Fi).

1. Install the packages:
   ```bash
   npm install
   ```
2. Start the app:
   ```bash
   npx expo start -c
   ```
3. Scan the QR code with Expo Go.

## Managing Data

All restaurants, menus, prices, ratings and timings live in one file: `src/database/restaurant-data.ts`.

A dish is written like this:

```ts
d("Chicken Karahi", 1500, "Karahi", "Desi"),
d("Latte", 699, "Coffee", "Tea & Coffee"),
```

**Dish photos:** put a photo in `assets/images/food/<restaurant folder>/<dish name>.jpeg`, then run:

```bash
npm run images
```

**Check that all image paths are valid:**

```bash
npm run check
```

## Notes

- Prices, ratings and timings were collected from Google Maps, restaurant websites and Foodpanda and may change.
- Data is stored inside the app and on the phone (there is no online server yet).

## Future Scope

- Online database with live updates
- Ordering and online payment
- User reviews and ratings
- Support for more areas of Islamabad
