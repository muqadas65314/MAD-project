import { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { FadeFromTop } from "../animations";
import { FoodCard } from "../components/FoodCard";
import { RestaurantCard } from "../components/RestaurantCard";
import { Screen } from "../components/Screen";
import { ScreenHeader } from "../components/ScreenHeader";
import { COLORS } from "../constants/colors";
import { useAppData } from "../context/app-data-context";
import { foods } from "../database/foods";
import { restaurants } from "../database/restaurants";

export default function FavoritesScreen() {
  const [activeTab, setActiveTab] = useState<"Restaurants" | "Foods">("Restaurants");
  const { restaurantFavourites, foodFavourites } = useAppData();

  const favouriteRestaurants = restaurants.filter((r) => restaurantFavourites.includes(r.id));
  const favouriteFoods = foods.filter((f) => foodFavourites.includes(f.id));

  return (
    <Screen>
      <ScreenHeader
        title="My Favourites"
        right={<Text style={styles.headerHeart}>♥</Text>}
      />

      <View style={styles.tabs}>
        {(["Restaurants", "Foods"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.85}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab} ({tab === "Restaurants" ? favouriteRestaurants.length : favouriteFoods.length})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {activeTab === "Restaurants" ? (
          favouriteRestaurants.length > 0 ? (
            <View style={styles.grid}>
              {favouriteRestaurants.map((item, index) => (
                <FadeFromTop key={item.id} index={index % 6} step={70} style={styles.cell}>
                  <RestaurantCard item={item} />
                </FadeFromTop>
              ))}
            </View>
          ) : (
            <EmptyState message="Tap the heart on any restaurant to save it here." />
          )
        ) : favouriteFoods.length > 0 ? (
          <View style={styles.grid}>
            {favouriteFoods.map((food, index) => (
              <FadeFromTop key={food.id} index={index % 6} step={70} style={styles.cell}>
                <FoodCard food={food} />
              </FadeFromTop>
            ))}
          </View>
        ) : (
          <EmptyState message="Tap the heart on any dish to save it here." />
        )}
      </ScrollView>
    </Screen>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <FadeFromTop style={styles.empty}>
      <Text style={styles.emptyHeart}>♡</Text>
      <Text style={styles.emptyTitle}>Nothing saved yet</Text>
      <Text style={styles.emptyText}>{message}</Text>
    </FadeFromTop>
  );
}

const styles = StyleSheet.create({
  headerHeart: { fontSize: 26, color: COLORS.heart },
  tabs: {
    flexDirection: "row",
    backgroundColor: COLORS.cream,
    borderRadius: 14,
    padding: 5,
    marginHorizontal: 18,
    marginBottom: 16,
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: "center", borderRadius: 11 },
  activeTab: { backgroundColor: COLORS.brown },
  tabText: { fontSize: 13, fontWeight: "700", color: COLORS.brown },
  activeTabText: { color: COLORS.white },
  content: { paddingHorizontal: 18, paddingBottom: 120 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 15 },
  cell: { width: "48.5%" },
  empty: { alignItems: "center", paddingTop: 80 },
  emptyHeart: { fontSize: 70, color: "#E9C7BE" },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: COLORS.brown, marginTop: 6 },
  emptyText: { color: COLORS.muted, textAlign: "center", marginTop: 8, paddingHorizontal: 30, lineHeight: 20 },
});
