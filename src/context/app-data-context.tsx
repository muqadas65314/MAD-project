import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  GUEST_KEY,
  loadFavourites,
  saveFavourites,
} from "../database/favorites";
import { useAuth } from "./auth-context";

export type LocationCoordinates = {
  latitude: number;
  longitude: number;
};

type AppDataType = {
  restaurantFavourites: string[];
  foodFavourites: string[];
  toggleRestaurantFavourite: (id: string) => void;
  toggleFoodFavourite: (id: string) => void;
  selectedLocation: string;
  setSelectedLocation: (location: string) => void;
  selectedCoordinates: LocationCoordinates;
  setSelectedCoordinates: (coordinates: LocationCoordinates) => void;
};

const AppDataContext = createContext<AppDataType | undefined>(undefined);

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

export function AppDataProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const owner = user?.email ?? GUEST_KEY;

  const [restaurantFavourites, setRestaurantFavourites] = useState<string[]>([]);
  const [foodFavourites, setFoodFavourites] = useState<string[]>([]);
  const loadedFor = useRef<string | null>(null);

  const [selectedLocation, setSelectedLocation] = useState(
    "Gulberg Greens, Islamabad",
  );
  const [selectedCoordinates, setSelectedCoordinates] =
    useState<LocationCoordinates>({ latitude: 33.6155, longitude: 73.1565 });

  // Load the saved favourites of whoever is using the app (guest or account).
  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;

    loadedFor.current = null;
    loadFavourites(owner)
      .then((record) => {
        if (cancelled) return;
        setRestaurantFavourites(record.restaurants);
        setFoodFavourites(record.foods);
        loadedFor.current = owner;
      })
      .catch(() => {
        if (cancelled) return;
        setRestaurantFavourites([]);
        setFoodFavourites([]);
        loadedFor.current = owner;
      });

    return () => {
      cancelled = true;
    };
  }, [owner, authLoading]);

  // Save every change (only after the owner's data has been loaded).
  useEffect(() => {
    if (loadedFor.current !== owner) return;
    saveFavourites(owner, {
      restaurants: restaurantFavourites,
      foods: foodFavourites,
    }).catch(() => undefined);
  }, [owner, restaurantFavourites, foodFavourites]);

  const toggleRestaurantFavourite = useCallback((id: string) => {
    setRestaurantFavourites((prev) => toggle(prev, id));
  }, []);

  const toggleFoodFavourite = useCallback((id: string) => {
    setFoodFavourites((prev) => toggle(prev, id));
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        restaurantFavourites,
        foodFavourites,
        toggleRestaurantFavourite,
        toggleFoodFavourite,
        selectedLocation,
        setSelectedLocation,
        selectedCoordinates,
        setSelectedCoordinates,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) throw new Error("useAppData must be used inside AppDataProvider");
  return context;
}
