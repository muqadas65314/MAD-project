import { DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { COLORS } from "../constants/colors";
import { AppDataProvider } from "../context/app-data-context";
import { AuthProvider } from "../context/auth-context";

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: COLORS.background },
};

/**
 * Hides the phone's own Home / Back / Recents buttons (Android navigation bar).
 * They only appear for a moment when the user swipes up from the bottom edge.
 * Needs: npx expo install expo-navigation-bar
 */
function useHiddenNavigationBar() {
  useEffect(() => {
    if (Platform.OS !== "android") return;

    try {
      // optional dependency: the app still runs if the package is not installed yet
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const NavigationBar = require("expo-navigation-bar");
      NavigationBar.setVisibilityAsync("hidden").catch(() => undefined);
      // Older Expo versions: swipe up to show the bar for a moment
      NavigationBar.setBehaviorAsync?.("overlay-swipe")?.catch?.(() => undefined);
    } catch {
      // package not installed: nothing to hide
    }
  }, []);
}

export default function RootLayout() {
  useHiddenNavigationBar();

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppDataProvider>
          <ThemeProvider value={theme}>
            {/* notification / status bar stays visible */}
            <StatusBar style="dark" />

            <Stack
              screenOptions={{
                headerShown: false,
                animation: "slide_from_right",
                contentStyle: { backgroundColor: COLORS.background },
              }}
            >
              <Stack.Screen name="index" options={{ animation: "fade" }} />
              <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
              <Stack.Screen name="sign-in" options={{ animation: "slide_from_bottom" }} />
              <Stack.Screen name="sign-up" options={{ animation: "slide_from_right" }} />
            </Stack>
          </ThemeProvider>
        </AppDataProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
