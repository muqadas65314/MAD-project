import * as WebBrowser from "expo-web-browser";
import { Alert, Linking, Platform } from "react-native";

/** Opens the phone dialer with the number already typed in. */
export async function callNumber(phone: string | null | undefined) {
  if (!phone) {
    Alert.alert("Number not available", "This restaurant's phone number has not been added yet.");
    return;
  }
  const dialable = phone.replace(/[^\d+]/g, "");
  try {
    await Linking.openURL(`tel:${dialable}`);
  } catch {
    Alert.alert("Call failed", "Your device could not open the phone app.");
  }
}

export async function openWebsite(url: string | null | undefined) {
  if (!url) {
    Alert.alert("Website not available", "This restaurant's website has not been added yet.");
    return;
  }
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    Linking.openURL(url).catch(() =>
      Alert.alert("Could not open website", url),
    );
  }
}

/** Opens the exact place in the Google Maps app (or browser). */
export async function openInGoogleMaps(query: string) {
  const encoded = encodeURIComponent(query);
  const url =
    Platform.OS === "ios"
      ? `https://maps.apple.com/?q=${encoded}`
      : `https://www.google.com/maps/search/?api=1&query=${encoded}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("Could not open maps");
  }
}
