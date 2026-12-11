import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from "react-native-maps";

import { Screen } from "../components/Screen";
import { goBackSafe } from "../components/ScreenHeader";
import { useAppData } from "../context/app-data-context";
import {
  detectCurrentPosition,
  geocodeText,
  reverseGeocode,
} from "../services/location-service";

const DEFAULT_REGION: Region = {
  latitude: 33.6155,
  longitude: 73.1565,
  latitudeDelta: 0.025,
  longitudeDelta: 0.025,
};

export default function LocationScreen() {
  const { selectedLocation, setSelectedLocation, selectedCoordinates, setSelectedCoordinates } =
    useAppData();

  const { detect } = useLocalSearchParams<{ detect?: string }>();
  const requestedGPS = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const [region, setRegion] = useState<Region>({
    ...DEFAULT_REGION,
    latitude: selectedCoordinates.latitude,
    longitude: selectedCoordinates.longitude,
  });
  const [marker, setMarker] = useState({
    latitude: selectedCoordinates.latitude,
    longitude: selectedCoordinates.longitude,
  });
  const [address, setAddress] = useState(selectedLocation);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);

  const focusOn = (coordinates: { latitude: number; longitude: number }) => {
    setMarker(coordinates);
    setRegion({ ...coordinates, latitudeDelta: 0.012, longitudeDelta: 0.012 });
  };

  // Detect the real GPS position (used by the "Deliver to" text and the button)
  const detectCurrentLocation = async () => {
    if (loading) return;
    setLoading(true);

    const result = await detectCurrentPosition();

    if (!mounted.current) return;

    if (!result.ok) {
      setLoading(false);
      const messages = {
        denied: [
          "Location Permission Required",
          "Please allow location access in your phone settings to detect your current location.",
        ],
        "services-off": [
          "Location is Turned Off",
          "Please turn on your phone's GPS / Location setting and try again.",
        ],
        unavailable: [
          "Location Not Available",
          "Your position could not be found right now. Move to an open area, check GPS and try again.",
        ],
      } as const;
      const [title, body] = messages[result.reason];
      Alert.alert(title, body);
      return;
    }

    const coordinates = {
      latitude: result.coords.latitude,
      longitude: result.coords.longitude,
    };
    const newAddress = await reverseGeocode(coordinates);

    if (!mounted.current) return;

    focusOn(coordinates);
    setAddress(newAddress);
    setSelectedLocation(newAddress);
    setSelectedCoordinates(coordinates);
    setLoading(false);

    Alert.alert("Location Updated", newAddress, [{ text: "OK", onPress: goBackSafe }]);
  };

  // Only auto-detect when the location text on Home was tapped
  useEffect(() => {
    if (detect === "1" && !requestedGPS.current) {
      requestedGPS.current = true;
      detectCurrentLocation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detect]);

  const searchLocation = async () => {
    if (!searchText.trim()) {
      Alert.alert("Enter Location", "Please enter a place or area name.");
      return;
    }

    Keyboard.dismiss();
    setLoading(true);
    const coordinates = await geocodeText(searchText.trim());

    if (!mounted.current) return;

    if (!coordinates) {
      setLoading(false);
      Alert.alert("Location Not Found", "Please try another area or place name.");
      return;
    }

    const newAddress = await reverseGeocode(coordinates);
    if (!mounted.current) return;

    focusOn(coordinates);
    setAddress(newAddress);
    setLoading(false);
  };

  const moveMarker = async (coordinates: { latitude: number; longitude: number }) => {
    setMarker(coordinates);
    const newAddress = await reverseGeocode(coordinates);
    if (mounted.current) setAddress(newAddress);
  };

  const confirmLocation = () => {
    setSelectedLocation(address);
    setSelectedCoordinates(marker);
    goBackSafe();
  };

  return (
    <Screen background="#FFFDF9">
      <View style={styles.header}>
        <TouchableOpacity
          onPress={goBackSafe}
          style={styles.backButton}
        >
          <Text style={styles.backText}>‹</Text>
        </TouchableOpacity>

        <View>
          <Text style={styles.heading}>Choose Location</Text>
          <Text style={styles.subheading}>Find your place on the map</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search area, street or city"
          placeholderTextColor="#99877D"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={searchLocation}
          returnKeyType="search"
        />

        <TouchableOpacity
          style={styles.searchButton}
          onPress={searchLocation}
          disabled={loading}
        >
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.currentButton}
        onPress={detectCurrentLocation}
        disabled={loading}
      >
        <Text style={styles.currentButtonText}>◎ Use My Current Location</Text>
      </TouchableOpacity>

      <View style={styles.mapContainer}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={region}
          region={region}
          onMapReady={() => console.log("Google Map is ready")}
          onPress={(event) => {
            moveMarker(event.nativeEvent.coordinate);
          }}
        >
          <Marker
            coordinate={marker}
            draggable
            title="Selected Location"
            description="Move this pin to choose your place"
            onDragEnd={(event) => {
              moveMarker(event.nativeEvent.coordinate);
            }}
          />
        </MapView>
      </View>

      <View style={styles.bottomPanel}>
        <Text style={styles.selectedTitle}>Selected Location</Text>

        <Text style={styles.addressText}>{address}</Text>

        <Text style={styles.hint}>
          Move the pin or tap anywhere on the map to change your location.
        </Text>

        <TouchableOpacity
          style={styles.confirmButton}
          onPress={confirmLocation}
          disabled={loading}
        >
          <Text style={styles.confirmButtonText}>Confirm Location</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#75452F" />
          <Text style={styles.loadingText}>Finding location...</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFDF9",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    gap: 14,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F5E9D8",
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    color: "#75452F",
    fontSize: 32,
    lineHeight: 36,
  },
  heading: {
    fontSize: 21,
    fontWeight: "700",
    color: "#75452F",
  },
  subheading: {
    fontSize: 13,
    color: "#927D70",
    marginTop: 3,
  },
  searchContainer: {
    flexDirection: "row",
    marginHorizontal: 18,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: "#E8D9C9",
    borderRadius: 13,
    paddingHorizontal: 14,
    color: "#493326",
    backgroundColor: "#FFFFFF",
  },
  searchButton: {
    backgroundColor: "#75452F",
    paddingHorizontal: 17,
    borderRadius: 13,
    justifyContent: "center",
  },
  searchButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  currentButton: {
    marginHorizontal: 18,
    marginBottom: 12,
    padding: 13,
    backgroundColor: "#F5E9D8",
    borderRadius: 12,
    alignItems: "center",
  },
  currentButtonText: {
    color: "#75452F",
    fontWeight: "700",
    fontSize: 14,
  },
  mapContainer: {
    flex: 1,
    overflow: "hidden",
    marginHorizontal: 12,
    borderRadius: 17,
    minHeight: 200,
  },
  map: {
    flex: 1,
  },
  bottomPanel: {
    padding: 18,
    backgroundColor: "#FFFDF9",
  },
  selectedTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#75452F",
  },
  addressText: {
    fontSize: 14,
    color: "#493326",
    marginTop: 7,
    lineHeight: 21,
  },
  hint: {
    color: "#927D70",
    fontSize: 12,
    marginTop: 7,
  },
  confirmButton: {
    marginTop: 15,
    backgroundColor: "#C66B35",
    padding: 15,
    borderRadius: 13,
    alignItems: "center",
  },
  confirmButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255,253,249,0.75)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  loadingText: {
    color: "#75452F",
    marginTop: 10,
    fontWeight: "600",
  },
});
