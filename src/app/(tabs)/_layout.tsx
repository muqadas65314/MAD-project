import { Tabs } from "expo-router";
import { useEffect } from "react";
import { Image, StyleSheet, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { COLORS } from "../../constants/colors";

function TabIcon({
  focused,
  activeIcon,
  inactiveIcon,
  glyph,
}: {
  focused: boolean;
  activeIcon?: any;
  inactiveIcon?: any;
  glyph?: string;
}) {
  const scale = useSharedValue(1);
  const lift = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1.15 : 1, { damping: 10, stiffness: 220 });
    lift.value = withSpring(focused ? -2 : 0, { damping: 12, stiffness: 220 });
  }, [focused, scale, lift]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.iconContainer,
        { backgroundColor: focused ? COLORS.cream : "transparent" },
        animatedStyle,
      ]}
    >
      {glyph ? (
        <Text style={[styles.glyph, { color: focused ? COLORS.heart : COLORS.muted }]}>
          {focused ? "♥" : glyph}
        </Text>
      ) : (
        <Image
          source={focused ? activeIcon : inactiveIcon}
          style={styles.tabImage}
          resizeMode="contain"
        />
      )}
    </Animated.View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      // Back from a tab returns to the tab you came from
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        animation: "fade",
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: COLORS.orange,
        tabBarInactiveTintColor: COLORS.muted,
        sceneStyle: { backgroundColor: COLORS.background },

        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          marginTop: 2,
          textAlign: "center",
        },
        tabBarItemStyle: { alignItems: "center", justifyContent: "center" },

        // Floating "bubble" bar: lifted from the bottom, fully rounded corners
        tabBarStyle: {
          position: "absolute",
          left: 18,
          right: 18,
          bottom: 16,
          height: 68,
          borderRadius: 34,
          backgroundColor: COLORS.white,
          borderTopWidth: 0,
          paddingTop: 8,
          paddingBottom: 8,
          paddingHorizontal: 6,
          elevation: 14,
          shadowColor: COLORS.brown,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.22,
          shadowRadius: 14,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              inactiveIcon={require("../../../assets/images/tabIcons/home (1).png")}
              activeIcon={require("../../../assets/images/tabIcons/home-fill.png")}
            />
          ),
        }}
      />

      {/* Favourites (replaces "Previous Orders") */}
      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favourites",
          tabBarIcon: ({ focused }) => <TabIcon focused={focused} glyph="♡" />,
        }}
      />

      <Tabs.Screen
        name="maps"
        options={{
          title: "Maps",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              inactiveIcon={require("../../../assets/images/tabIcons/maps.png")}
              activeIcon={require("../../../assets/images/tabIcons/maps-fill.png")}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              inactiveIcon={require("../../../assets/images/tabIcons/profile.png")}
              activeIcon={require("../../../assets/images/tabIcons/profile-fill.png")}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 44,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  tabImage: { width: 25, height: 25 },
  glyph: { fontSize: 26, lineHeight: 30, marginTop: -2 },
});
