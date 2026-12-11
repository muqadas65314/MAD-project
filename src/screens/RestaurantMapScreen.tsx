import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";

import { Screen } from "../components/Screen";
import { ScreenHeader } from "../components/ScreenHeader";
import { COLORS } from "../constants/colors";
import { getRestaurant } from "../database/restaurants";
import { openInGoogleMaps } from "../utils/actions";
import { getRestaurantPlace, RestaurantPlace } from "../services/location-service";

export default function RestaurantMapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const restaurant = getRestaurant(String(id));
  const [place, setPlace] = useState<RestaurantPlace | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (restaurant) {
      getRestaurantPlace(restaurant).then((result) => {
        if (!cancelled) setPlace(result);
      });
    }
    return () => {
      cancelled = true;
    };
  }, [restaurant]);

  if (!restaurant) return null;

  return (
    <Screen background={COLORS.white}>
      <ScreenHeader title={restaurant.name} subtitle="Location on map" />

      <View style={styles.mapBox}>
        {place ? (
          <MapView
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFill}
            initialRegion={{
              ...place.coords,
              latitudeDelta: place.exact ? 0.006 : 0.02,
              longitudeDelta: place.exact ? 0.006 : 0.02,
            }}
          >
            <Marker
              coordinate={place.coords}
              title={restaurant.name}
              description={restaurant.address}
              pinColor="red"
            />
          </MapView>
        ) : (
          <View style={styles.loading}>
            <ActivityIndicator color={COLORS.brown} size="large" />
            <Text style={styles.loadingText}>Finding the place on the map...</Text>
          </View>
        )}
      </View>

      <View style={styles.panel}>
        <Text style={styles.label}>Address</Text>
        <Text style={styles.address}>📍 {restaurant.address}</Text>

        {place && !place.exact ? (
          <Text style={styles.warning}>
            The exact pin could not be found, so the map shows the Gulberg Greens area. Use the
            button below to open the exact place in Google Maps.
          </Text>
        ) : null}

        <TouchableOpacity
          style={styles.button}
          activeOpacity={0.85}
          onPress={() => openInGoogleMaps(restaurant.mapsQuery)}
        >
          <Text style={styles.buttonText}>Open in Google Maps</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  mapBox: { flex: 1, marginHorizontal: 16, borderRadius: 22, overflow: "hidden", backgroundColor: COLORS.cream },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  loadingText: { color: COLORS.muted, fontSize: 12 },
  panel: { padding: 20, paddingBottom: 28 },
  label: { fontSize: 12, color: COLORS.muted, fontWeight: "700" },
  address: { fontSize: 14, color: COLORS.brown, fontWeight: "700", marginTop: 6, lineHeight: 20 },
  warning: { fontSize: 11, color: COLORS.muted, marginTop: 8, lineHeight: 16 },
  button: { backgroundColor: COLORS.brown, borderRadius: 14, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  buttonText: { color: COLORS.white, fontWeight: "800" },
});
