import { router, useLocalSearchParams } from "expo-router";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

import { FadeFromTop, Gradient, PressScale } from "../animations";
import { FoodCard } from "../components/FoodCard";
import { HeartButton } from "../components/HeartButton";
import { RatingBadge } from "../components/RatingBadge";
import { goBackSafe } from "../components/ScreenHeader";
import { COLORS } from "../constants/colors";
import { useAppData } from "../context/app-data-context";
import { getFoodsByRestaurant } from "../database/foods";
import { getRestaurant } from "../database/restaurants";
import { callNumber, openWebsite } from "../utils/actions";

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { restaurantFavourites, toggleRestaurantFavourite } = useAppData();

  const restaurant = getRestaurant(String(id));

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });
  const heroImageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(scrollY.value, [-200, 0, 330], [-90, 0, 130], "clamp") },
      { scale: interpolate(scrollY.value, [-200, 0], [1.7, 1], "clamp") },
    ],
  }));

  if (!restaurant) {
    return (
      <View style={styles.missing}>
        <Text style={styles.missingTitle}>Restaurant not found</Text>
        <TouchableOpacity style={styles.callButton} onPress={goBackSafe}>
          <Text style={styles.callText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const menu = getFoodsByRestaurant(restaurant.id);
  const isFavourite = restaurantFavourites.includes(restaurant.id);

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50 }}
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {/* FULL-SIZE IMAGE + HEART */}
        <FadeFromTop distance={30} duration={600}>
          <View style={styles.hero}>
            {restaurant.image ? (
              <Animated.Image source={restaurant.image} style={[styles.heroImage, heroImageStyle]} resizeMode="cover" />
            ) : (
              <View style={[styles.heroImage, styles.placeholder]}>
                <Text style={{ fontSize: 60 }}>🍽️</Text>
              </View>
            )}

            <Gradient
              colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.55)"]}
              style={styles.heroShade}
              pointerEvents="none"
            />

            <View style={[styles.topRow, { top: insets.top + 10 }]}>
              <TouchableOpacity style={styles.roundButton} onPress={goBackSafe} activeOpacity={0.8}>
                <Text style={styles.backText}>‹</Text>
              </TouchableOpacity>

              <HeartButton
                size={42}
                active={isFavourite}
                onPress={() => toggleRestaurantFavourite(restaurant.id)}
              />
            </View>

            <View style={styles.tag}>
              <Text style={styles.tagText}>{restaurant.category}</Text>
            </View>
          </View>
        </FadeFromTop>

        <View style={styles.body}>
          <FadeFromTop index={1}>
            <Text style={styles.name}>{restaurant.name}</Text>
            <View style={{ marginTop: 8 }}>
              <RatingBadge rating={restaurant.rating} count={restaurant.ratingCount} size={14} />
            </View>
            <Text style={styles.description}>{restaurant.description}</Text>
          </FadeFromTop>

          {/* ADDRESS -> opens the map screen */}
          <FadeFromTop index={2}>
            <Text style={styles.sectionTitle}>Address</Text>
            <PressScale
              scaleTo={0.98}
              style={styles.infoCard}
              onPress={() => router.push(`/restaurant/${restaurant.id}/map` as any)}
            >
              <Text style={styles.infoIcon}>📍</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoValue}>{restaurant.address}</Text>
                <Text style={styles.infoLink}>Tap to see it on the map</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </PressScale>
          </FadeFromTop>

          {/* OPENING HOURS */}
          <FadeFromTop index={3}>
            <Text style={styles.sectionTitle}>Opening hours</Text>
            <View style={styles.infoCardColumn}>
              {restaurant.weeklyHours?.length ? (
                restaurant.weeklyHours.map((d) => (
                  <View key={d.day} style={styles.hoursRow}>
                    <Text style={styles.hoursDay}>{d.day}</Text>
                    <Text style={styles.hoursValue}>
                      {d.slots.length ? d.slots.join("\n") : "Closed"}
                    </Text>
                  </View>
                ))
              ) : (
                <View style={styles.hoursRow}>
                  <Text style={styles.hoursDay}>◷  Daily</Text>
                  <Text style={styles.hoursValue}>{restaurant.hours}</Text>
                </View>
              )}
            </View>
          </FadeFromTop>

          {/* RATING */}
          <FadeFromTop index={4}>
            <Text style={styles.sectionTitle}>Rating</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoIcon}>★</Text>
              <View style={{ flex: 1 }}>
                {restaurant.rating !== null ? (
                  <Text style={styles.ratingBig}>
                    {restaurant.rating.toFixed(1)} <Text style={styles.ratingSmall}>/ 5</Text>
                    {restaurant.ratingCount ? (
                      <Text style={styles.ratingSmall}>   ({restaurant.ratingCount} reviews)</Text>
                    ) : null}
                  </Text>
                ) : (
                  <Text style={styles.infoValue}>Google Maps rating not added yet</Text>
                )}
              </View>
            </View>
          </FadeFromTop>

          {/* WEBSITE / FOODPANDA / INSTAGRAM (only when the restaurant has one) */}
          {restaurant.website ? (
            <FadeFromTop index={5}>
              <Text style={styles.sectionTitle}>
                {restaurant.websiteLabel && restaurant.websiteLabel !== "Website"
                  ? restaurant.websiteLabel
                  : "Website"}
              </Text>
              <PressScale
                scaleTo={0.98}
                style={styles.infoCard}
                onPress={() => openWebsite(restaurant.website)}
              >
                <Text style={styles.infoIcon}>
                  {restaurant.websiteLabel === "Foodpanda"
                    ? "🛵"
                    : restaurant.websiteLabel === "WhatsApp"
                      ? "💬"
                      : restaurant.websiteLabel === "Instagram"
                        ? "📷"
                        : "🌐"}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.infoValue, styles.link]} numberOfLines={1}>
                    {restaurant.websiteLabel && restaurant.websiteLabel !== "Website"
                      ? `Open on ${restaurant.websiteLabel}`
                      : restaurant.website.replace(/^https?:\/\//, "")}
                  </Text>
                  <Text style={styles.infoLink}>
                    {restaurant.websiteLabel === "Foodpanda"
                      ? "See the full menu and order online"
                      : "Tap to see the food and more details"}
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </PressScale>
            </FadeFromTop>
          ) : null}

          {/* CALL */}
          <FadeFromTop index={6}>
            <PressScale style={styles.callButton} onPress={() => callNumber(restaurant.phone)}>
              <Text style={styles.callText}>
                {restaurant.phone ? `📞  Call  •  ${restaurant.phone}` : "📞  Phone number not available"}
              </Text>
            </PressScale>
          </FadeFromTop>

          {/* MENU */}
          {menu.length > 0 && (
            <View>
              <Text style={styles.sectionTitle}>Dishes</Text>
              <View style={styles.grid}>
                {menu.map((food, index) => (
                  <FadeFromTop key={food.id} index={index % 6} step={80} style={styles.cell}>
                    <FoodCard food={food} hideGoButton />
                  </FadeFromTop>
                ))}
              </View>
            </View>
          )}
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  hero: { height: 330, backgroundColor: COLORS.cream, overflow: "hidden" },
  heroShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 140 },
  heroImage: { width: "100%", height: "100%" },
  placeholder: { alignItems: "center", justifyContent: "center" },
  topRow: {
    position: "absolute",
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  roundButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },
  backText: { fontSize: 30, lineHeight: 34, color: COLORS.brown, marginTop: -2 },
  tag: {
    position: "absolute",
    left: 16,
    bottom: 36,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  tagText: { fontSize: 11, fontWeight: "800", color: COLORS.brown },
  body: {
    marginTop: -22,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 22,
  },
  name: { fontSize: 25, fontWeight: "800", color: COLORS.brown },
  description: { fontSize: 13, color: COLORS.muted, lineHeight: 20, marginTop: 10 },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text, marginTop: 22, marginBottom: 10 },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  infoCardColumn: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  infoIcon: { fontSize: 22, color: "#E8A21A" },
  infoValue: { fontSize: 13, color: COLORS.text, fontWeight: "600", lineHeight: 19 },
  infoLink: { fontSize: 11, color: COLORS.orange, fontWeight: "700", marginTop: 3 },
  link: { color: COLORS.orange, textDecorationLine: "underline" },
  chevron: { fontSize: 26, color: COLORS.muted },
  hoursRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  hoursDay: { fontSize: 13, fontWeight: "700", color: COLORS.brown },
  hoursValue: { fontSize: 13, color: COLORS.text, textAlign: "right" },
  ratingBig: { fontSize: 22, fontWeight: "800", color: COLORS.brown },
  ratingSmall: { fontSize: 12, fontWeight: "600", color: COLORS.muted },
  callButton: {
    marginTop: 22,
    backgroundColor: COLORS.brown,
    height: 54,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  callText: { color: COLORS.white, fontSize: 15, fontWeight: "800" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 15 },
  cell: { width: "48.5%" },
  missing: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.background, padding: 30 },
  missingTitle: { fontSize: 18, fontWeight: "800", color: COLORS.brown },
});
