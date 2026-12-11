import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Image,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FadeFromTop } from "../animations";
import { Screen } from "../components/Screen";
import { COLORS } from "../constants/colors";
import { restaurants } from "../database/restaurants";
import { Restaurant } from "../database/types";
import {
  getRestaurantPlace,
  GULBERG_REGION,
  RestaurantPlace,
} from "../services/location-service";
import { openInGoogleMaps } from "../utils/actions";
import { suggestRestaurants } from "../utils/fuzzy";

export default function MapsScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const [places, setPlaces] = useState<Record<string, RestaurantPlace>>({});
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [locationAllowed, setLocationAllowed] = useState(false);

  // Ask for permission so the blue "my location" dot + button work
  useEffect(() => {
    Location.requestForegroundPermissionsAsync()
      .then((result) => setLocationAllowed(result.status === "granted"))
      .catch(() => setLocationAllowed(false));
  }, []);

  // Find every restaurant on the map one by one (results are cached on the phone)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const restaurant of restaurants) {
        if (cancelled) return;
        const place = await getRestaurantPlace(restaurant);
        if (cancelled) return;
        setPlaces((previous) => ({ ...previous, [restaurant.id]: place }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const suggestions = useMemo(() => suggestRestaurants(query, restaurants, 6), [query]);
  const selected = restaurants.find((r) => r.id === selectedId) ?? null;
  const selectedPlace = selectedId ? places[selectedId] : undefined;

  const focusRestaurant = async (restaurant: Restaurant) => {
    Keyboard.dismiss();
    setFocused(false);
    setQuery(restaurant.name);
    setSelectedId(restaurant.id);

    const place = places[restaurant.id] ?? (await getRestaurantPlace(restaurant));
    setPlaces((previous) => ({ ...previous, [restaurant.id]: place }));

    if (place.exact) {
      mapRef.current?.animateToRegion(
        { ...place.coords, latitudeDelta: 0.005, longitudeDelta: 0.005 },
        700,
      );
    }
  };

  const clearSearch = () => {
    setQuery("");
    setSelectedId(null);
    mapRef.current?.animateToRegion(GULBERG_REGION, 600);
  };

  const showSuggestions = focused && query.trim().length > 0;

  return (
    <Screen background={COLORS.white}>
      <View style={styles.mapWrap}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={StyleSheet.absoluteFill}
          initialRegion={GULBERG_REGION}
          showsUserLocation={locationAllowed}
          showsMyLocationButton={locationAllowed}
          toolbarEnabled={false}
          mapPadding={{ top: 110, right: 6, bottom: Platform.OS === "android" ? 90 : 0, left: 0 }}
          onPress={() => {
            Keyboard.dismiss();
            setFocused(false);
          }}
        >
          {restaurants.map((restaurant) => {
            const place = places[restaurant.id];
            if (!place?.exact) return null;
            const isSelected = restaurant.id === selectedId;

            return (
              <Marker
                key={restaurant.id}
                coordinate={place.coords}
                title={restaurant.name}
                description={restaurant.category}
                pinColor={isSelected ? "red" : COLORS.orange}
                zIndex={isSelected ? 10 : 1}
                onPress={() => {
                  setSelectedId(restaurant.id);
                  setQuery(restaurant.name);
                }}
              />
            );
          })}
        </MapView>
      </View>

      {/* TITLE + SEARCH (floating over the map) */}
      <View style={[styles.overlay, { top: insets.top }]} pointerEvents="box-none">
        <FadeFromTop>
          <Text style={styles.heading}>Gulberg Restaurants & Cafés</Text>

          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search your restaurant"
              placeholderTextColor="#A99A90"
              value={query}
              onChangeText={(text) => {
                setQuery(text);
                setFocused(true);
                if (selectedId) setSelectedId(null);
              }}
              onFocus={() => setFocused(true)}
              returnKeyType="search"
              autoCorrect={false}
              onSubmitEditing={() => suggestions[0] && focusRestaurant(suggestions[0])}
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={clearSearch} hitSlop={8}>
                <Text style={styles.clear}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </FadeFromTop>

        {showSuggestions && (
          <Animated.View entering={FadeInDown.duration(180)} style={styles.suggestions}>
            {suggestions.length > 0 ? (
              <ScrollView keyboardShouldPersistTaps="handled">
                {suggestions.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.suggestionRow}
                    activeOpacity={0.7}
                    onPress={() => focusRestaurant(item)}
                  >
                    <Image source={item.image} style={styles.suggestionImage} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.suggestionName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.suggestionCategory} numberOfLines={1}>
                        {item.category}
                      </Text>
                    </View>
                    <Text style={styles.suggestionArrow}>↖</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.noMatch}>No restaurant found for “{query}”</Text>
            )}
          </Animated.View>
        )}
      </View>

      {/* SELECTED RESTAURANT CARD */}
      {selected && (
        <Animated.View
          entering={FadeInDown.duration(250)}
          exiting={FadeOutDown.duration(150)}
          style={styles.infoCard}
        >
          <Image source={selected.image} style={styles.infoImage} />
          <View style={{ flex: 1 }}>
            <Text style={styles.infoName} numberOfLines={1}>
              {selected.name}
            </Text>
            <Text style={styles.infoAddress} numberOfLines={2}>
              {selected.address}
            </Text>
            {selectedPlace && !selectedPlace.exact ? (
              <Text style={styles.infoWarning}>Exact pin not found. Open Google Maps to see it.</Text>
            ) : null}

            <View style={styles.infoButtons}>
              <TouchableOpacity
                style={[styles.infoButton, styles.infoPrimary]}
                onPress={() => router.push(`/restaurant/${selected.id}` as any)}
              >
                <Text style={styles.infoPrimaryText}>Details</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.infoButton, styles.infoSecondary]}
                onPress={() => openInGoogleMaps(selected.mapsQuery)}
              >
                <Text style={styles.infoSecondaryText}>Google Maps</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  mapWrap: { flex: 1 },
  overlay: { position: "absolute", top: 0, left: 0, right: 0, paddingHorizontal: 16 },
  heading: {
    marginTop: 10,
    marginBottom: 10,
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.brown,
    textShadowColor: "rgba(255,255,255,0.9)",
    textShadowRadius: 6,
  },
  searchBox: {
    height: 52,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 6,
  },
  searchIcon: { fontSize: 26, color: "#839487", marginRight: 8 },
  searchInput: { flex: 1, color: COLORS.brown, fontSize: 14 },
  clear: { color: COLORS.orange, fontSize: 18, padding: 4 },
  suggestions: {
    marginTop: 8,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    maxHeight: 330,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 8,
    overflow: "hidden",
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  suggestionImage: { width: 40, height: 40, borderRadius: 10 },
  suggestionName: { fontSize: 14, fontWeight: "800", color: COLORS.brown },
  suggestionCategory: { fontSize: 11, color: COLORS.muted, marginTop: 2 },
  suggestionArrow: { fontSize: 18, color: COLORS.muted },
  noMatch: { padding: 18, color: COLORS.muted, textAlign: "center" },
  infoCard: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 104,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 12,
    flexDirection: "row",
    gap: 12,
    elevation: 10,
    shadowColor: COLORS.brown,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  infoImage: { width: 78, height: 96, borderRadius: 14 },
  infoName: { fontSize: 15, fontWeight: "800", color: COLORS.brown },
  infoAddress: { fontSize: 11, color: COLORS.muted, marginTop: 3, lineHeight: 15 },
  infoWarning: { fontSize: 10, color: COLORS.orange, marginTop: 3 },
  infoButtons: { flexDirection: "row", gap: 8, marginTop: 8 },
  infoButton: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: "center" },
  infoPrimary: { backgroundColor: COLORS.brown },
  infoPrimaryText: { color: COLORS.white, fontWeight: "800", fontSize: 12 },
  infoSecondary: { backgroundColor: COLORS.cream },
  infoSecondaryText: { color: COLORS.brown, fontWeight: "800", fontSize: 12 },
});
